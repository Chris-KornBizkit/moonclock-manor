"use strict";

// One delivery per chapter. The main journey only requires one completed route.
const postBooks=atlasBooks.filter(b=>b.post);
const postStyles={
  4:["표식","봉인 소포","마을 문양"],
  6:["의자","장미 소파","청록 안락의자"],
  10:["조명","꽃등","황동 랜턴"],
  12:["마감","원색","오팔빛"]
};
const postDone=()=>postBooks.filter(b=>atlasSave(b.number)?.delivered).length;
function postIndex(){
  if(!state.voy31)return;
  const count=postDone();
  const stamps=postBooks.map(({number:n,label,post})=>{
    const save=atlasSave(n),ready=atlasEnd(n);
    const cmd=ready?"vletter-"+n:save?"valbum-"+n:nextAtlas(n)?"vinvite-"+n:null;
    const text=save?.delivered?post.mail.mark:ready?"배달":save?"진행":cmd?"출발":"";
    return `<button class="post-stamp ${save?.delivered?"sent":""}" ${cmd?'data-action="'+cmd+'"':"disabled"}>
      <small>${n}장</small>${ready?img(save.answers[9]?"ride"+n:"craft"+n+6):save?img("mailparcel"):icon("lock")}
      <small>${label}</small><b>${text}</b></button>`;
  }).join("");
  const line=postBooks.map(b=>atlasSave(b.number)?.delivered?b.post.mail.mark:"·").join("");
  show("atlas-dialog post-index","서문 우표첩",`<div class="banner-inn ${count===10?"mailroom":"mailmap"}"><b>배달 ${count} / 10</b></div>
    <p>${count===10?"열 통 모두 배달했어요. 우표 아래에 나타난 문장을 눌러 마지막 편지를 열어 보세요.":"첫 운행 후 우표를 눌러 주소를 찾아 주세요. 배달할 때마다 지워진 글자가 돌아와요."}</p>
    <div class="post-stamps">${stamps}</div>`+
    (count===10?action("vwest","서문을 열고 집으로 와요","line7"):`<div class="post-code">${line}</div>`),
    action("vdesk","동관 열쇠판","secondary small")+action("goal","현재 목표","primary small"));
}
function postLetter(n,note=""){
  const b=atlasBook(n),s=atlasSave(n);
  if(!b?.post||!s||!atlasEnd(n))return;
  const {request,reply,mark,place}=b.post.mail;
  const choices=atlasShuffle(4,n*17).filter(i=>i!==place).slice(0,2).concat(place);
  const body=s.delivered?`<p>${reply}</p><div class="item-row">${img(s.answers[9]?"ride"+n:b.family+6)}<b>${b.stops[place].place} · 배달 완료</b><strong>「${mark}」</strong></div>`:
    `<p>${request}</p>${atlasShuffle(3,n*41).map(i=>action("vsend-"+n+"-"+choices[i],b.stops[choices[i]].place,"line7")).join("")}
    <p aria-live="polite">${note||"보낼 곳을 고르세요. 재료는 들지 않아요."}</p>`;
  show("atlas-dialog post-letter",n+"장 · "+(s.delivered?"도착한 답장":"수신지 불명"),atlasPortrait(n)+body+
    action("valbum-"+n,b.ride+" · 여행 수첩","line7"),
    action("vpost","우표첩","secondary small")+
    (s.delivered?(postDone()===10?action("vwest","마지막 편지","primary small"):action("go-"+wingId(n,place),"주소지 방문","primary small")):""));
}
function postSend(n,i){
  const b=atlasBook(n),s=atlasSave(n);
  if(!b?.post||!s||!atlasEnd(n)||s.delivered||!currentDialog.includes("post-letter"))return;
  if(i!==b.post.mail.place)return postLetter(n,"다른 주소예요. "+(b.post.mail.place+1)+"막에 들렀던 곳을 찾아요.");
  s.delivered=true;save();play([392,523,659,784],.3,.1);render();postLetter(n);
}
function postHome(){
  if(postDone()!==10)return;
  show("atlas-dialog inn-cover","서문을 열고 집으로 와요",
    `<div class="hill-preview mailtown"></div><p>열 장의 우표를 잇자 봉투 안에서 집 한 채가 일어섭니다. 어릴 적 보리가 서툰 글씨로 적은 편지가 굴뚝에서 나와요.</p>
    <p>“엄마, 비 그치면 현관에 장화 두 켤레 둘게. 내가 자라면 내 것도 엄마랑 같은 크기겠지?”</p>
    <p>연주가 현관을 열어요. 나란히 놓인 두 켤레가 꼭 같은 크기입니다.</p>`,
    action("vpost","우표첩","secondary small")+action("go-wing400","서문으로","primary small"));
}

// Couplings may only exchange an inverted pair. Each valid move removes one
// inversion, so even the longest solution takes ten single taps.
function postCars(d,moves){
  const row=d.target.slice();
  for(const i of moves){
    if(row[i]<row[i+1])return null;
    [row[i],row[i+1]]=[row[i+1],row[i]];
  }
  return row;
}
function postSwap(row){return row.findIndex((v,i)=>v>row[i+1]);}

// Three disjoint stamps cover a 3x3 envelope. Shuffle both the shape and
// button order, keeping a known solution while accepting any exact cover.
function postPieces(d){
  const cells=atlasShuffle(9,d.seed+5),slots=atlasShuffle(6,d.seed);
  return slots.map(i=>[[0,1,2],[3,4,5],[6,7,8],[1,2,4],[3,5,8],[2,4,6]][i]
    .reduce((mask,id)=>mask|(1<<cells[id]),0));
}
function postInk(d,moves){
  const pieces=postPieces(d);
  return moves.reduce((mask,i)=>mask|pieces[i],0);
}
function postHint(d,moves){
  if(d.mode==="rail")return (postSwap(postCars(d,moves))+1)+"번째 화살표를 눌러요.";
  const slots=atlasShuffle(6,d.seed);
  const remove=moves.find(i=>slots[i]>=3);
  if(remove!==undefined)return (remove+1)+"번 우표를 한 번 더 눌러 빼요.";
  return (slots.findIndex((v,i)=>v<3&&!moves.includes(i))+1)+"번 우표를 붙여요.";
}
function postTrial(d,m,tile){
  if(d.mode==="rail"){
    const cars=postCars(d,m);
    return [`<div class="post-train">${cars.map((v,i)=>`<b class="${v===i?"placed":""}">${v+1}</b>`).join("")}</div>
      <div class="trial-grid-v post-turn">${[0,1,2,3].map(i=>tile(i,"⇄",false)).join("")}</div>`,
      "화차를 1부터 5까지 순서대로 놓아요. 왼쪽 번호가 클 때 두 칸 사이의 화살표를 눌러 바꿔요."];
  }
  const grid=bits=>`<span class="post-nine">${Array.from({length:9},(_,i)=>`<i class="${bits&(1<<i)?"ink":""}"></i>`).join("")}</span>`;
  return [`<div class="post-envelope">${grid(postInk(d,m))}<b>우표 ${m.length} / 3</b></div>
    <div class="trial-grid-v post-pieces">${postPieces(d).map((bits,i)=>tile(i,`<small>${i+1}</small>`+grid(bits),m.includes(i))).join("")}</div>`,
    "우표 세 장으로 아홉 칸을 모두 칠해요. 무늬가 겹치면 우표를 다시 눌러 빼세요."];
}

// Positions and choices depend only on the route and checkpoint, including
// when replaying a previous ride or resuming it from a backup.
function postCue(n,r,k){
  const seed=n*73+r*31+k*17;
  const pick=atlasShuffle(3,seed),x=pick[0],y=pick[1],z=pick[2];
  const cue=(cue,labels,answer,tip)=>({cue,labels,answer,tip});
  switch(n){
    case 31:{
      const first=1+9*r;
      return cue("소포 "+(first+3*x+k%3)+"번", [0,1,2].map(i=>(first+i*3)+"~"+(first+i*3+2)),x,"소포 번호가 들어가는 화차를 골라요.");
    }
    case 32:{
      const bank=["왼쪽","중앙","오른쪽"],mirror=(k+r)%2;
      return cue((mirror?"수면에 비친 ":"다리 위 ")+bank[x]+" 수문",bank,mirror?2-x:x,
        "다리 표시는 그대로, 물에 비친 문은 좌우를 바꿔요.");
    }
    case 33:{
      const colors=["빨강","노랑","파랑"];
      return cue("등불　"+colors[x]+" · "+colors[y]+" · "+colors[y]+" · □",colors,x,
        "양 끝에 같은 등불이 오도록 왼쪽부터 대칭으로 놓아요.");
    }
    case 34:{
      const wind=r+1,goal=wind+2*(x+1);
      return cue("상승풍 "+wind+"　높이 "+goal+"칸",["한 바퀴","두 바퀴","세 바퀴"],x,
        "상승풍에 바람개비 한 바퀴마다 두 칸을 더해요.");
    }
    case 35:{
      const echo=[3+k,6+k,9+k];
      return cue("메아리　"+pick.map(i=>echo[i]).join(" · "),["왼쪽","가운데","오른쪽"],pick.indexOf(0),
        "가장 짧게 울리는 쪽에 빈 터널이 있어요. 작은 수를 찾아요.");
    }
    case 36:{
      const sky=["지붕","구름","별"],base=(r+k)%3;
      return cue(sky[base]+" → "+["한 칸","두 칸","세 칸"][x]+" 상승",sky,(base+x+1)%3,
        "지붕 → 구름 → 별 순서로 올라요. 별 위에서는 다시 지붕으로 돌아와요.");
    }
    case 37:{
      const flavors=["레몬","딸기","민트"];
      return cue("거품　"+flavors[x]+" · "+flavors[y],flavors,z,"셋 중 아직 부딪치지 않은 맛으로 핸들을 돌려요.");
    }
    case 38:{
      const frames=["달","발","별"],dir=(r+k)%2;
      return cue((dir?"거꾸로 ":"앞으로 ")+pick.map(i=>frames[i]).join(" → "),frames,dir?x:z,
        "상영 방향에 따라 마지막에 나오는 장면을 골라요.");
    }
    case 39:{
      const length=6+k+r;
      return cue("연줄 "+length+"칸　목표 "+(length+(x-1)*2)+"칸",["감기","유지","풀기"],x,
        "고래가 한 번 숨을 쉴 때 연줄을 두 칸씩 감거나 풀어요.");
    }
    case 40:{
      const person=postBooks[(k*2+r*3)%10];
      const trio=pick.map(j=>postBooks[(k*2+r*3+j)%10]);
      return cue(person.host+"의 정류장",trio.map(b=>b.label),pick.indexOf(0),
        person.trade+"와 함께 "+person.ride+"에 탔던 곳을 찾아요.");
    }
  }
}
const postTracks=[
  [60,58,36,62,52,42],[34,62,44,70,33,58],[54,48,60,42,39,55],
  [62,35,47,23,51,32],[30,64,53,73,42,57],[68,38,54,24,46,34],
  [54,31,65,36,63,51],[61,48,30,61,40,25],[59,36,45,22,31,44],[61,57,35,39,58,45]
];
