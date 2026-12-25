"use strict";

// Attach the new records to the same registries used by the base game. This
// runs once, after the story, stylesheet and mechanics have all arrived.
function registerStories(kind,stories){
  for(const story of stories){
    const {title,label,host,trade,ride,shop,chain,routes,ending,acts}=story;
    district(title,label,host,trade,ride,shop,chain,routes,ending,acts.map(row=>row[0]));
    const book=atlasBooks.at(-1);
    book[kind]=story;
    book.stops.forEach((stop,i)=>{
      const [,thanks,figure,trial,parts]=acts[i];
      Object.assign(stop,{figure,trial,parts,thanks});
      rooms[wingId(book.number,i)]=stop.place;
    });
    wingLetters.push(book.stops.map(s=>s.thanks));
    registerAtlasBook(book);
    const family=atlasFamilies.at(-1),chapter=atlasChapters.at(-1);
    families.push(family);
    familyById.set(family.id,family);
    registerFamily(family);
    chapters.push(chapter);
    registerChapter(chapter,chapters.length-1);
  }
  Object.assign(items,atlasItems);
}

const coastStyles={
  4:["표식","분홍 소라","공방 문장"],
  6:["의자","장미 소파","조개 의자"],
  10:["조명","유리등","황동 랜턴"],
  12:["마감","원색","오팔빛"]
};
const coastKeys=["도","미","솔","라"];
const coastHz=[262,330,392,440];
const coastWord="아침에도한번더들려줘";
const coastTuned=n=>atlasEnd(n)&&atlasEqual(atlasSave(n).tuning,atlasBook(n).coast.notes);
const coastCount=()=>coastStories.filter((_,i)=>coastTuned(41+i)).length;
function coastScore(){
  const total=coastCount();
  const shells=coastStories.map((story,j)=>{
    const n=41+j,s=atlasSave(n),done=coastTuned(n),ready=atlasEnd(n);
    const cmd=ready?"vtune-"+n:s?"valbum-"+n:nextAtlas(n)?"vinvite-"+n:null;
    return `<button class="shell-key ${done?"tuned":""}" ${cmd?'data-action="'+cmd+'"':"disabled"}>
      <small>${n}장</small>${ready?img(s.answers[9]?"ride"+n:"craft"+n+6):s?img("coastShell"):icon("lock")}
      <small>${story.label}</small><b>${done?coastWord[j]:ready?"조율":s?"진행":cmd?"출발":"·"}</b></button>`;
  }).join("");
  show("atlas-dialog coast-score","남관 소리 수첩",
    `<div class="banner-inn course410"><b>소라 조율 ${total} / 10</b></div>
    <p>첫 운행이 끝난 소라를 눌러 세 음을 맞춰요. 열 소리가 모이면 아침 연주회가 열려요.</p>
    <div class="coast-keys">${shells}</div>`+
    (total===10?action("vshowtime","아침에도 한 번 더 들려줘","line7"):""),
    action("vpost","서문 우표첩","secondary small")+action("goal","현재 목표","primary small"));
}
function coastTune(n){
  const s=atlasSave(n),b=atlasBook(n),c=b.coast;
  const tuned=coastTuned(n);
  const dials=c.notes.map((note,i)=>`<div>
    <span>${coastKeys[note]}</span><button data-action="vturn-${n}-${i}" ${tuned?"disabled":""}
    aria-label="${i+1}번 ${coastKeys[s.tuning[i]]}, 목표 ${coastKeys[note]}"
    class="${s.tuning[i]===note?"right-note":""}">${coastKeys[s.tuning[i]]} ${s.tuning[i]===note?"✓":"↻"}</button></div>`).join("");
  show("atlas-dialog coast-tuning",n+"장 · "+c.sound,
    `<div class="hill-preview course${n}${s.routes[0]} medal-v">${img(s.answers[9]?"ride"+n:b.family+6)}</div>
    <div class="coast-tubes">${dials}</div><p aria-live="polite">${tuned?"「"+coastWord[n-41]+"」 "+c.encore:
      "아래 건반을 누르면 도 → 미 → 솔 → 라 순으로 바뀌어요. 위 악보와 같게 맞춰요."}</p>`+
    (state.sound?action("vhear-"+n,"악보 듣기","line7"):"")+
    (tuned&&coastCount()===10?action("vshowtime","아침 연주회 열기","line7"):""),
    action("vscore","소리 수첩","secondary small")+action("valbum-"+n,"여행 수첩","primary small"));
}
function coastConcert(){
  const score=coastStories.map((c,j)=>`<div class="coast-bar"><b>${coastWord[j]}</b>${c.notes.map(v=>`<span>${coastKeys[v]}</span>`).join("")}</div>`).join("");
  show("atlas-dialog coast-concert","아침에도 한 번 더 들려줘",
    `<div class="banner-inn course502"><b>남관 · 아침 여섯 시</b></div>
    <div class="coast-bars">${score}</div><p>소라에 남은 첫 신청곡은 어린 시온이 엄마에게 보낸 한 줄이었어요. “엄마, 아침에도 한 번 더 들려줘. 그때는 나도 옆에 앉을게.”</p>
    <p>세라가 아들에게 지휘봉을 건넵니다. 이번에는 둘 다 객석에 앉아, 함께 첫 두 박자를 세어요.</p>`+
    action("vencore",state.sound?"열 소리 함께 연주하기":"악보 따라가기","line7"),
    action("vscore","소리 수첩","secondary small")+action("go-wing504","무대로","primary small"));
  coastPlay();
}
let coastTimer;
function coastPlay(){
  clearTimeout(coastTimer);
  const notes=coastStories.flatMap(c=>c.notes);
  const keys=popup.querySelectorAll(".coast-bar span");
  const button=popup.querySelector('[data-action="vencore"]');
  if(!keys.length)return;
  let i=0;
  function beat(){
    if(!popup.open||!button.isConnected)return;
    popup.querySelector(".now-note")?.classList.remove("now-note");
    if(i===keys.length)return;
    keys[i].classList.add("now-note");
    play([coastHz[notes[i]]],.34);
    coastTimer=setTimeout(beat,++i%3===0?395:220);
  }
  beat();
}
function coastAction(cmd,n,i){
  if(cmd==="vscore")return coastScore();
  if(cmd==="vshowtime"||cmd==="vencore"){
    if(coastCount()===10) return cmd==="vshowtime"?coastConcert():coastPlay();
    return;
  }
  if(!atlasBook(n)?.coast||!atlasEnd(n))return;
  if(cmd==="vhear")return play(atlasBook(n).coast.notes.map(k=>coastHz[k]),.42,.33);
  if(cmd==="vturn"){
    if(!atlasRange(i,3)||coastTuned(n))return;
    const row=atlasSave(n).tuning;
    row[i]=(row[i]+1)%4;
    save();
    if(coastTuned(n)){
      play(row.map(k=>coastHz[k]),.41,.22);
      render();
    }else play([coastHz[row[i]]]);
  }
  coastTune(n);
}

// In a duet the reply either mirrors or transposes each of six written notes.
// Numeric and visual prompts work with the game muted.
const duetCall=d=>atlasShuffle(8,d.seed).slice(0,6).map(v=>v%4);
const duetNotes=d=>duetCall(d).map(v=>d.seed%2?3-v:(v+1)%4);
// Moving one unit clockwise from each selected tank conserves ten units.
// Start by reversing a known three-valve solution.
const tidePlan=d=>atlasShuffle(5,d.seed).slice(0,3);
function tideHeights(d,m){
  const plan=tidePlan(d);
  const diff=Array.from({length:5},(_,i)=>Number(plan.includes(i))-Number(m.includes(i)));
  return diff.map((v,i)=>v-diff[(i+4)%5]);
}
function coastHint(d,m){
  if(d.mode==="duet")return (m.length+1)+"번째 답은 "+coastKeys[duetNotes(d)[m.length]]+"예요.";
  const plan=tidePlan(d),back=m.find(v=>!plan.includes(v));
  return back===undefined?(plan.find(i=>!m.includes(i))+1)+"번 물통에서 한 칸 보내요.":(back+1)+"번 화살표를 다시 눌러 물을 돌려놔요.";
}
function coastPuzzle(d,m,tile){
  if(d.mode==="duet"){
    const rule=d.seed%2?"도↔라, 미↔솔로 짝을 바꿔요.":"도 → 미 → 솔 → 라 → 도 순서로 한 칸 올려요.";
    return [`<div class="v-notes">${duetCall(d).map((v,i)=>`<b class="${i<m.length?"sung":""}">${coastKeys[v]}</b>`).join("")}</div>
      <div class="v-notes">${duetCall(d).map((_,i)=>`<b>${coastKeys[m[i]]??"·"}</b>`).join("")}</div>
      <div class="trial-grid-v coast-duet">${coastKeys.map((v,i)=>tile(i,v,m.at(-1)===i)).join("")}</div>`,
      "윗줄을 왼쪽부터 읽고 아래에 답을 연주해요. "+rule];
  }
  const tanks=tideHeights(d,m).map((v,i)=>`<div><small>${i+1}번</small><div class="coast-water" style="--water:${25*(v+2)}%"><b>${v+2}</b></div>${tile(i,i===4?"↶":"→",m.includes(i))}</div>`).join("");
  return [`<div class="trial-grid-v coast-tide">${tanks}</div>`,
    "모두 2칸으로 맞춰요. 화살표는 오른쪽으로 물 한 칸을 보내고 5번은 1번으로 보내요. 다시 누르면 되돌아와요."];
}

// Each ride has three courses. Checkpoint answers also validate paused rides.
function coastCue(n,r,k){
  const seed=n*71+r*47+k*23;
  const pick=atlasShuffle(3,seed),[x,y,z]=pick;
  const ask=(cue,labels,answer,tip)=>({cue,labels,answer,tip});
  switch(n){
    case 41:{
      const knocks=["톡","톡톡","톡톡톡"];
      return ask("물결　"+knocks[x]+" / "+knocks[y]+" / "+knocks[x]+" / □",knocks,y,"첫 두 박자를 한 번 더 두드려요.");
    }
    case 42:{
      const wind=(r+k)%3,need=wind+2+x;
      return ask("바람 "+wind+"칸　목표 "+need+"칸",["돛 2칸","돛 3칸","돛 4칸"],x,"바람과 돛의 칸 수를 더해 목표에 맞춰요.");
    }
    case 43:{
      const colors=["산호","진주","비단"];
      return ask("무늬　"+colors[x]+" · "+colors[y]+" · "+colors[z]+" · □ · "+colors[x],colors,y,"가운데 무늬를 중심으로 양쪽이 거울처럼 같아야 해요.");
    }
    case 44:{
      const high=4+k+r;
      return ask("낙차 "+(high+1)+"　수심 "+(high-x),["한 음","두 음","세 음"],x,"낙차에서 수심을 빼면 울릴 음의 수예요.");
    }
    case 45:{
      const target=90+k*3+r;
      return ask("방송 "+target+"　안테나 +"+(r+1),pick.map(i=>String(target-r-2+i)),pick.indexOf(1),"숫자에 안테나 값을 더해 방송에 맞춰요.");
    }
    case 46:{
      const layers=["밀밭","지붕","구름"],start=k===2?x:y;
      return ask(layers[start]+" → "+layers[x],["내려요","유지","올라요"],1+Math.sign(x-start),"밀밭, 지붕, 구름 순으로 높아져요. 시작과 도착 높이를 비교해요.");
    }
    case 47:{
      const pattern=["꿈","별","달"];
      return ask("잠든 순서　"+pick.map(i=>pattern[i]).join(" → "),pattern,pick[2-k%3],"마지막부터 거꾸로 "+(k%3+1)+"번째에 잠든 친구를 깨워요.");
    }
    case 48:{
      const moons=["초승","반달","보름"],step=1+(r+k)%2;
      return ask(moons[x]+"에서 "+step+"칸 전진",moons,(x+step)%3,"초승 → 반달 → 보름 → 초승으로 돌아요.");
    }
    case 49:{
      const rings=pick.map(i=>2+r+k+i);
      return ask(rings.join(" · ")+" 초",["왼쪽","가운데","오른쪽"],pick.indexOf(1),"너무 길지도 짧지도 않은 두 번째로 긴 울림을 골라요.");
    }
    case 50:{
      const j=(r*5+k)%10,story=coastStories[j];
      return ask(story.host+"의 악보",pick.map(i=>coastStories[(j+i+9)%10].sound),pick.indexOf(1),
        story.label+"에서 담은 소리예요. "+story.ride+"의 주인을 떠올려요.");
    }
  }
}
