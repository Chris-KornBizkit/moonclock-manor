"use strict";

// East-wing commissions and the breakfast guestbook are independent of the
// clock face. Only an invitation changes the optional guestbook flag.
const innBooks=atlasBooks.filter(b=>b.inn);
const innStyles={
  4:["표식","객실 열쇠","지역 문양"],
  6:["의자","솔잎 소파","제비꽃 안락의자"],
  10:["조명","촛불","초록 등불"],
  12:["마감","원색","오팔빛"]
};
function innScene(room,decor,made) {
  const {n,a}=atlasRoom[room],b=atlasBook(n),s=atlasSave(n),stop=b.stops[a];
  const {post,coast,grove}=b;
  const [crest,seat,lamp,opal]=decor.slice(4*a,4*a+4);
  const art=[];
  function place(id,x,y,w,h,style=""){
    art.push(`<span class="obj7 ${style}" style="left:${x}%;bottom:${y}%;width:${w}%;height:${h}%">${img(id)}</span>`);
  }
  if(made(3)) place(a===4?"flagred":"vine3",0,54,21,24);
  if(made(4)) place(crest?b.family+3:grove?"groveCan":coast?"coastShell":post?"mailparcel":"innkey",77,58,19,17);
  if(made(5)&&!made(12)) place(a===2?"toolbox":post?"mailcart":"inncart",5,21,29,27);
  if(made(6)) place(journey.exhibit(n,a,6)?.[seat]??(grove?(seat?"groveBench":"mailsofa"):coast?(seat?"coastChair":"mailsofa"):post?(seat?"mailchair":"mailsofa"):seat?"innchair":"innsofa"),61,20,37,18);
  if(made(8)&&!made(12)) place(b.family+(a<2?3:a<4?4:5),25,34,50,30);
  if(made(9)&&!made(12)) place(b.partner+3,33,21,21,14);
  if(made(12)){
    const wide=a===4;
    place(stop.figure,wide?5:18,wide?36:33,wide?90:64,wide?36:38,
      (opal?"opal-v ":"")+(wide&&atlasEnd(n)?"float-v":""));
    if(b.gate&&a===4&&s.keepsake>=0) place(b.family+(4+s.keepsake),5,35,22,18);
    if(grove&&a===4&&s.plant!==-1) place(potImage(n,s.plant),5,34,21,17);
    if(grove&&a===4&&atlasEnd(n)) place(s.answers[0]?"groveSquirrel":"groveMole",44,33,19,15,"cat-v");
    if(coast&&coastTuned(n)&&a===4) place(s.answers[9]?"coastGull":"coastCrab",40,32,21,16,"cat-v");
    if(n===38&&a===0) place("mailcat",38,39,23,17,"cat-v");
    if(n===39&&a===1) place("maildove",46,39,19,15,"cat-v");
    if(n===23&&a===1) place("canary",41,39,18,16,"cat-v");
    if(n===29&&a===3) place("marmalade",41,39,18,16,"cat-v");
  }
  if(made(10)) place(journey.exhibit(n,a,10)?.[lamp]??(lamp?"lantern":post?"lilybell8":"lantern9"),22,20,15,14);
  if(made(11)) place(grove?"vine4":post?"mailtree":n===21||a===4?"innpalm":"gardenrose8",0,20,24,19);
  if(s.jobs[a]) place(b.family+6,39,20,21,14);
  if(post&&s.delivered&&a===post.mail.place)place("mailboxred",7,37,16,20);
  if(a===4&&s.routes.length===3) place("craft135",42,69,16,12);
  return `<div class="hill-set ocean-room7 ${room} ${made(2)?"":"aged"}">${art.join("")}</div>`;
}
const innCount=()=>innBooks.filter(b=>atlasSave(b.number)?.invited).length;
function innDesk(){
  const invited=innCount(),keys=innBooks.filter(b=>atlasEnd(b.number)).length;
  const row=innBooks.map(({number:n,host,label})=>{
    const progress=atlasSave(n),won=atlasEnd(n),checked=progress?.invited;
    const cmd=won?"vguest-"+n:progress?"valbum-"+n:nextAtlas(n)?"vinvite-"+n:null;
    const badge=checked?"초대함":won?"편지":progress?"복원 중":cmd?"출발":"잠김";
    return `<button class="key-inn ${won?"gold-inn":""}" ${cmd?'data-action="'+cmd+'"':"disabled"}>
      <small>${n-20}호실</small>${won?img("innkey"):icon("lock")}<b>${won?host:label}</b><small>${badge}</small></button>`;
  }).join("");
  show("atlas-dialog inn-desk"+(state.voy31||nextAtlas(31)?" has-post":""),"동관 열쇠판",`<div class="banner-inn inncourt"><b>열쇠 ${keys} / 10　초대 ${invited} / 10</b></div>
    <p>각 장의 첫 운행을 마치면 열쇠가 걸려요. 열쇠를 눌러 손님을 아침 식탁에 초대해 보세요.</p><div class="keys-inn">${row}</div>`+
    (state.voy31?action("vpost","서문 우표첩","line7"):nextAtlas(31)?action("vinvite-31","31장 시작 · 수상한 소포","line7"):"")+
    action("vmeal",invited===10?"열 사람의 아침 식사":"아침 식탁 보기","line7"),
    action("vclock","시계탑","secondary small")+action("goal","현재 목표","primary small"));
}
function innGuest(n){
  if(!atlasBook(n)?.inn||!atlasEnd(n)) return;
  const b=atlasBook(n),s=atlasSave(n),sign=s.answers[9]?"ride"+n:b.family+6;
  show("atlas-dialog inn-note",n-20+"호실 · "+b.host+"의 편지",atlasPortrait(n)+
    `<p>${b.inn.letter}</p><div class="item-row">${img(sign)}<strong>${atlasNickname(n)} 문패</strong>${s.routes.length} / 3</div>`+
    action("valbum-"+n,b.ride+" · 수첩 열기","line7"),
    action("vdesk","열쇠판","secondary small")+(s.invited?action("vmeal","아침 식탁","primary small"):action("vhost-"+n,"아침에 초대","primary small")));
}
function innHost(n){
  const s=atlasSave(n);
  if(!atlasBook(n)?.inn||!atlasEnd(n)||!s||s.invited) return;
  s.invited=true;save();play([392,523,659,784],.36,.12);
  if(innCount()===10) innMeal();
  else innDesk();
}
function innMeal() {
  if(!state.voy21) return;
  const count=innCount(),full=count===10;
  const seats=innBooks.map(b=>{
    const n=b.number,invited=atlasSave(n)?.invited;
    return `<button class="seat-inn" data-action="vguest-${n}" ${atlasEnd(n)?"":"disabled"}>
      ${invited?img("guest"+n):img(atlasEnd(n)?"innkey":"innbell")}<b>${invited?b.host:n-20+"호"}</b></button>`;
  });
  const text=full?"이브가 창을 열고 토마가 귤잼을 돌려요. 해나가 제복 대신 앞치마를 두르자 아홉 명이 앞다투어 접시를 받아 듭니다. 오늘은 아무도 서서 먹지 않아요. 문밖에 놓인 소포가 조그맣게 기적을 울려요.":
    "열쇠가 놓인 자리를 눌러 초대장을 건네요. 식탁을 모두 채우면 동관의 마지막 이야기가 열려요.";
  show("atlas-dialog inn-table","아침 식탁　"+count+" / 10",
    `<div class="banner-inn ${full?"inndawn":"innbook"}"></div>
    <div class="seats-inn">${seats.slice(0,5).join("")}${img("relic301")}${seats.slice(5).join("")}</div><p>${text}</p>`,
    action("vdesk","열쇠판","secondary small")+(full?action("go-wing301","식당으로","primary small"):action("goal","현재 목표","primary small")));
}

// The six switches flip three rows and three columns. Flipping all six
// restores the same pattern, so both possible solutions count.
function innCloth(indices) {
  return indices.reduce((bits,i)=>bits^(i<3?7<<(i*3):73<<(i-3)),0);
}
function innWeights(d){
  const weights=[1,2,4,5,7,9];
  return atlasShuffle(6,d.seed+19).map(i=>weights[i]);
}
function innWeight(d,indices){
  const weights=innWeights(d);
  return indices.reduce((sum,i)=>sum+weights[i],0);
}
function innHint(d,m){
  if(d.mode==="measure"){
    const remove=m.find(i=>!d.target.includes(i));
    if(remove!==undefined) return "무게 "+innWeights(d)[remove]+"인 추를 먼저 빼세요.";
    return "무게 "+innWeights(d)[d.target.find(i=>!m.includes(i))]+"인 추를 올려요.";
  }
  const current=[0,1,2,3,4,5].filter(i=>d.target.includes(i)!==m.includes(i));
  const i=current.length<=3?current[0]:[0,1,2,3,4,5].find(v=>!current.includes(v));
  return (i<3?"가로 ":"세로 ")+(i%3+1)+"번 줄을 뒤집어요.";
}
function innPuzzle(d,m,tile){
  if(d.mode==="measure"){
    const weights=innWeights(d);
    const display=`<div class="v-meter">${img("craft"+d.n+3)}<b>${innWeight(d,m)} / ${innWeight(d,d.target)}</b><span></span><small>추 ${m.length} / 3</small></div>`;
    return [display+`<div class="trial-grid-v scale-inn" style="--cols:3">${weights.map((x,i)=>tile(i,x,m.includes(i))).join("")}</div>`,
      "추 세 개를 골라 목표 무게와 맞춰요. 누른 추를 다시 누르면 빠져요."];
  }
  const swatch=bits=>`<div class="swatch-inn">${Array.from({length:9},(_,i)=>bits&(1<<i)?"<i>✦</i>":"<i></i>").join("")}</div>`;
  const view=`<div class="loom-inn"><div>내 무늬${swatch(innCloth(m))}</div><span>→</span><div>본보기${swatch(innCloth(d.target))}</div></div>`;
  return [view+`<div class="trial-grid-v weave-inn" style="--cols:3">${[0,1,2,3,4,5].map(i=>tile(i,(i<3?"가로 ":"세로 ")+(i%3+1),m.includes(i))).join("")}</div>`,
    "왼쪽 무늬를 오른쪽과 맞춰요. 한 줄씩 뒤집고 같은 줄을 다시 누르면 원래대로 돌아와요."];
}

// Five checkpoints per course. Conditions are reproducible after reload.
function innCue(n,r,k){
  const seed=(n-20)*37+r*59+k*11;
  const x=atlasShuffle(3,seed)[k%3],y=(k+r)%3;
  const cue=(prompt,labels,answer,tip)=>({cue:prompt,labels,answer,tip});
  switch(n){
    case 21:{
      const wind=y-1;
      return cue("바람 "+["−1","0","+1"][y]+"　꽃까지 "+(2*(x+1)+wind)+"칸",
        ["한 번","두 번","세 번"],x,"페달 한 번에 두 칸씩 가요. 바람만큼 더하거나 빼서 꽃에 닿아요.");
    }
    case 22:{
      const air=3+y;
      return cue("거품 "+air+"　통과 크기 "+(air+x-1),["빼기","그대로","불기"],x,
        "바람을 불면 한 칸 커지고, 빼면 한 칸 작아져요.");
    }
    case 23:{
      const floor=7+y;
      return cue("지금 "+floor+"층　종이 울릴 곳 "+(floor-x-1)+"층",["1층 하강","2층 하강","3층 하강"],x,
        "종이 있는 층 앞에서 새가 멈추도록 하강할 층수를 골라요.");
    }
    case 24:{
      const load=3+k+r;
      return cue("귤 "+load+"개　주문 "+(load+3*(x+1))+"개",["한 망","두 망","세 망"],x,
        "한 망에 귤 세 개가 들어 있어요. 주문 수에 맞게 더 실어요.");
    }
    case 25:{
      const ribbon=["↶ 왼쪽","정면","↷ 오른쪽"];
      const reverse=(k+r)%2;
      return cue((reverse?"거울 속 ":"무대 위 ")+ribbon[x],ribbon,reverse?2-x:x,
        "무대 위 방향은 그대로, 거울에 비친 방향은 좌우를 바꿔 따라 해요.");
    }
    case 26:{
      const head=2+r;
      return cue("수압 "+head+"　연잎 높이 "+(head*(x+1)),["1배","2배","3배"],x,
        "분수 높이는 수압에 선택한 배수를 곱한 만큼 올라가요.");
    }
    case 27:{
      const pos=["안쪽","가운데","바깥"];
      const direction=(x-y+3)%3;
      return cue(pos[y]+" 궤도　"+["유지","밖으로 한 칸","밖으로 두 칸"][direction],pos,x,
        "안쪽 → 가운데 → 바깥 순서로 옮겨요. 바깥 다음은 안쪽이에요.");
    }
    case 28:{
      const car=["소방차","우편차","구조차"];
      return cue("도착　"+car[(x+1)%3]+" · "+car[(x+2)%3],car,x,"아직 도착하지 않은 차를 마중 가요.");
    }
    case 29:{
      const dream=["★","☾","☁"],beats=[x,(x+1)%3,(x+2)%3];
      const row=beats.concat(beats),index=2+y;
      return cue(row.map((v,i)=>i===index?"□":dream[v]).join("　"),dream,beats[index%3],
        "세 가지 그림이 같은 순서로 반복돼요. 빈칸에 들어갈 꿈을 골라요.");
    }
    case 30:{
      const start=(k*2+r*3)%10;
      const candidates=atlasShuffle(3,seed+7).map(i=>innBooks[(start+i)%10]);
      const correct=candidates.findIndex(b=>b===innBooks[start]);
      return cue(innBooks[start].ride+"의 손님",candidates.map(b=>b.host),correct,
        innBooks[start].trade+"에게 아침 인사를 전해요.");
    }
  }
}

function innTrack(n,route,k,moved){
  const heights=atlasBook(n).extra?.track??(atlasBook(n).post?postTracks[n-31]:[
    [72,38,55,28,44,62],[54,40,62,46,35,52],[69,28,74,32,67,44],
    [58,52,46,48,53,60],[50,30,60,34,62,45],[70,36,68,28,64,36],
    [52,30,72,56,27,68],[62,55,62,48,57,65],[70,53,62,42,50,35],[70,57,64,42,51,30]
  ][n-21]);
  const points=heights.map((y,i)=>[14+i*14.4,y+route*2]);
  const [x,y]=points[k],prev=points[Math.max(0,k-1)];
  const path=points.map(([px,py],i)=>i?`S${px-7} ${py+17} ${px} ${py+17}`:`M${px} ${py+17}`).join(" ");
  const stops=points.map(([px,py],i)=>`<circle cx="${px}" cy="${py+17}" r="1.8" fill="${i<=k?"#ffe9a7":"#164b55"}"/>`).join("");
  const moving=moved&&state.motion?"travel-inn":"";
  return `<div class="ride-v course${n}${route} course-inn">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="trackbase-inn" d="${path}"/><path d="${path}"/>${stops}</svg>
    <div class="car-inn ${moving}" style="left:${x}%;top:${y}%;--px:${prev[0]}%;--py:${prev[1]}%">${img("ride"+n,atlasBook(n).ride)}</div>
    </div>`;
}
