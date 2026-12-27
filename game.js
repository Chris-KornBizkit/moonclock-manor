"use strict";

const $ = selector => document.querySelector(selector);
const board = $("#board");
const popup = $("#popup");
let selected = null;
let undoBoard = null;
let draft = null;
let currentDialog = "";
let toastTimer;
let soundContext;

const icons = {
  letter: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7M3 18l6-6m12 6-6-6"/>',
  mute: '<path d="M2 9h4l5-5v16l-5-5H2zM16 9l6 6m0-6-6 6"/>',
  sound: '<path d="M2 9h4l5-5v16l-5-5H2zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
  settings: '<path d="m10 2-.7 2.3L7 5.5 4.5 5 2.6 8.4l1.8 1.9v3.4l-1.8 1.9L4.5 19l2.5-.5 2.3 1.2L10 22h4l.7-2.3 2.3-1.2 2.5.5 1.9-3.4-1.8-1.9v-3.4l1.8-1.9L19.5 5l-2.5.5-2.3-1.2L14 2z"/><circle cx="12" cy="12" r="3.6"/>',
  book: '<path d="M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2zm0 0v15"/>',
  map: '<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zm6-3v15m8-12v15"/>',
  brush: '<path d="M7 14C9 10 18 2 21 2c1 3-8 13-11 15zM10 17c1 5-5 5-8 4 3-1 0-7 5-7"/>',
  lock: '<rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M7 10V7a5 5 0 0 1 10 0v3" stroke-width="3"/><path d="M12 15v3" stroke="#654127" stroke-width="3"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  check: '<path d="m4 12 5 5L20 6" stroke-width="3"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  undo: '<path d="M4 5v7h7M4 12c4-11 20-8 17 3-1 4-6 6-10 5"/>',
  box: '<path d="M3 9v11h18V9M2 5h20v4H2zm8 8h4"/>',
  hand: '<path d="M9 12V4a2 2 0 0 1 4 0v6-2h2l1 2h2l1 2h2v5l-3 5h-8L3 14c-1-3 2-4 3-2l3 3z" fill="currentColor" stroke="#673723" stroke-width="1.3"/>'
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}
const img = (id, alt = "") => `<img draggable="false" src="assets/${id}.webp" alt="${alt}">`;
const action = (key, label, cls = "primary") => `<button class="${cls}" data-action="${key}">${label}</button>`;
// Preserve focus and decoded icons when a tap hasn't changed the controls.
// Some chapter-specific panels also write to these containers directly.
function updateMarkup(node, html) {
  if (node.lastHTML === html && node.lastRoot === node.firstElementChild) return;
  node.innerHTML = html;
  node.lastHTML = html;
  node.lastRoot = node.firstElementChild;
}
function itemIcon(id, alt = "") {
  const item = items[id];
  return img(item?.family && !id.startsWith("craft") ? "ui/" + id : id, alt);
}

function round(key, symbol, label) {
  return `<button class="round" data-action="${key}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;
}
function play(notes, length = .27, spacing = .085) {
  if (!state.sound || !window.AudioContext) return;
  soundContext ??= new AudioContext();
  if (soundContext.state === "suspended") soundContext.resume();
  notes.forEach((freq, i) => {
    const at = soundContext.currentTime + spacing * i;
    const osc = soundContext.createOscillator();
    const gain = soundContext.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(.065, at + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    osc.connect(gain).connect(soundContext.destination);
    osc.start(at);
    osc.stop(at + length);
  });
}
function toast(message) {
  const box = $("#toast");
  clearTimeout(toastTimer);
  box.textContent = message;
  box.classList.add("on");
  toastTimer = setTimeout(() => box.classList.remove("on"), 2550);
}
function sparkle(target) {
  if (!target || !state.motion) return;
  // Fast consecutive merges can overlap while earlier sparks are still fading.
  const particles = $("#particles");
  if (particles.childElementCount >= 80 || !target.animate) return;
  const r = target.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const spark = document.createElement("i");
    const a = Math.PI * i / 5;
    spark.textContent = "✦";
    spark.style.left = r.left + r.width / 2 + "px";
    spark.style.top = r.top + r.height / 2 + "px";
    particles.appendChild(spark);
    const distance = 38 + Math.random() * 45;
    const animation = spark.animate([
      { transform: "scale(.5)" },
      { transform: `translate(${Math.cos(a)*32}px,${Math.sin(a)*32}px) scale(1.2)`, offset: .45 },
      { transform: `translate(${Math.cos(a)*distance}px,${Math.sin(a)*distance}px) scale(.1)`, opacity: 0 }
    ], { duration: 580 + Math.random()*260 });
    animation.onfinish = animation.oncancel = () => spark.remove();
  }
}

// Scene layers use the same decoration choices in the house, the window and the garden.
function attraction(design = state.design, built = done("deck"), running = done("ride")) {
  const deck = design.deck ? "reddeck" : "sanddeck";
  const cup = running ? (design.cups ? "stars" : "berry") : "cup";
  const cups = [0, 1, 2].map(i =>
    `<span class="teacup c${i}">${img(cup)}</span>`).join("");
  return `<div class="ride ${built ? "built" : "abandoned"} ${running ? "running" : ""}">
    ${built ? img(deck) : ""}${cups}</div>`;
}
function marker(key, label, x, y, symbol = "!") {
  return `<button class="marker" style="left:${x}%;top:${y}%" data-action="${key}" aria-label="${label}" title="${label}"><span>${symbol}</span></button>`;
}
function roomArt() {
  document.body.classList.toggle("hill-room", isHillRoom() || isForestRoom() || isTheatreRoom() || isTideRoom() || isDeepRoom() || isSkyRoom() || isSnowRoom() || !!atlasRoom[state.room]);
  if (atlasRoom[state.room]) return renderWing();
  if (isSnowRoom()) return renderSnowRoom();
  if (isSkyRoom()) return renderSkyRoom();
  if (isDeepRoom()) return renderDeepRoom();
  if (isTideRoom()) return renderTideRoom();
  if (isTheatreRoom()) return renderTheatreRoom();
  if (isForestRoom()) return renderForestRoom();
  if (isHillRoom()) return renderHillRoom();
  if (isEstateMode()) {
    document.body.classList.add("estate-mode");
    return renderEstate();
  }
  document.body.classList.remove("estate-mode", "bench-open", "decorating");
  benchOpen = false;
  closeLiveDecor(true);
  const { room, design, task } = state;
  const art = [];
  const display = done("mail") && (design.card ? room === "post" : room === "parlor");
  if (room === "parlor") {
    const chair = done("seat") ? (design.pattern ? "flower" : "stripe") : "chair";
    art.push('<div class="flame"></div>');
    if (done("door")) {
      art.push(`<button class="open-door" data-action="go-hall" aria-label="회랑으로 나가기">${attraction()}</button>`);
    } else {
      art.push(`<button class="door" data-action="door" aria-label="유리문 살펴보기"></button>`);
    }
    if (done("seat")) art.push(`<div class="tools">${img("toolbox")}</div>`);
    art.push(`<button class="chair ${!done("seat") ? "worn" : design.chair ? "east" : "west"}" data-action="window" aria-label="창가 의자">${img(chair)}</button>`);
    art.push(`<button class="duck" data-action="duck" aria-label="황동 오리">${done("duck") ? img("duck") : ""}</button>`);
    if (task === "seat") art.push(marker("task", "의자 꾸미기", 30, 44));
    if (task === "duck") art.push(marker("task", "황동 오리 고치기", 17, 33));
    if (task === "door") art.push(marker("task", "유리 회랑 열기", 39, 40));
  }
  if (room === "hall") {
    art.push(marker("go-post", "우편 분류소", 26, 53, icon("right")));
    art.push(marker("go-garden", "장미원", 72, 59, icon("right")));
  }
  if (room === "post") {
    if (done("shelf")) art.push(`<div class="post-drawer">${img("mailbox")}</div>`);
    if (done("mail")) art.push(`<div class="stamp">${img("type3")}</div>`);
    if (["shelf","mail","lakeMail"].includes(task)) art.push(marker("task", tasks[task].title, task === "shelf" ? 22 : 59, 51));
  }
  if (room === "garden") {
    art.push(attraction());
    if (done("ride")) art.push(marker("ride", "시승하기", 50, 29, "▶"));
    else if (task === "deck" || task === "ride") art.push(marker("task", tasks[task].title, 50, 29));
  }
  if (display) art.push(`<button class="postcard" data-action="card" aria-label="공방 엽서 읽기">${img("card")}</button>`);
  if (state.lake) art.push(lakeRoom(room));
  const world = $("#world");
  world.className = room;
  world.innerHTML = art.join("");
  $("#roomUI").innerHTML = action("map", icon("map") + rooms[room] + icon("right"), "place")
    + round("design", "brush", "저택 꾸미기")
    + (done("launch") ? round("album", "book", "호수 엽서첩") : "");
}

function drawTools() {
  const number = chapterIndex() + 1;
  const title = chapters[chapterIndex()].title;
  document.title = "달시계 우편국 · " + title;
  const caption = number >= 10 ? atlasBook(number).stops[tasks[state.task].act].place : title;
  $(".chapter").innerHTML = `제${number}장 <span>◆</span> ${caption}`;
  $("#tools").innerHTML = action("journal", icon("book") + `<span>${progress()}</span>`, "journal")
    + round("sound", state.sound ? "sound" : "mute", state.sound ? "소리 끄기" : "소리 켜기")
    + round("settings", "settings", "설정");
}
function currentNeed() {
  const needs = journey.task().needs;
  return needs.find(id => !installed(id) && !owns(id)) ?? needs.find(id => !installed(id)) ?? needs[0];
}

function objective() {
  if (paperCourse.current()) return paperCourse.objective();
  if (atlasEvent()) return atlasObjective();
  if (onSnowEvent()) return snowObjective();
  if (onSkyEvent()) return skyObjective();
  if (onDeepEvent()) return deepObjective();
  if (onTideTask()) return tideObjective();
  if (onShowTask()) return showObjective();
  if (onRailTask()) return railObjective();
  if (atFinale()) return finaleObjective();
  const task = journey.task();
  if (state.task === "album") return voyageObjective();
  const complete = state.task === "ride" && done("ride");
  const id = currentNeed();
  const nearby = state.room === task.room;
  const final = complete ? (state.design.cups ? "stars" : "berry") : id;
  let name = items[id].name;
  let countText = owns(id) || installed(id) ? "1 / 1" : "0 / 1";
  let button = ready() ? task.verb : usesOverlay() ? "작업대 열기" : "만드는 법";
  if (complete) {
    name = "회전 찻잔";
    countText = "개장 완료";
    button = "2장 시작";
  } else if (!nearby) {
    name = rooms[task.room];
    countText = "";
    button = "이동하기";
  } else if (state.abyss?.locker.includes(id) && !owns(id) && !installed(id)) {
    countText = "보관 중";
    button = "창고 열기";
  } else if (isMailTask() && mailStatus() !== "waiting") {
    button = mailStatus() === "arrived" ? "소포 받기" : "발송하기";
    name = "밤기차 우편";
    countText = mailStatus() === "arrived" ? "도착" : "발송 준비";
  } else if (task.needs.some(n => items[n].family && owns(n) && !installed(n)) && !ready()) {
    button = "부품 설치";
  }
  updateMarkup($("#objective"), `
    <button class="quest-icon" data-action="task" aria-label="목표 자세히 보기">${itemIcon(final)}</button>
    <button class="quest-body" data-action="task">
      <strong>${complete ? "창밖의 첫 회전" : task.title}</strong>
      <span>${name} <b class="${ready() || complete ? "ok" : ""}">${countText}</b></span>
    </button>
    ${action("goal", button)}`);
}
function hintText() {
  if (selected !== null) {
    const id = state.board[selected];
    const item = items[id];
    const used = journey.task().needs.includes(id) && !installed(id) && available(state.task);
    return `<strong>${item.name}</strong> ${used ? action("task", "목표에 사용", "inline") : item.next ? "→ " + items[item.next].name : "· 최고 단계"}${action("return",icon("box"),"return")}`;
  }
  if (state.abyss) {
    const hint=workHint7();
    if (hint) return hint;
  }
  if (state.task === "album") return voyageHint();
  if (atlasEvent()) return "작업대를 닫고 여정을 이어 가세요";
  if (onSnowEvent()) return done("frost65")?"주민 의뢰에 필요한 물건을 만들어 보세요":"작업대를 닫고 밤기차 이야기를 이어 가세요";
  if (onSkyEvent()) return done("bloom60")?"창고를 정리하거나 의뢰를 완성하세요":"작업대를 닫고 이야기를 이어 가세요";
  if (onDeepEvent()) return done("deep55")?"자유롭게 합성하거나 의뢰를 완성하세요":"작업대를 닫고 이야기를 계속하세요";
  if (onTideTask()) return state.task==="relight" ? "세 별을 지나도록 유리판을 돌리세요" : "밧줄을 당겨 바다 보석을 건져요";
  if (onShowTask()) return state.task==="cue" ? "감독의 그림자를 보고 소품을 골라요" : "목마를 타고 공연표를 모아 보세요";
  if (onRailTask()) return done("homecoming") ? "꽃 수첩에서 남은 길을 확인하세요" : "책장 위에서 열차가 다닐 길을 골라 보세요";
  if (atFinale()) return state.task === "lights" ? "추억의 짝을 찾아 주세요" : "14호에 앉아 내 저택을 둘러보세요";
  if (done("ride") && !state.lake) return "동쪽 창을 열고 호수로 떠나세요";
  if (tasks[state.task].room !== state.room) return "지도를 열어 다음 장소로 이동하세요";
  if (isMailTask() && mailStatus() === "arrived") return "창구에 소포가 도착했어요";
  if (ready()) return "재료가 다 모였어요! 목표를 눌러 보세요";
  if (!state.board.includes(null)) return "물건을 골라 서랍에 되돌릴 수 있어요";
  const item = items[currentNeed()];
  const pair = item.family && state.board.some(id => id && items[id].family === item.family && items[id].level < item.level && count(id) > 1);
  if (pair) return "같은 물건 두 개를 겹쳐 보세요";
  return item.family ? `<b>${item.family.source}</b>에서 ${item.family.items[0]} 꺼내기` : "목표를 눌러 부품을 확인하세요";
}

function drawBoard(selectionOnly = false) {
  if (!selectionOnly) objective();
  if (usesOverlay()) {
    if (!selectionOnly) updateBenchUI();
    if (!benchOpen) return;
  }

  // Keep the 25 hit targets stable while the player taps and drags.
  if (!board.children.length) {
    board.innerHTML = state.board.map((_,i) => `<button class="slot" data-index="${i}"></button>`).join("");
  }
  const showingTip = !done("seat") && state.board[11] === "cloth1" && state.board[12] === "cloth1" && selected === null;
  state.board.forEach((id, index) => {
    const slot = board.children[index];
    const item = items[id];
    const matching = selected !== null && item?.next && state.board[selected] === id;
    const tip = showingTip && (index === 11 || index === 12);
    const cls = selected === index ? "slot selected" : matching || tip ? "slot matching" : "slot";
    if (slot.className !== cls) slot.className = cls;
    const pressed = String(selected === index);
    if (slot.getAttribute("aria-pressed") !== pressed) slot.setAttribute("aria-pressed",pressed);
    const hand = showingTip && index === 11;
    const content = (id ?? "") + (hand ? "-hand" : "");
    if (slot.dataset.content === content) return;
    slot.dataset.content = content;
    slot.setAttribute("aria-label", (item ? item.name : "빈칸")+" "+(index+1));
    slot.innerHTML = (item ? itemIcon(id) + `<span class="level">${item.level}</span>` : "") +
      (hand ? '<span class="hand">' + icon("hand") + '</span>' : "");
  });
  if (!selectionOnly || !done("seat")) drawDrawers(showingTip);
  const hint = $("#hint");
  updateMarkup(hint, `<div>${hintText()}</div>${undoBoard && selected === null ? round("undo", "undo", "작업 되돌리기") : ""}`);
  const putBack = hint.querySelector(".return");
  if (putBack) putBack.title = putBack.ariaLabel = "서랍에 되돌리기";
}

function drawDrawers(showingTip) {
  const need = items[currentNeed()].family;
  const drawers = showDrawers(need);
  const suggest = !showingTip && need && !ready() && available(state.task);
  const markup = drawers.map(family => {
    const locked = family.needs && !done(family.needs);
    const suggested = !locked && suggest && family === need;
    return `<button data-source="${family.id}" class="drawer ${locked ? "locked" : suggested ? "suggest" : ""}" aria-label="${family.source}${locked ? " 잠김" : ""}">
      ${img(family.icon.startsWith("craft") ? family.icon : "ui/"+family.icon)}${locked ? icon("lock") : ""}<span>${family.source}</span></button>`;
  }).join("");
  updateMarkup($("#drawers"), markup);
}
function render() {
  $("#game").hidden = false;
  document.body.classList.toggle("chapter-four",!!state.forest);
  document.body.classList.toggle("chapter-five",!!state.playhouse);
  document.body.classList.toggle("chapter-six",!!state.tide);
  document.body.classList.toggle("chapter-seven",!!state.abyss);
  document.body.classList.toggle("chapter-eight",!!state.sky);
  document.body.classList.toggle("atlas-open",!!state.voy10);
  document.body.classList.toggle("chapter-nine",!!state.snow);
  document.body.classList.toggle("chapter-three",!!state.hill);
  document.body.classList.toggle("still", !state.motion);
  document.body.classList.toggle("chapter-two", !!state.lake);
  drawTools();
  roomArt();
  sceneCamera.sync();
  drawBoard();
}

function closeDialog() {
  if (currentDialog === "hill-map") mapObserver?.disconnect();
  if (currentDialog==="express9" && state.snow?.run) {
    state.snow.run.paused=true;
    save();objective();
  }
  if (currentDialog==="air-ride" && state.sky?.flight) {
    state.sky.flight.paused=true;
    save(); objective();
  }
  if (currentDialog === "deep-flight" && state.abyss?.run) {
    state.abyss.run.paused=true;
    save(); objective();
  }
  if (currentDialog === "whale-ride" && state.tide?.trip) {
    state.tide.trip.paused = true;
    save();
    objective();
  }
  if (currentDialog === "stage-ride" && state.playhouse?.show) {
    state.playhouse.show.paused = true;
    save();
    objective();
  }
  if (currentDialog === "train-trip" && state.forest?.trip) {
    state.forest.trip.paused = true;
    save();
    objective();
  }
  if (state.forest && ["sky-ride","tickets"].includes(currentDialog) && state.hill.playing) {
    state.hill.playing = false;
    save();
  }
  popup.close();
  currentDialog = "";
  draft = null;
}
function show(id, title, content, footer = "", dismiss = true) {
  if (currentDialog === "hill-map") mapObserver?.disconnect();
  sceneCamera.stop();
  currentDialog = id;
  popup.className = id;
  if(id==="map"||id==="hill-map")content=action("vista",img("ui/moon")+"저택 전경 둘러보기"+icon("right"),"primary small vista-link")+content;
  popup.innerHTML = `<div class="paper inner">
    ${dismiss ? round("close", "close", "닫기") : ""}
    <h2 id="dialogTitle">${title}</h2>
    ${content}${footer ? `<div class="footer">${footer}</div>` : ""}
  </div>`;
  if (!popup.open) popup.showModal();
  popup.scrollTop = 0;
  if (state.voy10 && popup.classList.contains('journal-page')) centerAtlasTab(popup);
}
function taskDialog() {
  if (paperCourse.current()) return paperCourse.open();
  if (atlasEvent()) return openAtlas();
  if (onSnowEvent()) return openSnow();
  if (onSkyEvent()) return openSky();
  if (onDeepEvent()) return openDeep();
  if (onTideTask()) return openTide();
  if (onShowTask()) return openShow();
  if (onRailTask()) return openRail();
  if (atFinale()) return openFinale();
  if (state.task === "album") return resumeSailing();
  if (done("ride") && !state.lake) return lakeIntro();
  const key = state.task;
  const task = journey.task();
  if (state.room !== task.room) {
    return show("goal", task.title, itemIcon(currentNeed()) + `<p>${task.story}</p>`,
      action("go-" + task.room, rooms[task.room] + "으로 이동"));
  }
  if (isMailTask() && mailStatus() !== "waiting") return shipping();
  const rows = task.needs.map(id => {
    const status = installed(id) ? "설치 완료" : owns(id) ? "준비 완료" : "만드는 법";
    const use = owns(id) && !installed(id) && items[id].family && task.needs.length > 1;
    const control = use ? action("install-" + id, "설치", "small primary")
      : !installed(id) && !owns(id) && state.abyss?.locker.includes(id) ? action("locker7","창고 열기","small primary")
      : !owns(id) && !installed(id) ? action("recipe-" + id, status, "small primary") : `<b class="ok">✓ ${status}</b>`;
    return `<div class="item-row">${itemIcon(id)}<strong>${items[id].name}</strong>${control}</div>`;
  }).join("");
  show("goal", task.title, `<p>${task.story}</p>${rows}`,
    ready() ? action("finish", task.verb) : action(usesOverlay() ? "openBench" : "close", usesOverlay() ? "작업대 열기" : "작업대로"));
}
function recipe(id,job) {
  const { family, level, name } = items[id];
  const chain = family.items.slice(0,level).map((label,i) =>
    `<div>${itemIcon(family.id+(i+1))}<span>${label}</span></div>`).join(icon("right"));
  show("recipe", name + " 만드는 법",
    `<p>${family.source}에서 <b>${family.items[0]} ${2**(level-1)}개</b>를 꺼내<br>같은 물건끼리 두 개씩 합쳐 주세요.</p><div class="chain">${chain}</div>`,
    action("source-" + family.id + (job===undefined?"":"-"+job), family.source + " 열기"));
}
function choose(key = "all") {
  if (openLiveDecor(key)) return;
  const editing = key === "all" || key === "lakeside";
  const fields = Object.keys(choices).filter(field => {
    const need = choices[field].need;
    return editing ? done(need) && (key === "lakeside" ? lakeTasks[need] : mansionTasks[need]) : need === key;
  });
  if (!fields.length) return toast("창가 의자를 완성하면 꾸밀 수 있어요.");
  draft ??= { ...state.design };
  const defaultView = key === "lakeside" ? (state.room === "dock" && done("hull") ? "hull" : "salon") : (done("ride") ? "ride" : "seat");
  const focus = editing ? draft.preview ?? defaultView : key;
  let preview = lakePreview(focus, draft);
  if (focus === "seat") preview = `<div class="sample seat pos${draft.chair}">${img(draft.pattern ? "flower" : "stripe")}</div>`;
  if (focus === "deck" || focus === "ride") preview = `<div class="sample garden">${attraction(draft, true, focus === "ride" || done("ride"))}</div>`;
  if (focus === "mail") preview = `<div class="sample ${draft.card ? "post" : "seat"}">${img("card")}</div>`;
  const options = fields.map(field => {
    const {label, values} = choices[field];
    return `<div class="choice"><strong>${label}</strong><div>${values.map((value, i) =>
      `<button data-action="set-${field}-${i}" aria-pressed="${i === draft[field]}">${value}</button>`).join("")}</div></div>`;
  }).join("");
  const title = editing ? "저택 꾸미기" : key === "mail" ? "공방에서 온 엽서" : tasks[key].title;
  const text = key === "mail" ? "<p>“첫 개장을 축하해요. 우리 공방에서도 정원의 불빛이 보여요!”</p>" : "";
  const label = { seat: "의자 놓기", deck: "데크 완성", ride: "개장 손잡이 당기기", mail: "엽서 전시하기", all: "저장하기",
    salon: "다실 완성", hull: "물에 띄우기", launch: "밧줄 풀기", lakeside: "저장하기" };
  const handle = key === "ride" ? img("lever") : "";
  const tabs = editing && done("salon") ? choiceTabs(key) : "";
  show("choice-" + key, title, tabs + preview + text + options, action("apply-" + key, handle + label[key]));
}

function go(room, goal) {
  closeDialog();
  closeBench();
  selected = null;
  visit(room, goal);
  save();
  render();
  if (isEstateMode()) focusEstate(room, true);
  play([330,494]);
}
async function openVista(){
  const crest=$("#vistaLaunch");
  if(crest.hasAttribute("aria-busy")||benchOpen||liveDecorKey)return;
  const before=currentDialog,room=state.room,task=state.task;
  crest.setAttribute("aria-busy","true");
  try{
    await Promise.all([wingFile("vista.css"),wingFile("vista.js")]);
    if(before===currentDialog&&room===state.room&&task===state.task&&!benchOpen&&!liveDecorKey){
      sceneCamera.stop();
      manorView.open();
    }
  }catch{
    if(popup.open)show("vista-error","전경을 열지 못했어요","<p>연결을 확인하고 다시 시도해 주세요.</p>",action("map","지도 목록"));
    else toast("전경을 불러오지 못했어요. 달 문장을 다시 눌러 보세요.");
  }finally{
    crest.removeAttribute("aria-busy");
  }
}
function mapDialog() {
  if (state.hill) return hillMap();
  const locations = Object.entries(rooms).map(([room, name]) => {
    if (atlasRoom[room] || skyRooms.includes(room) || snowRooms.includes(room)) return "";
    if (hillRooms.includes(room) || forestRooms.includes(room) || theatreRooms.includes(room) || tideRooms.includes(room) || deepRooms.includes(room)) return "";
    if (!state.lake && ["tea","dock"].includes(room)) return "";
    const locked = !canVisit(room);
    const label = locked ? icon("lock") : room === state.room ? "현재 위치" : icon("right");
    return `<button data-action="go-${room}" class="destination ${room}"><strong>${name}</strong>${label}</button>`;
  }).join("");
  show("map", "저택 지도", `<div class="locations">${locations}</div>`
    + (done("door") ? "" : "<p>응접실의 유리문을 열면 회랑을 둘러볼 수 있어요.</p>"));
}
function journal(index = chapterIndex()) {
  if (index>=9) return atlasJournal(index+1);
  if (index===8) return snowJournal();
  if (index===7) return skyJournal();
  if (index===6) return deepJournal();
  const entries = chapters[index].goals.map(key =>
    `<button class="entry ${done(key) ? "finished" : ""}" data-action="entry-${key}">
      ${done(key) ? icon("check") : available(key) ? "✦" : icon("lock")}<strong>${tasks[key].title}</strong>${rooms[tasks[key].room]}</button>`).join("");
  const tabs = state.lake ? journalTabs(index) : "";
  let footer = done("mail") ? action("card","공방 엽서 보기") : done("duck") ? action("photo","개장 사진 보기") : "";
  if (done("ride") && !state.lake) footer = action("intro", "2장 시작하기");
  if (index === 1) footer = done("launch") ? action("album","호수 엽서첩") : "";
  if (index === 2) footer = action("hillGuide","복원 안내","secondary small")+action(done("flight")?"replayWheel":"goal",done("flight")?"다시 타기":"현재 목표","primary small");
  if (index === 2 && canStartForest()) footer += action("northPhoto","4장 시작","primary small");
  if (index === 3) footer = action("forestGuide","복원 안내","secondary small")+
    (done("homecoming")?action("gardenBook","꽃 수첩"):action("goal","현재 목표"));
  if (index === 3 && canStartShow()) footer += action("invitation5","5장 시작","primary small");
  if (index === 4) footer = action("showGuide","복원 안내","secondary small")+
    (done("premiere")?action("playbills","공연표 수첩"):action("goal","현재 목표"));
  if (index === 4 && canStartTide()) footer += action("invite6","6장 시작","primary small");
  if (index === 5) footer = action("tideGuide","복원 안내","secondary small")+
    (done("waveRide")?action("jewelBook","바다 보석함"):action("goal","현재 목표"));
  if (index === 5 && canStartDeep()) footer += action("invite7","7장 시작","primary small");
  show("journal-page", "저택 일지", `${tabs}<p>제${index+1}장 · ${chapters[index].title}　<b>${progress(index)}</b></p>${entries}`,footer);
}
function showSettings() {
  const toggles = [["sound", "효과음"], ["motion","움직임 효과"]].map(([key,label]) =>
    `<button class="toggle" data-action="${key}"><strong>${label}</strong><span>${state[key] ? "켜짐" : "꺼짐"}</span></button>`).join("");
  const files = action("account", "<strong>기기와 계정</strong><span>Google 저장 ›</span>", "toggle") + action("transfer", "<strong>저장 파일</strong><span>다른 기기로 옮기기 ›</span>", "toggle");
  show("settings", "설정", toggles + southPass.settings() + files + (state.sur?.letter ? action("evening","<strong>시즌 4</strong><span>여섯 시, 서울역에서 ›</span>","toggle") : "") + (state.road?.message ? action("south","<strong>시즌 3</strong><span>두 개의 열쇠 ›</span>","toggle") : "") + (state.voy100?.welcome >= 0 ? action("road", "<strong>시즌 2</strong><span>뉴욕행, 백 번째 소인 ›</span>", "toggle") : "") + `<p>${saveFailed ? "이 기기에 자동 저장할 수 없어요. 저장 파일을 내려받아 주세요." : "진행 상황은 이 브라우저에 자동 저장됩니다."}</p>`,
    action("reset", "처음부터", "secondary") + action("help","놀이 방법"));
}
function help() {
  show("help","놀이 방법", `<div class="chain">${itemIcon("cloth1")} + ${itemIcon("cloth1")} ${icon("right")} ${itemIcon("cloth2")}</div>
    <p>같은 물건 두 개를 겹치거나 차례로 눌러 한 단계 높은 물건을 만드세요. 아래 서랍을 누르면 재료가 하나씩 나와요.</p>
    <p>물건을 고르고 빈칸을 눌러 옮기거나 상자 버튼으로 서랍에 돌려놓으세요. 되돌리기 버튼으로 마지막 작업을 취소할 수 있어요.</p>
    <p>목표를 눌러 만드는 법을 확인하고 부품을 설치하세요. 지도로 방을 옮기고 붓으로 저택을 다시 꾸밀 수 있어요.</p>
    <p>풍경 위에서 두 손가락을 벌리거나 오므리면 확대·축소돼요. 확대한 뒤 한 손가락으로 끌어 둘러보세요.</p>`,action("close","알겠어요"));
}

function photo() {
  show("photo", "황동 오리의 비밀", `<div class="sample garden old">${attraction(state.design,true,false)}<span class="windup">${img("duck")}</span></div>
    <p>오리가 한 바퀴 돌자 받침 서랍이 열렸어요. 빛바랜 장미원 사진과 공방 앞으로 쓴 봉투가 들어 있네요.</p>
    <div class="item-row">${img("letter")}<strong>공방 봉투</strong>${done("mail") ? "발송 완료" : "일지에 보관 중"}</div>`,action("close","확인"));
}
function finish() {
  if (paperCourse.current()) return paperCourse.open();
  if (!ready() || !available(state.task)) return;
  if (atlasTasks[state.task] && atlasStyles[tasks[state.task].step]) return wingStyle(tasks[state.task],true);
  if (snowTasks[state.task] && snowStyles[tasks[state.task].n]) return snowStyle(tasks[state.task].n,true);
  if (skyTasks[state.task] && skyStyles[tasks[state.task].n]) return skyStyle(tasks[state.task].n,true);
  if (abyssTasks[state.task] && deepStyles[tasks[state.task].n]) return deepStyle(tasks[state.task].n,true);
  if (tideStyles.includes(state.task)) return tideStyle(state.task,true);
  if (theatreStyles.includes(state.task)) return theatreStyle(state.task,true);
  if (forestStyles.includes(state.task)) return forestStyle(state.task,true);
  if (hillStyles.includes(state.task)) return hillStyle(state.task,true);
  if (["seat","deck","ride","salon","hull","launch"].includes(state.task)) return choose(state.task);
  if (isMailTask()) {
    if (mailStatus() !== "waiting") return shipping();
    setMailStatus("stamped");
    for (const id of journey.task().needs) if (items[id].family) install(id);
    selected = undoBoard = null;
    save();
    drawBoard();
    play([196,392]);
    return shipping();
  }
  complete();
}
function complete() {
  const key = state.task;
  selected = undoBoard = null;
  finishTask();
  closeDialog();
  render();
  if (snowTasks[key] && isEstateMode()) focusEstate(state.room,true);
  play([392,494,587,784],.65,.13);
  if (isEstateMode() && taskSpots[key]) {
    triggerEstateRenovation(key);
  } else {
    sparkle($(".quest-icon"));
  }
  const beat = isEstateMode() && state.motion && ["duck", "door", "shelf", "mail", "ride"].includes(key) ? 950 : 0;
  const after = () => {
    if (key === "duck") photo();
    else if (key === "door") show("fork","유리 회랑이 열렸어요",
      `<p>어디부터 손볼까요? 저택을 둘러보며 원하는 구역의 표식을 눌러 보세요.</p>
      <button class="destination post" data-action="go-post">우편 분류소 ${icon("right")}</button>
      <button class="destination garden" data-action="go-garden">장미원 ${icon("right")}</button>`);
    else if (key === "shelf") show("shelf","정비 기록을 찾았어요",
      img("bearing") + "<p>회전판의 중심 베어링이 빠져 있어요. 새로 열린 활자 서랍에서 역명을 맞춰 공방에 주문서를 보내세요.</p>",action("close","활자 살펴보기"));
    else if (key === "mail") choose("mail");
    else if (key === "ride") rideDialog(true);
    else if (lakeTasks[key]) lakeFinished(key);
    else if (hillTasks[key]) hillFinished(key);
    else if (forestTasks[key]) forestFinished(key);
    else if (theatreTasks[key]) theatreFinished(key);
    else if (tideTasks[key]) tideFinished(key);
    else if (abyssTasks[key]) deepFinished(tasks[key]);
    else if (skyTasks[key]) skyFinished(tasks[key]);
    else if (atlasTasks[key]) atlasFinished(tasks[key]);
    else if (snowTasks[key]) snowFinished(tasks[key]);
    else toast(tasks[key].finish ?? "원형 데크를 완성했어요!");
  };
  if (beat) {
    const game = state, next = state.task;
    setTimeout(() => {
      if (game === state && state.task === next && !popup.open && !liveDecorKey && !benchOpen) after();
    }, beat);
  }
  else after();
}

function isMailTask(key=state.task) {
  return ["mail","lakeMail","bellMail","pineMail","stageMail","tideMail"].includes(key);
}
function mailStatus() {
  return state[chapters[chapterIndex()].store]?.mail ?? state.shipment;
}
function setMailStatus(value) {
  const chapter=state[chapters[chapterIndex()].store];
  if (chapter) chapter.mail=value;
  else state.shipment=value;
}
let deliveryTimer;
function shipping() {
  const station = state.tide ? "밀물역" : state.playhouse ? "가면역" : state.forest ? "솔방울역" : state.hill ? "종소리역" : state.lake ? "호수역" : "공방 역";
  if (mailStatus() === "stamped") {
    show("stamped", station + "으로", `<div class="dispatch">${img(state.tide ? "chart6" : state.playhouse ? "scriptroll" : state.forest ? "tracing" : state.hill ? "score3" : state.lake ? "print" : "letter")}${img("lever")}</div><p>소인을 찍었어요. 손잡이를 당기면 오늘의 마지막 밤기차가 출발합니다.</p>`, action("dispatch", "발송 손잡이 당기기"));
  } else if (mailStatus() === "travelling") {
    show("train", "밤기차가 달려갑니다", `<div class="railway">${img("train")}</div><p>저택 승강장　↔　${station}</p>`,action("arrive","도착 장면으로","secondary"),false);
    clearTimeout(deliveryTimer);
    deliveryTimer = setTimeout(arrive, state.motion ? 4400 : 400);
  } else if (mailStatus() === "arrived") {
    show("parcel",state.lake ? "철도 우편국의 소포" : "공방에서 온 소포", img("parcel") + "<p>기다리던 소포가 발송 창구에 도착했어요.</p>", action("collect","소포 열기"));
  }
}
function arrive() {
  clearTimeout(deliveryTimer);
  if (mailStatus() !== "travelling") return;
  setMailStatus("arrived");
  save();
  objective();
  play([659,784,988]);
  shipping();
}
function windowView() {
  if (!done("seat")) return taskDialog();
  if (done("flight")) return hillOutlook("parlor");
  const text = done("ride") ? "내 창가에서 바라보는 첫 회전이에요." : done("deck") ? "찻잔들이 첫 손님을 기다리고 있어요." : "분홍 장미 사이로 낡은 찻잔 세 개가 보여요.";
  show("look","창가에 앉아", `<div class="sample garden view">${attraction()}</div><p>${text}</p>`,
    (done("door") ? action("go-garden","장미원으로") : "") + action("close","일어나기","secondary"));
}
function rideDialog(first = false) {
  const seats = [1,2,3].map(i => `<button data-action="sit-${i}">${img(state.design.cups ? "stars" : "berry")}${i}번 찻잔</button>`).join("");
  show("ride-choice",first ? "회전 찻잔 개장!" : "회전 찻잔 시승", `<div class="sample garden">${attraction()}</div><p>${first ? "제1장 · 창밖의 첫 회전<br>" : ""}어느 찻잔에 앉을까요?</p><div class="seats">${seats}</div>`, state.lake ? "" : action("intro", "제2장 · 동쪽 창 열어 보기"));
}
function sit(n) {
  play([392,494,587,784,659,587,784],.6,.24);
  show("riding", n + "번 찻잔에서", `<div class="sample mansion" style="--delay:-${n*2}s"><div class="rim ${state.design.cups ? "blue" : ""}"></div></div>
    <p>한 바퀴 돌 때마다 불이 켜진 응접실이 눈에 들어와요. 이번엔 내 의자에 앉아 정원을 바라볼까요?</p>`,
    action("go-garden","내리기","secondary") + action("home","창가에 앉기"));
}

function take(id) {
  const source = familyById.get(id);
  if (!source) return;
  if (source.needs && !done(source.needs)) {
    return toast("‘" + tasks[source.needs].title + "’ 목표를 마치면 열려요.");
  }
  const empty = state.board.indexOf(null);
  if (empty === -1) return toast(state.abyss?"작업판이 가득 찼어요. 왼쪽 위 창고에 보관하세요.":"빈칸이 없어요. 합치거나 물건을 골라 서랍에 돌려놓으세요.");
  undoBoard = state.board.slice();
  state.board[empty] = id + "1";
  selected = null;
  save();
  drawBoard();
  board.children[empty].classList.add("pop");
  play([330,440],.12,.035);
}

function move(from,to) {
  const id = state.board[from];
  if (from === to || !id) return;
  undoBoard = state.board.slice();
  const merged = combine(from, to);
  selected = null;
  save();
  drawBoard();
  if (merged) {
    const target = board.children[to];
    target.classList.add("pop");
    sparkle(target);
    const item = state.board[to];
    play([523,659,784,1047].slice(0,items[item].level),.35);
    if (journey.task().needs.includes(item) && !installed(item) && available(state.task)) toast(items[item].name + " 완성!");
  } else play([330],.13);
}

function selectSlot(index) {
  if (selected !== null && selected !== index) return move(selected,index);
  selected = selected === index || !state.board[index] ? null : index;
  drawBoard(true);
  board.children[index].focus({preventScroll:true});
}

let drag = null;
board.addEventListener("pointerdown", event => {
  const slot = event.target.closest(".slot");
  if (!slot || event.button !== 0 || !event.isPrimary) return;
  board.setPointerCapture(event.pointerId);
  drag = { index: Number(slot.dataset.index), x: event.clientX, y: event.clientY, slot, pointer: event.pointerId };
});
board.addEventListener("pointermove", event => {
  if (!drag || drag.pointer !== event.pointerId || !state.board[drag.index]) return;
  if (!drag.ghost) {
    if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y) < 7) return;
    drag.ghost = drag.slot.querySelector("img").cloneNode();
    drag.ghost.className = "ghost";
    drag.ghost.style.width = drag.slot.offsetWidth * .85 + "px";
    document.body.append(drag.ghost);
    drag.slot.classList.add("lifting");
  }
  drag.ghost.style.left = event.clientX + "px";
  drag.ghost.style.top = event.clientY + "px";
  const target = document.elementFromPoint(event.clientX,event.clientY)?.closest(".slot");
  $(".over")?.classList.remove("over");
  target?.classList.add("over");
});

function endDrag(event) {
  if (!drag || drag.pointer !== event.pointerId) return;
  const { index, slot, ghost } = drag;
  drag = null;
  slot.classList.remove("lifting");
  $(".over")?.classList.remove("over");
  ghost?.remove();
  if (event.type !== "pointerup") return;
  if (!ghost) return selectSlot(index);
  const target = document.elementFromPoint(event.clientX,event.clientY)?.closest(".slot");
  if (target) move(index, Number(target.dataset.index));
}
for (const name of ["pointerup","pointercancel","lostpointercapture"]) board.addEventListener(name,endDrag);
board.addEventListener("click", event => {
  const slot = event.target.closest(".slot");
  if (slot && event.detail === 0) selectSlot(Number(slot.dataset.index));
});

let loadingRoad = false;
async function openRoad() {
  if (loadingRoad || loadingSur || loadingEve || !(state.voy100?.welcome >= 0)) return;
  loadingRoad = true;
  try {
    await Promise.all(["road-model.js","road-story.js","road.css"].map(wingFile));
    await wingFile("road.js");
    if (!(state.voy100?.welcome >= 0)) return;
    closeDialog();
    sceneCamera.stop();
    roadView.open();
  } catch {
    show("coast-error", "노선표를 펼치지 못했어요", "<p>연결을 확인해 주세요. 저택의 기록은 그대로예요.</p>",
      action("close","저택으로","secondary") + action("road","다시 시도"));
  } finally {
    loadingRoad = false;
  }
}

let loadingSur=false;
async function openSur(beforeOpen,onError) {
  if(loadingRoad || loadingSur || loadingEve || !state.road?.message || document.getElementById("sur")) return;
  const fromRoad=document.getElementById("road");
  loadingSur=true;
  try {
    await Promise.all(["sur-model.js","sur-story.js","sur-camera.js","sur.css"].map(wingFile));
    await wingFile("sur.js");
    if(!state.road?.message || (fromRoad && !fromRoad.isConnected))return;
    if(beforeOpen)beforeOpen();
    closeDialog();
    sceneCamera.stop();
    surView.open();
  } catch {
    if(onError && document.getElementById("road")) onError("멕시코행 봉투를 불러오지 못했어요. 다시 눌러 주세요.");
    else show("sur-error","멕시코행 봉투를 열지 못했어요","<p>연결을 확인한 뒤 다시 열어 주세요.</p>",action("close","닫기","secondary")+action("south","다시 시도"));
  } finally {loadingSur=false;}
}

let loadingEve = false;
async function openEvening(beforeOpen, onError) {
  if (loadingEve || loadingRoad || loadingSur || !state.sur?.letter || document.getElementById("eve")) return;
  const origin = document.getElementById("sur");
  const owner = state;
  loadingEve = true;
  try {
    await Promise.all(["eve-model.js", "eve-data.js", "sur-camera.js", "sur.css"].map(wingFile));
    await Promise.all([wingFile("eve.css"), wingFile("eve.js")]);
    if (state !== owner || !state.sur?.letter || (origin && !origin.isConnected)) return;
    beforeOpen?.();
    closeDialog();
    sceneCamera.stop();
    eveView.open();
  } catch {
    if (onError && origin?.isConnected) onError("타히티로 가는 우편을 열지 못했어요. 다시 눌러 주세요.");
    else show("eve-error", "첫 초대장을 열지 못했어요", "<p>여행 기록은 그대로예요. 연결을 확인해 주세요.</p>",
      action("close","저택으로","secondary") + action("evening","다시 시도"));
  } finally {
    loadingEve = false;
  }
}

const commands = {
  southOffer:southPass.offer, southStart:()=>southPass.start(), southBackup:southPass.download,
  paper12: paperCourse.open,
  evening: () => openEvening(),
  south:()=>openSur(),
  road: openRoad,
  sceneFit:()=>sceneCamera.reset(),
  vista:openVista,
  ...deepCommands,
  ...skyCommands,
  ...snowCommands,
  ...expressCommands,
  ...airCommands,
  ...trialCommands,
  ...tideCommands,
  ...theatreCommands,
  ...forestCommands,
  ...hillCommands,
  ...transferCommands,
  ...lakeCommands,
  ...estateCommands,
  goal() {
    if (paperCourse.current()) return paperCourse.open();
    if (atlasEvent()) return openAtlas();
    if (onSnowEvent()) return openSnow();
    if (onSkyEvent()) return openSky();
    if (onDeepEvent()) return openDeep();
    if (onTideTask()) return openTide();
    if (onShowTask()) return openShow();
    if (onRailTask()) return openRail();
    if (atFinale()) return openFinale();
    if (currentDialog === "journal-page") closeDialog();
    const task = journey.task();
    if (state.task === "album" || (done("ride") && !state.lake)) return taskDialog();
    if (task.room !== state.room) return go(task.room,state.forest?state.task:undefined);
    if (state.abyss?.locker.includes(currentNeed()) && !ready()) return locker7();
    if (ready() || task.needs.some(id => items[id].family && owns(id) && !installed(id))) return taskDialog();
    if (usesOverlay()) return openBench();
    recipe(currentNeed());
  },
  task: taskDialog, finish, photo, map: mapDialog, settings: showSettings, journal, help,
  close: closeDialog, design: () => choose(isEstateMode() ? "all" : done("salon") ? "lakeside" : "all"), card: () => choose("mail"), window: windowView,
  home() { go("parlor"); windowView(); },
  duck() {
    if (done("launch")) return horn();
    if (done("ride") && !state.lake) return lakeIntro();
    if (done("duck")) photo();
    else if (done("seat")) taskDialog();
    else toast("창가 의자를 꾸민 다음 오리를 고칠 수 있어요.");
  },
  door() {
    if (done("duck")) taskDialog();
    else toast("벽난로 위 황동 오리에게 비밀이 있어요.");
  },
  undo() {
    if (!undoBoard) return;
    state.board = undoBoard;
    undoBoard = selected = null;
    save();
    drawBoard();
  },
  return() {
    const index = selected;
    if (index === null) return;
    show("putback","서랍에 되돌리기",itemIcon(state.board[index]) + "<p>이 물건을 작업판에서 치울까요? 처음 재료는 서랍에서 다시 꺼낼 수 있어요.</p>",action("close","취소","secondary")+action("confirmReturn","되돌리기"));
  },
  confirmReturn() {
    undoBoard = state.board.slice();
    state.board[selected] = null;
    selected = null;
    save();
    closeDialog();
    drawBoard();
  },
  dispatch() {
    if (mailStatus() !== "stamped") return;
    setMailStatus("travelling");
    save();
    play([440,554,659,880],.65,.19);
    shipping();
  },
  arrive,
  collect() {
    if (mailStatus() !== "arrived") return;
    if (state.task === "tideMail") return show("package","밀물역의 마지막 소포",`<div class="dispatch">${img("chart6")}${img("wheel6")}</div><p>“종이 세 번 울리기 전에, 고래의 등을 타고 밤하늘을 올려다보렴.”<br>달고래의 조타륜을 부두에 맡겨 둘게요.</p>`,action("receive","조타륜 받기"),false);
    if (state.task === "stageMail") return show("package","가면역 공작소의 답장",`<div class="dispatch">${img("crank")}${img("organ")}</div><p>“세 자리가 번갈아 뛰도록 캠을 셋 달았어요.”<br>캠축은 무대로, 손풍금은 별채로 옮겨 둘게요.</p>`,action("receive","부품 받기"),false);
    if (state.task === "pineMail") return show("package","솔방울역에서 온 소포",`<div class="dispatch">${img("trolley")}${img("lever")}${img("lever")}</div><p>“작은 손잡이를 돌려 보렴. 숲속의 큰 선로가 따라 움직일 거야.”<br>걸이바퀴는 나무집역에, 손잡이 둘은 서재에 둘게요.</p>`,action("receive","부품 받기"),false);
    if (state.task === "bellMail") return show("package","종소리역에서 온 소포",`<div class="dispatch">${img("axle")}${img("barrel")}</div><p>“일곱 음을 찾거든 맞은편 자리를 살펴보세요.”<br>주축은 언덕으로, 원통은 2층으로 옮겨 둘게요.</p>`,action("receive","주축과 원통 받기"),false);
    if (state.lake) return show("package","호수역에서 온 답장",`<div class="dispatch">${img("slide")}${img("print")}</div><p>“그림의 나머지 반은 호수가 가지고 있단다.”<br>환등기용 그림 원판과 빈 엽서가 들어 있어요.</p>`,action("receive","원판과 엽서 받기"),false);
    show("package","소포를 열었어요",`<div class="dispatch">${img("bearing")}${img("card")}</div><p>중심 베어링과 개장 축하 엽서가 들어 있어요.</p>`,action("receive","부품 받기"),false);
  },
  receive() { if (mailStatus() === "arrived") complete(); },
  reset() {
    show("reset","처음부터 시작할까요?","<p>로그인 중이면 새 게임이 같은 계정의 모든 기기에 적용돼요. 이전 기록은 설정의 기기와 계정에서 복원할 수 있어요.</p>",action("close","취소","secondary")+action("restart","새로 시작"));
  },
  restart() {
    try {
      if (deviceSaves.replace(JSON.stringify(newChapter()))) return location.reload();
    } catch {
      return show("restore-error", "기록을 보관할 수 없어요", "<p>현재 기록을 유지했어요. 다른 탭을 닫고 저장 공간을 확인한 뒤 새로고침해 주세요.</p>");
    }
    unreadableSave = null;
    state = newChapter();
    selected = undoBoard = null;
    lastNeed = helping7 = null;
    cam.initialized = false;
    closeBench();
    closeLiveDecor(true);
    save();
    closeDialog();
    $("#world").replaceChildren();
    titleScreen();
  }
};

function run(command) {
  if (unreadableSave !== null && ["first","intro","beginLake"].includes(command)) return showRecovery();
  if (commands[command]) return commands[command]();
  const [kind, key, value] = command.split("-");
  if (state.snow && atlasAction(kind,key,value)) return;
  if (state.snow && (snowAction(kind,key,value) || expressAction(kind,key))) return;
  if (state.sky && (skyAction(kind,key,value) || airAction(kind,key,value))) return;
  if (state.abyss && (deepAction(kind,key,value) || trialAction(kind,key))) return;
  if (state.tide && tideAction(kind,key,value)) return;
  if (state.playhouse && theatreAction(kind,key,value)) return;
  if (state.forest && forestAction(kind,key,value)) return;
  if (state.hill && hillAction(kind,key,value)) return;
  if (handleEstateCommand(kind, key, value)) return;
  switch (kind) {
    case "go":
      if (!canVisit(key)) {
        if (key === "dock") show("locked","선착장","<p>다실을 꾸미면 수국 산책길이 열려요.</p>",action("go-tea","다실로"));
        return;
      }
      if (key === "dock" && !done("pier") && state.room !== "dock") return pathToPier();
      return go(key);
    case "recipe": return recipe(key);
    case "sit": return sit(key);
    case "book": return journal(Number(key));
    case "entry":
      if (key==="frost65" && done(key)) return openSnow();
      if (key==="bloom60" && done(key)) return openSky();
      if (key === "deep55" && done(key)) return openDeep();
      if (key === "waveRide" && done(key)) return openTide();
      if (key === "premiere" && done(key)) return openShow();
      if (key === "album" && done("launch")) return resumeSailing();
      if (key === "flight" && done("flight")) return openFinale();
      if (key === "homecoming" && done(key)) return openRail();
      if (done(key)) return go(tasks[key].room);
      if (available(key)) {
        go(tasks[key].room,key);
        return taskDialog();
      }
      return show("locked",tasks[key].title,`<p>먼저 ‘${tasks[key].unlocks.filter(task => !done(task)).map(task => tasks[task].title).join("’, ‘")}’ 목표를 마쳐 주세요.</p>`,action("journal","일지로"));
    case "source":
      closeDialog();
      if (state.lake) {
        lastNeed = items[currentNeed()].family;
        state.lake.drawer = drawerFor(key);
      }
      if (state.abyss && value !== undefined) helping7=Number(value);
      if (usesOverlay()) openBench();
      return take(key);
    case "install":
      install(key);
      selected = undoBoard = null;
      save();
      drawBoard();
      play([392,659]);
      return taskDialog();
    case "set":
      draft[key] = Number(value);
      draft.preview = choices[key].need;
      return choose(currentDialog.slice(7));
    case "apply":
      delete draft.preview;
      state.design = draft;
      if (!["all","lakeside","mail"].includes(key)) return complete();
      closeDialog();
      save();
      render();
      play([523,659,784]);
      return toast(key === "mail" ? "엽서를 전시했어요." : "저택을 새로 꾸몄어요.");
    case "sound":
    case "motion":
      state[kind] = !state[kind];
      save();
      drawTools();
      document.body.classList.toggle("still", !state.motion);
      if (popup.open) showSettings();
      if (kind === "sound") play([523,659]);
      break;
  }
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action], [data-source]");
  if (!button) return;
  if (button.dataset.source) take(button.dataset.source);
  if (button.dataset.action) run(button.dataset.action);
});
popup.addEventListener("cancel", event => {
  event.preventDefault();
  if (currentDialog !== "train") closeDialog();
});
popup.addEventListener("click", event => {
  if (event.target === popup && currentDialog !== "train") closeDialog();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !popup.open && !$("#road") && !$("#sur") && !$("#eve") && !$("#panorama")) {
    if (liveDecorKey === "all") return closeLiveDecor(true);
    if (benchOpen) return closeBench();
    selected = null;
    drawBoard();
  }
});
$("#motes").innerHTML = Array.from({length:28},(_,i) =>
  `<i style="left:${(i*47)%100}%;top:${(i*31)%89+7}%;animation-delay:-${i*.7}s"></i>`).join("");
let gameStarted = false;
async function startGame() {
  const loaded = await loadChapter();
  if (loaded && deviceSaves.slot()) {
    // Prefer the last server save before the scene opens. If the network is
    // slow, play the local copy and let the normal conflict checks reconcile it.
    let waiting = true;
    const loading = document.createElement("div");
    loading.className = "save-startup";
    loading.setAttribute("role", "status");
    loading.textContent = "마지막 여행을 확인하고 있어요…";
    document.body.append(loading);
    const ready = wingFile("cloud-saves.js").then(() => cloudSaves.resume(raw => {
      if (!waiting) return false;
      state = JSON.parse(raw);
      return true;
    })).catch(() => {});
    await Promise.race([ready, new Promise(resolve => setTimeout(resolve, 4500))]);
    waiting = false;
    loading.remove();
  }
  if (!loaded) {
    titleScreen();
    if (loaded === null) wingLoadError(true);
    else if (unreadableSave !== null) showRecovery();
  } else {
    render();
    if (state.eve?.active) await openEvening();
    else if (state.sur?.active) await openSur();
    else if (state.road?.active) await openRoad();
    else if (isMailTask() && ["travelling","arrived"].includes(mailStatus())) shipping();
    else if (state.lake?.voyage) resumeSailing();
    else if (state.hill?.playing) openFinale();
    else if (state.forest?.trip && !state.forest.trip.paused) trainTrip();
    else if (state.playhouse?.show && !state.playhouse.show.paused) stageRide();
    else if (state.tide?.trip && !state.tide.trip.paused) whaleRide();
    else if (state.abyss?.run && !state.abyss.run.paused) flightView();
    else if (state.sky?.flight && !state.sky.flight.paused) balloonRide();
    else if (state.snow?.run && !state.snow.run.paused) expressView();
  }
  if (saveFailed) toast("이 브라우저에서 저장 공간을 사용할 수 없어요.");
  if (deviceSaves.slot()?.conflict) {
    const notice = document.createElement("div");
    notice.className = "save-notice";
    notice.setAttribute("role", "status");
    notice.textContent = "두 기기에서 따로 진행했어요. 이 기기 기록은 설정 › 기기와 계정 › 기존 기록 보관함에 남겼어요.";
    (document.querySelector("dialog[open]") || document.body).append(notice);
    setTimeout(() => notice.remove(), 8500);
  }
  await southPass.onLoad();
  gameStarted = true;
  if (typeof cloudSaves !== "undefined") cloudSaves.review();
}
startGame();
