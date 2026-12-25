"use strict";

/* Unified Merge-Mansion-style Chapter 1 Cutaway Estate, Camera, VFX & Live Decorating */

const ESTATE_W = 1344;
const ESTATE_H = 756;
const estateRooms = ["parlor", "hall", "post", "garden"];

// Camera focus presets (x, y in 0..1 estate coordinates, zoom relative to cover scale)
const estateViews = {
  overview: { x: 0.50, y: 0.50, zoom: 0 }, // 0 = auto fit full manor width cleanly
  parlor:   { x: 0.27, y: 0.49, zoom: 1.46 },
  seat:     { x: 0.27, y: 0.53, zoom: 1.56 },
  duck:     { x: 0.25, y: 0.44, zoom: 1.66 },
  door:     { x: 0.44, y: 0.47, zoom: 1.54 },
  hall:     { x: 0.49, y: 0.44, zoom: 1.48 },
  post:     { x: 0.77, y: 0.35, zoom: 1.66 },
  shelf:    { x: 0.75, y: 0.35, zoom: 1.72 },
  mail:     { x: 0.79, y: 0.37, zoom: 1.76 },
  garden:   { x: 0.69, y: 0.72, zoom: 1.54 },
  deck:     { x: 0.71, y: 0.74, zoom: 1.60 },
  ride:     { x: 0.71, y: 0.73, zoom: 1.60 }
};

// Pin & VFX anchor coordinates on the 1344x756 estate canvas (%)
const taskSpots = {
  stairs:   { x: 49, y: 41, label: "나선 계단" },
  bellMail: { x: 80.8, y: 38, label: "종소리역 우편" },
  pineMail: { x: 80.8, y: 38, label: "솔방울역 우편" },
  seat:     { x: 26.2, y: 55.5, label: "창가 의자" },
  duck:     { x: 19.2, y: 43.0, label: "황동 오리" },
  door:     { x: 38.2, y: 44.5, label: "유리문" },
  shelf:    { x: 71.8, y: 31.5, label: "분류 선반" },
  mail:     { x: 80.8, y: 38.0, label: "밤우편 발송" },
  lakeMail: { x: 80.8, y: 38.0, label: "호수역 우편" },
  deck:     { x: 71.8, y: 71.0, label: "원형 데크" },
  ride:     { x: 71.8, y: 69.0, label: "회전 찻잔" }
};

// SVG polygon masks in exact 1344x756 pixel space for crisp feathered Before -> After restoration
const estateMaskSVG = `<svg class="estate-masks" aria-hidden="true" width="1344" height="756" viewBox="0 0 1344 756">
  <defs>
    <filter id="softMask" filterUnits="userSpaceOnUse" x="-40" y="-40" width="1424" height="836">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
    <mask id="mask-seat" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="1344" height="756">
      <rect width="1344" height="756" fill="black"/>
      <polygon points="48,378 320,362 325,212 420,204 424,438 600,515 330,665 60,530" fill="white" filter="url(#softMask)"/>
    </mask>
    <mask id="mask-duck" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="1344" height="756">
      <rect width="1344" height="756" fill="black"/>
      <polygon points="28,235 404,166 410,392 40,408" fill="white" filter="url(#softMask)"/>
    </mask>
    <mask id="mask-door" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="1344" height="756">
      <rect width="1344" height="756" fill="black"/>
      <polygon points="410,212 552,174 834,136 914,190 914,424 860,530 686,544 600,506 410,446" fill="white" filter="url(#softMask)"/>
    </mask>
    <mask id="mask-shelf" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="1344" height="756">
      <rect width="1344" height="756" fill="black"/>
      <polygon points="780,68 1075,68 1088,295 1170,302 1170,408 920,400 874,196" fill="white" filter="url(#softMask)"/>
    </mask>
    <mask id="mask-mail" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="1344" height="756">
      <rect width="1344" height="756" fill="black"/>
      <polygon points="1035,68 1296,114 1276,408 1035,408" fill="white" filter="url(#softMask)"/>
    </mask>
    <mask id="mask-deck" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="1344" height="756">
      <rect width="1344" height="756" fill="black"/>
      <polygon points="550,468 1344,378 1344,756 336,756 550,530" fill="white" filter="url(#softMask)"/>
      <polygon points="0,575 430,605 430,756 0,756" fill="white" filter="url(#softMask)"/>
    </mask>
  </defs>
</svg>`;

const cam = {
  x: 0.26,
  y: 0.56,
  zoom: 1.55,
  initialized: false,
  panning: false,
  pointerId: null,
  startX: 0,
  startY: 0,
  originX: 0,
  originY: 0,
  moved: false
};

let benchOpen = false;
let liveDecorKey = null;
let liveDecorFocus = null;
let justRevealedZone = null;
let justPoppedProp = null;

let activeWingFocus = "parlor";

function isEstateMode() {
  return estateRooms.includes(state.room);
}

function getBaseScale() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return Math.max(vw / ESTATE_W, vh / ESTATE_H);
}

function getFitZoom() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const contain = Math.min(vw / ESTATE_W, vh / ESTATE_H);
  return Math.min(1, contain / getBaseScale());
}

function clampCamera(vh) {
  const vw = window.innerWidth;
  const minZoom = getFitZoom();
  const maxZoom = 2.35;
  cam.zoom = Math.min(maxZoom, Math.max(minZoom, cam.zoom));
  const scale = getBaseScale() * cam.zoom;
  const halfW = (vw / 2) / (ESTATE_W * scale);
  const halfH = (vh / 2) / (ESTATE_H * scale);
  cam.x = halfW >= 0.5 ? 0.5 : Math.min(1 - halfW, Math.max(halfW, cam.x));
  cam.y = halfH >= 0.5 ? 0.5 : Math.min(1 - halfH, Math.max(halfH, cam.y));
}

function updateWingBarState() {
  const bar = $(".wing-bar");
  if (!bar) return;
  const isOverview = cam.zoom <= getFitZoom() + 0.08;
  const current = isOverview ? "overview" : activeWingFocus;
  for (const btn of bar.querySelectorAll("button")) {
    const id = btn.dataset.action?.slice(6);
    btn.setAttribute("aria-pressed", String(id === current));
  }
}

function applyCamera(glide = false) {
  const stage = $(".estate-stage");
  if (!stage) return;
  const vw = window.innerWidth;
  const bar = $("#decorBar");
  const vh = liveDecorKey && !bar.hidden && vw <= window.innerHeight
    ? bar.offsetTop + 56 : window.innerHeight;
  clampCamera(vh);
  const scale = getBaseScale() * cam.zoom;
  const tx = vw / 2 - cam.x * ESTATE_W * scale;
  const ty = vh / 2 - cam.y * ESTATE_H * scale;
  stage.classList.toggle("gliding", glide && state.motion);
  stage.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
  updateWingBarState();
}

function focusEstate(preset, glide = true) {
  const key = typeof preset === "string" ? preset : null;
  const view = key ? (estateViews[key] ?? estateViews.overview) : preset;
  if (key === "overview") activeWingFocus = "overview";
  else if (estateRooms.includes(key)) activeWingFocus = key;
  else if (key && tasks[key]) activeWingFocus = tasks[key].room;
  cam.x = view.x;
  cam.y = view.y;
  cam.zoom = view.zoom === 0 ? getFitZoom() : view.zoom;
  cam.initialized = true;
  applyCamera(glide);
}

function ensureEstateDOM() {
  const world = $("#world");
  if (!world.querySelector(".estate-stage")) {
    world.className = "estate-world";
    world.innerHTML = `${estateMaskSVG}
      <div class="estate-stage">
        <div class="estate-base"></div>
        <div class="estate-zone z-seat" data-zone="seat"></div>
        <div class="estate-zone z-duck" data-zone="duck"></div>
        <div class="estate-zone z-door" data-zone="door"></div>
        <div class="estate-zone z-shelf" data-zone="shelf"></div>
        <div class="estate-zone z-mail" data-zone="mail"></div>
        <div class="estate-zone z-deck" data-zone="deck"></div>
        <div class="estate-zone z-ride" data-zone="ride"></div>
        <div class="estate-props"></div>
        <div class="estate-vfx"></div>
      </div>`;
  }
}

function activeDesign() {
  return liveDecorKey && draft ? draft : state.design;
}

function renderEstate() {
  ensureEstateDOM();
  const design = activeDesign();
  const previewSeat = done("seat") || liveDecorKey === "seat";
  const previewDeck = done("deck") || liveDecorKey === "deck" || liveDecorKey === "ride";
  const previewRide = done("ride") || liveDecorKey === "ride";
  const previewMail = done("mail") || liveDecorKey === "mail";

  const zoneFlags = {
    seat: previewSeat,
    duck: done("duck"),
    door: done("door"),
    shelf: done("shelf"),
    mail: previewMail,
    deck: previewDeck,
    ride: previewRide
  };

  for (const [zone, active] of Object.entries(zoneFlags)) {
    const el = $(`.estate-zone[data-zone="${zone}"]`);
    if (!el) continue;
    el.classList.toggle("on", !!active);
    if (justRevealedZone === zone) {
      el.classList.remove("revealing");
      void el.offsetWidth;
      el.classList.add("revealing");
    }
  }
  justRevealedZone = null;

  const props = [];

  // 1. Parlor hearth glow
  if (previewSeat) props.push('<div class="ep-flame"></div>');

  // 2. Parlor interactive armchair (worn -> striped/flower, west/east)
  const chairImg = previewSeat ? (design.pattern ? "flower" : "stripe") : "chair";
  const chairPos = !previewSeat ? "worn" : design.chair ? "east" : "west";
  const chairPop = justPoppedProp === "chair" ? " ep-pop" : "";
  props.push(`<button class="ep-chair ${chairPos}${chairPop}" data-action="window" aria-label="창가 의자">${img(chairImg)}</button>`);

  // 3. Carpenter's toolbox revealed once armchair is moved
  if (done("seat")) {
    const toolPop = justPoppedProp === "tools" ? " ep-pop" : "";
    props.push(`<div class="ep-tools${toolPop}">${img("toolbox")}</div>`);
  }

  // 4. Brass wind-up duck on fireplace mantle
  const duckPop = justPoppedProp === "duck" ? " ep-pop" : "";
  props.push(`<button class="ep-duck ${done("duck") ? "lit" : ""}${duckPop}" data-action="duck" aria-label="황동 오리">${done("duck") ? img("duck") : ""}</button>`);

  // 5. French glass doors click target
  props.push(`<button class="ep-door" data-action="${done("door") ? "focus-hall" : "door"}" aria-label="유리 회랑 문"></button>`);

  // 6. Post Office sorting drawer & postal stamp
  if (done("shelf")) {
    const boxPop = justPoppedProp === "shelf" ? " ep-pop" : "";
    props.push(`<div class="ep-mailbox${boxPop}">${img("mailbox")}</div>`);
  }
  if (done("mail")) {
    const stampPop = justPoppedProp === "mail" ? " ep-pop" : "";
    props.push(`<div class="ep-stamp${stampPop}">${img("type3")}</div>`);
  }

  // 7. Workshop postcard (Parlor mantle OR Post Office wall)
  if (previewMail) {
    const cardPop = justPoppedProp === "card" ? " ep-pop" : "";
    props.push(`<button class="ep-postcard ${design.card ? "in-post" : "in-parlor"}${cardPop}" data-action="card" aria-label="공방 엽서">${img("card")}</button>`);
  }

  // 8. Rose Garden circular ride (abandoned overturned cups -> deck + upright cups -> spinning colored cups)
  const ridePop = justPoppedProp === "ride" ? " ep-pop" : "";
  props.push(`<div class="ep-ride${ridePop}">${attraction(design, previewDeck, previewRide)}</div>`);
  if (done("ride")) {
    props.push(`<button class="ep-ride-hit" data-action="ride" aria-label="회전 찻잔 시승하기"></button>`);
  }

  // 9. Chapter 2 passages directly on the connected manor when Ch.2 is unlocked
  if (state.lake) {
    props.push(`<button class="ep-passage to-tea" data-action="go-tea">호수 다실 ${icon("right")}</button>`);
    if (done("pier")) {
      props.push(`<button class="ep-passage to-dock" data-action="walk">수국 산책길 ${icon("right")}</button>`);
    }
  }

  // 10. Floating Merge Mansion renovation pins for ALL currently available tasks on this estate!
  if (done("stairs")) props.push(`<button class="ep-attic" data-action="go-saloon" aria-label="2층 음악실">${img("glass3")}</button>`);
  if (done("music")) props.push(action("go-terrace","장미 테라스 "+icon("right"),"ep-passage to-terrace"));
  if (!liveDecorKey) {
    const visibleTasks = Object.keys(tasks).filter(key =>
      available(key) && estateRooms.includes(tasks[key].room) && taskSpots[key]
    );
    for (const key of visibleTasks) {
      const spot = taskSpots[key];
      const taskReady = tasks[key].needs.every(item =>
        state.installed[key]?.includes(item) || owns(item)
      );
      const isMailPending = isMailTask(key) && mailStatus() !== "waiting";
      const sym = taskReady || isMailPending ? "✓" : "!";
      props.push(`<button class="estate-pin ${taskReady || isMailPending ? "ready" : ""}" style="left:${spot.x}%;top:${spot.y}%" data-action="pin-${key}" aria-label="${tasks[key].title}">
        <span class="pin-head"><span>${sym}</span></span>
        <span class="pin-tag">${tasks[key].title}</span>
      </button>`);
    }
    if (done("ride") && !visibleTasks.length) {
      props.push(`<button class="estate-pin ready" style="left:71.8%;top:66.5%" data-action="ride" aria-label="회전 찻잔 시승하기">
        <span class="pin-head"><span>▶</span></span>
        <span class="pin-tag">시승하기</span>
      </button>`);
    }
  }

  justPoppedProp = null;
  $(".estate-props").innerHTML = props.join("");

  // Room UI bar: Map + Live Decorate + Compact Wing Focus Pills
  const wingButtons = [
    ["overview", "전체", true],
    ["parlor", "응접실", true],
    ["hall", "회랑", done("door")],
    ["post", "분류소", done("door")],
    ["garden", "장미원", done("door")]
  ].map(([id, label, open]) => {
    const active = (id === "overview" && cam.zoom <= 1.18) || (id === state.room && cam.zoom > 1.18);
    return `<button class="${open ? "" : "locked-wing"}" data-action="focus-${id}" aria-pressed="${active}">${label}</button>`;
  }).join("");

  $("#roomUI").innerHTML = action("map", icon("map") + rooms[state.room] + icon("right"), "place")
    + round("design", "brush", "저택 꾸미기")
    + (done("launch") ? round("album", "book", "호수 엽서첩") : "")
    + `<div class="wing-bar" role="group" aria-label="구역 시점">${wingButtons}</div>`;

  // Ensure camera controls exist
  if (!$(".cam-controls")) {
    const ctrls = document.createElement("div");
    ctrls.className = "cam-controls";
    ctrls.setAttribute("aria-label", "화면 확대 축소");
    ctrls.innerHTML = `<button data-action="zoomIn" aria-label="확대">+</button>
      <button data-action="zoomOut" aria-label="축소">−</button>
      <button data-action="focus-overview" aria-label="저택 전체 보기">⌖</button>`;
    $("#game").appendChild(ctrls);
  }

  if (!cam.initialized) {
    focusEstate(state.task === "seat" ? "parlor" : state.room, false);
  } else {
    applyCamera(false);
  }

  updateBenchUI();
}

function updateBenchUI() {
  const toggle = $("#benchToggle");
  const header = $("#benchHeader");
  if (!toggle || !header) return;

  const task = tasks[state.task];
  const ch1Done = state.task === "ride" && done("ride");
  const needId = currentNeed();
  const isReady = ready() && available(state.task);
  const canInstall = !isReady && available(state.task) &&
    task.needs.some(n => items[n].family && owns(n) && !installed(n));

  const finale = atFinale() || onRailTask();
  const iconId = finale ? needId : ch1Done ? (state.design.cups ? "stars" : "berry") : (items[needId]?.family ? needId : "moon");
  const sub = ch1Done || finale ? "자유롭게 합성하기"
    : isReady ? "재료 준비 완료!"
    : canInstall ? "부품 1개 준비 완료"
    : `${items[needId].name} 만들기`;

  toggle.className = isReady || canInstall ? "ready-badge pulse" : (!ch1Done && !finale ? "pulse" : "");
  toggle.innerHTML = `<span class="bt-icon">${img(iconId)}<span class="bt-badge">${isReady ? "✓" : canInstall ? "1" : "+"}</span></span>
    <span class="bt-text"><strong>작업대</strong><span>${sub}</span></span>`;

  const needStatus = ch1Done ? "1장 복원 완료"
    : onRailTask() ? done("homecoming") ? "4장 개장 완료" : "추가 재료가 필요 없어요"
    : atFinale() ? done("flight") ? "3장 개장 완료" : "추가 재료가 필요 없어요"
    : isReady ? `<b>✓ 재료 완성!</b> 저택에서 시공하세요`
    : `${items[needId].name} (${owns(needId) || installed(needId) ? "1 / 1" : "0 / 1"})`;

  header.innerHTML = `<span class="bh-item">${img(iconId)}</span>
    <div class="bh-copy">
      <strong>${ch1Done || finale ? "달태엽 저택 작업대" : task.title}</strong>
      <span>${needStatus}</span>
    </div>
    ${isReady || canInstall ? action("goRenovate", isReady ? "시공하기 →" : "설치하기 →", "primary bh-go") : ""}
    <button class="bh-close" data-action="closeBench" aria-label="저택으로 돌아가기">${icon("close")}</button>`;
}

function openBench() {
  if (!usesOverlay()) return;
  if (popup.open) closeDialog();
  closeLiveDecor(true);
  benchOpen = true;
  document.body.classList.add("bench-open");
  updateBenchUI();
  play([392, 523], .14, .05);
}

function closeBench() {
  if (!benchOpen) return;
  benchOpen = false;
  document.body.classList.remove("bench-open");
  selected = null;
  drawBoard();
}

function spawnRenovationVFX(key) {
  const vfx = $(".estate-vfx");
  const spot = taskSpots[key];
  if (!vfx || !spot || !state.motion) return;

  const cx = (spot.x / 100) * ESTATE_W;
  const cy = (spot.y / 100) * ESTATE_H;

  // Expanding golden shockwave ring
  const ring = document.createElement("div");
  ring.className = "reno-ring";
  ring.style.left = cx + "px";
  ring.style.top = cy + "px";
  vfx.appendChild(ring);
  setTimeout(() => ring.remove(), 920);

  // Soft dust puffs sweeping outward as grime clears
  for (let i = 0; i < 10; i++) {
    const dust = document.createElement("div");
    dust.className = "reno-dust";
    const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
    const dist = 60 + Math.random() * 75;
    dust.style.left = cx + "px";
    dust.style.top = cy + "px";
    vfx.appendChild(dust);
    const anim = dust.animate([
      { transform: "translate(-50%,-50%) scale(.4)", opacity: .9 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist - 14}px)) scale(1.75)`, opacity: 0 }
    ], { duration: 760 + Math.random() * 240, easing: "cubic-bezier(.16,1,.3,1)" });
    anim.onfinish = () => dust.remove();
  }

  // Sparkling golden stars
  for (let i = 0; i < 14; i++) {
    const spark = document.createElement("i");
    spark.className = "reno-spark";
    spark.textContent = i % 2 ? "✦" : "✧";
    const angle = (Math.PI * 2 * i) / 14;
    const dist = 50 + Math.random() * 110;
    spark.style.left = cx + "px";
    spark.style.top = cy + "px";
    vfx.appendChild(spark);
    const anim = spark.animate([
      { transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * dist * .55}px), calc(-50% + ${Math.sin(angle) * dist * .55 - 20}px)) scale(1.25)`, opacity: 1, offset: .35 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist - 42}px)) scale(.2)`, opacity: 0 }
    ], { duration: 860 + Math.random() * 340, easing: "ease-out" });
    anim.onfinish = () => spark.remove();
  }
}

function triggerEstateRenovation(key) {
  if (!isEstateMode()) return;
  closeBench();
  justRevealedZone = key;
  if (key === "seat") justPoppedProp = "tools";
  else if (key === "duck") justPoppedProp = "duck";
  else if (key === "shelf") justPoppedProp = "shelf";
  else if (key === "mail") justPoppedProp = "mail";
  else if (key === "deck" || key === "ride") justPoppedProp = "ride";

  const focusKey = estateViews[key] ? key : tasks[key].room;
  focusEstate(focusKey, true);
  renderEstate();
  spawnRenovationVFX(key);

  if (key === "door") {
    setTimeout(() => {
      if (!liveDecorKey && !popup.open) focusEstate("overview", true);
    }, 1350);
  }
}

// Live In-Scene Decorating Bar directly over the zoomed-in estate
const decorCategories = [
  { id: "seat", label: "창가 의자", fields: ["chair", "pattern"], need: "seat" },
  { id: "deck", label: "정원 데크", fields: ["deck"], need: "deck" },
  { id: "ride", label: "회전 찻잔", fields: ["cups"], need: "ride" },
  { id: "mail", label: "공방 엽서", fields: ["card"], need: "mail" }
];

function openLiveDecor(key = "all") {
  if (!isEstateMode() || ["salon", "hull", "launch", "lakeside"].includes(key)) return false;

  const unlockedCats = decorCategories.filter(cat => done(cat.need));
  if (key === "all" && !unlockedCats.length) {
    toast("창가 의자를 완성하면 꾸밀 수 있어요.");
    return true;
  }

  closeDialog();
  closeBench();
  liveDecorKey = key;
  draft ??= { ...state.design };
  if (key === "all") {
    liveDecorFocus ??= unlockedCats.find(c =>
      (state.room === "garden" && (c.id === "ride" || c.id === "deck")) ||
      (state.room === "post" && c.id === "mail")
    )?.id ?? unlockedCats[0].id;
  } else {
    liveDecorFocus = key;
  }

  document.body.classList.add("decorating");
  focusDecorTarget();
  renderEstate();
  drawDecorBar();
  return true;
}

function focusDecorTarget() {
  const focus = liveDecorFocus;
  if (window.innerWidth <= window.innerHeight) {
    // Keep the preview above the controls and show both chair positions.
    const span = window.innerWidth / (ESTATE_W * getBaseScale());
    if (focus === "seat") return focusEstate({x:.27, y:.598, zoom:Math.min(1.56,span/.25)});
    if (focus === "deck" || focus === "ride") return focusEstate({x:.712, y:.72, zoom:Math.min(1.54,span/.33)});
    if (focus === "mail") return focusEstate(draft.card ? {x:.87,y:.38,zoom:1.6} : {x:.16,y:.45,zoom:1.6});
  }
  if (focus === "seat") focusEstate("seat", true);
  else if (focus === "deck" || focus === "ride") focusEstate("garden", true);
  else if (focus === "mail") focusEstate(draft?.card ? "post" : "duck", true);
}

function drawDecorBar() {
  const bar = $("#decorBar");
  if (!liveDecorKey || !bar) return;

  const editingAll = liveDecorKey === "all";
  const activeCat = decorCategories.find(c => c.id === liveDecorFocus) ?? decorCategories[0];
  const fields = activeCat.fields;

  const catTabs = editingAll
    ? `<div class="decor-cats">${decorCategories.filter(c => done(c.need)).map(c =>
        `<button data-action="dcat-${c.id}" aria-pressed="${c.id === liveDecorFocus}">${c.label}</button>`
      ).join("")}${done("salon") ? `<button data-action="lakeStyle">다실·오리배 →</button>` : ""}</div>`
    : "";

  const rows = fields.map(field => {
    const { label, values } = choices[field];
    return `<div class="decor-row">
      <strong>${label}</strong>
      <div class="decor-opts">${values.map((v, i) =>
        `<button data-action="dset-${field}-${i}" aria-pressed="${i === draft[field]}">${v}</button>`
      ).join("")}</div>
    </div>`;
  }).join("");

  const titles = {
    seat: "내 자리 꾸미기",
    deck: "원형 데크 마감 고르기",
    ride: "회전 찻잔 도안 고르기",
    mail: "공방에서 온 엽서 전시",
    all: "저택 실시간 꾸미기"
  };
  const subs = {
    seat: "집 안에서 의자 위치와 방석 무늬가 바로 바뀌어요.",
    deck: "장미원 원형 무대의 테두리 색을 골라 보세요.",
    ride: "찻잔 도안을 고르고 개장 손잡이를 당겨 보세요.",
    mail: "“첫 개장을 축하해요. 우리 공방에서도 정원의 불빛이 보여요!”",
    all: "구역을 눌러 저택 곳곳의 스타일을 바로 바꿔 보세요."
  };
  const confirmLabels = {
    seat: "의자 놓기",
    deck: "데크 완성",
    ride: img("lever") + "개장 손잡이 당기기",
    mail: "엽서 전시하기",
    all: "꾸미기 저장"
  };

  bar.hidden = false;
  bar.innerHTML = `<div class="decor-top">
      <div>
        <h2>${titles[liveDecorKey]}</h2>
        <div class="decor-sub">${subs[liveDecorKey]}</div>
      </div>
      ${editingAll ? round("cancelDecor", "close", "닫기") : ""}
    </div>
    ${catTabs}
    <div class="decor-rows">${rows}</div>
    <div class="decor-actions">
      ${editingAll ? action("cancelDecor", "취소", "secondary") : ""}
      ${action("applyDecor", confirmLabels[liveDecorKey], "primary")}
    </div>`;
  applyCamera(true);
}

function closeLiveDecor(discard = false) {
  if (!liveDecorKey) return;
  if (discard) draft = null;
  liveDecorKey = null;
  liveDecorFocus = null;
  document.body.classList.remove("decorating");
  const bar = $("#decorBar");
  if (bar) {
    bar.hidden = true;
    bar.replaceChildren();
  }
  if (discard && isEstateMode()) renderEstate();
}

// Interactive Pan & Wheel Zoom on the Estate Viewport
(function bindEstateCamera() {
  const scene = document.querySelector("#scene");
  if (!scene) return;

  scene.addEventListener("pointerdown", event => {
    if (!isEstateMode() || benchOpen || document.querySelector("#popup")?.open) return;
    if (event.button !== 0 || !event.isPrimary) return;
    if (event.target.closest("button")) return;
    cam.panning = true;
    cam.moved = false;
    cam.pointerId = event.pointerId;
    cam.startX = event.clientX;
    cam.startY = event.clientY;
    cam.originX = cam.x;
    cam.originY = cam.y;
    scene.setPointerCapture(event.pointerId);
    scene.classList.add("panning");
  });

  scene.addEventListener("pointermove", event => {
    if (!cam.panning || cam.pointerId !== event.pointerId) return;
    const dx = event.clientX - cam.startX;
    const dy = event.clientY - cam.startY;
    if (Math.hypot(dx, dy) > 4) cam.moved = true;
    const scale = getBaseScale() * cam.zoom;
    cam.x = cam.originX - dx / (ESTATE_W * scale);
    cam.y = cam.originY - dy / (ESTATE_H * scale);
    applyCamera(false);
  });

  function stopPan(event) {
    if (!cam.panning || cam.pointerId !== event.pointerId) return;
    cam.panning = false;
    cam.pointerId = null;
    scene.classList.remove("panning");
  }
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    scene.addEventListener(name, stopPan);
  }

  scene.addEventListener("wheel", event => {
    if (!isEstateMode() || benchOpen || document.querySelector("#popup")?.open) return;
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.14 : 1 / 1.14;
    cam.zoom *= factor;
    applyCamera(false);
  }, { passive: false });

  window.addEventListener("resize", () => {
    if (!scene.querySelector(".estate-stage")) return;
    if (liveDecorKey) focusDecorTarget();
    else if (isEstateMode()) applyCamera(false);
  });
})();

const estateCommands = {
  openBench,
  closeBench,
  goRenovate() {
    closeBench();
    if (isEstateMode()) focusEstate(estateViews[state.task] ? state.task : tasks[state.task].room, true);
    taskDialog();
  },
  zoomIn() {
    cam.zoom *= 1.22;
    applyCamera(true);
  },
  zoomOut() {
    cam.zoom /= 1.22;
    applyCamera(true);
  },
  cancelDecor() {
    closeLiveDecor(true);
  },
  applyDecor() {
    const key = liveDecorKey;
    state.design = { ...draft };
    closeLiveDecor(false);
    draft = null;
    if (!["all", "mail"].includes(key)) {
      return complete();
    }
    save();
    render();
    play([523, 659, 784]);
    if (key === "mail") {
      spawnRenovationVFX(state.design.card ? "mail" : "duck");
      toast("공방 엽서를 전시했어요! 중심 베어링도 보관해 두었어요.");
    } else {
      toast("저택 꾸미기를 저장했어요.");
    }
  }
};

function handleEstateCommand(kind, key, value) {
  if (kind === "focus") {
    if (key !== "overview" && key !== "parlor" && !done("door")) {
      toast("응접실의 유리문을 먼저 열어 주세요.");
      return true;
    }
    if (estateRooms.includes(key)) {
      visit(key);
      save();
      render();
    }
    focusEstate(key, true);
    play([330, 440], .14, .04);
    return true;
  }
  if (kind === "pin") {
    const task = tasks[key];
    if (!task) return true;
    state.room = task.room;
    state.task = key;
    save();
    render();
    focusEstate(key, true);
    taskDialog();
    return true;
  }
  if (kind === "dcat") {
    liveDecorFocus = key;
    focusDecorTarget();
    drawDecorBar();
    play([392], .12);
    return true;
  }
  if (kind === "dset") {
    draft[key] = Number(value);
    if (key === "chair" || key === "pattern") justPoppedProp = "chair";
    else if (key === "deck" || key === "cups") justPoppedProp = "ride";
    else if (key === "card") justPoppedProp = "card";
    focusDecorTarget();
    renderEstate();
    drawDecorBar();
    play([494, 659], .14, .04);
    return true;
  }
  return false;
}
