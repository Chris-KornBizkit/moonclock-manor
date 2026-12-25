"use strict";

// The old two chapters keep their own save shape until the player accepts the invitation.
const hillRooms = ["saloon","terrace","summit"];
const hillStyles = ["music","bridge","tune","cabin"];
const isHillRoom = () => !!state.hill && hillRooms.includes(state.room);
const usesOverlay = () => isEstateMode() || isHillRoom() || isForestRoom() || isTheatreRoom() || isTideRoom() || isDeepRoom() || isSkyRoom() || isSnowRoom() || !!atlasRoom[state.room];
const canStartHill = () => !state.hill && done("album") && state.lake?.cards.rose && state.lake.cards.rail && !state.lake.voyage;
const atFinale = () => !!state.hill && ["lights","flight"].includes(state.task);
const tunes = [[523,659,784,880,784,659,587,523],[659,587,523,392,440,392,494,523]];

function playTune(n) {
  play(tunes[n],.95,n ? .47 : .32);
}

function projectHill(today = false) {
  if (!canStartHill()) return;
  const scene = today ? '<div class="then-now now"><span>오늘의 언덕</span></div>' :
    '<div class="then-now"><span>옛 개장일</span></div>';
  show("invitation","제3장 · 열네 번째 불빛",scene +
    segmented([["pastHill","그때"],["todayHill","지금"]],today?"todayHill":"pastHill") +
    (today ? "<p>관람차는 사라졌는데 물 위에 14라는 숫자가 남았어요. 저택 2층에서 피아노 소리가 들려요!</p>" :
    "<p>다실 환등기에 두 엽서를 포개자 오래전 저택의 개장식이 비쳤어요. 오늘의 언덕과 비교해 볼까요?</p>"),
    today ? action("beginHill","회랑에서 3장 시작") : action("todayHill","지금의 언덕 보기"));
}

function beginHill() {
  if (!canStartHill()) return;
  for (const [id,choice] of Object.entries(choices)) if (hillTasks[choice.need]) state.design[id] = 0;
  state.hill = { mail:"waiting", lit:0, playing:false, trip:null, picture:null };
  state.task = "stairs";
  lastNeed = selected = undoBoard = null;
  go("hall");
  taskDialog();
}

// Each region shares a small strip of previews. Wait until it approaches
// the scroll window instead of downloading the full-size room paintings.
const mapObserver = typeof IntersectionObserver === "undefined" ? null :
  new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting || !target.isConnected) continue;
      revealMapRow(target);
      mapObserver.unobserve(target);
    }
  }, {root:document.getElementById("popup"), rootMargin:"150px 0px"});

function revealMapRow(row) {
  row.style.setProperty("--sheet", `url("assets/ui/map-${row.dataset.strip}.webp")`);
}

function hillMap() {
  const groups = [["본관",["parlor","hall","post","saloon"]],["호숫가",["garden","tea","dock"]],["언덕",["terrace","summit"]]];
  if (state.forest) groups.unshift(["북쪽 숲",forestRooms]);
  if (state.playhouse) groups.unshift(["철교 건너",theatreRooms]);
  if (state.tide) groups.unshift(["바닷가",tideRooms]);
  if (state.abyss) groups.unshift(["해저 탐험",deepRooms]);
  if (state.sky) groups.unshift(["유리 정원과 하늘",skyRooms]);
  if (state.snow) groups.unshift(["설원역과 밤기차",snowRooms]);
  for (const b of atlasBooks) if (state[b.store]) groups.unshift([b.number+"장 · "+b.title,b.stops.map((_,a)=>wingId(b.number,a))]);
  const groupsHTML = groups.map(([name,ids])=>`<section class="region" data-strip="${ids[0]}" style="--rows:${ids.length}"><b>${name}</b><div>${ids.map((id,i)=>{
    const mark = !canVisit(id) ? icon("lock") : id===state.room ? "현재" : tasks[state.task].room===id ? "✦" : icon("right");
    return `<button class="destination map-tile" style="--row:${i*100/(ids.length-1)}%" data-action="go-${id}">${rooms[id]}<small>${mark}</small></button>`;
  }).join("")}</div></section>`).join("");
  show("hill-map","저택 지도",groupsHTML,action(state.voy10?"vguide":state.snow?"snowGuide":state.sky?"skyGuide":state.abyss?"deepGuide":state.tide?"tideGuide":state.playhouse?"showGuide":state.forest?"forestGuide":"hillGuide","복원 안내","secondary small")+action("journal","저택 일지","primary small"));
  // Paint the first screen without waiting for the first observer callback.
  popup.querySelectorAll(".region").forEach((row, i) => {
    if (i < 4 || !mapObserver) revealMapRow(row);
    else mapObserver.observe(row);
  });
}
function hillGuide() {
  const lanes = [["저택 2층","stairs","music"],["장미원 길","bridge","pavilion"],["밤우편","bellMail","tune"],["관람차","spindle","lower","cabin","upper","lights","flight"]];
  show("hill-guide","언덕까지 가는 길",`<p>음악실을 꾸미면 다리와 우편을 원하는 순서로 진행할 수 있어요. 대합실과 소포가 모두 준비되면 주축을 걸어요.</p>${lanes.map(([title,...ids])=>{
    const key=ids.find(id=>!done(id));
    return key ? action("entry-"+key,`<strong>${title}</strong><span>${tasks[key].title} ›</span>`,"toggle") :
      `<div class="toggle"><strong>${title}</strong><span>✓ 완성</span></div>`;
  }).join("")}<p>작업대의 ‘언덕’ 서랍에서 악보와 황동을 꺼내세요. 부품을 설치해 두면 다른 장소를 다녀와도 그대로예요.</p>`,action("map","지도 보기"));
}

// The cabins hang from fourteen individual pivots. The wheel turns under them.
function wheelArt(design, stage = "upper", lit = 7, focus = false) {
  const spokes = Array.from({length:14},(_,i)=>`<g transform="rotate(${360*i/14} 180 180)">
    <path d="M180 168 L176 38 Q180 12 184 38 Z" fill="#bd7027" stroke="#ffe593" stroke-width="1.5"/>
    <path d="M178 131 Q169 91 153 89 Q133 84 142 73 Q150 68 151 79 M179 57 Q159 38 133 31" fill="none" stroke="#ffc568" stroke-width="2"/>
    <circle cx="180" cy="24" r="6" fill="#ffe898" stroke="#783918" stroke-width="2"/>
    </g>`).join("");
  const pins = Array.from({length:14},(_,i)=>{
    const angle=(i+1)*Math.PI/7 + Math.PI, pair=i%7;
    const status=pair<lit?"bright":focus && pair===lit?"target":"asleep";
    return `<span class="hanger ${status} ${design.pane?"opal":""}" style="left:${50+43.33*Math.sin(angle)}%;top:${50-43.33*Math.cos(angle)}%;--beat:${pair}">
      <span class="suspended">${img(design.roof?"crescent":"crown")}${focus && pair===lit ? `<b>${i+1}</b>` : ""}</span></span>`;
  }).join("");
  const full = stage==="upper";
  return `<div class="great-wheel ${lit===7&&full&&!focus?"revolving":""} ${design.melody?"slow":""}" aria-hidden="true">
    <svg class="trestle" viewBox="0 0 360 360"><path d="M93 360L180 180L267 360 M112 360L180 180L248 360" stroke="#673019" stroke-width="11" fill="none"/>
    <path d="M93 360L180 180L267 360 M112 360L180 180L248 360" stroke="#ecae4f" stroke-width="6" fill="none"/>
    <path d="M93 360L180 180L267 360" stroke="#fff4b9" stroke-width="3" stroke-dasharray="2 6" fill="none"/></svg>
    <div class="flywheel">${stage==="spindle"?"":`<svg class="wheel-rim ${full?"":"half-built"}" viewBox="0 0 360 360">
    <circle cx="180" cy="180" r="156" stroke="#713515" fill="none" stroke-width="11"/>
    <circle cx="180" cy="180" r="156" stroke="#e79734" fill="none" stroke-width="8"/>
    <circle cx="180" cy="180" r="156" stroke="#fff7bf" fill="none" stroke-width="4" stroke-dasharray="2 5"/>
    <circle cx="180" cy="180" r="146" stroke="#ffd57d" stroke-width="2" fill="none"/>
    ${spokes}</svg>`}${full?pins:""}</div><div class="star-hub">✦</div></div>`;
}

function musicArt(d, furnished) {
  return furnished ? `<div class="drape left-fold">${img(d.drape?"lace":"velvet")}</div><div class="drape">${img(d.drape?"lace":"velvet")}</div>
    <div class="rosette">${img(d.window?"lily":"glass3")}</div>
    <div class="concert">${img(d.piano?"ivory":"walnut")}</div>` : "";
}
function terraceArt(d, restored) {
  return restored ? `<div class="terrace-seat">${img(d.gardenSeat?"teapair":"bench")}</div>` : "";
}
function passenger(d) {
  return `<div class="passenger ${d.pane?"opal":""}">${img(d.roof?"crescent":"crown")}<span>14</span></div>`;
}
function hillScene(room,d,preview=false) {
  let content="";
  let mode="";
  if (room==="saloon") {
    content=musicArt(d,preview||done("music"));
    if (!preview && done("tune")) content+=action("playSong",img("musicbox","오르골 연주"),"scene-song");
    if (!preview && done("flight")) content+=action("lookPhoto",nightPhoto(state.hill.picture),"scene-photo");
  } else if (room==="terrace") {
    content=terraceArt(d,preview||done("bridge"));
    if ((preview||done("bridge")) && d.roses) mode="white-rose";
    if (!preview && !done("bridge")) mode="aged";
    if (!preview && done("pavilion")) content+=`<div class="under-bridge">${boat(d,true,true)}</div>`;
  } else {
    if (done("spindle")) {
      const stage=done("upper")?"upper":done("lower")?"lower":"spindle";
      content=wheelArt(d,stage,state.hill.lit);
      if (stage==="lower") content+=`<div class="mirror-rim">${img("brass4")}</div>`;
      if (done("cabin")&&!done("upper")) content+=passenger(d);
    } else if (!done("pavilion")) mode="aged";
  }
  return `<div class="hill-set ${room} ${mode}">${content}</div>`;
}

function renderHillRoom() {
  const {room,design}=state;
  document.body.classList.add("estate-mode");
  closeLiveDecor(true);
  const world=$("#world");
  world.className = "hill-world "+room;
  const tools=[];
  if (room==="saloon" && done("music")) {
    tools.push(action("balcony","발코니","hill-link"));
    tools.push(action(done("tune")?"playSong":"go-post",done("tune")?"곡 듣기":"밤우편","hill-link"));
    if (done("passage")) tools.push(action("go-library","서재","hill-link"));
  }
  if (room==="terrace" && done("bridge")) tools.push(action("sitTerrace",design.gardenSeat?"찻상에 앉기":"벤치에 앉기","hill-link"),action("go-summit","언덕으로","hill-link"));
  if (room==="summit" && done("pavilion")) tools.push(action("waitingRoom","대합실","hill-link"),action("go-dock","선착장","hill-link"));
  if (room==="summit" && done("skylight")) tools.push(action("go-dome","대온실","hill-link"));
  world.innerHTML=hillScene(room,design)+`<div class="hill-actions">${tools.join("")}</div>`;
  $("#roomUI").innerHTML=action("map",icon("map")+rooms[room]+icon("right"),"place")+
    round("hillPaint","brush","다시 꾸미기")+round("album","book","호수 엽서첩")+
    `<div class="wing-bar">${hillRooms.map((id,i)=>`<button aria-pressed="${room===id}" data-action="go-${id}">${!canVisit(id)?"◇ ":""}${["음악실","테라스","언덕"][i]}</button>`).join("")}</div>`;
}

function hillStyle(key,building=false) {
  const design=draft??={...state.design};
  const tabs=building?"":segmented(hillStyles.filter(done).map(id=>["style-"+id,({music:"음악실",bridge:"테라스",tune:"연주곡",cabin:"14호"})[id]]),"style-"+key);
  const rows=Object.entries(choices).filter(([,v])=>v.need===key).map(([id,entry])=>
    `<div class="choice"><strong>${entry.label}</strong><div>${entry.values.map((v,n)=>`<button aria-pressed="${design[id]===n}" data-action="pick-${id}-${n}">${v}</button>`).join("")}</div></div>`).join("");
  const preview=key==="cabin"?`<div class="cabin-sample">${passenger(design)}${img(design.pattern?"flower":"stripe","응접실 의자")}</div>` :
    hillScene(tasks[key].room,design,true);
  show(building?"outfit":"repaint",building?tasks[key].title:"다시 꾸미기",tabs+`<div class="hill-preview">${preview}</div>`+rows+
    (key==="tune"?`<p>${state.sound?"곡 이름을 눌러 미리 들어 보세요.":"효과음을 켜면 곡을 들을 수 있어요."}</p>`:""),
    action("keepStyle",building?"완성하기":"저장하기"));
}
function hillFinished(key) {
  switch (key) {
    case "stairs": return toast("2층 음악실이 열렸어요!");
    case "music": return show("paths","건반 아래 작은 서랍",`<div class="dispatch">${img("keys")}${img("punch")}${img("letter")}</div>
      <p>악보 천공기와 옛 제작소의 주소를 찾았어요. 먼저 어디로 갈까요?</p>
      <button class="destination terrace" data-action="go-terrace">장미 아치교 잇기 ${icon("right")}</button>
      <button class="destination post" data-action="go-post">종소리역 밤우편 보내기 ${icon("right")}</button>`);
    case "bridge": return show("path","장미 터널이 열렸어요",`<div class="hill-preview">${hillScene("terrace",state.design)}</div><p>돌계단 위에 불 꺼진 대합실이 보여요.</p>`,action("go-summit","언덕 오르기"));
    case "pavilion": return waitingRoom();
    case "bellMail": return toast("원통은 음악실에, 주축은 대합실에 도착했어요.");
    case "tune": playTune(state.design.melody); return toast(choices.melody.values[state.design.melody]+" 첫 연주예요.");
    case "spindle": return toast("주축의 별이 움직이기 시작했어요.");
    case "lower": return toast("물속에 비친 반원과 이어졌어요.");
    case "cabin": return toast("14호와 함께 열세 칸의 마감도 끝났어요.");
    case "upper": return toast(done("tune")?"열네 칸이 걸렸어요. 불을 켜 볼까요?":"음악실에서 첫 곡을 골라 주세요.");
    case "lights": return ticketBooth();
    case "flight": return photoDialog(true);
  }
}
function waitingRoom() {
  show("waiting","언덕 대합실",`<div class="dispatch">${img("former")}${img(done("lights")?"admission":"crown")}</div>
    <p>${done("lights")?"첫 승차권이 기다리고 있어요.": "황동 성형대와 탑승 칸 14개의 골조를 찾았어요. 이제 선착장에서도 언덕으로 올 수 있어요."}</p>`,
    action("hillGuide","복원 안내","secondary small")+action(done("flight")?"replayWheel":"goal",done("lights")?"14호 타기":"다음 목표","primary small"));
}

// The matching game uses memories, never consumes board items.
function memories() {
  const d=state.design;
  return [
    ["duck","황동 오리","벽난로 위 오리를 깨운 건 무엇일까요?", "gear1",["gear1","cloth3"],"벽난로 위 오리가 고개를 들어요.","부품 서랍에서 꺼낸 작은 태엽을 감았어요."],
    ["letter","공방 봉투","첫 밤우편의 답장에 든 부품은?", "bearing",["glass3","bearing","type2"],"첫 소포의 끈이 풀려요.","찻잔을 돌리려면 중심 베어링이 필요했어요."],
    [d.deck?"reddeck":"sanddeck","원형 데크","장미원에서 이 위에 올린 건?", "cup",["gear3","paddlewheel","cup"],"장미원에 전구가 켜져요.","세 개의 찻잔이 빙글빙글 돌았어요."],
    ["teatime","다실 차탁","찻잔 위에 꽃빛을 드리운 건?", "glass3",["glass3","type2","cloth3"],"차탁 위로 꽃빛이 번져요.","두 색유리 원판을 포개 장미창을 만들었어요."],
    [boatArt(d,true),"태엽 오리배","배 옆에서 돌며 물결을 만든 건?", "paddlewheel",["bearing","paddlewheel","cloth3"],"잔물결이 계단에 닿아요.","큰 구동기를 달자 물레방아가 돌았어요."],
    ["train","밤기차 철교","철교에서 물에 비친 빛을 맞춰 찍은 건?", "mark",["gear1","glass3","mark"],"철교 위로 기적이 울려요.","철교 오른쪽에 초승달이 떠올랐어요."],
    [d.pattern?"flower":"stripe","응접실 창가","처음 꾸민 의자와 같은 방석을 놓으세요.", "cloth3",["cloth3"],"열네 번째 칸에 내 자리가 생겼어요.",""]
  ];
}
function finaleObjective() {
  const h=state.hill, puzzle=state.task==="lights";
  const label=puzzle?"불 켜기":h.trip?"시승 계속":h.picture?"다시 타기":"탑승하기";
  const title=puzzle?tasks.lights.title:h.picture?"열네 번째 불빛":"14호 첫 손님 되기";
  const detail=puzzle?`추억 ${h.lit} / 7 쌍`:h.picture?"야경 사진 보기":"첫 승차권에 소인 찍기";
  const start=h.picture&&!h.trip;
  $("#objective").innerHTML=`<button class="quest-icon" data-action="task">${img(puzzle?"musicbox":"admission",label)}</button>
    <button class="quest-body" data-action="${h.picture?"lookPhoto":"task"}"><strong>${title}</strong><span>${detail}</span></button>
    ${start?action("task",label,"secondary small replay-boat")+action("northPhoto","4장 시작"):action("task",label)}`;
}
function openFinale() {
  if (!atFinale() && !done("flight")) return;
  if (state.room!=="summit") go("summit");
  closeBench();
  state.hill.playing=true;
  save();
  if (state.task==="lights") return lightPanel();
  if (state.hill.trip) return cabinRide();
  ticketBooth();
}
function lightPanel(message="") {
  const h=state.hill,n=h.lit;
  const [item,title,question,,options]=memories()[n];
  const custom={cup:["회전 찻잔",state.design.cups?"stars":"berry"],paddlewheel:["물레방아","paddlewheel"],mark:["초승달 소인","mark"],glass3:["장미창",state.design.window?"lily":"glass3"]};
  const buttons=options.map(id=>{
    const [name,pic]=custom[id]??[items[id].name,id];
    return action("pair-"+id,img(pic)+`<span>${n===6?"내 자리 놓기":name}</span>`,"memory-btn");
  }).join("");
  show("illuminate","일곱 쌍의 불 켜기",`<div class="pair-stage summit">${wheelArt(state.design,"upper",n,true)}</div>
    <div class="pair-info"><strong>${n+1}호 ↔ ${n+8}호</strong><span>점등 ${n} / 7 쌍</span></div>
    <div class="pair-clue">${img(item)}<div><b>${title}</b><br>${question}</div></div>
    <div class="memory-options">${buttons}</div><div role="status" class="pair-status">${message||"아래 그림에서 짝을 골라 보세요."}</div>`,
    action("pauseHill","나중에","secondary small")+(n===6?"":action("recall","기억 보기","primary small")));
}
function matchMemory(id) {
  const h=state.hill,n=h.lit;
  const entry=memories()[n];
  if (id!==entry[3]) {
    $(".pair-status").textContent="다른 추억의 물건이에요. 한 번 더 골라 보세요.";
    return;
  }
  h.lit++;
  play(tunes[state.design.melody].slice(n,n===6?8:n+1),.85,.34);
  if (h.lit===7) return complete();
  save();
  objective();
  lightPanel(entry[5]);
}

function ticketBooth() {
  show("tickets",done("flight")?"다시 만난 14호":"14호의 첫 손님",`<div class="ticket-scene summit">${wheelArt(state.design)}</div>
    <div class="pair-clue">${img("admission")}<div>열네 칸이 모두 빛나요. 승차권에 소인을 찍어 먼저 볼 풍경을 골라 주세요.</div></div>`,
    action("boardRose","장미 소인")+action("boardRail","초승달 소인","secondary"));
}
function boardCabin(stamp) {
  const h=state.hill;
  h.playing=true;
  h.trip={stamp,step:0};
  save();
  playTune(state.design.melody);
  cabinRide();
}
function aerial(d,stamp) {
  return `<div class="aerial ${stamp}">
    <div class="vista-cups">${attraction(d,true,true)}</div>
    <div class="vista-duck">${boat(d,true,true)}</div>
    <div class="vista-rose ${d.roses?"white-rose":""}">${img("hydrangea")}</div>
    <i class="vista-window">✦</i>
    ${stamp==="rail"?`<div class="vista-train">${img("train")}</div>`:""}
    <div class="night-mark">${stampShape(stamp)}</div></div>`;
}
function chairWindow(d) {
  return `<div class="chair-window ${d.chair?"east-side":""}">${img(d.pattern?"flower":"stripe")}<b>✦</b></div>`;
}
function cabinRide() {
  const {step,stamp}=state.hill.trip, d=state.design;
  const first=stamp==="rose";
  const boarding=`<div class="cabin-sample">${passenger(d)}${img(d.pattern?"flower":"stripe")}</div>`;
  const views=[boarding,scenery(stamp,d),done("homecoming")?northView():aerial(d,stamp),chairWindow(d),aerial(d,stamp)];
  const titles=["14호에 올라타기",first?"장미원을 지나":"철교를 지나","저택 위에서","나의 첫 번째 자리","불빛을 담은 한 장"];
  const notes=["처음 응접실에서 고른 "+choices.pattern.values[d.pattern]+" 방석이 기다리고 있어요.",
    first?"내가 꾸민 찻잔이 발아래 작아져요.":"기적 소리를 따라 열차의 불빛이 길게 이어져요.",
    "음악실과 호수, 장미원이 한눈에 보여요. 저기, 내 방에도 불이 켜져 있네요.",
    "“처음 놓은 의자가 여기서도 보인다.”","북쪽 숲에 낯선 유리 지붕이 반짝여요. 이 순간을 음악실에 걸어 둘까요?"];
  const labels=["올라가기","꼭대기에 멈추기","응접실 창 보기","사진 찍고 내리기",done("flight")?"사진 교체하기":"음악실에 걸기"];
  if (done("homecoming")) notes[2]="공중열차가 유리 지붕을 지나가요. 우리가 피운 꽃들이 여기서도 보여요!";
  show("sky-ride",titles[step],`<div class="cabin-view view-${step} ${d.pane?"sea-glass":""}">${views[step]}${step?'<span class="room-number">14</span>':""}</div><p>${notes[step]}</p>`,
    (step===4&&done("flight")?action("keepPhoto","기존 사진 유지","secondary small"):action("pauseHill","나중에","secondary small"))+
    action("rise",labels[step],"primary small"));
}
function advanceRide() {
  const h=state.hill;
  if (h.trip.step<4) {
    h.trip.step++;
    save();
    play([523,659,784],.4,.18);
    return cabinRide();
  }
  h.picture={stamp:h.trip.stamp,design:{...state.design}};
  h.trip=null;
  h.playing=false;
  state.room="saloon";
  if (!done("flight")) return complete();
  go("saloon");
  photoDialog(false);
}
function nightPhoto(picture) {
  return `<div class="night-print">${aerial(picture.design,picture.stamp)}</div>`;
}
function photoDialog(first=false) {
  show("night-album",first?"제3장 · 열네 번째 불빛":"음악실의 야경 사진",
    nightPhoto(state.hill.picture)+`<p>${first?"12 / 12　✦　오르골 대관람차 개장!<br>":""}${routes[state.hill.picture.stamp].stamp} 소인 · 14호에서 본 달태엽 저택<br>저 멀리 북쪽 숲의 유리 지붕이 보여요.</p>`+
    (canStartForest()?action("northPhoto","4장 시작 · 북쪽 숲 확대"):""),
    action("go-saloon","음악실로","secondary small")+action(state.forest?"replayWheel":"task","다시 타기","primary small"));
}
function hillOutlook(location) {
  const room=location==="parlor",d=state.design;
  const ferris=done("spindle")?wheelArt(d,done("upper")?"upper":done("lower")?"lower":"spindle",state.hill.lit):"";
  show("look",room?"응접실에서 본 14호":location==="terrace"?"테라스의 두 불빛":"음악실 발코니",
    `<div class="outlook ${room?"garden":"summit"}">${ferris}${attraction(d,true,true)}</div>
    <p>${done("flight")?"14호와 응접실 창이 한 음을 주고받아요.":"저택의 불빛이 언덕까지 번져요."}</p>`,
    action("close","돌아가기","secondary small")+action(room?"go-garden":"map",room?"장미원으로":"지도 보기","primary small"));
}

const hillCommands={
  replayWheel:openFinale,
  projectHill:()=>projectHill(), pastHill:()=>projectHill(), todayHill:()=>projectHill(true), beginHill,
  bookThree:()=>journal(2), hill:()=>selectDrawer("hill"), hillGuide, waitingRoom,
  hillPaint(){
    const key=({saloon:"music",terrace:"bridge",summit:"cabin"})[state.room];
    if (!done("music")) return toast("먼저 달빛 음악실을 완성해 주세요.");
    hillStyle(done(key)?key:"music");
  },
  keepStyle(){
    const building=currentDialog==="outfit";
    state.design=draft;
    if (building) return complete();
    closeDialog(); save(); render(); toast("새 꾸미기를 저장했어요.");
  },
  playSong(){
    if (!state.sound) return toast("효과음을 켜면 음악을 들을 수 있어요.");
    playTune(state.design.melody);
    toast(choices.melody.values[state.design.melody]+" ♪");
  },
  sitTerrace:()=>hillOutlook("terrace"), balcony:()=>hillOutlook("saloon"),
  pauseHill(){state.hill.playing=false;save();closeDialog();objective();},
  recall(){ $(".pair-status").textContent=memories()[state.hill.lit][6]; },
  boardRose:()=>boardCabin("rose"), boardRail:()=>boardCabin("rail"),
  rise:advanceRide, lookPhoto:()=>photoDialog(false),
  keepPhoto(){ state.hill.trip=null; state.hill.playing=false; go("saloon"); photoDialog(false); }
};
function hillAction(kind,key,value) {
  if (kind==="go" && hillRooms.includes(key) && !canVisit(key)) {
    const need=({saloon:"stairs",terrace:"music",summit:"bridge"})[key];
    show("locked",rooms[key],`<p>먼저 ‘${tasks[need].title}’ 목표를 마쳐 주세요.</p>`,action("entry-"+need,"목표 보기"));
  } else if (kind==="style") hillStyle(key);
  else if (kind==="pick") {
    draft[key]=Number(value);
    if (key==="melody") playTune(draft.melody);
    hillStyle(choices[key].need,currentDialog==="outfit");
  } else if (kind==="pair") matchMemory(key);
  else return false;
  return true;
}
