"use strict";

const tune7=[0,2,1,0,1];
const reefRocks=[3,4,7,10,12];
const youngFish=[2,5,13];
const neighbors7=(a,b)=>Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1;
const stars7=[[50,12],[18,43],[82,43],[18,85],[82,85]];
const lines7=[[0,1],[0,2],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];
const line7=(x,y)=>lines7.findIndex(edge=>x!==y && edge.includes(x)&&edge.includes(y));
const paths7=[
  ["산호숲","coral7",["흰동가리","clown7",2],["분홍 해마","horse7",0]],
  ["해파리 궁전","aurora7",["보름달해파리","jelly7",0],["은빛 달고기","moonfish7",1]],
  ["별의 심연","abyss7",["황금 바다거북","turtle7",2],["별빛 아귀","angler7",1]]
];
const creatures7=paths7.flatMap(p=>p.slice(2));
function trialReady(a,act) {
  switch (act) {
    case 0:return a.signal===tune7.length;
    case 1:return a.water[1]===4;
    case 2:return a.trail.at(-1)===15 && youngFish.every(n=>a.trail.includes(n));
    case 3:return a.stars.length===lines7.length+1;
    case 4:return a.routes.length>0;
  }
}
function deepEventReady() {
  const g=currentDeep(),a=state.abyss;
  return g.kind==="talk"?a.replies[g.act]!==-1:trialReady(a,g.act);
}
function openDeep() {
  const g=currentDeep()??abyssTasks.deep55;
  if (!onDeepEvent() && !deepLast()) return deepGuide();
  if (state.room!==g.room) go(g.room);
  if (g.kind==="talk") return talk7(g.act);
  if (g.act===4) {
    const trip=state.abyss.run;
    if (!trip) return routePicker7();
    trip.paused=false;
    save();
    return flightView();
  }
  trial7();
}
function trial7(note="") {
  const g=currentDeep(),a=state.abyss;
  const solved=deepEventReady();
  const {body,help}= [soundGame7,waterGame7,reefGame7,starGame7][g.act](a);
  const labels=["조선소로","잠항하기","천문대로","터널 열기"];
  show("puzzle7 game7-"+g.act,g.title,body+`<p aria-live="polite">${solved?"성공했어요! "+["조선소의 문이 열려요.","잠수정의 균형이 맞았어요.","세 마리가 모두 도착했어요.","저택의 별자리가 이어졌어요."][g.act]:note||help}</p>`,
    solved?action("pass7",labels[g.act]):action("hint7","힌트","secondary small")+
    (g.act>=2?action("back7","한 칸 뒤로","secondary small"):"")+action("reset7","다시 풀기","secondary small"));
}
function soundGame7(a) {
  const names=["낮은 종","가운데 종","높은 종"];
  const score=tune7.map((note,i)=>`<b class="${i<a.signal?"hit7":""}">${note+1}</b>`).join("→");
  return {body:`<div class="tone-score7">${score}</div><div class="bells7">${names.map((name,i)=>action("ring7-"+i,
    img("bell7")+"<b>"+(i+1)+"</b>"+name,"card7")).join("")}</div>`+action("listen7","종소리 듣기","secondary small"),
    help:"위 악보의 숫자 순으로 종을 눌러요. 틀려도 맞힌 음은 남아요."};
}
function waterGame7(a) {
  const tanks=a.water.map((n,i)=>{
    const max=i?5:3;
    return `<div><b>${i?"큰":"작은"} 탱크　${n} / ${max}</b>
      <div class="water7" style="--rows:${max}"><i style="height:${n*100/max}%"></i>${i?"<em>4</em>":""}</div>
      ${action("fill7-"+i,"채우기","primary small")}${action("drain7-"+i,"비우기","secondary small")}
      ${action("pour7-"+i,i?"← 왼쪽으로":"오른쪽으로 →","line7")}</div>`;
  }).join("");
  return {body:`<div class="tanks7">${tanks}</div>`,help:"큰 탱크에 물을 정확히 4칸 남겨요. 옮길 때는 한쪽이 비거나 가득 찰 때까지 흘러요."};
}
function reefGame7(a) {
  const now=a.trail.at(-1);
  const grid=Array.from({length:16},(_,i)=>{
    const rock=reefRocks.includes(i),visited=a.trail.includes(i);
    const can=!rock&&!visited&&neighbors7(now,i);
    const label=rock?"산호":now===i?"내 위치":i===15?"출구":youngFish.includes(i)?"치어":"수로";
    const art=rock?img("blush7"):now===i?img("goldsub7"):visited?"✦":i===15?"출구":youngFish.includes(i)?img("clown7"):"·";
    return `<button aria-label="${i+1}번 ${label}" class="${visited?"visited7":""}" data-action="swim7-${i}" ${can?"":"disabled"}>${art}</button>`;
  }).join("");
  const count=youngFish.filter(i=>a.trail.includes(i)).length;
  return {body:`<div class="reef-grid7">${grid}</div>`,help:`치어 ${count} / 3　빛나는 옆 칸으로 움직여 세 마리와 함께 출구로 가요. 지나온 칸은 다시 밟을 수 없어요.`};
}
function usedLines7(path) {
  return path.slice(1).map((v,i)=>line7(path[i],v));
}
function starGame7(a) {
  const path=a.stars,used=usedLines7(path),now=path.at(-1);
  const edges=lines7.map(([p,q],i)=>`<line x1="${stars7[p][0]}" y1="${stars7[p][1]}" x2="${stars7[q][0]}" y2="${stars7[q][1]}" stroke="${used.includes(i)?"#ffcd63":"#b6cde088"}" stroke-width="1.2"/>`).join("");
  const dots=stars7.map(([x,y],i)=>`<button style="left:${x}%;top:${y}%" class="${i===now?"current7":""}" data-action="connect7-${i}" aria-label="${i+1}번 별">${i+1}</button>`).join("");
  return {body:`<div class="stars7 dome7"><svg viewBox="0 0 100 100">${edges}</svg>${dots}</div>`,help:`${used.length} / 8　별을 눌러 선을 한 번씩만 지나 집을 그려요. 별은 다시 방문할 수 있어요.`};
}
function hint7() {
  const act=currentDeep().act;
  trial7(["다음은 "+(tune7[state.abyss.signal]+1)+"번 종이에요.",
    "처음부터 큰 탱크 채우기 → 왼쪽 → 작은 탱크 비우기 → 왼쪽 → 큰 탱크 채우기 → 왼쪽 순으로 눌러요.",
    "첫 줄의 물고기를 먼저 만난 다음 아래, 왼쪽으로 가세요. 두 번째 치어에서 아래로 두 칸이에요.",
    "4 → 2 → 1 → 3 → 2 → 5 → 3 → 4 → 5 순으로 이을 수 있어요."][act]);
}
function doTrial7(kind,i) {
  const a=state.abyss,act=currentDeep().act;
  if (currentDialog!=="puzzle7 game7-"+act || deepEventReady()) return;
  const w=a.water;
  let note="";
  if (kind==="reset7") {
    if (act===0) a.signal=0;
    if (act===1) a.water=[0,0];
    if (act===2) a.trail=[0];
    if (act===3) a.stars=[];
  } else if (kind==="back7") {
    if (act===2 && a.trail.length>1) a.trail.pop();
    if (act===3) a.stars.pop();
  } else if (kind==="ring7") {
    play([[392,523,659][i]],.55);
    if (i===tune7[a.signal]) a.signal++;
    else note="조금 달라요. 불이 켜지지 않은 첫 숫자부터 눌러요.";
  } else if (kind==="fill7") w[i]=i?5:3;
  else if (kind==="drain7") w[i]=0;
  else if (kind==="pour7") {
    const n=Math.min(w[i],(i?3:5)-w[1-i]);
    w[i]-=n; w[1-i]+=n;
  } else if (kind==="swim7") {
    if (!neighbors7(a.trail.at(-1),i)||reefRocks.includes(i)||a.trail.includes(i)) return;
    a.trail.push(i);
    if (i===15&&!trialReady(a,act)) note="아직 남은 치어가 있어요. 한 칸 뒤로 돌아가세요.";
  } else if (kind==="connect7") {
    const path=a.stars,edge=line7(path.at(-1),i);
    if (!path.length || (edge!==-1&&!usedLines7(path).includes(edge))) path.push(i);
    else note="회색 선으로 이어진 다른 별을 골라 주세요.";
  }
  save(); drawBoard();
  if (deepEventReady()) play([523,659,784,1047]);
  trial7(note);
}

function routePicker7() {
  const a=state.abyss;
  show("picker7","별가오리 글라이더",
    "<p>날개를 움직여 두 친구의 높이에 맞추고 사진을 찍어요. 탐험할 수로를 골라 주세요.</p>"+
    paths7.map(([name,art],i)=>action("fly7-"+i,`<span>${i+1}　${name}</span><b>${a.routes.includes(i)?"✓ 완주":"탐험하기 ›"}</b>`,"route7 "+art)).join(""),
    action("seaAlbum","해양 도감","secondary small"));
}
function flightView(note="") {
  const a=state.abyss,r=a.run,route=paths7[r.route];
  if (r.step===2) {
    const companion=a.replies[4]?"세 사람의 웃음소리와 함께":"나래가 내 손을 꼭 잡는 순간";
    return show("deep-flight",route[0]+" · 귀환",
      `<div class="hill-preview lily7 return-view7"></div><p>${companion} 일곱 번째 별이 켜져요. 물결 너머, 은빛 종이 매달린 유리 정원에서 붉은 꽃 한 송이가 피어나요.</p>`,
      action("dock7","탐험 기록 남기기"));
  }
  const [name,art,depth]=route[r.step+2];
  const pos=n=>[23,49,75][n];
  show("deep-flight",route[0]+"　"+(r.step+1)+" / 2",
    `<div class="hill-preview ride7 ${route[1]}"><i style="top:${pos(depth)}%"></i>
      <span class="diver7" style="top:${pos(r.depth)}%">${img(rideArt7(state.design),"글라이더")}</span>
      <span class="animal7" style="top:${pos(depth)}%">${img(art,name)}</span></div>
      <p aria-live="polite">${note||name+" · "+(r.depth===depth?"높이가 맞았어요. 지금 촬영해요!":r.depth>depth?"날개를 올려 주세요.":"날개를 내려 주세요.")}</p>`,
      action("up7","▲ 위로","secondary small")+action("snap7","촬영","primary small")+action("down7","▼ 아래로","secondary small"));
}
function moveDive7(delta) {
  const a=state.abyss,r=a.run;
  if (!r || r.step===2 || r.paused) return;
  const [name,,target]=paths7[r.route][r.step+2];
  if (delta) {
    r.depth=Math.min(2,Math.max(0,r.depth+delta));
    $(".diver7").style.top=[23,49,75][r.depth]+"%";
    $(".deep-flight p").textContent=name+" · "+(r.depth===target?"높이가 맞았어요. 지금 촬영해요!":r.depth>target?"날개를 올려 주세요.":"날개를 내려 주세요.");
    play([r.depth===target?784:440],.22);
    save(); return;
  }
  if (r.depth!==target) return flightView("조금 더 "+(r.depth>target?"위로":"아래로")+" 옮기고 다시 찍어요.");
  const id=r.route*2+r.step;
  if (!a.encounters.includes(id)) a.encounters.push(id);
  r.step++;
  play([523,784,1047]);save();flightView();
}
function dock7() {
  const a=state.abyss,r=a.run;
  if (!r || r.step!==2 || r.paused) return;
  if (!a.routes.includes(r.route)) a.routes.push(r.route);
  a.run=null;
  if (!deepLast()) return complete();
  save();render();seaAlbum();
}
function seaAlbum(first=false) {
  const a=state.abyss;
  const cards=creatures7.map(([name,id],i)=>{
    const found=a.encounters.includes(i);
    return `<div class="card7 ${found?"":"unknown7"}">${img(id)}<b>${found?name:"미발견"}</b><small>${paths7[i>>1][0]}</small></div>`;
  }).join("");
  const text=first?"55 / 55　✦　별가오리 글라이더 개장!<br>일곱 번째 별이 저택으로 돌아왔어요.":a.encounters.length===6?
    "여섯 친구를 기록해 터널역에 별빛 수족관이 생겼어요!":"세 수로에서 여섯 친구를 만나면 터널역에 수족관이 생겨요.";
  show("album7",first?"바다 아래 잠든 별":`해양 도감　${a.encounters.length} / 6`,
    `<p>${text}</p><div class="guide7 fauna7">${cards}</div><p>탐험한 수로 ${a.routes.length} / 3</p>`+
    (canStartSky()?action("invite8","8장 시작 · 은종을 따라가기","primary small"):""),
    action("deepGuide","탐험 안내","secondary small")+
    (restored7(54)?action("openDeep",a.run?"이어 타기":"수로 고르기","primary small"):action("close","닫기","primary small")));
}
const trialCommands={
  hint7,reset7:()=>doTrial7("reset7"),back7:()=>doTrial7("back7"),
  listen7:()=>play(tune7.map(i=>[392,523,659][i]),.45,.45),
  pass7(){if (onDeepEvent()&&currentDeep().kind==="trial"&&deepEventReady()) complete();},
  up7:()=>moveDive7(-1),down7:()=>moveDive7(1),snap7:()=>moveDive7(0),dock7
};
function trialAction(kind,key) {
  if (kind==="fly7" && restored7(54) && !state.abyss.run) {
    state.abyss.run={route:Number(key),depth:1,step:0,paused:false};
    save();objective();flightView();
  } else if (["ring7","fill7","drain7","pour7","swim7","connect7"].includes(kind)) doTrial7(kind,Number(key));
  else return false;
  return true;
}

function validDeepSave(s,complete,unique,record) {
  const a=s.abyss,cleared=n=>complete(deepKey(n));
  const range=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  const arrayOf=(list,len,valid)=>Array.isArray(list)&&list.length===len&&list.every(valid);
  if (deepRooms.includes(s.room)&&!cleared(deepPlaces[s.room][1])) return false;
  if (!arrayOf(a.errands,errands7.length,(v,i)=>range(v,3)&&(!v||cleared(errands7[i][1]))) ||
      !arrayOf(a.replies,5,(v,i)=>v===-1?!cleared(11*i+1):range(v,2)&&(!i||cleared(11*i))) ||
      !Array.isArray(a.locker)||a.locker.length>capacity7(a,s.sky??null,s.snow??null,s) ||
      !a.locker.every(id=>typeof id==="string"&&Object.hasOwn(items,id)&&items[id].family&&
        (!items[id].family.needs||complete(items[id].family.needs)))) return false;
  if (!range(a.signal,tune7.length+1) || !arrayOf(a.water,2,(n,i)=>range(n,i?6:4)) ||
      !unique(a.trail) || a.trail[0]!==0 || !a.trail.every((n,i)=>range(n,16)&&!reefRocks.includes(n)&&(!i||neighbors7(n,a.trail[i-1]))) ||
      !Array.isArray(a.stars) || a.stars.length>9 || !a.stars.every(v=>range(v,5))) return false;
  const edges=usedLines7(a.stars);
  if (!unique(edges)||edges.includes(-1)||!unique(a.encounters)||!a.encounters.every(n=>range(n,6))||
      !unique(a.routes)||!a.routes.every(n=>range(n,3)&&a.encounters.includes(2*n)&&a.encounters.includes(2*n+1)) ||
      cleared(55)!==(a.routes.length>0) || (a.encounters.length&&!cleared(54))) return false;
  for (let i=0;i<4;i++) if (cleared(11*(i+1))&&!trialReady(a,i)) return false;
  const r=a.run;
  return r===null || (record(r)&&cleared(54)&&range(r.route,3)&&range(r.depth,3)&&range(r.step,3)&&
    typeof r.paused==="boolean"&&Array.from({length:r.step},(_,i)=>r.route*2+i).every(n=>a.encounters.includes(n)));
}
