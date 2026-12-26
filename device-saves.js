"use strict";

// Guest progress stays under the original key. A linked game gets its own local
// record. Commit the pointer last so quota errors cannot replace a working save.
const deviceSaves = (() => {
  const prefix = saveKey + ".device.";
  const pointer = prefix + "active";
  const slotKey = id => prefix + "slot." + id;
  const archive = prefix + "previous";
  let active = "", record = null, previous, blocked = false;

  function read() {
    active = localStorage.getItem(pointer) || "";
    previous = localStorage.getItem(active ? slotKey(active) : saveKey);
    if (!active) return previous;
    try {
      record = JSON.parse(previous);
      if (record?.id !== active || typeof record.raw !== "string" || !record.uid) throw Error();
      return record.raw;
    } catch {
      blocked = true;
      throw Error("Cannot read device slot");
    }
  }

  // Reject writes by a stale tab, including a tab left open across sign-out.
  function current() {
    return !blocked && (localStorage.getItem(pointer) || "") === active &&
      localStorage.getItem(active ? slotKey(active) : saveKey) === previous;
  }

  function check() {
    if (!current()) throw Error("stale");
  }

  function commit(next) {
    const data = JSON.stringify(next);
    localStorage.setItem(slotKey(active), data);
    previous = data;
    record = next;
  }

  function write(raw) {
    check();
    if (!active) {
      localStorage.setItem(saveKey, raw);
      previous = raw;
    } else if (raw !== record.raw) {
      commit({ ...record, raw, dirty: true, changed: Date.now() });
      if (typeof cloudSaves !== "undefined") cloudSaves.schedule();
    }
  }

  function create(uid, name, raw) {
    return { uid, name, raw, id: crypto.randomUUID(), revision: 0, dirty: true, changed: Date.now() };
  }

  function select(next, fresh = false) {
    check();
    if (next) {
      const key = slotKey(next.id);
      if (fresh) {
        if (localStorage.getItem(key) !== null) throw Error("stale");
        localStorage.setItem(key, JSON.stringify(next));
      } else if (localStorage.getItem(key) !== JSON.stringify(next)) throw Error("stale");
      localStorage.setItem(pointer, next.id);
    } else {
      localStorage.removeItem(pointer);
    }
    blocked = true;
  }

  function acknowledge(sent, revision, synced) {
    check();
    if (record?.id !== sent.id || record.uid !== sent.uid) throw Error("stale");
    commit({ ...record, revision, synced, dirty: record.raw !== sent.raw });
  }

  function list(uid) {
    const slots = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(slotKey(""))) continue;
      try {
        const slot = JSON.parse(localStorage.getItem(key));
        if (slot.uid === uid && slotKey(slot.id) === key) slots.push(slot);
      } catch { /* Keep damaged copies untouched. */ }
    }
    return slots;
  }

  // Reset and JSON imports must never push a replacement into a linked slot.
  function replace(raw) {
    check();
    if (record) {
      const next = create(record.uid, record.name, raw);
      next.name = record.name.slice(0, 17) + " · " + next.id.slice(0, 4);
      select(next, true);
      return true;
    }
    if (previous !== null) localStorage.setItem(archive, previous);
    write(raw);
    return false;
  }

  return { read, write, current, check, create, select, list, replace, acknowledge,
    slot: () => record, backup: () => localStorage.getItem(archive) };
})();

function openSaveCenter() {
  show("save-center", "기기와 계정", '<p role="status">이 기기의 기록을 확인하고 있어요.</p>');
  const panel = popup.firstElementChild;
  wingFile("cloud-saves.js").then(() => {
    if (popup.open && panel === popup.firstElementChild) cloudSaves.open();
  }).catch(() => {
    if (popup.open && panel === popup.firstElementChild)
      show("save-center", "기기와 계정", "<p>연결을 확인해 주세요. 저장 파일은 이 기기에서도 받을 수 있어요.</p>",
        action("transfer", "저장 파일", "secondary") + action("account", "다시 시도"));
  });
}
