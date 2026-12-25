"use strict";

const tideGate={harbor:"chartway",lightroom:"crossing",wavepier:"relight"};
const tideRooms=Object.keys(tideGate);
const tideStyles=["market","lanternroom","whaleHull","whaleSeat"];
const isTideRoom=()=>!!state.tide && tideRooms.includes(state.room);
const canStartTide=()=>!state.tide && done("premiere");
const onTideTask=()=>!!state.tide && ["relight","waveRide"].includes(state.task);
const whaleArt=d=>d.hull6?"sunwhale":"bluewhale";
const lampArt=d=>d.glow6?"icebeam":"beam6";
const tideJewels=[
  {name:"산호 불가사리",alt:"파도",view:"coralbay",art:"coralstar",note:"물보라 너머 산호 정원에서 별 하나가 팔을 뻗어요. 달고래가 꼬리로 살짝 밀어 내 무릎에 올려 줘요."},
  {name:"비취 가오리",alt:"바람",view:"raynight",art:"jaderay",note:"고래가 파도를 벗어나자 가오리가 날개를 펼쳐요. 함께 바람을 가르며 나눈 인사가 비취색 보석으로 굳어요."},
  {name:"황금 앵무조개",alt:"구름",view:"goldsky",art:"nautilus",note:"구름 속에서 나선 모양 별자리가 돌고 있어요. 손을 뻗어 조개를 귀에 대니 물속에서 시계 소리가 나요."}
];

function invite6() {
  if (!canStartTide()) return;
  show("tide-invite","제6장 · 세 번 깜박인 등대",
    `<div class="hill-preview island"><span>${img("chart6")}</span></div>
    <p>공연표 뒷면에 별채 아래 돌계단이 그려져 있어요.<br>“불빛이 세 번 돌아오면, 물속에서 잠든 고래를 깨워 주세요.”</p>`,
    action("close","나중에","secondary small")+action("beginTide","지도 따라 6장 시작","primary small"));
}
function beginTide() {
  if (!canStartTide()) return;
  for (const [id,c] of Object.entries(choices)) if (tideTasks[c.need]) state.design[id]=0;
  state.tide={mail:"waiting",tiles:[1,0,3,1,1,0,2,1,0],relics:[],trip:null};
  state.task="chartway";
  selected=undoBoard=lastNeed=null;
  go("villa");
  taskDialog();
}
function tideGuide() {
  const list=Object.keys(tideTasks).filter(available).map(k=>action("entry-"+k,
    `<strong>${tasks[k].title}</strong><span>${rooms[tasks[k].room]} ›</span>`,"toggle")).join("");
  show("tide-guide",list?"바닷가 복원":"별물결 항구 산책",
    list?"<p>할 일을 고르면 그곳으로 이동해요. 야시장과 등대 회전대를 복원하면 작업대 ‘항구’에서 밧줄 감개와 렌즈 연마함을 쓸 수 있어요.</p>"+list:
      "<p>밧줄을 당기는 횟수에 따라 다른 빛을 만나요. 바다 보석 세 개를 모으면 항구에 유리 보물함을 놓아요.</p>"+action("jewelBook","바다 보석함 열기"),
    action("map","저택 지도","secondary small")+action("journal","전체 일지","primary small"));
}

function tideScene(room,d,preview="",ride=false) {
  const built=k=>done(k)||preview===k;
  const art=[];
  const put=(cls,id)=>art.push(`<span class="sea-prop ${cls}">${img(id)}</span>`);
  if (room==="harbor") {
    if (built("market")) {
      put("sea-stall",d.stall6?"seashop":"shellshop");
      put("sea-bench",d.bench6?"benchrose":"benchblue");
      put("sea-clock","anchorclock");
    }
    if (done("crossing")) put("sea-ferry","hull01");
    if (done("buoys")) art.push('<div class="sea-buoys"><i></i><i></i><i></i></div>');
    if (state.tide.relics.length===3) put("sea-treasure","seaglass6");
  } else if (room==="lightroom") {
    if (done("lamprotor")) put("sea-base","lensbase");
    if (done("relight") || preview==="lanternroom") art.push('<div class="beam-sweep"></div>');
    if (built("lanternroom")) put("sea-lamp",lampArt(d));
    if (done("lamprotor")) put("sea-kit","lenskit");
  } else {
    if (built("quayBase")) put("sea-deck","wharf6");
    if (built("arch6")) art.push(`<div class="sea-arch"><i></i><i></i></div>`);
    if (built("whaleHull")) {
      const boat=`<span class="sea-whale">${img(whaleArt(d),"달고래")}${built("whaleSeat")?`<i>${img(d.flag6?"flagblue":"flagred")}</i>`:""}</span>`;
      art.push(`<div class="swing-arm ${built("rig6")?"rigged":""} ${!ride && done("waveRide")?"sailing":""}">${boat}</div>`);
    }
    if (built("arch6")) put("sea-pivot",built("winch6")?"wheel6":"hub6");
    if (built("quayBase")) put("sea-crest","anchorcrest");
  }
  const aged=!built({harbor:"market",lightroom:"lanternroom",wavepier:"quayBase"}[room]);
  return `<div class="hill-set ${room} ${aged?"aged":""} ${d.glow6?"ice-glow":""}">${art.join("")}</div>`;
}
function renderTideRoom() {
  const {room,design}=state;
  document.body.classList.add("estate-mode");
  closeLiveDecor(true);
  const world=$("#world");
  world.className="hill-world "+room;
  const links=[];
  const add=(key,label)=>links.push(action(key,label,"hill-link"));
  if (room==="harbor") add("go-villa","극장 별채");
  if (room==="lightroom" && done("relight")) add("beamView","등대 켜기");
  if (room==="wavepier" && done("waveRide")) add("openTide","바이킹 타기");
  if (done("waveRide")) add("jewelBook","바다 보석함");
  else add("tideGuide","복원 목록");
  if (room!=="wavepier" && done("relight")) add("go-wavepier","부두로");
  world.innerHTML=tideScene(room,design)+`<div class="hill-actions">${links.join("")}</div>`;
  $("#roomUI").innerHTML=action("map",icon("map")+rooms[room]+icon("right"),"place")+
    round("paint6","brush","바닷가 꾸미기")+round("tideGuide","book","항구 안내")+
    `<div class="wing-bar">${tideRooms.map((id,i)=>`<button aria-pressed="${room===id}" data-action="go-${id}">${canVisit(id)?"":"◇"}${["항구","등대","부두"][i]}</button>`).join("")}</div>`;
}
function tideStyle(key,building=false) {
  const d=draft??={...state.design};
  const labels={market:"야시장",lanternroom:"등불",whaleHull:"달고래",whaleSeat:"깃발"};
  const tabs=building?"":segmented(tideStyles.filter(done).map(k=>["style6-"+k,labels[k]]),"style6-"+key);
  const rows=Object.entries(choices).filter(([,c])=>c.need===key).map(([id,c])=>
    `<div class="choice"><strong>${c.label}</strong><div>${c.values.map((label,i)=>
      `<button aria-pressed="${d[id]===i}" data-action="choose6-${id}-${i}">${label}</button>`).join("")}</div></div>`).join("");
  show(building?"tide-outfit":"tide-paint",building?tasks[key].title:"바닷가 꾸미기",
    tabs+`<div class="hill-preview sea-sample">${tideScene(tasks[key].room,d,key)}</div>`+rows,action("keep6",building?"완성하기":"저장하기"));
}
function beamView() {
  if (!done("relight")) return;
  play([523,659,784],.65,.5);
  show("tide-lit","세 번 깜박인 등대",
    `<div class="hill-preview sea-sample">${tideScene("lightroom",state.design)}</div>
    <p>첫 불빛에 안개가 걷히고, 두 번째에 파도가 갈라져요. 세 번째 불빛 아래, 고래 문장이 새겨진 부두가 나타났어요.</p>`,
    action("go-harbor","항구로","secondary small")+action("go-wavepier","고래 부두로","primary small"));
}
function tideFinished(key) {
  if (key==="relight") return beamView();
  if (key==="waveRide") return jewelBook(true);
  if (key==="market") return show("tide-fork","시계 아래 묶인 나룻배",
    `<div class="dispatch">${img("reel6")}${img("chart6")}</div><p>배 안에서 옛 해도를 찾았어요. 등대섬으로 건너가거나 밀물역에 먼저 밤우편을 보내세요.</p>`,
    action("entry-tideMail","밤우편","secondary small")+action("entry-crossing","배 수리하기","primary small"));
  const news={
    chartway:"별채에서 바닷가까지 돌계단을 이었어요.",crossing:"등대섬 꼭대기 등실에 도착했어요.",
    lamprotor:"작업대 ‘항구’에서 렌즈를 연마할 수 있어요.",lanternroom:"이제 세 별을 지나는 빛길을 이어요.",
    tideMail:"태엽 조타륜이 도착했어요.",quayBase:"파도 위에 무대가 생겼어요.",
    whaleHull:"고래가 파도를 기다려요.",whaleSeat:"깃발이 바람에 펄럭여요.",arch6:"지지탑에 축을 달았어요.",
    rig6:"달고래가 공중에 떠올랐어요.",winch6:"태엽과 조타륜을 이었어요.",buoys:"세 높이에 바다 보석이 반짝여요."
  };
  toast(news[key]);
}

// Edges use clockwise bits for north, east, south and west. Store only the
// rotations and trace the beam again on each turn and on save-file import.
const lensMasks=[10,10,12,6,10,9,3,10,10];
const tileTurns=i=>lensMasks[i]===10?2:4;
function tileMask(i,n) {
  const shifted=lensMasks[i]<<n;
  return (shifted&15)|(shifted>>4);
}
function lightPath(tiles) {
  const lit=[];
  let i=0,entry=8,solved=false;
  while (i>=0 && i<9 && !lit.includes(i)) {
    const mask=tileMask(i,tiles[i]);
    if (!(mask&entry)) break;
    lit.push(i);
    const out=mask^entry;
    if (i===8 && out===2) {
      solved=lit.length===9;
      break;
    }
    if ((out===2 && i%3===2) || (out===8 && i%3===0)) break;
    i+=({1:-3,2:1,4:3,8:-1})[out];
    entry=({1:4,2:8,4:1,8:2})[out];
  }
  return {lit,solved,stars:lit.filter(j=>j%3===1).length};
}
function lensBoard(hint=false) {
  const tiles=state.tide.tiles;
  const path=lightPath(tiles);
  const tip=hint?[0,1,2,5,4,3,6,7,8].find(i=>tiles[i]!==0):-1;
  const cells=tiles.map((n,i)=>{
    const mask=tileMask(i,n);
    const edges=[1,2,4,8].filter(b=>mask&b);
    const dirs=edges.map(b=>({1:"위",2:"오른쪽",4:"아래",8:"왼쪽"})[b]).join(" · ");
    const active=path.lit.includes(i);
    const label=`${Math.floor(i/3)+1}행 ${i%3+1}열 ${dirs}${active?", 불 켜짐":""}, 회전`;
    return `<button class="lens-tile ${active?"lit":""} ${tip===i?"guide-turn":""}" data-action="turn6-${i}" aria-label="${label}">
      ${edges.map(b=>`<i class="edge${b}"></i>`).join("")}<b>${i%3===1?"★":"◆"}</b></button>`;
  }).join("");
  const note=path.solved?"세 별이 모두 빛나요. 등대에 불을 켜세요!":tip>=0?
    `테두리가 빛나는 칸을 ${tileTurns(tip)-tiles[tip]}번 돌려요.`:"유리판을 눌러 왼쪽 위에서 오른쪽 아래까지 세 별을 지나는 빛길을 이어요.";
  show("lens-game","등대 빛길 잇기",
    `<div class="lens-panel ${path.solved?"solved":""}"><strong>빛　→</strong>${cells}<strong>→　바다</strong></div>
     <p aria-live="polite"><b>별 ${path.stars} / 3</b>　${note}</p>`,
    path.solved?action("ignite6","등대 켜기"):action("close","나중에","secondary small")+action("hint6","한 칸 힌트","primary small"));
}
function turnLens(i) {
  if (state.task!=="relight" || currentDialog!=="lens-game") return;
  const tiles=state.tide.tiles;
  tiles[i]=(tiles[i]+1)%tileTurns(i);
  save(); drawBoard();
  play([330+lightPath(tiles).lit.length*55],.22);
  lensBoard();
}
function tideObjective() {
  const t=state.tide, puzzle=state.task==="relight",opened=done("waveRide");
  const label=puzzle?"빛길 잇기":t.trip?"이어 타기":opened?"다시 타기":"첫 탑승";
  const hint=puzzle?`등대의 별　${lightPath(t.tiles).stars} / 3`:opened?`바다 보석　${t.relics.length} / 3`:"밧줄을 당겨 높이 올라요";
  $("#objective").innerHTML=`<button class="quest-icon" data-action="openTide">${img(puzzle?lampArt(state.design):whaleArt(state.design),label)}</button>
    <button class="quest-body" data-action="${opened?"jewelBook":"openTide"}"><strong>${opened?"달고래 바이킹":tasks[state.task].title}</strong><span>${hint}</span></button>
    ${canStartDeep()&&!t.trip?action("openTide",label,"secondary small replay-boat")+action("invite7","7장 시작"):action("openTide",label)}`;
}
function openTide() {
  if (!onTideTask() && !done("waveRide")) return tideGuide();
  const room=done("waveRide")?"wavepier":tasks[state.task].room;
  if (state.room!==room) go(room,state.task);
  if (state.task==="relight") return lensBoard();
  const t=state.tide;
  if (!t.trip) t.trip={height:0,phase:"swing",paused:false};
  t.trip.paused=false;
  save(); objective(); whaleRide();
}

// Keep the pivot and cabin mounted while the player changes height. A stop
// lasts until the next tap, including after pausing or reloading the game.
function updateSwing() {
  const {trip,relics}=state.tide;
  const h=trip.height;
  const target=tideJewels[h-1];
  $(".swing-view").style.setProperty("--angle",[0,19,-35,55][h]+"deg");
  $(".swing-scale").innerHTML=tideJewels.map((j,i)=>
    `<span class="${h===i+1?"at-level":""}">${img(j.art)}${i+1}단 ${j.alt}${relics.includes(i+1)?" ✓":""}</span>`).join("");
  $(".swing-note").textContent=h?
    `${target.name}${relics.includes(h)?" · 이미 보관했어요":" · 손에 닿는 높이예요!"}`:
    "밧줄을 한 번 당길 때마다 반대편으로 한 단씩 높이 올라가요.";
  const less=h>0?action("lower6",h===1?"가운데로":"한 단 낮게","secondary small"):"";
  const more=h<3?action("pull6",h===0?"밧줄 당기기":"더 높이","primary small"):"";
  const catchLight=h?action("catch6","빛 건지기","primary small"):"";
  $("#popup .footer").innerHTML=less+more+catchLight;
}
function whaleRide() {
  const trip=state.tide.trip;
  const j=tideJewels[trip.height-1];
  if (trip.phase==="swing") {
    show("whale-ride","달고래 바이킹",
      `<div class="hill-preview swing-view">${tideScene("wavepier",state.design,"",true)}</div>
       <div class="swing-scale"></div><p class="swing-note" aria-live="polite"></p>`,action("pull6","밧줄 당기기"));
    return updateSwing();
  }
  const deep=trip.phase==="depths";
  show("whale-ride",deep?"바다 밑에서 온 신호":j.name,
    `<div class="hill-preview sea-vision ${deep?"depths":j.view}">${deep?"":img(j.art,j.name)}</div>
     <p>${deep?"달고래가 수면을 스칠 때 바닷속에서 세 번 답신이 와요. 망원경이 별을 향해 움직이고 있어요. 바다 아래에 천문대가 있었어요!":j.note}</p>`,
    action("close","잠시 멈춤","secondary small")+
    action("land6",deep||done("waveRide")?"항구에 보관하기":"수면 아래 보기","primary small"));
}
function shiftSwing(delta) {
  const trip=state.tide.trip;
  if (currentDialog!=="whale-ride" || trip?.phase!=="swing") return;
  const h=trip.height+delta;
  if (h<0 || h>3) return;
  trip.height=h;
  save(); updateSwing();
  play([330,392,494,[392,523,659,784][h]],.45,.12);
}
function catchLight() {
  const trip=state.tide.trip;
  if (trip?.phase!=="swing" || !trip.height) return;
  trip.phase="catch";
  save(); play([523,659,784,1047],.6,.15); whaleRide();
}
function land6() {
  const t=state.tide;
  const v=t.trip;
  if (!v || v.paused || v.phase==="swing") return;
  if (!done("waveRide") && v.phase==="catch") {
    v.phase="depths";
    save(); play([330,330,392],.5,.38); return whaleRide();
  }
  const fresh=!t.relics.includes(v.height);
  if (fresh) t.relics.push(v.height);
  t.trip=null;
  if (!done("waveRide")) return complete();
  save(); render(); play([392,523,659,784],.42,.13);
  jewelBook(false,fresh);
}
function jewelBook(first=false,fresh=false) {
  const t=state.tide;
  const all=t.relics.length===3;
  const rows=tideJewels.map((j,i)=>{
    const got=t.relics.includes(i+1);
    return `<div class="bill ${got?"stamped5":""}">${img(j.art)}<span><b>${j.name}</b><small>${i+1}단 · ${j.alt}　${got?"✓ 보관 완료":"밧줄을 "+(i+1)+"번 당겨요"}</small></span></div>`;
  }).join("");
  const note=first?"15 / 15　✦　달고래 바이킹 개장!<br>다른 높이에서도 보석을 찾아보세요.":all?
    "세 보석을 모두 모아 항구 야시장에 유리 보물함을 놓았어요!":"세 높이의 보석을 모으면 야시장에 유리 보물함이 생겨요.";
  show("jewel-book",first?"제6장 · 세 번 깜박인 등대":`바다 보석함　${t.relics.length} / 3`,
    `<div class="hill-preview bill-cover depths">${img(all?"seaglass6":whaleArt(state.design))}</div><p>${note}</p>${rows}`+
    (canStartDeep()&&!t.trip?action("invite7","7장 시작 · 유리병 열기","primary small"):""),
    action("go-harbor","항구로","secondary small")+action("openTide",t.trip?"이어 타기":"다시 타기","primary small"));
  if (all && fresh) sparkle($(".bill-cover"));
}
const tideCommands={
  invite6,beginTide,tideGuide,beamView,openTide,land6,
  tide:()=>selectDrawer("tide"), jewelBook:()=>jewelBook(),
  hint6:()=>lensBoard(true),
  ignite6(){if (state.task==="relight" && ready()) complete();},
  pull6:()=>shiftSwing(1), lower6:()=>shiftSwing(-1), catch6:catchLight,
  paint6(){
    const key=tideStyles.find(k=>done(k) && tasks[k].room===state.room) ?? tideStyles.find(done);
    if (!key) return toast("먼저 항구 야시장을 열어 주세요.");
    tideStyle(key);
  },
  keep6(){
    if (!draft) return;
    const building=currentDialog==="tide-outfit";
    state.design=draft;
    if (building) return complete();
    closeDialog(); save(); render(); toast("항구 꾸미기를 저장했어요.");
  }
};
function tideAction(kind,key,value) {
  if (kind==="go" && tideRooms.includes(key) && !canVisit(key)) {
    const need=tideGate[key];
    show("locked",rooms[key],`<p>먼저 ‘${tasks[need].title}’ 목표를 마쳐 주세요.</p>`,
      available(need)?action("entry-"+need,"목표 보기"):action("tideGuide","복원 목록"));
  } else if (kind==="style6") tideStyle(key);
  else if (kind==="choose6") {
    draft[key]=Number(value);
    tideStyle(choices[key].need,currentDialog==="tide-outfit");
  } else if (kind==="turn6") turnLens(Number(key));
  else return false;
  return true;
}
