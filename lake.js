"use strict";

const routes = {
  rose: { name: "장미원 물굽이", stamp: "장미", berth: 0, reward: "찻잔 오르골" },
  rail: { name: "밤기차 철교", stamp: "초승달", berth: 2, reward: "미니어처 열차" }
};

function titleScreen() {
  document.title = "달태엽 저택";
  const title = $("#titleScreen");
  $("#game").inert = true;
  $("#game").hidden = true;
  title.hidden = false;
  title.innerHTML = `<div class="title-glints" aria-hidden="true">${$("#motes").innerHTML}</div>
    <div class="title-menu">
      <div class="crest">${img("moon")}</div>
      <h1>달태엽 저택</h1>
      <div class="flourish" aria-hidden="true">✧　✦　✧</div>
      ${chapters.slice(0,2).map((chapter, i) => `<button class="chapter-start" data-action="${i ? "intro" : "first"}">
        ${img(i ? "duck00" : "berry")}
        <span><small>제${i+1}장</small>${chapter.title}</span>
        ${icon("right")}</button>`).join("")}
      <button class="load-start" data-action="readSave">저장 파일 불러오기</button>
    </div>`;
}

function enterGame() {
  closeDialog();
  $("#titleScreen").hidden = true;
  $("#titleScreen").replaceChildren();
  $("#game").inert = false;
  $("#game").hidden = false;
  selected = undoBoard = null;
  cam.initialized = false;
  render();
  play([392,523,659,784],.6,.16);
}

function lakeIntro() {
  const continuing = done("ride");
  show("lake-intro", "제2장 · 물 위에 찍는 소인", `<div class="sample lakeside"></div>
    <p>회전 찻잔이 한 바퀴 돌 때마다 동쪽 날개의 어두운 창에 푸른 물결이 어른거려요. 저 너머에 호수가 있는 걸까요?</p>
    <p class="save-note">${continuing ? "내 저택의 꾸미기와 작업판을 이어 갑니다." : "2장부터 시작하면 회전 찻잔이 있는 저택에서 시작해요."}</p>`,
    action("beginLake","동쪽 창 열어 보기"));
}

function segmented(options, current) {
  return `<div class="segments">${options.map(([cmd, text]) =>
    `<button data-action="${cmd}" aria-pressed="${cmd===current}">${text}</button>`).join("")}</div>`;
}
function journalTabs(index) {
  if (state.forest) return segmented([["bookOne","제1장"],["bookTwo","제2장"],["bookThree","제3장"],["bookFour","제4장"]],["bookOne","bookTwo","bookThree","bookFour"][index]);
  if (state.hill) return segmented([["bookOne","제1장"],["bookTwo","제2장"],["bookThree","제3장"]],["bookOne","bookTwo","bookThree"][index]);
  return segmented([["bookOne","제1장"],["bookTwo","제2장"]], index ? "bookTwo" : "bookOne");
}
function choiceTabs(key) {
  return segmented([["houseStyle","본관과 장미원"],["lakeStyle","다실과 오리배"]], key === "all" ? "houseStyle" : "lakeStyle");
}

let lastNeed;
function showDrawers(need) {
  if (!state.lake) {
    lastNeed = null;
    $("#drawerTabs").replaceChildren();
    return families.slice(0,4);
  }
  if (lastNeed !== need) {
    if (["glass","cedar"].includes(need?.id)) state.lake.drawer = "lake";
    if (["cloth","type"].includes(need?.id)) state.lake.drawer = "house";
    if (["brass","score"].includes(need?.id)) state.lake.drawer = "hill";
    if (["vine","steel"].includes(need?.id)) state.lake.drawer = "forest";
    lastNeed = need;
  }
  const tabs = [["house","저택"],["lake","호숫가"]];
  if (state.hill) tabs.push(["hill","언덕"]);
  if (state.forest) tabs.push(["forest","숲"]);
  const buttons = segmented(tabs,state.lake.drawer);
  if ($("#drawerTabs").innerHTML !== buttons) $("#drawerTabs").innerHTML = buttons;
  const order = state.lake.drawer === "forest" ? ["vine","steel","wood","gear"] :
    state.lake.drawer === "hill" ? ["brass","score","wood","gear"] :
    state.lake.drawer === "lake" ? ["glass","cedar","wood","gear"] : ["cloth","gear","wood","type"];
  return order.map(id => families.find(family => family.id === id));
}

function selectDrawer(name) {
  state.lake.drawer = name;
  save();
  drawBoard();
  play([392],.14);
}

function boatArt(design, finished = done("launch")) {
  return finished ? "duck" + design.duck + design.awning : "hull" + design.duck + Number(done("paddle"));
}
function boat(design = state.design, finished = done("launch"), moving = false) {
  const sprite = boatArt(design,finished);
  const wheel = moving && done("paddle") ? `<span class="paddle ${finished ? (design.duck ? "mallard" : "") : "bare"}">${img(sprite)}</span>` : "";
  return `<div class="duck-boat">${img(sprite,"태엽 오리배")}${wheel}</div>`;
}
function salonArt(design) {
  return `<div class="rose-window ${design.window ? "aqua" : ""}">${img(design.window ? "lily" : "glass3")}</div>
    <button class="tea-table side${design.table}" data-action="teaView" aria-label="차탁에 앉기">${img("teatime")}</button>`;
}
function lakePreview(focus, design) {
  if (focus === "salon") return `<div class="sample tea room-sample" inert>${salonArt(design)}</div>`;
  if (focus === "hull" || focus === "launch") {
    return `<div class="sample dock room-sample">${boat(design,focus === "launch" || done("launch"))}</div>`;
  }
  return "";
}

function lakeRoom(room) {
  const {task,design,lake} = state;
  const art = [];
  if (room === "hall") art.push(action("go-tea", "호수 다실 " + icon("right"), "passage"));
  if (room === "garden" && done("pier")) {
    art.push(action("walk", "수국 산책길 " + icon("right"), "passage"));
    if (done("launch")) art.push(`<div class="distant-water">${boat(design,true,true)}</div>`);
  }
  if (room === "tea") {
    if (!done("shutter")) art.push('<div class="shutters" aria-hidden="true"></div>');
    if (done("salon")) {
      art.push(salonArt(design));
      art.push(action("walk", "수국 산책길 " + icon("right"), "passage"));
    }
    if (done("light")) art.push(action("lights",img("lantern","환등기 켜기"),"projector"));
    if (done("launch")) art.push(`<div class="window-lake">${boat(design,true,true)}</div>`);
    if (lake.cards.rose) art.push(action("musicBox", img(design.cups ? "stars" : "berry","찻잔 오르골"),"souvenir music-box"));
    if (lake.cards.rail) art.push(action("toyTrain", img("train","미니어처 열차"),"souvenir toy-train"));
    if (done("album")) art.push(action("album",albumFrame(),"wall-frame"));
    if (tasks[task].room === "tea") art.push(marker("task",tasks[task].title,50,task === "shutter" ? 53 : 49));
  }
  if (room === "dock") {
    if (done("pavilion")) art.push(action("go-summit","언덕으로 "+icon("right"),"passage"));
    if (state.hill) art.push(marker("sail","항해하기",58,32,"▶"));
    if (done("pier")) art.push(action("shop",img("jig","보트 창고 열기"),"boathouse"));
    else art.push('<div class="broken-jetty"></div>');
    if (done("hull")) art.push(`<div class="mooring ${done("paddle") ? "afloat" : ""}">${boat(design,done("launch"),true)}</div>`);
    if (tasks[task].room === "dock") art.push(marker("task",done("launch") ? "항해하기" : tasks[task].title,58,done("hull") ? 32 : 49,done("launch") ? "▶" : "!"));
  }
  return art.join("");
}

function pathToPier() {
  show("walk", "수국 산책길", `<div class="sample dock footpath">${img("hydrangea")}</div>
    <p>수국 사이로 돌계단을 내려가니 ${done("pier") ? "나무 부두에 작은 등불이 켜져 있어요." : "끊어진 부두 너머 작은 보트 창고가 보여요."}</p>`,
    action("land","선착장으로"));
}
function workshop() {
  const image = done("hull") ? boatArt(state.design) : "cedar4";
  const details = done("launch") ? "첫 항해를 마친 뒤에도 붓으로 도색과 천막을 바꿀 수 있어요." :
    done("paddle") ? "물레방아가 돌아가요! 환등기를 켠 뒤 등불과 승객석을 설치하세요." :
    done("hull") ? "이제 물레방아를 돌릴 구동기와 목에 맬 리본이 필요해요." :
    "왼쪽은 삼나무를 휘는 틀, 오른쪽은 발판을 만드는 목공 상자예요. 창고에서 오리 머리와 물레방아도 발견했어요.";
  show("shop","보트 창고",`<div class="workshop">${img("jig")}${img(image)}${img(done("paddle") ? "gear4" : "toolbox")}</div><p>${details}</p>`,
    done("launch") ? action("lakeStyle","다시 꾸미기") : action("task","다음 목표 보기"));
}
function projector() {
  show("lights","다실 환등기",`<div class="dispatch">${img("slide")}${img("lantern")}</div>
    <p>장미원에 꽃잎 반쪽, 철교에 초승달 반쪽이 비쳤어요. 나머지 반은 물 위에서 찾아보세요.</p>`,
    done("launch") ? action("sail","배 타러 가기") : action("close","확인"));
}

function lakeFinished(key) {
  switch (key) {
    case "shutter":
      return toast("덧문이 열렸어요. 창턱에서 유리 공예함을 찾았어요!");
    case "salon":
      return show("fork","차탁 서랍 속 설계도",
        `<div class="dispatch">${img("duck")}${img("print")}</div>
        <p>벽난로 위 오리를 닮은 배 설계도와 그림이 반만 찍힌 옛 엽서예요. 어디부터 가 볼까요?</p>
        <button class="destination dock" data-action="walk">선착장 · 보트 창고 ${icon("right")}</button>
        <button class="destination post" data-action="go-post">우편 분류소 · 호수역 ${icon("right")}</button>`);
    case "pier": return workshop();
    case "hull": return toast("발판을 깔고 오리배를 부두에 매어 두었어요.");
    case "paddle": return horn();
    case "lakeMail": return toast("그림 원판과 엽서를 다실에 가져다 두었어요.");
    case "light": return projector();
    case "launch": return routePicker();
    case "album": return albumDialog("첫 항해를 마쳤어요!");
  }
}

function horn() {
  play([294,349,294],.58,.23);
  if (state.room === "dock") {
    toast("첫 물장구에 잔물결이 번져요!");
  } else {
    toast("호수에서 오리배가 뿌우 하고 답했어요!");
  }
}

function playSouvenir(route) {
  const train = route === "rail";
  const target = $(train ? ".toy-train" : ".music-box");
  if (state.motion && target) {
    target.animate(train ? [{translate:"0"},{translate:"-95%"},{translate:"0"}] :
      [{rotate:"0deg"},{rotate:"-14deg"},{rotate:"14deg"},{rotate:"0deg"}],
      {duration:train ? 2600 : 750, iterations:train ? 1 : 3});
  }
  play(train ? [220,330,220,330,554,659] : [784,988,1175,1568,1175,988,784], .6,.2);
  toast(routes[route].reward + (train ? "가 선반을 달려요." : "에서 찻잔의 선율이 흘러요."));
}

function scenery(route,design) {
  const subject = route === "rose" ? attraction(design,true,true) : `<span class="crossing">${img("train")}</span>`;
  return `<div class="shore ${route}">${subject}<div class="reflected">${subject}</div></div>`;
}

function teaView() {
  const route = state.design.table ? "rail" : "rose";
  const treats = Object.keys(state.lake.cards).map(key=>action(key==="rail" ? "toyTrain" : "musicBox",routes[key].reward,"secondary small")).join("");
  show("look","차탁에서 바라본 "+routes[route].name,`<div class="sample through">
    ${scenery(route,state.design)}${done("launch") ? boat(state.design,true,true) : ""}</div>
    <p>${done("launch") ? "차가 식기 전에 오리배가 창가로 돌아왔어요." : "차탁을 옮기면 반대편 풍경도 볼 수 있어요."}</p>
    ${treats ? '<div class="treats">'+treats+'</div>' : ""}`,
    action("lakeStyle","차탁 옮기기","secondary") + action("walk","선착장으로"));
}

function cardCount() {
  return Object.keys(state.lake.cards).length;
}
function voyageHint() {
  if (state.lake.voyage?.photo) return "다실로 돌아가 엽서를 꽂아 보세요";
  if (state.lake.voyage) return "항해를 이어서 소인을 찍어 보세요";
  return cardCount() === 2 ? "다실에서 두 엽서를 펼쳐 보세요" : "항로를 골라 엽서에 소인을 찍으세요";
}
function voyageObjective() {
  const voyage = state.lake.voyage;
  const count = cardCount();
  const label = voyage?.photo ? "엽서 꽂기" : voyage ? "항해 계속" : count === 2 ? "3장 시작" : "출항하기";
  const title = voyage ? routes[voyage.route].name : count === 2 ? "두 장의 파노라마" : "물 위에 소인 찍기";
  const details = count && !voyage ? "album" : "task";
  $("#objective").innerHTML = `<button class="quest-icon" data-action="${details}" aria-label="엽서 보기">${img(count ? "print" : "helm")}</button>
    <button class="quest-body" data-action="${details}"><strong>${title}</strong>
      <span>호수 엽서 <b class="${count === 2 ? "ok" : ""}">${count} / 2</b></span></button>
      ${canStartHill()?action("sail","다시 타기","secondary small replay-boat")+action("projectHill",label):action("sail",label)}`;
}

function routePicker() {
  const list = Object.entries(routes).map(([id,route]) =>
    `<button class="route-option" data-action="${id}"><span class="vignette">${scenery(id,state.design)}</span>
      <strong>${route.name}</strong><small>${state.lake.cards[id] ? "✓ 수집 완료 · 다시 찍기" : route.stamp + " 소인"}</small>
    </button>`).join("");
  show("boarding",cardCount() ? "다시 호수로" : "태엽 오리배 첫 출항",`<p>키를 돌려 항로를 고르세요.</p><div class="route-options">${list}</div>`,
    cardCount() ? action("album","엽서첩 보기") : "");
}
function beginVoyage(route) {
  state.lake.voyage = {route, position:1, photo:null};
  state.room = "dock";
  selected = null;
  save();
  render();
  play(route==="rose" ? [659,784,988] : [294,392,494],.65,.19);
  steering();
}
function resumeSailing() {
  const voyage = state.lake.voyage;
  if (voyage?.photo) return proof();
  if (voyage) return steering();
  if (state.room !== "dock") go("dock");
  routePicker();
}
function stampShape(route) {
  return route === "rose" ? '<span class="petals">❀</span>' : '<span class="crescent"></span>';
}
function steering() {
  const {route,position} = state.lake.voyage;
  const port = routes[route];
  const offset = port.berth - position;
  const controls = ["왼쪽", "가운데", "오른쪽"].map((label,i) =>
    `<button aria-pressed="${i === position}" data-action="berth${i}">${label}</button>`).join("");
  const sign = stampShape(route);
  show("steer",port.name,`<div class="boat-view ${offset ? "" : "aligned"}" style="--shift:${offset};--steer:${position-1}">
    ${scenery(route,state.design)}
    <div class="sight" aria-hidden="true"><div class="signal">${sign}</div><div class="echo">${sign}</div></div>
    <span class="wheel">${img("helm")}</span></div>
    <p aria-live="polite">${offset ? "배를 옮겨 " + port.stamp + "의 두 반쪽을 맞추세요." : "두 반쪽이 이어졌어요!"}</p>
    <div class="segments helm-controls">${controls}</div>`,
    action("returnPier","부두로","secondary")+`<button class="primary" data-action="expose" ${offset ? "disabled" : ""}>소인 찍기</button>`);
}
function moor(position) {
  state.lake.voyage.position = position;
  save();
  const aligned = routes[state.lake.voyage.route].berth === position;
  play(aligned ? [523,659,784,1047] : [330],.32);
  steering();
}
function expose() {
  const voyage = state.lake.voyage;
  if (voyage.position !== routes[voyage.route].berth) return;
  const {cups,deck,duck,awning} = state.design;
  voyage.photo = {cups,deck,duck,awning};
  save();
  play([784,1047],.42);
  drawBoard();
  proof();
}
function postcard(route,design) {
  return `<div class="lake-card">${scenery(route,design)}${boat(design)}
    <div class="postmark">${stampShape(route)}</div>
    <span class="inscription">${routes[route].name}</span></div>`;
}
function proof() {
  const {route,photo} = state.lake.voyage;
  const replace = !!state.lake.cards[route];
  show("proof",routes[route].stamp+" 소인 완성",postcard(route,photo) +
    `<p>${replace ? "액자 속 엽서를 방금 찍은 사진으로 교체할까요?" : "다실로 돌아가 창가 액자에 기념사진을 꽂아 보세요."}</p>`,
    (replace ? action("returnPier","기존 엽서 보관","secondary") : "") + action("frame", replace ? "교체하기" : "다실에 엽서 꽂기"));
}

function frame() {
  const {route,photo} = state.lake.voyage;
  if (!photo) return;
  if (!done("album")) return complete();
  const firstPair = !state.lake.cards[route];
  state.lake.cards[route] = photo;
  state.lake.voyage = null;
  go("tea");
  play([392,523,659,784,1047],.8,.2);
  albumDialog(firstPair ? "언덕 위의 관람차" : "새 엽서를 전시했어요");
}
function albumFrame() {
  return `<span class="diptych">${["rose","rail"].map(id=>
    `<span class="half ${id} ${state.lake.cards[id] ? "filled" : ""}"></span>`).join("")}</span>`;
}
function albumDialog(headline) {
  const cards = state.lake.cards;
  const count = cardCount();
  const gallery = Object.entries(routes).map(([id,route]) =>
    `<button class="keepsake" data-action="${cards[id] ? "view"+id : state.lake.voyage ? "sail" : id}">
      ${cards[id] ? postcard(id,cards[id]) : '<span class="empty-card">'+stampShape(id)+'</span>'}
      <strong>${route.name}</strong><small>${cards[id] ? route.reward : "미수집"}</small></button>`).join("");
  const message = count===2 ? "두 엽서의 뒷면을 잇자 언덕 위에 관람차가 나타났어요." :
    count ? "제2장 완료! 남은 항로에서도 소인을 찍어 두 엽서의 뒷면을 이어 보세요." : "항해를 마치면 이곳에 엽서를 전시할 수 있어요.";
  show("souvenirs",headline || "호수 엽서첩 · "+count+" / 2",
    albumFrame()+`<p>${message}</p>`+(canStartHill()?action("projectHill","제3장 · 환등기에 비춰 보기","primary small"):"")+`<div class="route-options">${gallery}</div>`,
    action("go-tea","다실로","secondary")+action("sail",state.lake.voyage ? "항해 계속" : count===2 ? "다시 타기" : "출항하기"));
}

function viewCard(id) {
  const route = routes[id];
  show("proof",route.name,postcard(id,state.lake.cards[id])+`<p>${route.stamp} 소인 · ${route.reward}</p>`,
    action("album","목록으로","secondary")+action(id==="rose" ? "musicBox" : "toyTrain","기념품 작동"));
}
const lakeCommands = {
  first() { save(); enterGame(); },
  intro: lakeIntro,
  beginLake() { startLake(); enterGame(); },
  house() { selectDrawer("house"); },
  lake() { selectDrawer("lake"); },
  houseStyle() {
    if (draft) delete draft.preview;
    choose("all");
  },
  lakeStyle() {
    closeLiveDecor(true);
    if (draft) delete draft.preview;
    choose("lakeside");
  },
  bookOne() {journal(0);},
  bookTwo() {journal(1);},
  ride() {rideDialog();},
  teaView, walk:pathToPier, shop:workshop, lights:projector,
  land() {go("dock");},
  sail:resumeSailing,
  album() {albumDialog();},
  rose() { beginVoyage("rose"); },
  rail() { beginVoyage("rail"); },
  berth0() {moor(0);},
  berth1() {moor(1);},
  berth2() {moor(2);},
  expose, frame,
  returnPier() {
    state.lake.voyage = null;
    go("dock");
  },
  viewrose() {viewCard("rose");},
  viewrail() {viewCard("rail");},
  musicBox() { go("tea");playSouvenir("rose"); },
  toyTrain() { go("tea");playSouvenir("rail"); }
};
