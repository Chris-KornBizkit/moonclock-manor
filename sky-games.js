"use strict";

// A press flips the clicked flower and its orthogonal neighbours.
const flowerMasks=Array.from({length:9},(_,i)=>{
  let mask=0;
  for (let j=0;j<9;j++) if (Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1) mask|=1<<j;
  return mask;
});
const initialLights8=[0,2,4,7].reduce((v,i)=>v^flowerMasks[i],511);
const aromas8=[["장미","gardenrose8"],["소금","seaglass6"],["풀잎","vine2"],["꿀","lantern"]];
const mix8=[2,0,3,1],balances8=[6,7,8],motifs8=["✦","❀","☾","◆"];
const woven8=[1,3,2,1];
const same8=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const lightsOn8=(mask,i)=>!!(mask&(1<<i));
function solved8(s,act) {
  switch (act) {
    case 0:return s.lights===511;
    case 1:return same8(s.perfume,mix8);
    case 2:return s.weights.length===6 && balances8.every((b,i)=>s.weights[i*2]+s.weights[i*2+1]===b);
    case 3:return s.weave.every(v=>!v);
    case 4:return s.routes.length>0;
  }
}
function skyReady() {
  const g=currentSky(),s=state.sky;
  return g.kind==="talk"?s.answers[(g.n-1)/6]!==-1:solved8(s,g.act);
}
function openSky() {
  if (!onSkyEvent() && !built8(60)) return skyGuide();
  const g=currentSky()??skyTasks.bloom60,s=state.sky;
  if (state.room!==g.room) go(g.room);
  if (g.kind==="talk") return skyTalk(g);
  if (g.act<4) return trial8();
  if (!s.flight) return flights8();
  s.flight.paused=false;
  save();balloonRide();
}
function flowerBoard8(s) {
  const tiles=flowerMasks.map((_,i)=>{
    const on=lightsOn8(s.lights,i);
    return `<button class="${on?"lit8":""}" aria-pressed="${on}" aria-label="${i+1}번 꽃" data-action="light8-${i}">${img("petal4")}<b>${i+1}</b></button>`;
  });
  return [`<div class="flowers8">${tiles.join("")}</div>`,"누른 꽃과 상하좌우의 불이 함께 바뀌어요. 아홉 송이를 모두 밝혀요."];
}
function scentBoard8(s) {
  const trail=mix8.map((_,i)=>aromas8[s.perfume[i]]?.[0]??"○").join(" → ");
  const buttons=aromas8.map(([name,id],i)=>`<button class="card7" data-action="mix8-${i}" ${s.perfume.includes(i)?"disabled":""}>${img(id)}<b>${name}</b></button>`);
  return [`<p>풀잎은 장미 바로 앞에, 꿀은 장미 다음에.<br>마지막에 소금을 한 꼬집 넣어요.</p>
    <b class="bar8">${trail}</b><div class="guide7">${buttons.join("")}</div>`,
    s.perfume.length===4?"향이 조금 달라요. 한 방울씩 되돌려 보세요.":"시향지의 단서를 따라 재료를 한 번씩 넣어요."];
}
function balanceBoard8(s) {
  const pairs=balances8.map((target,i)=>{
    const a=s.weights[i*2],b=s.weights[i*2+1];
    return `<div class="${a+b===target?"tuned8":""}">${img("lilybell8")}<b>합 ${target}</b><span>${a||"○"} ＋ ${b||"○"}</span></div>`;
  });
  const buttons=Array.from({length:6},(_,i)=>`<button class="card7" data-action="weight8-${i+1}" ${s.weights.includes(i+1)?"disabled":""}>${i+1}</button>`);
  return [`<div class="pairs8">${pairs.join("")}</div><div class="weights8">${buttons.join("")}</div>`,
    s.weights.length===6?"합이 맞지 않는 종이 있어요. 추를 되돌려 다시 걸어요.":"왼쪽 종부터 두 개씩 추를 걸어요. 두 숫자의 합을 종에 적힌 값에 맞춰요."];
}
function silkBoard8(s) {
  const ribbon=offset=>motifs8.map((_,i)=>`<b>${motifs8[(i+offset)%4]}</b>`).join("");
  const strips=s.weave.map((n,i)=>`<div class="strip8 ${n?"":"tuned8"}">
    <button data-action="left8-${i}" aria-label="${i+1}줄 왼쪽">◀</button>${ribbon(n)}
    <button data-action="right8-${i}" aria-label="${i+1}줄 오른쪽">▶</button></div>`);
  return [`<div class="silk8"><div class="strip8 pattern8"><small>본</small>${ribbon(0)}<span></span></div>${strips.join("")}</div>`,
    "양쪽 화살표로 비단을 밀어 네 줄 모두 맨 위의 본과 같은 순서로 맞춰요."];
}
function trial8(note="") {
  const g=currentSky(),s=state.sky,ok=skyReady();
  const [body,rule]=[flowerBoard8,scentBoard8,balanceBoard8,silkBoard8][g.act](s);
  const back=[1,2].includes(g.act)?action("back8","한 번 뒤로","secondary small"):"";
  show("puzzle8",g.title,body+`<p aria-live="polite">${ok?"완성했어요! 다음 장소가 열렸어요.":note||rule}</p>`,
    ok?action("pass8",["공방으로","종탑으로","재봉실로","전망대로"][g.act]):
      action("hint8","힌트","secondary small")+back+action("reset8","다시 풀기","secondary small"));
}
function hint8() {
  const s=state.sky,act=currentSky().act;
  if (act===0) {
    // Find a remaining move from the current state, even after a wrong turn.
    for (let set=1;set<=511;set++) {
      let v=s.lights;
      for (const [i,mask] of flowerMasks.entries()) if (lightsOn8(set,i)) v^=mask;
      if (v===511) return trial8((flowerMasks.findIndex((_,i)=>lightsOn8(set,i))+1)+"번 꽃을 눌러 보세요.");
    }
  } else if (act===1) {
    const bad=s.perfume.findIndex((v,i)=>v!==mix8[i]);
    return trial8(bad<0?"다음은 "+aromas8[mix8[s.perfume.length]][0]+" 향이에요.":(bad+1)+"번째 향부터 다시 넣어 볼까요?");
  } else if (act===2) return trial8("첫 종에는 1과 5, 다음 종에는 3과 4를 걸어 보세요.");
  else {
    const i=s.weave.findIndex(Boolean);
    return trial8((i+1)+"번째 줄을 오른쪽으로 "+s.weave[i]+"번 밀어요.");
  }
}
function adjust8(kind,i) {
  if (currentDialog!=="puzzle8"||skyReady()) return;
  const s=state.sky,act=currentSky().act;
  if (kind==="reset8") {
    if (act===0) s.lights=initialLights8;
    if (act===1) s.perfume=[];
    if (act===2) s.weights=[];
    if (act===3) s.weave=woven8.slice();
  } else if (kind==="back8") (act===1?s.perfume:s.weights).pop();
  else if (kind==="light8") s.lights^=flowerMasks[i];
  else if (kind==="mix8" && !s.perfume.includes(i)) s.perfume.push(i);
  else if (kind==="weight8" && !s.weights.includes(i)) s.weights.push(i);
  else if (kind==="left8"||kind==="right8") s.weave[i]=(s.weave[i]+(kind==="left8"?1:3))%4;
  save();drawBoard();trial8();
  play(skyReady()?[392,523,659,784]:[330+(i||0)*40],.23);
}

const airName=()=>state.sky.answers[6]===1?"한 박자":"꽃마중";
const airArt=d=>d.balloon8?"blueair8":"redair8";
// Each leg has an altitude at both ends and a signed wind offset.
const airways=[
  ["장미 미로","roseair8",[3,4,4,2,3,4],[0,1,-1,1,0],["장밋빛","살구빛"]],
  ["구름 폭포","falls8",[3,2,4,5,3,2],[-1,1,0,-1,0],["물빛","비취빛"]],
  ["유성 호수","comet8",[3,5,4,2,2,3],[1,0,-1,1,1],["보랏빛","달빛"]]
];
function paneWheel8() {
  const s=state.sky;
  const petals=airways.flatMap((r,i)=>r[4].map((name,j)=>
    `<i title="${name}" class="${s.routes.includes(i)?"full8":""}" style="--i:${i*2+j}"></i>`));
  return `<div class="panes8 p${s.pane}" role="img" aria-label="빛의 꽃창 ${s.routes.length*2} / 6">${petals.join("")}<b>✧</b></div>`;
}
function panes8(first=false) {
  const s=state.sky,all=s.routes.length===3;
  const list=airways.map(([name,,,,colors],i)=>`<div class="pane-line8"><b>${name}</b>${s.routes.includes(i)?"✓ "+colors.join(" · "):"빈 꽃잎 두 장"}</div>`).join("");
  const note=first?"두 자매가 같은 박자로 손을 흔들어요. 오늘부터 이곳은 누구나 돌아올 수 있는 하늘의 집이에요.":
    all?"여섯 빛이 모였어요. 창 너머에 눈 덮인 역이 보여요.":"새 항로를 완주할 때마다 꽃창에 두 조각의 빛이 더해져요.";
  const custom=all?segmented([["pane8-0","새벽빛"],["pane8-1","황혼빛"]],"pane8-"+s.pane)+action("snow8","창 너머 보기","line7"):"";
  show("window8",first?"꽃등 열기구 개장!":`빛의 꽃창　${s.routes.length*2} / 6`,
    `<div class="hill-preview lookout8">${paneWheel8()}</div><p>${note}</p>${list}${custom}`+
    (canStartSnow()?action("invite9","9장 시작 · 설원역 승차권","line7"):""),
    action("skyGuide","정원 안내","secondary small")+
    (built8(59)?action("openSky",s.flight?"이어 타기":"항로 선택","primary small"):action("close","닫기","primary small")));
}
function flights8() {
  const s=state.sky;
  show("picker8","꽃등 열기구 · "+airName(),
    "<p>다섯 구간을 지나 빛을 모아요. 바람을 먼저 읽고 불꽃을 조절해요.</p>"+
    airways.map(([name,art],i)=>action("fly8-"+i,`<span>${name}</span><b>${s.routes.includes(i)?"✓ 완주":"출발 ›"}</b>`,"route7 "+art)).join(""),
    action("panes8","빛의 꽃창","secondary small"));
}
function balloonRide(note="",moving=false) {
  const r=state.sky.flight;
  const [name,art,level,wind,colors]=airways[r.route],k=r.leg;
  if (k===wind.length) {
    const ending=state.sky.answers[9]?"두 은종이 나란히 울려요.":"한 박자 쉬어 가는 하프 선율이 들려요.";
    return show("air-ride",name+" · 귀환",`<div class="hill-preview flight8 ${art}"><span class="arrive8">${img(airArt(state.design))}</span></div>
      <p>${ending} ${colors[0]}과 ${colors[1]} 두 조각을 실어 왔어요.</p>`,action("land8","꽃창에 빛 담기"));
  }
  const h=n=>12+19*(n-1);
  const start=moving?`--fromX:${22+8*(k-1)}%;--fromY:${h(level[k-1])}%`:"";
  const gust=["하강 −1","잔잔 0","상승 +1"][wind[k]+1];
  const bands=[1,2,3,4,5].map(n=>`<i style="bottom:${h(n)}%">${n}</i>`).join("");
  const help="불꽃을 줄이면 −1, 유지하면 0, 키우면 +1이에요.";
  show("air-ride",`${name}　${k+1} / 5`,`<div class="hill-preview flight8 ${art}">${bands}
      <span class="moving8${moving?" soaring8":""}" style="bottom:${h(level[k])}%;left:${22+8*k}%;${start}">${img(airArt(state.design),airName())}</span>
      <b style="bottom:${h(level[k+1])}%">✦ ${level[k+1]}</b></div>
    <div class="bar8">현재 ${level[k]}　바람 ${gust}　목표 ${level[k+1]}</div><p aria-live="polite">${note||help}</p>`,
    ["줄이기","유지","키우기"].map((text,i)=>action("burn8-"+i,text,"primary small")).join(""));
}
function burn8(control) {
  const r=state.sky.flight;
  if (!r || r.paused || r.leg>=5) return;
  const [,,level,wind]=airways[r.route],k=r.leg;
  const height=level[k]+wind[k]+control-1;
  if (height!==level[k+1]) return balloonRide(`그대로 가면 높이 ${height}예요. ${height<level[k+1]?"불꽃을 더 키워":"불꽃을 더 줄여"} 보세요.`);
  r.leg++;
  save();play([392,523,659],.25);balloonRide("",true);
}
function land8() {
  const s=state.sky,r=s.flight;
  if (!r || r.paused || r.leg!==5) return;
  if (!s.routes.includes(r.route)) s.routes.push(r.route);
  s.flight=null;
  if (!built8(60)) return complete();
  save();render();panes8();
}
const airCommands={
  hint8,back8:()=>adjust8("back8"),reset8:()=>adjust8("reset8"),panes8:()=>panes8(),land8,
  pass8(){if (currentSky()?.kind==="trial" && currentDialog==="puzzle8" && skyReady()) complete();},
  snow8(){
    if (state.sky.routes.length!==3) return;
    show("snow-letter8","눈 내리는 아홉 번째 역",`<div class="hill-preview snow8"></div>
      <p>꽃창에 비친 눈송이가 녹자 낡은 우편 소인이 나타나요. 다음 밤기차가 설 곳은 지도에서 지워진 설원역이에요. 승객 명단에는 저택의 주소 하나만 적혀 있어요.</p>`+
      (canStartSnow()?action("invite9","9장 시작","line7"):""),
      action("panes8","꽃창으로","secondary small")+action("go-lookout8","전망대로","primary small"));
  }
};
function airAction(kind,key) {
  const i=Number(key),s=state.sky;
  if (kind==="fly8" && built8(59) && !s.flight) {
    s.flight={route:i,leg:0,paused:false};
    save();objective();balloonRide();
  } else if (kind==="burn8") burn8(i);
  else if (kind==="pane8" && s.routes.length===3) {
    s.pane=i;save();render();panes8();
  } else if (["light8","mix8","weight8","left8","right8"].includes(kind)) adjust8(kind,i);
  else return false;
  return true;
}
function validSkySave(save,complete,unique,record) {
  const s=save.sky,done8=n=>complete(skyKey(n));
  const inRange=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
  const validList=(a,n,test)=>Array.isArray(a)&&a.length===n&&a.every(test);
  if (skyRooms.includes(save.room) && skyPlaces[save.room][1] && !done8(skyPlaces[save.room][1])) return false;
  if (!validList(s.answers,skyLines.length,(v,i)=>v===-1?!done8(i*6+1):inRange(v,2)&&(!i||done8(i*6))) ||
      !validList(s.jobs,skyJobs.length,(v,i)=>inRange(v,3)&&(!v||done8(skyJobs[i][1]))) ||
      !inRange(s.lights,512) || !unique(s.perfume)||!s.perfume.every(i=>inRange(i,4)) ||
      !unique(s.weights)||!s.weights.every(v=>inRange(v,7)&&v>0) ||
      !validList(s.weave,4,v=>inRange(v,4)) || !unique(s.routes)||!s.routes.every(i=>inRange(i,3)) ||
      !inRange(s.pane,2) || (s.pane && s.routes.length!==3) || done8(60)!==!!s.routes.length) return false;
  for (let i=0;i<4;i++) if (done8(12*(i+1))&&!solved8(s,i)) return false;
  const r=s.flight;
  return r===null || (record(r)&&done8(59)&&inRange(r.route,3)&&inRange(r.leg,6)&&typeof r.paused==="boolean");
}
