"use strict";

// Guest progress stays under the original key. A linked game gets its own local
// record. Commit the pointer last so quota errors cannot replace a working save.
const deviceSaves = (() => {
  const prefix = saveKey + ".device.";
  const pointer = prefix + "active";
  const guestStamp = prefix + "guestSavedAt";
  const slotKey = id => prefix + "slot." + id;
  const archive = prefix + "previous";
  let active = "", record = null, previous, blocked = false;

  function read() {
    record = null;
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
      if (raw !== previous) {
        try { localStorage.setItem(guestStamp, String(Date.now())); }
        catch { /* The local game was saved. A missing tie-breaker is safe. */ }
      }
      previous = raw;
    } else if (raw !== record.raw) {
      // A later move must not reuse an archive ID already in flight.
      const draft = record.shared ? crypto.randomUUID() : undefined;
      commit({ ...record, raw, draft, dirty: true, changed: Date.now() });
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
    const dirty = record.raw !== sent.raw;
    commit({ ...record, revision, synced, dirty, replace: false,
      draft: dirty && record.shared ? crypto.randomUUID() : undefined });
  }

  // One independent working copy per account. Legacy slots are never reused as
  // working copies, even when one of them supplies the initial cloud progress.
  const accountId = uid => "account-" + uid;

  function shared(uid) {
    if (record?.shared && record.uid === uid) return record;
    const data = localStorage.getItem(slotKey(accountId(uid)));
    if (!data) return null;
    const value = JSON.parse(data);
    if (!value?.shared || value.id !== accountId(uid) || value.uid !== uid ||
        typeof value.raw !== "string" || !Number.isSafeInteger(value.revision)) throw Error("invalid");
    return value;
  }

  function adopt(uid, expected, next) {
    check();
    const id = accountId(uid);
    // A save may have happened while the network or a lazy chapter was loading.
    if (active === id ? expected !== record :
        localStorage.getItem(slotKey(id)) !== (expected ? JSON.stringify(expected) : null)) {
      throw Error("changed");
    }
    const value = { ...next, id, uid, shared: true };
    const data = JSON.stringify(value);
    localStorage.setItem(slotKey(id), data);
    if (active !== id) localStorage.setItem(pointer, id);
    active = id;
    previous = data;
    record = value;
  }

  function clearNotice() {
    check();
    if (record?.conflict) commit({ ...record, conflict: false });
  }

  function markReviewed() {
    check();
    if (record?.shared && !record.reviewed) commit({ ...record, reviewed: true });
  }

  function protect(label) {
    check();
    const backup = create(record.uid, label, record.raw);
    localStorage.setItem(slotKey(backup.id), JSON.stringify({ ...backup, preserved: true, dirty: false, synced: Date.now() }));
    return backup.id;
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
    if (record?.shared) {
      protect("기록을 바꾸기 전");
      commit({ ...record, raw, dirty: true, replace: true, reviewed: true, conflict: false, draft: crypto.randomUUID(), changed: Date.now() });
      blocked = true;
      return true;
    }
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

  return { shared, adopt, clearNotice, markReviewed, guest: () => localStorage.getItem(saveKey),
    guestTime: () => Number(localStorage.getItem(guestStamp)) || 0,
    read, write, current, check, create, select, list, replace, acknowledge,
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
