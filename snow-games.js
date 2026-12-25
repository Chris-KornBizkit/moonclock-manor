"use strict";

const startPhoto9=[1,3,2,0,5,7,8,6,4];
const adjacent9=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
const notes9=[
  [2,"빨간 지붕 아래 계피 빵을 굽는 집","ginger9"],
  [0,"침엽수 사이, 사슴 발자국이 끝나는 오두막","deer9"],
  [1,"얼어붙은 물 위에서 스케이트를 빌려주는 가게","skate9"],
  [0,"가장 키가 큰 전나무 옆 산림 초소","pine9"],
  [2,"설탕 지붕 건너편의 곰 인형 가게","bear9"],
  [1,"백조가 겨울을 나는 푸른 얼음 궁전","swan9"]
];
const gaugeSum9=a=>a.reduce((sum,v)=>sum+v,0);
const cars9=[["식당차","teatime"],["전망차","astro5"],["우편차","parcel5"],["침대차","bluebed7"]];
const consist9=[2,0,3,1];
function solved9(s,act) {
  switch (act) {
    case 0:return s.photo.every((v,i)=>v===i);
    case 1:return s.mail.length===6;
    case 2:return s.gauge.length===5 && gaugeSum9(s.gauge)===17;
    case 3:return same8(s.cars,consist9);
    case 4:return s.routes.length>0;
  }
}
function snowReady() {
  const g=currentSnow(),s=state.snow;
  return g.kind==="talk"?s.answers[g.scene]!==-1:solved9(s,g.act);
}
function openSnow() {
  if (!onSnowEvent() && !built9(65)) return snowGuide();
  const g=currentSnow()??snowTasks.frost65,s=state.snow;
  if (state.room!==g.room) go(g.room);
  if (g.kind==="talk") return snowTalk(g);
  if (g.act<4) return puzzle9();
  if (!s.run) return departures9();
  s.run.paused=false;
  save();expressView();
}
function photoBoard9(s) {
  const hole=s.photo.indexOf(8);
  const tiles=s.photo.map((v,i)=>{
    const move=adjacent9(hole,i);
    if (v===8 && !solved9(s,0)) return '<span class="space9">✦</span>';
    return `<button data-action="slide9-${i}" ${move?"":"disabled"} aria-label="사진 ${v+1}번" style="background-position:${(v%3)*50}% ${Math.floor(v/3)*50}%"><b>${v+1}</b></button>`;
  });
  return [`<div class="picture9">${tiles.join("")}</div>`,"빈칸 옆 사진을 눌러 옮겨요. 왼쪽 위부터 가로로 1~8을 맞추고 오른쪽 아래를 비워요."];
}
function mailBoard9(s) {
  const n=s.mail.length,[,clue,art]=notes9[Math.min(n,5)];
  const buttons=lines9.map(([name,id],i)=>action("sort9-"+i,name,"route7 "+id)).join("");
  return [`<div class="mail9">${img(art)}<b>${n===6?"여섯 통 분류 완료":clue}</b></div>
    <div class="sort9">${buttons}</div>`,`${n} / 6 통　그림과 주소에 맞는 노선을 골라요.`];
}
function boilerBoard9(s) {
  const v=gaugeSum9(s.gauge);
  const buttons=["+4","+6","−3"].map((t,i)=>action("pressure9-"+i,t,"secondary small")).join("");
  const boxes=Array.from({length:5},(_,i)=>s.gauge[i]??"·").map(v=>`<b>${v>0?"+":""}${v}</b>`).join("");
  return [`<div class="boiler9">${img("steam5")}<strong>${v} / 17</strong><div><i style="width:${v*5}%"></i></div></div>
    <div class="reading9">${boxes}</div><div class="valves9">${buttons}</div>`,
    s.gauge.length===5?"다섯 칸을 다 썼어요. 한 칸 뒤로 물려 조정해요.":"눈금은 0~20 사이예요. 꼭 다섯 번 눌러 17에 맞춰요. 같은 버튼도 여러 번 쓸 수 있어요."];
}
function carsBoard9(s) {
  const icons=cars9.map(([name,art],i)=>`<button data-action="car9-${i}" class="card7" ${s.cars.includes(i)?"disabled":""}>${img(art)}<b>${name}</b></button>`).join("");
  const cars=cars9.map((_,i)=>cars9[s.cars[i]]?.[0]??"○").join(" › ");
  return [`<div class="bar8 train-list9">${cars}</div><div class="guide7">${icons}</div>`,
    "기관차 바로 뒤에 우편차, 맨 뒤에 전망차를 이어요. 침대차 앞은 식당차예요."];
}
function puzzle9(note="") {
  const a=currentSnow().act,s=state.snow,ok=solved9(s,a);
  const [body,rule]=[photoBoard9,mailBoard9,boilerBoard9,carsBoard9][a](s);
  const back=a>=2?action("back9","한 칸 뒤로","secondary small"):"";
  show("puzzle9",currentSnow().title,body+`<p aria-live="polite">${ok?"완성했어요. 다음 장소로 갈 수 있어요.":note||rule}</p>`,
    ok?action("pass9",["매표소로","기관고로","무전 듣기","분류소로"][a]):action("hint9","힌트","secondary small")+back+action("reset9","다시 풀기","secondary small"));
}
// A bounded search gives a useful next move after a detour. A reset always
// restores a short path, so the game needs no large puzzle table on mobile.
function photoHint9(start) {
  const queue=[[start,-1]],seen=new Set([start.join("")]);
  for (let j=0;j<queue.length && j<5000;j++) {
    const [a,first]=queue[j],h=a.indexOf(8);
    for (const k of [h+3,h-3,h+1,h-1]) {
      if (k<0||k>=9||!adjacent9(h,k)) continue;
      const b=a.slice(),tile=first===-1?a[k]:first;
      b[h]=a[k];b[k]=8;
      const id=b.join("");
      if (id==="012345678") return tile+1;
      if (!seen.has(id)) {seen.add(id);queue.push([b,tile]);}
    }
  }
  return 0;
}
function hint9() {
  const a=currentSnow().act,s=state.snow;
  if (!a) {
    const n=photoHint9(s.photo);
    return puzzle9(n?n+"번 조각을 눌러 빈칸에 넣어요.":"다시 풀기를 누른 후 7번 조각부터 움직여요.");
  }
  if (a===1) return puzzle9(lines9[notes9[s.mail.length][0]][0]+" 쪽으로 보내세요.");
  if (a===2) return puzzle9("+4와 +6을 두 번씩, −3을 한 번 써요. 먼저 +4, +6, −3을 눌러 보세요.");
  const wrong=s.cars.some((v,i)=>v!==consist9[i]);
  puzzle9(wrong?"우편차, 식당차, 침대차, 전망차 순서예요. 한 칸씩 뒤로 돌릴 수 있어요.":cars9[consist9[s.cars.length]][0]+"를 연결해요.");
}
function change9(kind,i) {
  if (currentDialog!=="puzzle9"||snowReady()) return;
  const s=state.snow,act=currentSnow().act;
  if (kind==="reset9") {
    if (!act) s.photo=startPhoto9.slice();
    else [s.mail,s.gauge,s.cars][act-1].length=0;
  } else if (kind==="back9") (act===2?s.gauge:s.cars).pop();
  else if (kind==="slide9") {
    const hole=s.photo.indexOf(8);
    if (!adjacent9(hole,i)) return;
    s.photo[hole]=s.photo[i];s.photo[i]=8;
  } else if (kind==="sort9") {
    if (i!==notes9[s.mail.length][0]) return puzzle9("반송 도장이 찍혔어요. 봉투 그림을 보고 다른 곳을 골라요.");
    s.mail.push(i);
  } else if (kind==="pressure9") {
    const value=[4,6,-3][i],total=gaugeSum9(s.gauge)+value;
    if (s.gauge.length===5) return puzzle9("이미 다섯 번 눌렀어요. 마지막 값을 되돌릴 수 있어요.");
    if (total<0||total>20) return puzzle9("눈금을 벗어나요. 0부터 20 사이에 머물러요.");
    s.gauge.push(value);
  } else if (kind==="car9" && !s.cars.includes(i)) s.cars.push(i);
  save();drawBoard();puzzle9();
  play(snowReady()?[392,523,659,784]:[330+(i||0)*44],.25);
}

const lines9=[
  ["솔숲길","fir9",[0,1,1],["사슴 오두막","deer9","당신이 장갑을 돌려주던 날, 두 손이 다 따뜻한 채로 집까지 걸어갔어요."],["전나무 초소","pine9","눈 속에 남겨 둔 발자국 덕분에 제 첫 근무일에 길을 잃지 않았어요."]],
  ["얼음호수","ice9",[1,0,0],["스케이트 가게","skate9","제게 온 첫 소포는 왼발 스케이트였죠. 오른발은 당신이 직접 들고 오셨고요."],["백조 궁전","swan9","봄이 오면 백조들이 떠나요. 돌아올 집이 있다는 걸 당신에게 배웠으니까요."]],
  ["과자마을","village9",[1,1,0],["계피빵 가게","ginger9","이번에는 갓 구운 빵을 두 개 넣었어요. 온과 나눠 먹어도 두 사람 다 배부를 거예요."],["곰 인형 가게","bear9","아드님이 맡긴 인형을 고쳤어요. 여섯 집을 다 다니셨으니 이젠 꼭 집에 가세요."]]
];
const souvenirs9=lines9.flatMap(r=>r.slice(3));
function departures9() {
  const s=state.snow;
  show("departures9","눈꽃 특급",`<p>${foxName()}의 가방에 두 통을 담고 출발해요.<br>어느 노선을 달릴까요?</p>`+
    lines9.map(([name,art],i)=>action("ride9-"+i,`<span>${name}</span><b>${s.routes.includes(i)?"✓ 완주":"승차 ›"}</b>`,"route7 "+art)).join(""),
    action("stamps9","기념 소인첩","secondary small"));
}
function trackMap9(r,moving) {
  const route=lines9[r.route],to=route[2],x=n=>24+104*n;
  const track=(n,bit)=>`M${x(n)} 96 C${x(n)+26} 96 ${x(n)+20} ${bit?157:35} ${x(n)+52} ${bit?157:35} S${x(n)+78} 96 ${x(n+1)} 96`;
  let rails="",stops="";
  for (let n=0;n<3;n++) {
    const id=n===2?"parcel6":route[n+3][1];
    const cx=x(n)+52,cy=to[n]?157:35;
    for (const bit of [0,1]) {
      const path=track(n,bit);
      rails+=`<path d="${path}"/><path d="${path}" class="rail9 ${r.points[n]===bit?"selected9":""}"/>`;
    }
    stops+=`<g transform="translate(${cx} ${cy})"><circle r="25" class="${n<r.step?"visited9":""}"/><image x="-20" y="-20" width="40" height="40" href="assets/${id}.webp"/></g>`;
  }
  const motion=moving && state.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const at=motion?0:x(r.step),animation=motion?`<animateMotion dur=".85s" fill="freeze" path="${track(r.step-1,to[r.step-1])}"/>`:"";
  return `<div class="railview9 ${route[1]}"><svg viewBox="0 0 360 192" role="img" aria-label="${route[0]} · ${r.step}구간 통과">
    ${rails}${stops}<g transform="translate(${at} ${motion?0:96})">${animation}
    <image transform="scale(-1 1)" x="-25" y="-20" width="50" height="34" href="assets/${engine9(state.design)}.webp"/></g></svg></div>`;
}
function expressView(note="",moving=false) {
  const r=state.snow.run,line=lines9[r.route],step=r.step;
  if (step===3 && !moving) return arrival9();
  const controls=r.points.map((bit,n)=>`<button class="card7 ${n===step?"next9":""}" data-action="points9-${n}" ${n<step?"disabled":""}>${n+1}번　${n<step?"✓":bit?"▼ 아래":"▲ 위"}</button>`).join("");
  const next=step<2?line[step+3][0]:"저택역";
  const text=step===3?"저택역에 도착했어요.":step?line[step+2][0]+"에서 답장을 받았어요.":"번호를 눌러 위·아래로 선로를 바꿔요.";
  const hint=step<3?`<b>${step+1}번　${next} 방향</b>`:"";
  show("express9",line[0]+"　"+step+" / 3",trackMap9(r,moving)+`<div class="switches9">${controls}</div>
    <p aria-live="polite">${note||text}</p>${hint}`,
    step===3?action("arrive9","승강장으로"):action("routeHint9","길 안내","secondary small")+action("roll9","한 구간 출발","primary small"));
}
function roll9() {
  const r=state.snow.run;
  if (!r||r.paused||r.step>=3) return;
  if (r.points[r.step]!==lines9[r.route][2][r.step]) return expressView("이대로 가면 지나쳐요. "+(r.step+1)+"번 방향을 바꿔요.");
  r.step++;
  save();play([330,494,659],.32,.12);expressView("",true);
}
function arrival9() {
  const r=state.snow.run;
  if (!r || r.step!==3 || r.paused) return;
  const line=lines9[r.route];
  const reply=state.snow.answers[9]?"온이 반쪽이 아닌 따뜻한 빵 하나를 아버지에게 건네요.":"저택의 긴 식탁에 여섯 집 손님이 앉을 자리가 생겨요.";
  show("express9","저택역 도착",`<div class="hill-preview terminus9 arrived9">${img(engine9(state.design))}</div>
    <p>${reply} 윤이 두 통의 답장을 소리 내어 읽어요.</p>`+
    line.slice(3).map(([name,id])=>`<div class="item-row">${img(id)}<strong>${name}</strong>소인 도착</div>`).join(""),
    action("land9","소인첩에 남기기"));
}
function land9() {
  const s=state.snow,r=s.run;
  if (!r || r.paused || r.step!==3) return;
  if (!s.routes.includes(r.route)) s.routes.push(r.route);
  s.run=null;
  if (!built9(65)) return complete();
  save();render();stamps9();
}
function stamps9(first=false) {
  const s=state.snow,all=s.routes.length===3;
  const cards=souvenirs9.map(([name,id],i)=>{
    const open=s.routes.includes(i>>1);
    return `<button class="card7 ${open?"":"unknown7"}" data-action="read9-${i}" ${open?"":"disabled"}>${img(id)}<b>${open?name:lines9[i>>1][0]}</b><small>${open?"답장 읽기":"미배달"}</small></button>`;
  });
  const note=first?"65 / 65　눈꽃 특급 개통!<br>소인을 누르면 윤이 받은 답장을 읽을 수 있어요.":all?
    "기념 소인 여섯 개를 모아 저택역에 스노볼이 생겼어요.":"노선 하나를 완주하면 두 집의 소인을 받아요.";
  show("stamps9",`기념 소인첩　${s.routes.length*2} / 6`,`<p>${note}</p><div class="guide7">${cards.join("")}</div>`+
    (all?action("globe9","스노볼 속 다음 역","line7"):"")+
    (nextAtlas(10)?action("vinvite-10","10장 시작 · 금빛 모래시계","line7"):""),
    action("snowGuide","운행 안내","secondary small")+(built9(64)?action("openSnow",s.run?"이어 타기":"노선 선택","primary small"):action("close","닫기","primary small")));
}
function read9(i) {
  if (!state.snow.routes.includes(i>>1)) return;
  const [title,id,body]=souvenirs9[i];
  show("letter9",title,img(id)+`<p>윤 우편원님께</p><p>${body}</p>`,action("stamps9","소인첩으로"));
}
const expressCommands={
  stamps9:()=>stamps9(),roll9,arrive9:arrival9,land9,hint9,reset9:()=>change9("reset9"),back9:()=>change9("back9"),
  pass9(){if (currentDialog==="puzzle9" && currentSnow()?.kind==="trial" && snowReady()) complete();},
  routeHint9(){
    const r=state.snow.run;
    if (r&&r.step<3) expressView((r.step+1)+"번을 "+(lines9[r.route][2][r.step]?"▼ 아래":"▲ 위")+"로 맞추고 출발해요.");
  },
  globe9(){
    if (state.snow.routes.length!==3) return;
    show("sand-letter9","녹지 않는 눈",`<div class="hill-preview sand9"></div>
      <p>스노볼을 뒤집자 새하얀 눈이 금빛 모래로 변해요. 모래시계 아래 작은 역 하나가 보여요. 승차권에는 ‘해가 두 번 지는 날’이라고 적혀 있어요.</p>`,
      (nextAtlas(10)?action("vinvite-10","10장 시작","line7"):"")+action("stamps9","소인첩으로","secondary small")+action("go-terminus9","저택역으로","primary small"));
  }
};
function expressAction(kind,key) {
  const i=Number(key),s=state.snow;
  if (kind==="ride9" && built9(64) && !s.run) {
    s.run={route:i,points:[0,0,0],step:0,paused:false};
    save();objective();expressView();
  } else if (kind==="points9" && s.run && !s.run.paused && i>=s.run.step && i<3) {
    s.run.points[i]^=1;save();expressView();
  } else if (kind==="read9") read9(i);
  else if (["slide9","sort9","pressure9","car9"].includes(kind)) change9(kind,i);
  else return false;
  return true;
}
function validSnowSave(save,complete,unique,record) {
  const s=save.snow,cleared=n=>complete(snowKey(n));
  const range=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
  const list=(a,n,test)=>Array.isArray(a)&&a.length===n&&a.every(test);
  if (snowRooms.includes(save.room)&&!cleared(snowPlaces[save.room][1])) return false;
  if (!list(s.answers,10,(v,i)=>{
    const n=Math.floor(i/2)*13+(i%2?7:1);
    return v===-1?!cleared(n):range(v,2)&&(n===1||cleared(n-1));
  }) || !list(s.jobs,snowJobs.length,(v,i)=>range(v,3)&&(!v||cleared(snowJobs[i][1]))) ||
      !list(s.photo,9,v=>range(v,9))||!unique(s.photo)||
      !Array.isArray(s.mail)||s.mail.length>6||!s.mail.every((v,i)=>notes9[i][0]===v)||
      !Array.isArray(s.gauge)||s.gauge.length>5||!s.gauge.every((v,i)=>[4,6,-3].includes(v)&&range(gaugeSum9(s.gauge.slice(0,i+1)),21))||
      !unique(s.cars)||!s.cars.every(v=>range(v,4))||!unique(s.routes)||!s.routes.every(v=>range(v,3))||
      cleared(65)!==!!s.routes.length) return false;
  // A sliding puzzle on an odd-width board always has even inversion parity.
  const nums=s.photo.filter(n=>n!==8);
  if (nums.reduce((sum,n,i)=>sum+nums.slice(i+1).filter(v=>v<n).length,0)%2) return false;
  for (let i=0;i<4;i++) if (cleared(13*(i+1))&&!solved9(s,i)) return false;
  const r=s.run;
  return r===null || (record(r)&&cleared(64)&&range(r.route,3)&&range(r.step,4)&&typeof r.paused==="boolean"&&
    list(r.points,3,(v,i)=>range(v,2)&&(i>=r.step||v===lines9[r.route][2][i])));
}
