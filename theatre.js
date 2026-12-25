"use strict";

const theatreRooms=["villa","studio","theatre"];
const theatreStyles=["lounge","director","canopyTop","pipe"];
const isTheatreRoom=()=>!!state.playhouse && theatreRooms.includes(state.room);
const canStartShow=()=>!state.playhouse && done("homecoming");
const onShowTask=()=>!!state.playhouse && ["cue","premiere"].includes(state.task);
const directorArt=d=>d.puppet?"rabbit":"fox";
const plays=[
  {seat:"백마",art:"whitehorse",title:"유리 호수의 백조",set:"swanset",prop:"swan",name:"백조",ticket:"백조표",
    clue:"호수에서 가장 긴 목을 가진 배우예요.",line:"왕관을 잃어버린 여왕 백조가 물가를 맴돌아요. 물 밑에서 금빛이 반짝여요.",
    verb:"달빛 거울 들기",ending:"호수를 비추자 잠들었던 왕관이 떠올라요. 여왕이 고개를 숙여 왕관을 쓰고, 하얀 깃으로 내게 인사해요."},
  {seat:"흑마",art:"blackhorse",title:"자정의 등불 열차",set:"trainset",prop:"paperlamp",name:"종이등",ticket:"등불표",
    clue:"밤하늘로 띄울 작은 불빛이에요.",line:"야시장의 마지막 손님이 길 잃은 열차를 기다려요. 맞은편 둑까지 불빛을 전해 볼까요?",
    verb:"종이등 띄우기",ending:"불빛을 따라 자정 열차가 돌아왔어요. 손님이 집에 닿을 때까지 흑마가 철교 옆을 나란히 달려요."},
  {seat:"꽃사슴",art:"fawn",title:"도토리 문 너머",set:"seedset",prop:"sprout",name:"도토리",ticket:"새싹표",
    clue:"숲의 비밀 문을 열 작은 열매예요.",line:"큰 나무의 문에 조그만 홈이 있어요. 꽃사슴이 내 손바닥에 도토리 한 알을 내려놓아요.",
    verb:"새싹 깨우기",ending:"싹이 뿌리 사이를 간질이자 나무가 웃으며 문을 열어요. 숲의 가장 작은 극장에서 반딧불들이 앙코르 공연을 시작해요."}
];

function invitation5() {
  if (!canStartShow()) return;
  show("invite-five","제5장 · 목마가 달리는 밤",
    `<div class="hill-preview bridge-five"></div><p>책장 밑에서 우리 집 문장이 찍힌 초대장을 찾았어요.<br>“오늘 밤, 손님 한 분이 도착하면 연극을 시작합니다.”</p>`,
    action("close","나중에","secondary small")+action("beginShow","철교로 가기 · 5장 시작","primary small"));
}
function beginShow() {
  if (!canStartShow()) return;
  for (const [id,c] of Object.entries(choices)) if (theatreTasks[c.need]) state.design[id]=0;
  state.playhouse={mail:"waiting",cues:0,tickets:[],show:null};
  state.task="footbridge";
  selected=undoBoard=lastNeed=null;
  go("library");
  taskDialog();
}
function showGuide() {
  const list=Object.keys(theatreTasks).filter(available).map(k=>action("entry-"+k,
    `<strong>${tasks[k].title}</strong><span>${rooms[tasks[k].room]} ›</span>`,"toggle")).join("");
  show("stage-guide",list?"인형 대극장 복원":"철교 너머의 극장",
    (list?"<p>원하는 목표를 눌러 이동하세요. 별채를 꾸미면 의상 바구니가, 공방을 열면 조각칼 상자가 작업대 ‘극장’에 생겨요.</p>"+list:
      `<p>목마마다 다른 동화를 들려줘요. 세 공연표를 모으면 별채에 작은 회전목마가 놓여요.</p>`+action("playbills","공연표 수첩 열기")),
    action("map","저택 지도","secondary small")+action("journal","전체 일지","primary small"));
}

// Compose the stage progressively so a style preview uses exactly the installed parts.
function theatreScene(room,d,preview="") {
  const built=k=>done(k)||preview===k;
  const art=[];
  const put=(cls,id)=>art.push(`<span class="prop5 ${cls}">${img(id)}</span>`);
  const restored=built({villa:"lounge",studio:"atelier",theatre:"curtain"}[room]);
  if (room==="villa") {
    if (restored) {
      put("box-seat",d.sofa?"bluesofa":"rubysofa");
      put("box-light",d.lamp?"pearl":"candle");
      if (!done("stageMail")) put("box-script","scriptroll");
      if (built("pipe")) put("box-organ","organ");
      if (state.playhouse.tickets.length===3) put("box-prize","belljar");
    }
  } else if (room==="studio") {
    if (restored) put("box-tools","chisels");
    if (built("director")) put("box-master",directorArt(d));
    if (built("mould")) put("box-mould",built("saddles")?"whitehorse":"carve4");
  } else {
    if (!restored) put("box-curtain","curtain");
    if (built("turntable")) put("box-floor","platform");
    if (built("camshaft")) put("box-spindle","column");
    if (built("canopyTop")) {
      art.push(`<div class="horse-ring ${built("cue")?"spinning":""} ${d.sofa?"aqua-bows":""}">
        ${plays.map(p=>`<span class="gallop"><i>${img(p.art,p.seat)}</i></span>`).join("")}</div>`);
      put("box-top",d.tent?"tentblue":"tentred");
    }
  }
  return `<div class="hill-set ${room} ${restored?"":"aged"}">${art.join("")}</div>`;
}
function renderTheatreRoom() {
  const {room,design}=state;
  document.body.classList.add("estate-mode");
  closeLiveDecor(true);
  const world=$("#world");
  world.className="hill-world "+room;
  const links=[];
  const add=(key,label)=>links.push(action(key,label,"hill-link"));
  if (room==="villa") add("go-library","북쪽 서재");
  if (room==="studio" && done("director")) add("change5-director","감독 바꾸기");
  if (done("premiere")) add("playbills","공연표 수첩");
  else add("showGuide","복원 목록");
  if (room!=="theatre" && done("lounge")) add("go-theatre","대극장");
  world.innerHTML=theatreScene(room,design)+`<div class="hill-actions">${links.join("")}</div>`;
  $("#roomUI").innerHTML=action("map",icon("map")+rooms[room]+icon("right"),"place")+
    round("paint5","brush","다시 꾸미기")+round("showGuide","book","극장 안내")+
    `<div class="wing-bar">${theatreRooms.map((id,i)=>`<button aria-pressed="${room===id}" data-action="go-${id}">${canVisit(id)?"":"◇"}${["별채","공방","극장"][i]}</button>`).join("")}</div>`;
}
function playOrgan(d) {
  if (d.march) play([392,392,523,659,784,659,784,1047],.26,.16);
  else play([523,659,784,988,784,659,587,659,523],.48,.21);
}
function theatreStyle(key,building=false) {
  const d=draft??={...state.design};
  const labels={lounge:"별채",director:"감독",canopyTop:"지붕",pipe:"반주"};
  const tabs=building?"":segmented(theatreStyles.filter(done).map(k=>["change5-"+k,labels[k]]),"change5-"+key);
  const rows=Object.entries(choices).filter(([,c])=>c.need===key).map(([id,c])=>
    `<div class="choice"><strong>${c.label}</strong><div>${c.values.map((label,i)=>
      `<button aria-pressed="${d[id]===i}" data-action="choose5-${id}-${i}">${label}</button>`).join("")}</div></div>`).join("");
  show(building?"stage-outfit":"stage-paint",building?tasks[key].title:"극장 꾸미기",
    tabs+`<div class="hill-preview stage-sample">${theatreScene(tasks[key].room,d,key)}</div>`+rows,
    action("keep5",building?"완성하기":"저장하기"));
}
function theatreFinished(key) {
  if (key==="premiere") return playbills(true);
  if (key==="cue") return openShow();
  if (key==="lounge") return show("stage-fork","소파 밑의 첫 공연표",
    `<div class="dispatch">${img("scriptroll")}${img("stubs")}</div><p>“좌석 번호는 아직 비워 두었습니다.”<br>표와 함께 대본도 찾았어요. 공방과 무대, 가면역 우편 중 어디부터 시작할까요?</p>`,
    action("showGuide","복원할 곳 고르기"));
  const news={
    footbridge:"철교 건너 극장 별채에 도착했어요.",curtain:"붉은 막이 걷히고 무대가 나타났어요.",
    atelier:"작업대 ‘극장’에 조각칼 상자를 놓았어요.",director:"감독이 눈을 뜨고 꾸벅 인사해요.",
    stageMail:"무대에 캠축, 별채에 손풍금이 도착했어요.",turntable:"발밑에서 둥근 무대가 반짝여요.",
    mould:"세 목마가 함께 달릴 준비를 해요.",saddles:"세 자리에 푹신한 안장이 생겼어요.",
    camshaft:"캠축이 부드럽게 맞물려요.",canopyTop:"세 자리가 모두 달렸어요.",pipe:"극장에 첫 반주가 울려 퍼져요."
  };
  toast(news[key]);
}

function showObjective() {
  const p=state.playhouse, rehearsal=state.task==="cue",opened=done("premiere");
  const label=p.show?"이어 타기":rehearsal?"리허설":opened?"다시 타기":"첫 탑승";
  const hint=rehearsal?`신호 맞추기　${p.cues} / 3`:opened?`공연표　${p.tickets.length} / 3`:"세 자리 중 하나를 골라요";
  $("#objective").innerHTML=`<button class="quest-icon" data-action="openShow">${img(rehearsal?"organ":"whitehorse",label)}</button>
    <button class="quest-body" data-action="${opened?"playbills":"openShow"}"><strong>${opened?"동화 회전목마":tasks[state.task].title}</strong><span>${hint}</span></button>
    ${canStartTide()&&!p.show?action("openShow",label,"secondary small replay-boat")+action("invite6","6장 시작"):action("openShow",label)}`;
}
const stageDirector=()=>choices.puppet.values[state.design.puppet]+" 감독";
function openShow() {
  if (!onShowTask() && !done("premiere")) return showGuide();
  if (state.room!=="theatre") go("theatre",state.task);
  const p=state.playhouse;
  if (state.task==="cue") return rehearse();
  if (p.show) {
    p.show.paused=false;
    save();
    return stageRide();
  }
  const pick=plays.map((a,i)=>action("ride5-"+i,
    `${img(a.art)}<b>${i+1}번 ${a.seat}</b><small>${p.tickets.includes(i)?"✓ "+a.ticket:"빈 공연표"}</small>`,"seat5")).join("");
  show("seat-choice","동화 회전목마",
    `<div class="hill-preview stage-sample">${theatreScene("theatre",state.design)}</div>
    <p>${stageDirector()}이 빈 표를 내밀어요.<br>“어느 자리에 앉으실래요?”</p><div class="stage-choices">${pick}</div>`,
    done("premiere")?action("playbills","공연표 수첩","secondary small"):"");
}
const cueOrder=[1,0,2];
function rehearse(missed=false) {
  const n=state.playhouse.cues;
  const a=plays[cueOrder[n]];
  show("rehearsal","무대 리허설　"+(n+1)+" / 3",
    `<div class="hill-preview cue-light theatre">${img(directorArt(state.design))}${img(a.prop,a.clue)}</div>
    <p aria-live="polite">${missed?"다시 골라도 괜찮아요.":stageDirector()+"의 그림자와 같은 소품을 찾아요."}<br>“${a.clue}”</p>
    <div class="stage-choices">${plays.map((b,i)=>action("signal5-"+i,img(b.prop)+"<b>"+b.name+"</b>","seat5")).join("")}</div>`);
}
function signal5(i) {
  const p=state.playhouse;
  if (state.task!=="cue" || currentDialog!=="rehearsal") return;
  if (cueOrder[p.cues]!==i) return rehearse(true);
  p.cues++;
  if (p.cues===3) return complete();
  save(); objective(); play([523,659,784]);
  rehearse();
}

function board5(seat) {
  const p=state.playhouse;
  if (!done("cue") || p.show || currentDialog!=="seat-choice") return;
  p.show={seat,step:0,paused:false};
  save(); objective();
  stageRide();
}
function stageRide() {
  const {seat,step}=state.playhouse.show;
  const a=plays[seat];
  const words=[
    `${stageDirector()}이 ${seat+1}번 표를 끊어 줘요. 손풍금에서 ‘${choices.march.values[state.design.march]}’의 첫 소절이 울려요.`,
    a.line,a.ending,"막이 닫히기 직전, 먼 바다에서 등대가 세 번 깜박여요. 표 뒷면에 낯선 항구의 지도가 떠올라요."
  ];
  const scene=step===0?"theatre":step===3?"beacon":a.set;
  const art=step===0?theatreScene("theatre",state.design):
    `<span class="stage-steed">${img(a.art)}</span>${step===2?`<span class="cue-answer">${img(a.prop)}</span>`:""}`;
  const label=["손풍금 돌리기",a.verb,"마지막 장면으로",a.ticket+" 보관하기"][step];
  show("stage-ride",step===3?"커튼콜 · 세 번의 불빛":a.title,
    `<div class="hill-preview stage-frame ${scene} act-${step}">${art}
      <span class="scene-mark">${seat+1}번 ${a.seat}　·　${step+1} / 4</span></div><p>${words[step]}</p>`,
    action("close","잠시 멈춤","secondary small")+action("next5",label,"primary small"));
}
function next5() {
  const p=state.playhouse,t=p.show;
  if (!t || t.paused || currentDialog!=="stage-ride") return;
  if (t.step<3) {
    t.step++;
    if (t.step===1) playOrgan(state.design);
    else play(t.step===2?[659,784,988,1319]:[392,523,659],.55,.2);
    save();
    return stageRide();
  }
  const wasNew=!p.tickets.includes(t.seat);
  if (wasNew) p.tickets.push(t.seat);
  p.show=null;
  if (!done("premiere")) return complete();
  save(); render();
  play([392,523,659,784,1047],.55,.15);
  playbills(false,wasNew);
}
function playbills(first=false,wasNew=false) {
  const p=state.playhouse;
  const all=p.tickets.length===3;
  const bills=plays.map((a,i)=>{
    const got=p.tickets.includes(i);
    return `<div class="bill ${got?"stamped5":""}">${img(got?a.prop:a.art)}<span><b>${got?a.title:(i+1)+"번 "+a.seat}</b><small>${got?"✓ "+a.ticket:"이 자리에 앉아 보세요"}</small></span></div>`;
  }).join("");
  const note=first?"14 / 14　✦　동화 회전목마 개장!<br>다른 자리에 앉으면 새로운 동화가 시작돼요.":
    all?"세 가지 공연표를 모았어요! 극장 별채에 유리종 회전목마를 놓았어요.":"세 가지 표를 모으면 극장 별채에 유리종 회전목마가 생겨요.";
  show("playbills",first?"제5장 · 목마가 달리는 밤":`공연표 수첩　${p.tickets.length} / 3`,
    `<div class="hill-preview bill-cover beacon">${img(all?"belljar":"stubs")}</div><p>${note}</p>${bills}`+
    (canStartTide()&&!p.show?action("invite6","6장 시작 · 항구 지도 펼치기","primary small"):""),
    action("go-villa","별채로","secondary small")+action("openShow",p.show?"이어 타기":"다시 타기","primary small"));
  if (all && wasNew) sparkle($(".bill-cover"));
}
const theatreCommands={
  invitation5,beginShow,showGuide,openShow,next5,
  playhouse:()=>selectDrawer("playhouse"),
  playbills:()=>playbills(),
  paint5(){
    const key=theatreStyles.find(k=>done(k) && tasks[k].room===state.room) ?? theatreStyles.find(done);
    if (!key) return toast("먼저 극장 별채를 꾸며 주세요.");
    theatreStyle(key);
  },
  keep5(){
    if (!draft) return;
    const building=currentDialog==="stage-outfit";
    state.design=draft;
    if (building) return complete();
    closeDialog(); save(); render(); toast("꾸미기를 저장했어요.");
  }
};
function theatreAction(kind,key,value) {
  if (kind==="go" && theatreRooms.includes(key) && !canVisit(key)) {
    const need=done("footbridge")?"lounge":"footbridge";
    show("locked",rooms[key],`<p>먼저 ‘${tasks[need].title}’ 목표를 마쳐 주세요.</p>`,action("entry-"+need,"목표 보기"));
  } else if (kind==="change5") theatreStyle(key);
  else if (kind==="choose5") {
    draft[key]=Number(value);
    if (key==="march") playOrgan(draft);
    theatreStyle(choices[key].need,currentDialog==="stage-outfit");
  } else if (kind==="signal5") signal5(Number(key));
  else if (kind==="ride5") board5(Number(key));
  else return false;
  return true;
}
