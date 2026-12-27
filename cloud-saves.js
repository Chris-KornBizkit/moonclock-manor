"use strict";

const cloudSaves = (() => {
  const vault = deviceSaves;
  let client, timer, sending, watch, retry, view, pending, failure = "", leaving = false, lastPush = 0;
  let reviewing = false;
  const enabled = () => navigator.onLine !== false;
  const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const time = stamp => new Date(stamp).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" });
  const button = (cmd, text, style = "primary") => `<button data-slot="${cmd}" class="${style}">${text}</button>`;
  const files = '<button data-action="transfer" class="save-files">저장 파일 내려받기 · 불러오기</button>';
  const visible = node => node && popup.open && node.isConnected;
  const conflict = "다른 기기에서 먼저 저장했어요. 이 기기에서 진행한 내용은 ‘동시 진행’으로 따로 보관했어요.";

  async function connect() {
    if (!client) client = await import("./cloud-store.mjs?v=31");
    await client.ready();
    return client;
  }

  function message(error) {
    if (error.message === "conflict") return conflict;
    if (error.message === "account") return "이 기록을 연결한 Google 계정으로 로그인해 주세요.";
    if (error.message === "invalid") return "기록을 확인할 수 없어 불러오지 않았어요. 현재 기록은 그대로예요.";
    if (["changed", "stale"].includes(error.message)) return "다른 탭에서 기록을 바꿨어요. 새로고침한 뒤 다시 확인해 주세요.";
    if (error.name === "QuotaExceededError") return "기기 저장 공간이 부족해요. 현재 기록을 파일로 내려받아 주세요.";
    if (error.code === "auth/popup-closed-by-user" || error.code === "auth/cancelled-popup-request") return "로그인을 취소했어요.";
    if (error.code === "auth/popup-blocked") return "기본 브라우저에서 이 사이트의 팝업을 허용한 뒤 다시 시도해 주세요.";
    if (error.code === "permission-denied") return "계정의 저장 권한을 확인할 수 없어요. 다시 로그인해 주세요.";
    return "클라우드와 연결하지 못했어요. 기기 기록은 유지됩니다. 인터넷 연결을 확인해 주세요.";
  }

  // Rank the furthest unlocked story, even if the player is visiting an older room.
  function coordinates(s) {
    if (s.eve) return { season: 4, chapter: eveModel.at(s.eve.progress).city + 1,
      goals: s.eve.progress, total: eveModel.total };
    if (s.sur) return { season: 3, chapter: surModel.at(s.sur.progress).city + 1,
      goals: s.sur.progress, total: surModel.total };
    if (s.road) return { season: 2, chapter: Math.min(roadModel.cities, Math.floor(s.road.progress/65)+1),
      goals: s.road.progress, total: roadModel.total };
    const i = chapterIndex(s), goals = chapters[i].goals;
    return { season: 1, chapter: i + 1, goals: goals.filter(k => s.complete.includes(k)).length, total: goals.length };
  }

  function progress(s) {
    const rank=coordinates(s);
    // Compare legacy coordinates first. In a tie count steps within the
    // current paper scene without changing the device or cloud save schema.
    if(typeof journey!=="undefined"){
      rank.display=rank.season===1?journey.mansion(s,rank.chapter):journey.travel(rank.season,rank.goals);
    }
    return rank;
  }

  function summary({ season, chapter, goals, total, display }) {
    if(display)({goals,total}=display);
    return `시즌 ${season} · ${chapter}장 · 목표 ${goals} / ${total}`;
  }

  function compare(a, b) {
    return a.season - b.season || a.chapter - b.chapter || a.goals - b.goals || (a.display?.goals||0) - (b.display?.goals||0);
  }

  async function inspect(raw) {
    if (typeof raw !== "string" || new Blob([raw]).size > 524288) throw Error("invalid");
    let data;
    try { data = JSON.parse(raw); } catch { throw Error("invalid"); }
    if (!await loadSaveParts(data)) throw Error("network");
    if (!isManorSave(data)) throw Error("invalid");
    return progress(data);
  }

  const verify = async raw => summary(await inspect(raw));

  function status() {
    const slot = vault.slot();
    if (unreadableSave !== null || saveFailed) return "기기 저장 상태를 확인해 주세요.";
    if (!slot) return "이 브라우저에만 저장 중";
    if (!enabled()) return "오프라인 · 연결되면 자동으로 동기화해요.";
    if (failure) return failure;
    if (sending) return "계정과 동기화 중…";
    if (slot.dirty || !slot.shared) return "기기 저장 완료 · 동기화 대기 중";
    return "동기화 완료 · " + time(slot.synced);
  }

  function refresh() {
    const line = view?.querySelector("[data-status]");
    if (line) line.textContent = status();
  }

  function checkUser(uid) {
    vault.check();
    if (leaving || !uid || client.user()?.uid !== uid) throw Error("account");
  }

  // Only original device saves participate. A backup made by reverting a save
  // or resolving an offline conflict must never undo the player's decision.
  async function bestOriginal(uid) {
    const items = (await client.list(uid)).filter(item =>
      item.name !== "복원 전 계정 기록" && !item.name?.startsWith("동시 진행 · "));
    for (const item of vault.list(uid)) {
      if (item.shared || item.preserved) continue;
      items.push({ ...item, synced: item.dirty ? item.changed : item.synced });
    }
    const guest = vault.guest();
    if (guest) items.push({ name: "로그인 전 기기 기록", raw: guest, synced: vault.guestTime() });
    // Inspect identical saves once, retaining the newest timestamp for ties.
    const seen = new Set();
    let best = null;
    for (const item of items.sort((a, b) => (b.synced || 0) - (a.synced || 0))) {
      if (seen.has(item.raw)) continue;
      seen.add(item.raw);
      try {
        const rank = await inspect(item.raw);
        if (!best || compare(rank, best.rank) > 0) {
          best = { ...item, rank, summary: summary(rank) };
        }
      } catch (e) {
        if (e.message !== "invalid") throw e;
      }
    }
    if (!best && items.length) throw Error("invalid");
    return best;
  }

  async function firstGame(uid) {
    const best = await bestOriginal(uid);
    if (best) return best.raw;
    if (unreadableSave !== null || saveFailed) throw Error("invalid");
    const raw = serializeGame();
    await verify(raw);
    return raw;
  }

  function defaultName() {
    if (/iPad|Tablet/.test(navigator.userAgent)) return "태블릿";
    return /Mobile|Android/.test(navigator.userAgent) ? "휴대폰" : "컴퓨터";
  }

  function stopWatch() {
    watch?.();
    watch = null;
    pending = null;
  }

  function listen(uid) {
    if (watch || leaving || document.hidden || !enabled() || !vault.slot()?.shared) return;
    watch = client.watch(uid, remote => {
      if (!remote || remote.revision <= vault.slot().revision || !vault.current()) return;
      // An event can arrive before the acknowledgement of our own transaction.
      pending = remote;
      if (!sending) runSync().catch(() => {});
    }, () => {
      stopWatch();
      retryLater();
    });
  }

  async function reconcile(uid, boot) {
    checkUser(uid);
    const active = vault.slot();
    const local = vault.shared(uid);
    const name = local?.name || (active?.uid === uid && active.name) || defaultName();
    let remote = pending, reviewed = local?.reviewed;
    pending = null;
    if (local?.dirty) {
      await verify(local.raw);
      checkUser(uid);
      lastPush = Date.now();
      remote = await client.publish(local);
      checkUser(uid);
      if (!remote.conflict && local === active) {
        // A second merge during upload must remain dirty on the new base.
        vault.acknowledge(local, remote.revision, remote.synced);
        return;
      }
    } else {
      if (!remote) remote = await client.latest(uid);
      if (!remote) {
        if (local) throw Error("invalid");
        const seed = await firstGame(uid);
        checkUser(uid);
        if (active !== vault.slot()) throw Error("changed");
        remote = await client.initialize(uid, name, seed);
        // Another device can create the account during our first transaction.
        reviewed = remote.raw === seed;
      }
    }
    if (!Number.isSafeInteger(remote.revision) || remote.revision < 1) throw Error("invalid");
    if (local && remote.revision < local.revision) throw Error("invalid");
    if (local === active && local?.revision === remote.revision && !local.dirty) return;
    await verify(remote.raw);
    checkUser(uid);
    if (active !== vault.slot() || (local === active && active?.dirty && !remote.conflict)) throw Error("changed");
    const updated = { name, raw: remote.raw, revision: remote.revision, synced: remote.synced, reviewed,
      dirty: false, conflict: remote.conflict || local?.conflict || false };
    vault.adopt(uid, local, updated);
    if (active?.shared && active.raw === remote.raw) return;
    if (boot?.(remote.raw)) return;
    leaving = true;
    stopWatch();
    location.reload();
  }

  function retryLater() {
    clearTimeout(retry);
    if (vault.slot() && !leaving && enabled() && vault.current())
      retry = setTimeout(resume, 20000);
  }

  // Serialize foreground pulls, subscription callbacks and automatic writes.
  function runSync(boot) {
    if (sending) return sending;
    if (leaving || !enabled()) return Promise.resolve();
    clearTimeout(timer);
    clearTimeout(retry);
    timer = null;
    failure = "";
    sending = (async () => {
      const api = await connect();
      const uid = api.user()?.uid;
      checkUser(uid);
      if (vault.slot() && vault.slot().uid !== uid) throw Error("account");
      await reconcile(uid, boot);
      if (!leaving) listen(uid);
    })().catch(e => {
      failure = message(e);
      if (e.message === "changed") {
        clearTimeout(retry);
        retry = setTimeout(resume, 300);
      } else if (!["account","invalid","stale","conflict"].includes(e.message)) retryLater();
      throw e;
    }).finally(() => {
      sending = null;
      refresh();
      if (!leaving && !failure && vault.current()) {
        if (pending && pending.revision > vault.slot()?.revision) queueMicrotask(resume);
        else { pending = null; schedule(); review(); }
      }
    });
    refresh();
    return sending;
  }

  function schedule() {
    if (!vault.slot()?.dirty || timer || sending || leaving || !enabled()) return;
    // Send the first move promptly and coalesce subsequent rapid merges.
    timer = setTimeout(resume, Math.max(0, Math.min(2500, lastPush + 2500 - Date.now())));
    refresh();
  }

  function resume(boot) {
    if (vault.slot() && !leaving && vault.current())
      return runSync(typeof boot === "function" ? boot : undefined).catch(() => {});
  }

  function background() {
    stopWatch();
    if (vault.slot()?.dirty) resume();
  }
  window.addEventListener("online", resume);
  window.addEventListener("offline", () => { stopWatch(); refresh(); });
  window.addEventListener("pagehide", background);
  window.addEventListener("pageshow", event => { if (event.persisted) resume(); });
  document.addEventListener("visibilitychange", () => document.hidden ? background() : resume());

  function showPanel(title, html, handle, dismiss = true) {
    show("save-center", title, '<div class="save-body">' + html + "</div>", "", dismiss);
    const box = view = popup.querySelector(".save-body");
    box.onclick = async event => {
      const choice = event.target.closest("[data-slot]")?.dataset.slot;
      if (!choice || box.inert) return;
      try {
        box.inert = true;
        await handle(choice, box);
      } catch (error) {
        if (visible(box)) showPanel("저장 확인", "<p>" + message(error) + "</p>" + button("back", "기록으로 돌아가기") + files, open);
      } finally { box.inert = false; }
    };
    return box;
  }

  function localCard() {
    const slot = vault.slot();
    const label = unreadableSave !== null ? "읽을 수 없는 기록" : summary(progress(state));
    return `<div class="save-summary">${img("ui/moon")}<div><b>${slot?.shared ? "계정 자동 동기화" : escape(slot?.name || "이 기기의 기록")}</b>
      <span>${escape(label)}</span><small data-status role="status">${escape(status())}</small></div></div>`;
  }

  // On a later device (or an upgrade from timestamp-only sync), never promote
  // an old save over an established account without the player's consent.
  async function review() {
    const slot = vault.slot();
    if (!gameStarted || reviewing || leaving || sending || failure || !enabled() || document.hidden ||
        !slot?.shared || slot.reviewed || slot.dirty || client?.user()?.uid !== slot.uid) return;
    if (popup.open) {
      popup.addEventListener("close", review, { once: true });
      return;
    }
    reviewing = true;
    try {
      const best = await bestOriginal(slot.uid);
      checkUser(slot.uid);
      if (slot !== vault.slot() || sending || document.hidden || popup.open) return;
      const account = progress(state);
      vault.markReviewed();
      if (!best || compare(best.rank, account) <= 0) return;
      showPanel("더 앞선 기록이 있어요",
        `<div class="save-line"><b>현재 계정 기록</b><span>${summary(account)}</span></div>
        <div class="save-summary"><div><b>${escape(best.name)}</b><span>${best.summary}</span></div></div>
        <p class="save-note">어느 쪽을 선택해도 두 기록은 보관됩니다. 바꾸면 같은 계정의 모든 기기에서 이어져요.</p>` +
        button("choose", "앞선 기록으로 이어하기") + button("keep", "현재 계정 기록 유지", "secondary"),
        cmd => cmd === "choose" ? confirmRestore(best, slot.uid, slot.revision) : closeDialog());
    } catch {
      // Do not block a valid account save if older copies cannot be checked.
      // The next successful sync will try again.
    } finally {
      reviewing = false;
      if (slot !== vault.slot() || popup.open) review();
    }
  }

  function confirmRestore(item, uid, expectedRevision) {
    const details = uid ? "현재 계정 기록은 별도로 보관해요. 복원한 시점부터 같은 계정의 모든 기기에서 이어집니다." :
      "현재 기기 기록은 별도로 보관해요.";
    showPanel("이 기록으로 돌아갈까요?",
      `<div class="save-line"><b>${escape(item.name)}</b><span>${escape(item.summary)}</span></div>
      <p>${details}</p><div class="save-pair">${button("cancel","취소","secondary")}${button("restore","기록 복원")}</div>`,
      async (cmd, box) => {
        if (cmd !== "restore") return open();
        await verify(item.raw);
        if (!visible(box)) return;
        if (uid) {
          checkUser(uid);
          if (sending) await sending;
          if (leaving || vault.slot()?.uid !== uid || !vault.slot().shared) throw Error("account");
          if (expectedRevision && (vault.slot().revision !== expectedRevision || vault.slot().dirty)) throw Error("changed");
        }
        vault.replace(item.raw);
        leaving = true;
        stopWatch();
        location.reload();
      });
  }

  async function open() {
    const loading = showPanel("기기와 계정", localCard() + "<p>동기화 상태를 확인하고 있어요…</p>" + files, () => {});
    let api, problem = "", previous;
    try {
      if (!vault.slot() && vault.backup()) {
        const raw = vault.backup();
        previous = { raw, name: "이 기기의 이전 기록", summary: await verify(raw) };
      }
    } catch { /* Keep an unreadable original available for file recovery. */ }
    try { api = await connect(); } catch (error) { problem = message(error); }
    if (!visible(loading)) return;
    const user = api?.user();
    if (!user) {
      const login = api ? button("login", "Google 계정으로 로그인", "save-google") : button("reload","새로고침");
      const old = previous ? button("previous", "이 기기의 이전 기록 확인", "save-text") : "";
      showPanel("기기와 계정", localCard() +
        `<p>${problem || "같은 Google 계정으로 로그인하면 휴대폰과 PC에서 마지막으로 저장한 곳부터 이어져요."}</p>` +
        login + "<p class='save-note'>처음에는 가장 많이 진행한 기록으로 시작해요. 이후에는 자동 저장되며, 뒤늦게 더 앞선 기록을 찾으면 선택할 수 있어요.</p>" + old + files,
        async (cmd, box) => {
          if (cmd === "reload") return location.reload();
          if (cmd === "previous") return confirmRestore(previous);
          if (!enabled()) throw Error("offline");
          await api.login();
          if (visible(box)) box.innerHTML = "<p>기기와 계정의 진행 상황을 확인하고 있어요…</p>";
          await runSync();
          if (!leaving && visible(box)) return open();
        });
      return;
    }

    const uid = user.uid;
    if (enabled() && (!vault.slot() || vault.slot().uid === uid)) {
      try { await runSync(); } catch { /* The status line explains the failure. */ }
      if (!visible(loading) || leaving || api.user()?.uid !== uid) return;
    }
    const slot = vault.slot();
    const belongs = slot?.shared && slot.uid === uid;
    const choices = [];
    const heading = `<p class="save-email">${escape(user.email || "Google 계정")}</p>`;
    const handle = async (cmd, box) => {
      if (cmd === "out") {
        if (sending) await sending.catch(() => {});
        if (leaving) return;
        vault.check();
        stopWatch();
        leaving = true;
        try {
          await api.logout();
          if (slot) { vault.select(null); return location.reload(); }
        } finally { leaving = false; }
        return open();
      }
      checkUser(uid);
      if (cmd === "sync") return open();
      if (cmd === "backups") {
        box.querySelector(".save-archives").hidden = false;
        box.querySelector('[data-slot="backups"]').hidden = true;
        return loadBackups(uid, choices, box);
      }
      if (cmd.startsWith("slot")) {
        const item = choices[Number(cmd.slice(4))];
        if (item) return confirmRestore(item, uid);
      }
    };
    const info = slot && slot.uid !== uid ? "다른 계정에 연결된 기록입니다. 연결한 계정으로 로그인해 주세요." :
      belongs ? "같은 계정의 휴대폰과 PC에서 이 기록으로 이어집니다." : "동기화를 다시 시도해 주세요.";
    showPanel("기기와 계정", heading + localCard() + `<p>${info}</p>` +
      (slot?.conflict ? `<p class="save-warning">${conflict}</p>` : "") +
      button("sync", "지금 동기화") +
      (belongs ? button("backups", "기존 기록 보관함 ›", "save-text") +
        '<div class="save-archives" hidden><h3>기존 기록 보관함</h3><div class="save-list" aria-live="polite">기록을 확인하고 있어요…</div></div>' : "") +
      files + "<p class='save-note'>로그아웃하면 로그인 전 이 기기의 기록으로 돌아가요.</p>" +
      button("out", "로그아웃", "save-text"), handle);
  }

  async function loadBackups(uid, choices, box) {
    let rows = "";
    const add = async (item, label) => {
      try {
        const summary = await verify(item.raw);
        const index = choices.push({ ...item, summary }) - 1;
        rows += button("slot" + index, `<b>${escape(item.name)}</b><span>${escape(summary)}</span>
          <small>${escape(label)} · 복원하기 ›</small>`, "save-line");
      } catch { rows += "<p>보관된 기록 하나를 확인할 수 없어요.</p>"; }
    };
    const locals = vault.list(uid).filter(item => !item.shared);
    const guest = vault.guest();
    if (guest) await add({ raw: guest, name: "로그인 전 기기 기록" }, "이 기기");
    let remote = [];
    try {
      if (!enabled()) throw Error("offline");
      remote = await client.list(uid);
    } catch (error) { rows += "<p>" + message(error) + "</p>"; }
    for (const item of locals) {
      if (!remote.some(r => r.id === item.id && r.raw === item.raw))
        await add(item, "이 기기 · " + time(item.changed));
    }
    for (const item of remote.sort((a,b) => b.synced - a.synced))
      await add(item, time(item.synced));
    if (visible(box) && client.user()?.uid === uid) {
      box.querySelector(".save-list").innerHTML = rows || "<p>아직 보관한 기록이 없어요.</p>";
      if (vault.slot()?.conflict && enabled() && remote.length) vault.clearNotice();
    }
  }

  return { open, schedule, resume, review };
})();
