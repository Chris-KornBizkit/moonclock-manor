"use strict";

const forestRooms = ["library","dome","oak"];
const forestStyles = ["study","skylight","nest","coach"];
const isForestRoom = () => !!state.forest && forestRooms.includes(state.room);
const canStartForest = () => !state.forest && done("flight") && !!state.hill?.picture;
const onRailTask = () => !!state.forest && ["trial","homecoming"].includes(state.task);
const carArt = d => "acorn"+d.cap+d.port;
const branches = [
  {way:"14호 옆길", flower:"금빛 별꽃", art:"starbloom", scene:"wheelpath", tint:"#ffd757", note:"14호와 눈높이가 같아졌어요. 관람차가 우리 집 노래로 인사해요."},
  {way:"반딧불 숲길", flower:"연두 초롱꽃", art:"bellbloom", scene:"firepath", tint:"#b6ff67", note:"객차 불을 낮추니 작은 초록 불빛들이 유리창에 내려앉아요."},
  {way:"수련 연못길", flower:"분홍 수련", art:"lotus", scene:"pondpath", tint:"#ff85ac", note:"연못에 거꾸로 달리는 열차가 한 대 더 보여요. 분수 위로 꽃잎이 흩어져요."},
  {way:"등꽃 터널길", flower:"보라 등꽃", art:"wisteria", scene:"purplepath", tint:"#cda1ff", note:"포도송이처럼 늘어진 꽃이 커튼처럼 열려요. 멀리 서재의 창문이 보여요."}
];
const illuminated = () => state.forest?.flowers.length===4;
const bouquet = ids => ids.map(n=>img(branches[n].art,branches[n].flower)).join("");
const coachImage = d => `<span class="acorn-car ${d.reading?"wine":"pine"}">${img(carArt(d),"도토리 객차")}<i></i></span>`;
const railwayCar = (d,cls="") => `<div class="sky-line ${cls}"><span class="runner">${coachImage(d)}</span></div>`;
const tint = () => branches[state.forest?.light]?.tint ?? "transparent";
function northView() {
  const flowers=state.forest?.flowers??[];
  return `<div class="north-view" style="--lamp:${tint()}"><div class="north-light"></div>${flowers.length?
    `<div class="north-blooms">${bouquet(flowers)}</div>${railwayCar(state.design,"tiny")}`:'<i class="glint">✦</i>'}</div>`;
}

function northPhoto() {
  if (!canStartForest()) return;
  show("forest-invite","제4장 · 책장 끝의 종착역",northView()+
    "<p>유리 지붕에서 뻗어 나온 두 줄의 선로가 음악실 옆 창가에서 멈춰요. 저 안에 작은 역이 있어요!</p>",
    action("close","나중에","secondary small")+action("beginForest","서재 문 열기 · 4장 시작","primary small"));
}
function beginForest() {
  if (!canStartForest()) return;
  for (const [id,c] of Object.entries(choices)) if (forestTasks[c.need]) state.design[id]=0;
  state.forest={mail:"waiting",route:[0,2],outbound:false,tested:false,trip:null,flowers:[],light:-1};
  state.hill.playing=false;
  state.task="passage";
  selected=undoBoard=lastNeed=null;
  go("saloon");
  taskDialog();
}

function forestGuide() {
  const list=Object.keys(forestTasks).filter(available).map(k=>action("entry-"+k,
    `<strong>${tasks[k].title}</strong><span>${rooms[tasks[k].room]} ›</span>`,"toggle")).join("");
  show("grove-guide",list?"지금 할 수 있는 일":"북쪽 숲 산책",
    `<p>${list?"목표를 눌러 원하는 곳부터 복원하세요. 서재의 육묘함과 온실의 선로 조립대는 작업대 ‘숲’에서 열 수 있어요.":"책장 위 모형으로 길을 바꿔 네 가지 꽃을 모아 보세요."}</p>`+
    (list||action("gardenBook","꽃 수첩 열기"))+
    (done("hoist")&&!done("miniature")?"<p>객차가 기다려요. 이제 서재의 모형을 고쳐요.</p>":""),
    action("map","저택 지도","secondary small")+action("journal","전체 일지","primary small"));
}

// All previews and final rooms use the same furnishings, including the view on arrival.
function forestScene(room,d,preview="",ride=false) {
  const f=state.forest;
  const built=k=>done(k)||preview===k;
  const art=[];
  let aged=false;
  if (room==="library") {
    aged=!built("study");
    if (!aged) {
      art.push(`<div class="tallcase">${img(d.books?"whitebooks":"darkbooks")}</div>
        <div class="reading-seat">${img(d.reading?"readingchair":"settee")}</div>`);
      if (done("miniature")) art.push(`<div class="book-model">${img("minitree")}${done("hoist")?coachImage(d):""}</div>`);
      if (illuminated()) art.push(`<div class="desk-globe" style="--lamp:${tint()}">${img("globe")}</div>`);
      if (ride || done("homecoming")) art.push(railwayCar(d,ride?"arrival":"passing"));
    }
  } else if (room==="dome") {
    aged=!built("skylight");
    if (!aged) {
      art.push(`<div class="temple-lamp" style="--lamp:${tint()}"></div><div class="waterwork">${img(d.fountain?"heron":"shell")}</div>`);
      if (done("arch")) art.push(`<div class="vine-gate">${img("vine4")}</div>`);
      if (done("junction")) art.push(railwayCar(d,done("homecoming")?"passing":"vacant"));
      for(const n of f.flowers) art.push(`<div class="bed bed-${n}">${bouquet([n])}</div>`);
    }
  } else {
    aged=!built("nest");
    if (!aged) {
      art.push(`<div class="weather">${img(d.vane?"birdvane":"starvane")}</div>
        <div class="oak-bed">${img(d.loft?"loftbed":"hammock")}</div><div class="oak-vine">${img("vine3")}</div>`);
      if (done("hoist")) art.push(railwayCar(d,ride?"arrival":"parked"));
      else {
        if (done("canopy")) art.push(railwayCar(d,"vacant"));
        if (built("coach")) art.push(`<div class="parked-car">${coachImage(d)}</div>`);
      }
    }
  }
  return `<div class="hill-set grove ${room} ${aged?"aged":""} ${ride?"reunion":""}">${art.join("")}</div>`;
}
function renderForestRoom() {
  const {room,design}=state;
  document.body.classList.add("estate-mode");
  closeLiveDecor(true);
  const world=$("#world");
  world.className="hill-world "+room;
  const links=[];
  const add=(key,text)=>links.push(action(key,text,"hill-link"));
  if (room==="library") {
    add("go-saloon","음악실");
    if (done("miniature")) add("planRide","모형 열차");
    if (illuminated()) add("gardenBook","유리돔");
    else if (done("study")) add("relax","책 읽기");
  } else if (room==="dome") {
    if (done("skylight")) add("go-summit","언덕");
    add("gardenBook","꽃 수첩");
    if (done("trial")) add("planRide","열차 타기");
  } else if (done("nest")) {
    add("relax","다락에서");
    if (done("trial")) add("planRide","열차 타기");
    if (done("coach")) add("refit-coach","객차 꾸미기");
  }
  world.innerHTML=forestScene(room,design)+`<div class="hill-actions">${links.join("")}</div>`;
  $("#roomUI").innerHTML=action("map",icon("map")+rooms[room]+icon("right"),"place")+
    round("grovePaint","brush","다시 꾸미기")+round("forestGuide","book","북쪽 숲 안내")+
    `<div class="wing-bar">${forestRooms.map((id,i)=>`<button aria-pressed="${room===id}" data-action="go-${id}">${canVisit(id)?"":"◇"}${["서재","온실","나무집"][i]}</button>`).join("")}</div>`;
}
function relax() {
  const library=state.room==="library";
  show("grove-rest",library?"내가 고른 독서 자리":"다락의 작은 창",
    `<div class="hill-preview">${forestScene(state.room,state.design)}</div><p>${library?
    (done("homecoming")?"창밖의 열차와 책장 위 객차가 함께 멈춰요.":"오래된 책갈피에 반딧불 공중열차가 그려져 있어요."):
    "구름다리에 첫 불이 들어왔어요. 관람차가 한 바퀴 도는 동안 여기 누워 있을까요?"}</p>`,
    action("close","일어나기","secondary small")+action(library?"go-dome":"replayWheel",library?"온실 산책":"14호 타기","primary small"));
}

function forestStyle(key,building=false) {
  const d=draft??={...state.design};
  const labels={study:"서재",skylight:"온실",nest:"나무집",coach:"객차"};
  const tabs=building?"":segmented(forestStyles.filter(done).map(k=>["refit-"+k,labels[k]]),"refit-"+key);
  const rows=Object.entries(choices).filter(([,c])=>c.need===key).map(([id,c])=>
    `<div class="choice"><strong>${c.label}</strong><div>${c.values.map((label,i)=>
      `<button aria-pressed="${d[id]===i}" data-action="furnish-${id}-${i}">${label}</button>`).join("")}</div></div>`).join("");
  const preview=key==="coach"?`<div class="coach-sample oak">${railwayCar(d,"display-car")}${img(d.reading?"readingchair":"settee")}</div>`:
    forestScene(tasks[key].room,d,key);
  show(building?"grove-outfit":"grove-paint",building?tasks[key].title:"북쪽 숲 꾸미기",
    tabs+`<div class="hill-preview woodland">${preview}</div>`+rows,action("saveGrove",building?"완성하기":"저장하기"));
}
function forestFinished(key) {
  switch (key) {
    case "passage": return toast("책장 맨 끝에 작은 역이 있어요!");
    case "study": return show("fork","작은 역의 이름은 ‘내 서재’",
      `<div class="dispatch">${img("nursery")}${img("tracing")}</div><p>유리 육묘함과 옛 바퀴의 탁본을 찾았어요. 어디부터 살펴볼까요?</p>
       <button class="destination dome" data-action="go-dome">대온실 천창 열기 ${icon("right")}</button>
       <button class="destination post" data-action="go-post">솔방울역 밤우편 보내기 ${icon("right")}</button>`);
    case "skylight": return show("grove-fork","달맞이 대온실",
      `<div class="dispatch">${img("railbox")}${img("steel4")}</div><p>분수 옆에서 선로 조립대를 찾았어요. 숲과 온실에 갈림 선로가 하나씩 필요해요.</p>`,
      action("entry-arch","꽃등 터널","secondary small")+action("go-oak","나무집으로","primary small"));
    case "nest": return toast("구름다리가 이어졌어요. 아래층에 객차 뼈대가 보여요.");
    case "pineMail": return toast("손잡이는 서재에, 걸이바퀴는 나무집역에 도착했어요.");
    case "miniature": return done("hoist")?openRail():toast("선로가 이어지면 이 모형을 움직일 수 있어요.");
    case "arch": return toast("꽃등 터널이 환하게 빛나요.");
    case "coach": return toast("도토리 객차에 내 자리가 생겼어요.");
    case "canopy": case "junction": return toast(done("canopy")&&done("junction")?"두 갈림길을 모두 이었어요!":"첫 갈림길을 이었어요!");
    case "hoist": return show("grove-ready","반딧불 공중열차",
      `<div class="hill-preview woodland"><div class="coach-sample oak">${railwayCar(state.design,"display-car")}</div></div>
      <p>객차를 매달자 발밑에 반딧불 등이 켜졌어요. ${done("miniature")?"서재로 가서 길을 골라 볼까요?":"이제 모형을 고치러 서재로 돌아가요."}</p>`,
      action("goal",done("miniature")?"모형 시운전":"서재로 이동"));
    case "trial": return boardingPass();
    case "homecoming": return arrival(true);
  }
}

// Each switch selects one of two curves. A separate copy of the route travels with the car.
function modelRail(running=false) {
  const {route,outbound}=state.forest;
  const way=(n,reverse=false)=>{
    const x=40+(n>1?140:0),y=n%2?151:29;
    const from=reverse?x+140:x,to=reverse?x:x+140;
    return `C${from} ${y} ${to} ${y} ${to} 90`;
  };
  const path=outbound?`M320 90 ${way(route[1],true)} ${way(route[0],true)}`:
    `M40 90 ${way(route[0])} ${way(route[1])}`;
  const nodes=["minitree","nursery","darkbooks"];
  const start=outbound?320:40;
  const finish=outbound?40:320;
  const glide=running&&state.motion;
  return `<div class="rail-model"><svg viewBox="0 0 360 180" role="img" aria-label="${route.map(n=>branches[n].way).join(", ")}">
    ${branches.map((b,n)=>`<path d="M${n<2?40:180} 90 ${way(n)}" fill="none" stroke="#170f13" stroke-width="9"/>
      <path d="M${n<2?40:180} 90 ${way(n)}" fill="none" stroke="${route.includes(n)?b.tint:"#bc9972"}" stroke-dasharray="${route.includes(n)?"none":"3 5"}" stroke-width="4"/>
      <image x="${n<2?95:235}" y="${n%2?141:4}" width="31" height="31" opacity="${route.includes(n)?1:0.46}" href="assets/${b.art}.webp"/>`).join("")}
    ${nodes.map((pic,i)=>`<image x="${i*140+12}" y="34" width="56" height="55" href="assets/${pic}.webp"/>
      <text x="${40+140*i}" y="155" text-anchor="middle" font-size="14" fill="#ffecbd">${["나무집","온실","서재"][i]}</text>`).join("")}
    <g ${glide?"":`transform="translate(${running?finish:start} 90)"`}>
      <circle r="5" fill="#ffde7a"/><image href="assets/${carArt(state.design)}.webp" x="-15" y="0" width="30" height="40"/>
      ${glide?`<animateMotion path="${path}" dur="3.3s" fill="freeze"/>`:""}
    </g></svg></div>`;
}
function railObjective() {
  const f=state.forest,trial=state.task==="trial",opened=done("homecoming");
  const label=f.trip?"이어서 타기":trial?"길 고르기":opened?"다시 타기":"첫 탑승";
  const title=opened?"반딧불 공중열차":tasks[state.task].title;
  const hint=opened?`꽃 수첩　${f.flowers.length} / 4`:trial?"서재의 모형 선로":"나무집역 → 북쪽 서재";
  $("#objective").innerHTML=`<button class="quest-icon" data-action="planRide">${img(trial?"minitree":carArt(state.design),label)}</button>
    <button class="quest-body" data-action="${opened?"gardenBook":"planRide"}"><strong>${title}</strong><span>${hint}</span></button>
    ${canStartShow()&&!f.trip?action("planRide",label,"secondary small replay-boat")+action("invitation5","5장 시작"):action("planRide",label)}`;
}
function openRail() {
  if (!onRailTask() && !done("homecoming")) return forestGuide();
  closeBench();
  const f=state.forest;
  if (f.trip) {
    f.trip.paused=false;
    save();
    return trainTrip();
  }
  if (state.task==="trial" && state.room!=="library") go("library");
  if (f.tested&&!done("homecoming")) return boardingPass();
  switchPanel();
}
function switchPanel(running=false) {
  const f=state.forest;
  const buttons=(start)=>`<div class="branch-picks">${[start,start+1].map(n=>{
    const b=branches[n],owned=f.flowers.includes(n);
    return `<button data-action="branch-${n}" aria-pressed="${f.route.includes(n)}">
       ${img(b.art)}<span>${b.way}<small>${owned?"✓ ":""}${b.flower}</small></span></button>`;
  }).join("")}</div>`;
  const route=f.outbound?[...f.route].reverse():f.route;
  const options=done("homecoming")?segmented([["inward","서재로"],["outward","나무집으로"]],f.outbound?"outward":"inward"):"";
  const views=route.map(n=>`<div class="${branches[n].scene}"><span>${branches[n].way}</span></div>`).join("");
  show("switchyard",running?"시운전 · 두 갈림길":"책장 위 모형 열차",
    options+modelRail(running)+`<div class="route-previews">${views}</div>`+
    (running?"<p>실제 선로도 같은 방향으로 움직여요. 이 길로 떠날까요?</p>":
      `<div class="switch-pairs">${buttons(0)}${buttons(2)}</div>`),
    running?action("changeRoad","다시 고르기","secondary small")+action("lockRoad",f.outbound?"서재에서 타기":"나무집에서 타기","primary small"):
    action("runModel","모형 달리기"));
}
function chooseRoad() {
  const f=state.forest;
  if ((!onRailTask() && !done("homecoming")) || f.trip) return;
  if (!f.tested) {
    f.tested=true;
    return complete();
  }
  boardingPass();
}
const terminal=f=>f.outbound?"library":"oak";
function boardingPass() {
  const f=state.forest;
  if (!f.tested || f.trip) return;
  const start=terminal(f);
  if (state.room!==start) go(start);
  const order=f.outbound?[...f.route].reverse():f.route;
  show("boarding","반딧불 공중열차",
    `<div class="hill-preview woodland"><div class="coach-sample ${start}">${railwayCar(state.design,"display-car")}</div></div>
    <strong>${f.outbound?"북쪽 서재 → 나무집역":"나무집역 → 북쪽 서재"}</strong>
    <p>${order.map(i=>branches[i].way).join(" · ")}<br>오늘의 창가 자리가 준비됐어요.</p>`,
    action("changeRoad","길 바꾸기","secondary small")+action("boardTrain","열차에 타기","primary small"));
}
function boardTrain() {
  const f=state.forest;
  if (!done("trial") || f.trip) return;
  f.trip={route:[...f.route],outbound:f.outbound,step:0,paused:false};
  save();
  play([392,523,659],.75,.16);
  trainTrip();
}
function routeVista(id) {
  const d=state.design;
  const detail=[()=>wheelArt(d),()=>'<div class="forest-flies"></div>',
    ()=>`<div class="waterwork">${img(d.fountain?"heron":"shell")}</div><div class="reflection">${coachImage(d)}</div>`,
    ()=>`<div class="garland">${bouquet([3,3,3])}</div>`][id]();
  return `<div class="ride-window ${branches[id].scene}">${detail}${railwayCar(d,"crossing")}
    <div class="trail-bloom">${bouquet([id])}</div></div>`;
}
function trainTrip() {
  const t=state.forest.trip;
  if (!t) return;
  const {step,outbound,route}=t;
  const seq=outbound?[...route].reverse():route;
  const id=seq[step-1],b=branches[id];
  const first=!done("homecoming"),atEnd=step===3;
  const start=terminal(t),end=outbound?"oak":"library";
  const scene=b?routeVista(id):forestScene(atEnd?end:start,state.design,"",true);
  const title=b?b.way:atEnd?(outbound?"참나무 위의 별장":"책장 끝의 종착역"):rooms[start]+" 출발";
  const detail=b?b.note:atEnd?(outbound?"풍향계 아래 열차가 멈춰요. 다락에서 방금 지나온 길을 바라봐요.":"창밖의 열차와 책장 위 작은 열차가 나란히 멈춰요."):
    "도토리 갓에 달빛이 내려앉아요. 한 번 감으면 우리만의 열차가 달려요.";
  const next=["태엽 감기","불빛 모으기","꽃 피우기",outbound?"다락에 눕기":"내 자리에 앉기"][step];
  const found=seq.slice(0,Math.max(0,step-1));
  show("train-trip",title,
    `<div class="rail-view ${outbound?"outbound":""}">${scene}<span class="room-number">${step+1} / 4</span></div>
    <div class="light-jar">${bouquet(found)}${found.length===0?(first?"첫 귀가":"다시 만난 열차"):found.map(n=>branches[n].flower).join(" · ")}</div><p>${detail}</p>`,
    action("pauseTrain","나중에","secondary small")+action("rideNext",next,"primary small"));
}
function rideNext() {
  const f=state.forest,t=f.trip;
  if (!t) return;
  if (t.step<3) {
    t.step++;
    save();
    if (t.route[t.outbound?2-t.step:t.step-1]===0) playTune(state.design.melody);
    else play([440,659,880],.55,.12);
    return trainTrip();
  }
  const before=f.flowers.length;
  f.flowers=[...new Set([...f.flowers,...t.route])];
  f.trip=null;
  f.outbound=!t.outbound;
  if (!done("homecoming")) return complete();
  go(terminal(f));
  play([392,523,659,784,1047],.7,.19);
  arrival(false,before<4&&illuminated());
}
function arrival(first,unlocked=false) {
  const f=state.forest;
  const note=first?"13 / 13　✦　공중열차 개장!<br>“내가 고른 길이 집까지 따라왔다.”<br>책장 맨 아래, 철교 너머 작은 극장 간판이 켜져요.":
    unlocked?"네 가지 꽃이 모두 피었어요. 서재 책장에 사계절 유리돔이 놓였어요!":"새로 피운 꽃은 대온실에서 계속 볼 수 있어요.";
  show("rail-end",first?"제4장 · 책장 끝의 종착역":unlocked?"사계절 유리돔":"오늘의 꽃길",
    (unlocked?globeShelf():northView())+
    `<div class="light-jar">${bouquet(f.flowers)} ${f.flowers.length} / 4</div><p>${note}</p>`+
    (canStartShow()?action("invitation5","5장 시작 · 철교 건너편"):""),
    action("go-dome","대온실로","secondary small")+action("gardenBook",unlocked?"조명 고르기":"꽃 수첩 보기","primary small"));
}
function globeShelf() {
  const n=state.forest.light;
  return `<div class="globe-shelf library" style="--lamp:${tint()}">${img("globe","사계절 유리돔")}
    ${n!==-1?`<div class="globe-petal">${bouquet([n])}</div>`:""}</div>`;
}
function gardenBook() {
  const f=state.forest,all=illuminated(),onboard=f.trip!==null;
  const list=branches.map((b,n)=>{
    const have=f.flowers.includes(n);
    return `<button class="bloom-card ${have?"in-bloom":""}" data-action="bloom-${n}" aria-pressed="${all&&f.light===n}" ${!done("trial")||(!all&&onboard)?"disabled":""}>
      ${img(b.art)}<span>${have?"✓ ":""}${b.flower}<small>${b.way}</small></span></button>`;
  }).join("");
  const note=all?"꽃을 누르면 유리돔과 대온실의 조명 색이 바뀌어요.":onboard?"운행 중인 열차에 돌아가면 꽃을 마저 피울 수 있어요.":
    done("trial")?"피우고 싶은 꽃을 눌러 길을 고르세요. 두 구간을 다 지나면 꽃이 수첩에 남아요.":"첫 운행을 마치면 지나온 길의 꽃이 대온실에 피어요.";
  show("garden-book",`꽃 수첩　${f.flowers.length} / 4`,
    (all?globeShelf():`<div class="hill-preview woodland">${forestScene("dome",state.design)}</div>`)+
    `<div class="bloom-rows">${list}</div><p>${note}</p>`,
    (all?action("noTint","기본 조명","secondary small"):action("go-dome","대온실로","secondary small"))+
    (done("trial")?action("planRide",onboard?"이어서 타기":"다시 타기","primary small"):action("forestGuide","복원 안내","primary small")));
}

const forestCommands={
  northPhoto,beginForest,forestGuide,bookFour:()=>journal(3),forest:()=>selectDrawer("forest"),
  grovePaint(){
    if (!done("study")) return toast("먼저 서재를 꾸며 주세요.");
    const key=({library:"study",dome:"skylight",oak:"nest"})[state.room];
    forestStyle(done(key)?key:"study");
  },
  saveGrove(){
    const building=currentDialog==="grove-outfit";
    state.design=draft;
    if (building) return complete();
    closeDialog(); save(); render(); toast("꾸미기를 저장했어요.");
  },
  planRide:openRail,relax,gardenBook,boardTrain,rideNext,
  inward(){state.forest.outbound=false;save();switchPanel();},
  outward(){state.forest.outbound=true;save();switchPanel();},
  changeRoad:()=>switchPanel(),lockRoad:chooseRoad,
  runModel(){play([523,784,880,1047],.55,.22);switchPanel(true);},
  pauseTrain:()=>closeDialog(),
  noTint(){setGlow(-1);}
};
function setGlow(n) {
  if (!illuminated()) return;
  state.forest.light=n;
  save(); render(); gardenBook(); play([659,988]);
}
function forestAction(kind,key,value) {
  if (kind==="go" && forestRooms.includes(key) && !canVisit(key)) {
    const need=({library:"passage",dome:"study",oak:"skylight"})[key];
    show("locked",rooms[key],`<p>먼저 ‘${tasks[need].title}’ 목표를 마쳐 주세요.</p>`,action("entry-"+need,"목표 보기"));
  } else if (kind==="refit") forestStyle(key);
  else if (kind==="furnish") {
    draft[key]=Number(value);
    forestStyle(choices[key].need,currentDialog==="grove-outfit");
  } else if (kind==="bloom" && illuminated()) setGlow(Number(key));
  else if (kind==="branch" || kind==="bloom") {
    const f=state.forest,n=Number(key);
    if (f.trip) return true;
    if (kind==="bloom") {
      const other=n<2?[2,3]:[0,1];
      const missing=other.find(id=>!f.flowers.includes(id));
      if (missing!==undefined) f.route[missing>>1]=missing;
    }
    f.route[n>>1]=n;
    save(); play([392,523,659,784].slice(n,n+1));
    switchPanel();
  } else return false;
  return true;
}
