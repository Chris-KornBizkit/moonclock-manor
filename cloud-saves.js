"use strict";

const cloudSaves = (() => {
  const vault = deviceSaves;
  let client, timer, sending, failure = "", view, paused = false;
  const enabled = () => navigator.onLine !== false;
  const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const time = stamp => new Date(stamp).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" });
  const button = (cmd, text, style = "primary") => `<button data-slot="${cmd}" class="${style}">${text}</button>`;
  const files = '<button data-action="transfer" class="save-files">저장 파일 내려받기 · 불러오기</button>';
  const visible = node => node && popup.open && node.isConnected;
  const conflict = "두 곳의 기록이 달라졌어요. 양쪽 기록을 유지하려면 새 저장 칸에 보관해 주세요.";

  async function connect() {
    if (!client) client = await import("./cloud-store.mjs?v=30");
    await client.ready();
    return client;
  }

  function message(error) {
    if (error.message === "conflict") return conflict;
    if (error.message === "account") return "이 기록을 연결한 Google 계정으로 로그인해 주세요.";
    if (error.message === "invalid") return "기록을 확인할 수 없어 불러오지 않았어요. 현재 기록은 그대로예요.";
    if (error.message === "stale") return "다른 탭에서 기록을 바꿨어요. 새로고침한 뒤 다시 확인해 주세요.";
    if (error.name === "QuotaExceededError") return "기기 저장 공간이 부족해요. 현재 기록을 파일로 내려받아 주세요.";
    if (error.code === "auth/popup-closed-by-user" || error.code === "auth/cancelled-popup-request") return "로그인을 취소했어요.";
    if (error.code === "auth/popup-blocked") return "기본 브라우저에서 이 사이트의 팝업을 허용한 뒤 다시 시도해 주세요.";
    if (error.code === "permission-denied") return "계정의 저장 권한을 확인할 수 없어요. 다시 로그인해 주세요.";
    return "클라우드와 연결하지 못했어요. 기기 기록은 유지됩니다. 인터넷 연결을 확인해 주세요.";
  }

  function progress(s) {
    if (s.eve) return `시즌 4 · ${eveModel.at(s.eve.progress).city + 1}장 · 목표 ${s.eve.progress} / ${eveModel.total}`;
    if (s.sur) return `시즌 3 · ${surModel.at(s.sur.progress).city + 1}장 · 목표 ${s.sur.progress} / ${surModel.total}`;
    if (s.road) return `시즌 2 · ${Math.min(100, Math.floor(s.road.progress/65)+1)}장 · 목표 ${s.road.progress} / ${roadModel.total}`;
    const i = chapterIndex(s), goals = chapters[i].goals;
    return `시즌 1 · ${i+1}장 · 목표 ${goals.filter(k=>s.complete.includes(k)).length} / ${goals.length}`;
  }

  async function verify(raw) {
    if (typeof raw !== "string" || new Blob([raw]).size > 524288) throw Error("invalid");
    let data;
    try { data = JSON.parse(raw); } catch { throw Error("invalid"); }
    if (!await loadSaveParts(data)) throw Error("network");
    if (!isManorSave(data)) throw Error("invalid");
    return progress(data);
  }

  function status() {
    const slot = vault.slot();
    if (unreadableSave !== null || saveFailed) return "기기 저장 상태를 확인해 주세요.";
    if (!slot) return "이 브라우저에만 저장 중";
    if (failure) return failure;
    if (!enabled()) return "오프라인 · 연결되면 자동으로 다시 시도해요.";
    if (sending) return "Google 계정에 저장하고 있어요…";
    if (slot.dirty) return "기기 저장 완료 · 계정 저장 대기 중";
    return "계정 저장 완료 · " + time(slot.synced);
  }

  function refresh() {
    const line = view?.querySelector("[data-status]");
    if (line) line.textContent = status();
  }

  // Coalesce rapid merges, but don't keep postponing a busy player's backup.
  function schedule(delay = 12000) {
    if (!vault.slot()?.dirty || timer || sending || paused || !enabled()) return;
    timer = setTimeout(() => flush().catch(() => {}), delay);
  }

  function flush() {
    clearTimeout(timer);
    timer = null;
    if (sending) return sending;
    const slot = vault.slot();
    if (!slot?.dirty || unreadableSave !== null) return Promise.resolve();
    failure = "";
    paused = false;
    sending = (async () => {
      if (!enabled()) throw Error("offline");
      const api = await connect();
      if (api.user()?.uid !== slot.uid) throw Error("account");
      await verify(slot.raw);
      vault.check();
      const revision = await api.upload(slot);
      vault.acknowledge(slot, revision, Date.now());
    })().catch(error => {
      failure = message(error);
      paused = ["stale", "conflict", "account", "invalid"].includes(error.message);
      throw error;
    }).finally(() => {
      sending = null;
      refresh();
      schedule(failure ? 60000 : 12000);
    });
    refresh();
    return sending;
  }

  function resume() {
    if (enabled()) schedule(500);
  }
  window.addEventListener("online", resume);
  window.addEventListener("offline", refresh);
  window.addEventListener("pagehide", () => flush().catch(() => {}));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flush().catch(() => {});
    else resume();
  });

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
    const summary = unreadableSave !== null ? "읽을 수 없는 기록" : progress(state);
    return `<div class="save-summary">${img("ui/moon")}<div><b>${escape(slot?.name || "이 기기의 기록")}</b>
      <span>${escape(summary)}</span><small data-status role="status">${escape(status())}</small></div></div>`;
  }

  function defaultName() {
    const device = /iPad|Tablet/.test(navigator.userAgent) ? "태블릿" :
      /Mobile|Android/.test(navigator.userAgent) ? "휴대폰" : "컴퓨터";
    return device + " " + crypto.randomUUID().slice(0,4);
  }

  function confirmCopy(item, uid, local = false) {
    const account = !!uid, title = local ? "이 기기에서 이어하기" : account ? "새 저장 칸 만들기" : "이전 기록으로 돌아가기";
    const nameField = account && !local ? `<label>기기 이름<input id="device-name" maxlength="24" autocomplete="off" value="${escape(defaultName())}"></label>` : "";
    const detail = local ? "이 기기에 남아 있는 기록에서 이어갑니다." :
      account ? "지금 사용하는 기록과 원본은 그대로 남아요. 이후 진행 상황은 새 칸에 자동 저장돼요." :
      "현재 기록은 이전 기록으로 별도 보관해요.";
    showPanel(title, `<div class="save-line"><b>${escape(item.name)}</b><span>${escape(item.summary)}</span></div>
      ${nameField}<p>${detail}</p><div class="save-pair">${button("cancel","취소","secondary")}${button("confirm",account && !local ? "복사하고 시작" : "이어서 하기")}</div>`, async (cmd, box) => {
      if (cmd !== "confirm") return open();
      const input = box.querySelector("input");
      if (input && !input.value.trim()) {
        input.value = defaultName();
        return;
      }
      await verify(item.raw);
      if (!visible(box)) return;
      vault.check();
      if (account) {
        if (client.user()?.uid !== uid) throw Error("account");
        if (local) {
          vault.select(item.local);
        } else {
          const slot = vault.create(uid, input.value.trim(), item.raw);
          box.querySelector("p").textContent = "새 칸에 저장하고 있어요…";
          const revision = await client.upload(slot);
          if (!visible(box) || client.user()?.uid !== uid) return;
          vault.select({ ...slot, dirty:false, revision, synced:Date.now() }, true);
        }
      } else vault.replace(item.raw);
      location.reload();
    });
  }
  async function open() {
    const loading = showPanel("기기와 계정", localCard() + "<p>연결 상태를 확인하고 있어요…</p>" + files, () => {});
    let api, problem = "", previous;
    try {
      if (!vault.slot() && vault.backup()) {
        const raw = vault.backup();
        previous = { raw, name: "이 기기의 이전 기록", summary: await verify(raw) };
      }
    } catch { /* Damaged originals stay available for file recovery. */ }
    try { api = await connect(); } catch (error) { problem = message(error); }
    if (!visible(loading)) return;
    const old = previous ? button("previous", "이 기기의 이전 기록 확인", "save-text") : "";
    const user = api?.user();
    if (!user) {
      const login = api ? button("login", "Google 계정으로 로그인", "save-google") : button("reload","새로고침");
      showPanel("기기와 계정", localCard() + `<p>${problem || "로그인 후 이 기기의 기록을 내 계정에 복사하거나 다른 기기에서 저장한 여행을 이어갈 수 있어요."}</p>` +
        login + "<p class='save-note'>로그인만으로는 기록이 바뀌거나 업로드되지 않아요. 연결을 선택하면 기기 이름과 게임 기록을 계정별로 Firebase에 저장해요.</p>" + old + files,
        async (cmd, box) => {
          if (cmd === "reload") return location.reload();
          if (cmd === "previous") return confirmCopy(previous);
          await api.login();
          paused = false;
          if (visible(box)) return open();
        });
      return;
    }

    const { uid } = user;
    const slot = vault.slot();
    const belongs = slot?.uid === uid;
    const choices = [];
    const line = (value, local) => {
      const index = choices.push(value) - 1;
      const when = local && value.dirty ? "이 기기 · 전송 대기 중" : time(value.synced);
      return button("slot" + index, `<b>${escape(value.name)}</b><span>${escape(value.summary)}</span>
        <small>${escape(when)} · ${local ? "이어서 하기" : "복사해서 이어하기"} ›</small>`, "save-line");
    };
    const heading = `<p class="save-email">${escape(user.email || "Google 계정")}</p>`;
    const foreign = slot && !belongs;
    const canCopy = !foreign && !saveFailed && unreadableSave === null;
    const controls = () => {
      let html = "";
      if (belongs && canCopy) html += button("sync", slot.dirty ? "지금 계정에 저장" : "계정 저장 확인");
      if (canCopy && (!slot || failure === conflict || slot.dirty))
        html += button("copy", slot ? "새 저장 칸에 보관" : "이 기기 기록을 계정에 복사", slot ? "secondary" : "primary");
      if (foreign) html += "<p>다른 계정에 연결된 기록입니다. 해당 계정으로 로그인해 주세요.</p>";
      return html;
    };
    const handle = async (cmd, box) => {
      if (cmd === "previous") return confirmCopy(previous);
      if (cmd === "out") {
        if (sending) await sending.catch(() => {});
        vault.check();
        await api.logout();
        if (slot) { vault.select(null); return location.reload(); }
        return open();
      }
      if (api.user()?.uid !== uid) throw Error("account");
      if (cmd === "copy" && canCopy) {
        const raw = serializeGame();
        const summary = await verify(raw);
        if (visible(box)) confirmCopy({ name: "이 기기의 기록", raw, summary }, uid);
        return;
      }
      if (cmd === "sync") {
        try { await flush(); } catch { /* Show the status and keep both copies selectable. */ }
        if (visible(box)) return open();
      } else if (cmd === "refresh") return open();
      else if (cmd.startsWith("slot")) {
        const item = choices[Number(cmd.slice(4))];
        if (item) confirmCopy(item, uid, !!item.local);
      }
    };
    const box = showPanel("기기와 계정", heading + localCard() + '<div class="save-controls">' + controls() + '</div>' +
      '<h3>내 저장 칸</h3><div class="save-list" aria-live="polite">기록을 확인하고 있어요…</div>' +
      button("refresh", "목록 새로고침", "save-text") + old + files +
      (slot ? "<p class='save-note'>로그아웃하면 연결 전 기록으로 돌아가요. 이 기기의 계정 기록은 다시 로그인하면 이어갈 수 있어요.</p>" : "") +
      button("out", "로그아웃", "save-text"), handle);
    let rows = "";
    const locals = new Map();
    try {
      for (const item of vault.list(uid)) {
        locals.set(item.id, item);
        if (item.id === slot?.id) continue;
        try {
          const summary = await verify(item.raw);
          rows += line({ ...item, local: item, summary }, true);
        } catch { rows += "<p>이 기기의 기록 하나를 확인할 수 없어요.</p>"; }
      }
      const remote = enabled() ? await api.list(uid) : null;
      if (!visible(box) || api.user()?.uid !== uid) return;
      if (!remote) throw Error("offline");
      for (const item of remote.sort((a,b) => b.synced-a.synced)) {
        const here = item.id === slot?.id ? vault.slot() : locals.get(item.id);
        if (here && here.raw === item.raw) continue;
        if (here && here.revision === item.revision && here.dirty) continue;
        if (item.id === slot?.id) {
          failure = conflict;
          paused = true;
          box.querySelector(".save-controls").innerHTML = controls();
          refresh();
        }
        try {
          const summary = await verify(item.raw);
          rows += line({ ...item, summary }, false);
        } catch { rows += "<p>클라우드 기록 하나를 확인할 수 없어요.</p>"; }
      }
      if (!rows) rows = slot && belongs ? "<p>현재 기기 외에 저장된 기록이 없어요.</p>" : "<p>아직 계정에 저장한 기록이 없어요.</p>";
    } catch (error) { rows += "<p>" + message(error) + "</p>"; }
    if (visible(box)) box.querySelector(".save-list").innerHTML = rows;
    if (belongs) resume();
  }

  return { open, schedule, resume };
})();
