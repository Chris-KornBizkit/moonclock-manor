"use strict";

const atlasNow=()=>atlasTasks[state.task];
const atlasEvent=()=>!!atlasNow()&&atlasNow().kind!=="craft";
const atlasSave=n=>state["voy"+n];
const atlasBuilt=(n,i)=>done(atlasKey(n,i));
const atlasCapacity=game=>atlasBooks.reduce((sum,b)=>sum+(Array.isArray(game[b.store]?.jobs)?game[b.store].jobs.filter(v=>v===1).length:0),0);
const atlasStage=n=>atlasNow()?.book===n?atlasNow().act:4;
const atlasEnd=n=>atlasBuilt(n,65);
const wingOpen=room=>{
  const {n,a}=atlasRoom[room];
  return !!atlasSave(n)&&(!a||atlasBuilt(n,13*a));
};
// Load only the sets which have been reached. Files may arrive in parallel,
// but records are registered in story order to preserve chapter and item IDs.
const wingBundles=[
  {first:41,id:"coast",title:"파도 소리가 나는 초인종",label:"소라문",
    message:"소라에 귀를 대는 중이에요…",stories:()=>coastStories},
  {first:51,id:"grove",title:"의자 밑의 2월 30일",label:"씨앗고",
    message:"응접실 의자 밑의 서랍을 열고 있어요…",stories:()=>groveStories},
  {first:61,id:"mirror",title:"종이비행기의 뒷면",label:"거울문",gate:true,
    message:"거울 뒤의 별관 문을 여는 중이에요…",stories:()=>seasonBooks(0,mirrorStories)},
  {first:71,id:"weather",title:"구름을 꿰매는 아이",label:"구름채",gate:true,
    message:"바람의 조선소 문을 여는 중이에요…",stories:()=>seasonBooks(1,weatherStories)},
  {first:81,id:"hearth",title:"식지 않는 국",label:"밤부엌",gate:true,
    message:"자정의 공방 거리 문을 여는 중이에요…",stories:()=>seasonBooks(2,hearthStories)},
  {first:91,id:"jubilee",title:"막 뒤의 객석",label:"대극장",gate:true,
    message:"축제의 막을 올리고 있어요…",stories:()=>seasonBooks(3,jubileeStories)}
];
const savedWing=game=>wingBundles.reduce((n,b)=>game["voy"+b.first]?b.first:n,0);
const wingIntro=n=>atlasBook(n)??wingBundles.find(b=>b.first===n);
const wingFiles=new Map();
function wingFile(file){
  if(!wingFiles.has(file)){
    const css=file.endsWith(".css"),el=document.createElement(css?"link":"script");
    const updated = ["cloud-saves.js","road.js","sur.js","eve.js"].includes(file);
    const url=file+(updated?"?v=33":["road.css","eve-data.js","eve.css"].includes(file)?"?v=29":/^(road|sur|eve)/.test(file)?"?v=28":/^finale/.test(file)?"?v=20":"?v=19");
    if(css){ el.rel="stylesheet"; el.href=url; }
    else el.src=url;
    wingFiles.set(file,new Promise((resolve,reject)=>{
      el.onload=resolve;
      el.onerror=()=>{ el.remove(); wingFiles.delete(file); reject(); };
      document.head.append(el);
    }));
  }
  return wingFiles.get(file);
}
async function loadSaveParts(stored) {
  if (stored?.voy41 && !(await loadWings(savedWing(stored)))) return false;
  if (stored?.road !== undefined) {
    try { await wingFile("road-model.js"); }
    catch { return false; }
  }
  if (stored?.eve !== undefined) {
    try { await wingFile("eve-model.js"); }
    catch { return false; }
  }
  if (stored?.sur !== undefined) {
    try { await wingFile("sur-model.js"); }
    catch { return false; }
  }
  return true;
}
async function loadWings(last){
  const needed=wingBundles.filter(b=>b.first<=last&&!atlasBook(b.first));
  try{
    await Promise.all(needed.flatMap(({id,gate})=>{
      const module=gate?"finale":id;
      return [module+".css",id+"-stories.js",module+".js"].map(wingFile);
    }));
    for(const b of needed) if(!atlasBook(b.first)) registerStories(b.gate?"gate":b.id,b.stories());
    return true;
  } catch { return false; }
}
function wingLoadError(startup){
  show("coast-error","새 구역을 불러오지 못했어요",
    "<p>연결을 확인한 뒤 다시 시도해 주세요. 이 기기의 저장 기록은 그대로예요.</p>",
    startup?action("retrySave","다시 읽기"):action("close","닫기"),!startup);
}
async function openWing(n){
  show("wing-loading","저택 탐험","<p>"+wingIntro(n).message+"</p>");
  const panel=popup.firstElementChild;
  const ready=await loadWings(n);
  if(!popup.open||popup.firstElementChild!==panel)return;
  if(ready) atlasInvite(n);
  else wingLoadError(false);
}

function nextAtlas(n) {
  if(chapterIndex()!==n-2||!wingIntro(n)) return false;
  if(n===10) return built9(65)&&!state.snow.run;
  return atlasEnd(n-1)&&!atlasSave(n-1).run;
}
function centerAtlasTab(bar) {
  const tab=bar.querySelector(".segments button[aria-pressed=true]");
  if(!tab) return;
  const strip=tab.parentElement;
  strip.scrollLeft=tab.offsetLeft-(strip.clientWidth-tab.offsetWidth)/2;
}
function atlasInvite(n) {
  if(!nextAtlas(n)) return;
  if(!atlasBook(n))return openWing(n);
  const b=atlasBook(n),previous=atlasBook(n-1);
  const text=n===51?"남관에서 박수가 두 번 울리자 첫날 고친 의자 밑에서 서랍이 열려요. 낡은 씨앗 봉투에 ‘2월 30일, 정원사 휴일’이라고 적혀 있어요. 달력을 아무리 넘겨도 그날은 보이지 않아요.":n===41?"이층전차 맨 앞자리에서 소라를 집어 들었어요. 파도 사이로 문 두드리는 소리가 세 번 나요. 저택 남쪽 담장에 손잡이 없는 문이 생겼어요.":n===31?"다음 날 아침, 해나가 소포를 식탁에 올려놔요. 빨간 끈 사이에서 기적이 울리더니 찻숟갈 위로 작은 우편열차가 달려 나와요.":n===21?"자정의 행렬이 끝났는데 종소리가 한 번 더 들려요. 미라가 담쟁이를 들추자 동관 열쇠 한 꾸러미가 쏟아져요.":n===10?state.snow.routes.length===3?
    "스노볼을 뒤집자 눈송이가 모래로 변해요. 금빛 모래시계에 ‘해가 두 번 지는 날’이라고 새겨져 있어요.":
    foxName()+"의 가방에 금빛 모래시계가 있어요. 윤이 승차권을 펼쳐요. ‘해가 두 번 지는 날, 사막의 역에서.’ 남은 소인은 나중에 모아도 돼요.":previous.ending;
  show(b.extra?"atlas-dialog inn-cover":"atlas-dialog","제"+n+"장 · "+b.title,`<div class="hill-preview ${wingId(n,0)}"></div><p>${text}</p>
    <div class="item-row">${img("ride"+n)}<strong>${b.ride}</strong>5막 · ${n>12&&paperCourse.supports(n)?"두 결말":journey.plan(1,n).count+"개 목표"}</div>`,action("vbegin-"+n,b.stops[0].place+"에서 시작"));
}
function newAtlasRecord(n) {
  const b=atlasBook(n),entry={
    renewedFrom:1,answers:Array(10).fill(-1),jobs:Array(5).fill(0),decor:Array(20).fill(0),
    moves:[0,1,2,3].map(a=>trialStart(trialSpec(n,a))),routes:[],run:null
  };
  if(b.gate) entry.keepsake=-1;
  if(n===100) Object.assign(entry,{seals:0,welcome:-1});
  if(b.inn) entry.invited=false;
  if(b.post) entry.delivered=false;
  if(b.grove) entry.plant=-1;
  if(n===51){
    entry.pots=groveStories.map((_,i)=>51+i);
    entry.season=0;
  }
  if(b.coast) entry.tuning=[0,0,0];
  return entry;
}
function beginAtlas(n) {
  if(!nextAtlas(n)) return;
  const b=atlasBook(n);
  state[b.store]=newAtlasRecord(n);
  state.task=atlasKey(n,1);
  state.lake.drawer=b.store;
  lastNeed=selected=undoBoard=helping7=null;
  go(wingId(n,0));
  if(paperCourse.supports(n)) return paperCourse.open(n);
  openAtlas();
}
function atlasReady(){
  const g=atlasNow(),s=atlasSave(g.book);
  if(g.kind==="talk") return s.answers[storySlot(g)]!==-1;
  return g.act===4?s.routes.length>0:trialSolved(trialSpec(g.book,g.act),s.moves[g.act]);
}
function atlasObjective(){
  const g=atlasNow(),n=g.book,b=atlasBook(n),s=atlasSave(n),end=atlasEnd(n);
  const label=s.run?"이어 타기":end?"다시 타기":g.verb;
  const info=end?"기념패　"+s.routes.length+" / 3":(g.act+1)+"막 · "+b.stops[g.act].place;
  updateMarkup($("#objective"),action("vopen",img(g.needs[0],label),"quest-icon")+
    action(end?"valbum-"+n:"vopen",`<strong>${end?b.ride:g.title}</strong><span>${info}</span>`,"quest-body")+
    (n===100&&end?(s.welcome<0?action("vceremony","개장식"):action("road","시즌 2")):nextAtlas(n+1)?action("vinvite-"+(n+1),(n+1)+"장 시작"):action("vopen",label)));
}
function openAtlas(){
  if(paperCourse.current())return paperCourse.open();
  const g=atlasNow();
  if(!g) return;
  if(state.room!==g.room) go(g.room);
  if(g.kind==="talk") return atlasTalk(g);
  if(g.kind==="craft") return taskDialog();
  if(g.act<4) return trialPanel();
  atlasDepart(g.book);
}
const atlasNames=[
  ["새벽","두 번째 해"],["메아리","흰구름"],["먹구름","종이달"],["보랏빛","고양이발"],
  ["첫눈","한 숟갈"],["물보라","도토리"],["두근두근","불씨"],["쉼표","물결"],["첫 문장","용의 꿈"],
  ["길잡이","새별"],["우리 집","열두 번째"]
];
const storySlot=g=>g.act*2+(g.step===7?1:0);
const nameOptions=n=>atlasBook(n).extra?.names??atlasNames[n-10];
const atlasNickname=n=>nameOptions(n)[atlasSave(n).answers[0]];
function atlasPortrait(n) {
  const b=atlasBook(n);
  return `<div class="person7">${img("guest"+n)}<div><small>${b.trade}</small><strong>${b.host}</strong></div></div>`;
}
function atlasTalk(g,archive=false) {
  const n=g.book,b=atlasBook(n),s=atlasSave(n),stop=b.stops[g.act],slot=storySlot(g);
  const fav=s.answers[slot];
  const clue=journey.prompt(g);
  const title=clue?clue[0]:slot===0?b.ride+"에 붙일 별명":slot===9&&b.grove?"화분 표찰에 새길 그림":slot===9&&b.coast?"연주회 표지에 남길 그림":slot===9&&b.post?"우표에 새길 그림":slot===9&&b.inn?"객실 문패에 새길 그림":slot===9?"첫 승객에게 줄 선물":"여행 일지에 간직할 것";
  const pictures=clue&&n===13?[["craft123","craft134"],["craft133","craft131"],["craft182","craft135"],["craft324","guest13"],["craft134","calico"]][g.act]:slot===0?(b.gate?[b.family+4,b.family+6]:b.grove?["groveMole","groveSquirrel"]:b.coast?["coastCrab","coastGull"]:b.post?["mailparcel","mailboxred"]:["starvane","craft204"]):g.step===7?[b.family+Math.min(6,g.act+2),stop.figure]:["guest"+n,g.room];
  const labels=clue?clue.slice(2,4):slot===0?nameOptions(n):g.step===7?[b.chain[Math.min(5,g.act+1)],stop.work[9]]:[b.host+"의 초상",stop.place+" 풍경"];
  const options=labels.map((name,i)=>action("vanswer-"+i,img(pictures[i])+"<b>"+name+"</b>","card7")).join("");
  const result=fav<0?`<b>${title}</b><div class="guide7">${options}</div>`:
    `<div class="item-row">${img(pictures[fav])}<strong>${labels[fav]}</strong>${slot===0?"이름표":"기록"}</div>`;
  const tail=slot===9?`<p>‘${atlasNickname(n)}’ 출발 준비를 마칠 시간이에요.</p>`:"";
  show("atlas-dialog talk-v",g.title,atlasPortrait(n)+`<p>${g.story}</p>`+tail+(clue?`<p>${clue[fav<0?1:4+fav]}</p>`:"")+result,
    archive?action("vact-"+n+"-"+g.act,"일지로"):fav<0?"":action("vcontinue","이야기 계속"));
}
function atlasFinished(g){
  const n=g.book,b=atlasBook(n);
  if(g.n===65) return atlasAlbum(n,true);
  if(g.kind==="trial") {
    const dest=b.stops[g.act+1];
    return show(b.gate||b.post||b.coast||b.grove?"atlas-dialog inn-cover":"atlas-dialog",(g.act+1)+"막 · "+g.title+" 완료",
      `<div class="hill-preview ${wingId(n,g.act+1)}"></div><p>${dest.place} 문이 열렸어요.</p>`,
      action("close","둘러보기","secondary small")+action("vopen",(g.act+2)+"막 시작","primary small"));
  }
  if(g.n===2) return show("unlock7",b.shop+" 개방",img(b.family+6)+`<p>‘${b.label}’ 서랍에서 새 재료를 꺼내요.</p><p>${b.chain.join(" → ")}</p>`,action("close","확인"));
  toast(g.kind==="talk"?"일지에 기록했어요.":journey.task(g).title+" 완료!");
}
function atlasJournal(n,a=atlasStage(n)) {
  const b=atlasBook(n);
  const plan=journey.plan(1,n);
  const saved=atlasSave(n);
  const originalEnd=n>12&&paperCourse.supports(n)?saved.tale?.before??65:(saved.renewedFrom??66)-1;
  const history=Object.entries(b.tasks).filter(([id,g])=>done(id)&&g.n<=originalEnd&&(!saved.skippedFrom||g.n<saved.skippedFrom)&&(paperCourse.supports(n)||plan.grouped.has(g.n-1)));
  const earlier=history.length?`<details><summary>이전 목표 기록 · ${history.length}개</summary>${history.map(([,g])=>action("vrecord-"+n+"-"+g.n,(g.act+1)+"막 · "+g.title,"line7")).join("")}</details>`:"";
  const list=Object.entries(b.tasks).filter(([id,g])=>g.act===a&&(id===state.task||!plan.grouped.has(g.n-1))).map(([id,g])=>
    `<button class="entry ${done(id)?"finished":""}" data-action="vrecord-${n}-${g.n}">${done(id)?icon("check"):available(id)?"✦":icon("lock")}<strong>${journey.task(g).title}</strong>${g.kind==="talk"?"이야기":g.kind==="trial"?"체험":"복원"}</button>`).join("");
  if(n>12&&paperCourse.supports(n)&&!atlasSave(n).run){
    const p=atlasSave(n).tale;
    return show("journal-page log9",b.host+"의 여행 수첩",journalTabs(n-1)+
      `<p>${b.title} · ${progress(n-1)}</p><p>결말 ${p?.endings.length||0} / 2 · 장인 소인 ${p?.medals.length||0} / 3</p>`+
      (saved.skippedFrom?"<p>41장으로 바로 이동한 구역입니다. 편지와 선택 보상은 여기서 이어갈 수 있어요.</p>":"")+
      action("vstory-"+n,atlasEnd(n)?"이야기 다시 보기":"편지 펼치기","line7")+earlier,
      action("valbum-"+n,"여행 수첩","secondary small")+(nextAtlas(n+1)?action("vinvite-"+(n+1),(n+1)+"장 시작"):action("goal","현재 목표")));
  }
  if(n===12 && !state.voy12.run)return show("journal-page log9","다온의 여행 수첩",journalTabs(n-1)+
    `<p>강을 거슬러 온 종이학 · ${progress(11)}</p><p>결말 ${state.voy12.paper?.endings.length||0} / 2 · 장인 소인 ${state.voy12.paper?.medals.length||0} / 3</p>`+
    action("vstory-12","다온의 편지 펼치기","line7")+earlier,action("valbum-12","여행 수첩"));
  show("journal-page log9","저택 일지",journalTabs(n-1)+`<p>${n}장 · ${b.title}　<b>${progress(n-1)}</b></p>`+
    segmented(b.stops.map((_,i)=>["vact-"+n+"-"+i,(i+1)+"막"]),"vact-"+n+"-"+a)+`<p><b>${b.stops[a].heading}</b></p>`+
    (nextAtlas(n+1)?action("vinvite-"+(n+1),(n+1)+"장 시작 · "+wingIntro(n+1).title,"line7"):"")+list+earlier,
    action("valbum-"+n,"여행 수첩","secondary small")+action("goal","현재 목표","primary small"));
}
function atlasRecord(n,i) {
  const key=atlasKey(n,i),g=journey.task(atlasTasks[key]);
  if(available(key)) return run("entry-"+key);
  if(!done(key)) return show("locked",g.title,"<p>‘"+tasks[g.unlocks[0]].title+"’ 다음에 열려요.</p>",action("book-"+(n-1),"일지로"));
  if(i===65) return atlasDepart(n);
  if(g.kind==="talk") return atlasTalk(g,true);
  show("atlas-dialog",g.title,`<div class="hill-preview ${g.room}"></div><p>${g.story}</p>`,
    action("vact-"+n+"-"+g.act,"일지로","secondary small")+action("go-"+g.room,"다시 방문","primary small"));
}

function wingScene(room,decor,preview=0){
  const {n,a}=atlasRoom[room],b=atlasBook(n),stop=b.stops[a],s=atlasSave(n);
  const made=i=>preview===a*13+i||atlasBuilt(n,a*13+i);
  if(b.extra) return innScene(room,decor,made);
  const [mark,seat,light,finish]=decor.slice(a*4,a*4+4);
  const objects=[];
  const put=(id,x,y,w,h,cls="")=>objects.push(`<span class="obj7 ${cls}" style="left:${x}%;bottom:${y}%;width:${w}%;height:${h}%">${img(id)}</span>`);
  if(made(3)) put((n+a)%2?"flagred":"flagblue",5,58,18,18);
  if(made(4)) put(mark?"craft204":"starvane",76,58,17,16);
  if(made(5)&&!made(12)) put(a%2?"parcel5":"toolbox",2,20,26,19);
  if(made(6)) put(journey.exhibit(n,a,6)?.[seat]??(seat?"benchgreen9":"benchred9"),a===4?62:54,20,a===4?37:45,a===4?17:23);
  if(made(8)&&!made(12)) put(b.family+(a<2?3:a<4?4:5),25,31,49,35);
  if(made(9)&&!made(12)) put(a===4?"gear4":b.partner+3,19,20,19,14);
  if(made(12)) {
    const wide=a===4;
    put(stop.figure,wide?4:16,wide?35:32,wide?92:68,wide?37:38,(finish?"opal-v ":"")+(wide&&atlasEnd(n)?"float-v":""));
  }
  if(made(10)) put(journey.exhibit(n,a,10)?.[light]??(light?"lantern":"lantern9"),19,21,17,14);
  if(made(11)) put(["gardenrose8","gardenmint8","vine3","petal4","gardenrose8"][a],0,21,21,18);
  if(s.jobs[a]) put(b.family+6,38,20,21,15);
  if(n===13&&a===3&&made(7)) put("calico",47,25,18,14,"cat-v");
  if(a===4&&s.routes.length===3) put("craft135",41,69,18,12);
  return `<div class="hill-set ocean-room7 ${room} ${!made(2)?"aged":""}">${objects.join("")}</div>`;
}
function renderWing(){
  document.body.classList.add("estate-mode");
  closeLiveDecor(true);
  const room=state.room,{n,a}=atlasRoom[room],world=$("#world");
  world.className="hill-world "+room;
  world.innerHTML=wingScene(room,atlasSave(n).decor)+`<div class="hill-actions">
    ${action("vjobs-"+n,"주민 의뢰","hill-link")}${action("locker7","창고","hill-link")}${action("valbum-"+n,"여행 수첩","hill-link")}</div>`;
  $("#roomUI").innerHTML=action("map",icon("map")+rooms[room]+icon("right"),"place")+
    round("vstyles-"+n,"brush","다시 꾸미기")+(atlasBook(n).gate?round("vplans-"+n,"book","저택 설계도"):atlasBook(n).grove?round("vroof","book","옥상 사계절 정원"):atlasBook(n).coast?round("vscore","book","남관 소리 수첩"):atlasBook(n).post?round("vpost","book","서문 우표첩"):atlasBook(n).inn?round("vdesk","book","동관 열쇠판"):round("vclock","book","시계탑"))+
    action("vact-"+n+"-"+a,(a+1)+"막 · 일지","hill-link act-link7");
}
function wingStyles(n) {
  const b=atlasBook(n);
  const result=b.stops.map(({place},a)=>{
    const buttons=Object.entries(atlasStyles).map(([step,[label]])=>{
      const i=a*13+Number(step);
      return atlasBuilt(n,i)?action("vstyle-"+n+"-"+i,journey.style(atlasTasks[atlasKey(n,i)])?.[0]??label,"secondary small"):"";
    }).join("");
    return buttons?"<h3>"+place+"</h3>"+buttons:"";
  }).join("");
  show("styles7",b.label+" 다시 꾸미기",result||"<p>첫 표식을 완성하면 바꿀 수 있어요.</p>");
}
let wingDraft=null;
function wingStyle(g,build=false,pick){
  const index=g.act*4+Object.keys(atlasStyles).indexOf(String(g.step));
  const temp=atlasSave(g.book).decor.slice();
  if(pick!==undefined) temp[index]=pick;
  wingDraft={g,build,index,pick:temp[index]};
  const [label,...values]=journey.style(g)??(atlasBook(g.book).gate?gateStyles:atlasBook(g.book).grove?groveStyles:atlasBook(g.book).coast?coastStyles:atlasBook(g.book).post?postStyles:atlasBook(g.book).inn?innStyles:atlasStyles)[g.step];
  const buttons=values.map((text,i)=>`<button aria-pressed="${temp[index]===i}" data-action="vpaint-${i}">${text}</button>`).join("");
  show("wing-style",journey.task(g).title,`<div class="hill-preview sample7">${wingScene(g.room,temp,g.n)}</div><div class="choice"><strong>${label}</strong><div>${buttons}</div></div>`,
    action("vkeep",build?"완성하기":"저장하기"));
}
function wingKeep(){
  if(!wingDraft||currentDialog!=="wing-style") return;
  const {g,build,index,pick}=wingDraft;
  wingDraft=null;
  atlasSave(g.book).decor[index]=pick;
  if(build) return complete();
  save();closeDialog();render();toast("꾸미기를 저장했어요.");
}
function atlasJobs(n){
  const b=atlasBook(n),s=atlasSave(n);
  const rows=b.stops.map((stop,a)=>{
    const unlocked=atlasBuilt(n,a*13+5),complete=s.jobs[a];
    const id=stop.gift,canGive=owns(id)||state.abyss.locker.includes(id);
    const desc=!unlocked?(a+1)+"막 전반부에 열려요":complete?"창고 +1칸":items[id].name;
    return `<div class="item-row favor-v">${img(unlocked?id:"watch9")}<strong>${stop.favor}<small>${desc}</small></strong>`+
      (complete?action("vnote-"+n+"-"+a,"답례","secondary small"):!unlocked?icon("lock"):action((canGive?"vgive-":"recipe-")+(canGive?n+"-"+a:id),canGive?"전달":"만드는 법","primary small"))+"</div>";
  }).join("");
  show("atlas-dialog",b.label+" 주민 의뢰",atlasPortrait(n)+"<p>한 건마다 창고 한 칸과 기념 장식이 생겨요.</p>"+rows,
    action(n===10?"jobs9":"vjobs-"+(n-1),"이전 의뢰","secondary small")+action("locker7","창고 "+capacity7(state.abyss)+"칸","primary small"));
}
function atlasNote(n,a){
  if(!atlasSave(n).jobs[a]) return;
  const b=atlasBook(n);
  show("atlas-dialog",b.stops[a].favor,atlasPortrait(n)+`<p>${wingLetters[n-10][a]}</p>`,
    action("vjobs-"+n,"다른 의뢰","secondary small")+action("go-"+wingId(n,a),"장식 보기","primary small"));
}
function atlasGive(n,a){
  const s=atlasSave(n),id=atlasBook(n).stops[a].gift;
  if(!atlasBuilt(n,a*13+5)||s.jobs[a]) return;
  const i=state.board.indexOf(id),bag=state.abyss.locker;
  if(i>=0) state.board[i]=null;
  else if(bag.includes(id)) bag.splice(bag.indexOf(id),1);
  else return;
  s.jobs[a]=1;selected=undoBoard=null;
  save();render();play([523,659,784]);atlasNote(n,a);
}
function atlasClock(){
  const clockBooks=atlasBooks.slice(0,11);
  const hour=clockBooks.filter(b=>atlasEnd(b.number)).length;
  const last=hour===11;
  const ring=clockBooks.map(({number:n,label})=>{
    const a=(n-9)*Math.PI/6;
    return `<button data-action="valbum-${n}" class="${atlasEnd(n)?"lit":""}" style="left:${50+40*Math.sin(a)}%;top:${50-40*Math.cos(a)}%" ${atlasSave(n)?"":"disabled"}>${n-9}<small>${atlasSave(n)?label:""}</small></button>`;
  }).join("");
  show("atlas-dialog clock-v","저택의 열두 시",`<div class="dial-v"><b class="${last?"lit":""}">12</b>${ring}
    <div>${img(last?"craft206":"craft106")}<strong>${last?"자정":hour+" / 11"}</strong></div></div>
    <p>${last?"열두 번째는 당신의 자리예요. 어느 마을이든 다시 찾아갈 수 있어요.":"숫자를 누르면 다녀온 마을의 수첩이 열려요. 첫 운행마다 한 시각을 찾아요."}</p>`+(state.voy21?action("vdesk","동관 열쇠판","line7"):nextAtlas(21)?action("vinvite-21","21장 시작 · 동관","line7"):""),
    action("map","저택 지도","secondary small")+action("goal","현재 목표","primary small"));
}
function atlasAlbum(n,first=false){
  const b=atlasBook(n),s=atlasSave(n),end=atlasEnd(n);
  const cards=b.routes.map((title,i)=>{
    const won=s.routes.includes(i);
    return `<button class="route7 wing-v ${"course"+n+i}" data-action="vcard-${n}-${i}" ${won?"":"disabled"}><span>${title}</span><b>${won?"기념패 ›":"미운행"}</b></button>`;
  }).join("");
  const invite=nextAtlas(n+1)?action("vinvite-"+(n+1),(n+1)+"장 시작 · "+wingIntro(n+1).label,"line7"):"";
  const ride=atlasBuilt(n,64)?action("vdepart-"+n,s.run?"이어 타기":end?"다시 타기":"첫 운행","primary small"):action("goal","현재 목표","primary small");
  const start=first?`<button type="button" data-action="vista" class="hill-preview ${wingId(n,4)} medal-v vista-reward">${img("ride"+n)}<b>저택 전경 보기 ›</b></button>`:"";
  show((b.extra)&&first?"atlas-dialog inn-cover":"atlas-dialog",first?n+"장 완성 · "+b.ride:b.label+" 여행 수첩",start+
    `<p>${end?b.ending:b.gate?"첫 코스를 완주하면 다음 문이 열려요. 설계도에 기념패를 달아 보세요.":b.grove?"첫 기념패를 받으면 씨앗 봉투가 열려요. 마음에 드는 품종을 골라 옥상에 심어 보세요.":b.coast?"한 코스를 마치면 소라에 소리가 담겨요. 수첩에서 악보를 맞춰 보세요.":b.post?"한 코스를 마치면 우표첩에 배달할 편지가 나타나요. 다른 코스는 나중에 탈 수 있어요.":b.inn?"한 코스를 완주하면 객실 열쇠가 생겨요. 다른 코스는 언제든 돌아와서 탈 수 있어요.":"첫 운행에서 "+(n-9)+"시를 되찾고 세 코스의 기념패를 모아 보세요."}</p>`+invite+
    (n>12&&paperCourse.supports(n)&&!s.run?action("vstory-"+n,b.host+"의 편지 · 결말 "+(s.tale?.endings.length||0)+" / 2","line7"):"")+
    (n===12&&!s.run?action("vstory-12","다온의 편지 · 두 갈래의 답장","line7"):"")+
    (n===100&&s.welcome>=0?action("road","시즌 2 · 미국 순회","line7"):"")+
    (n===100&&end?action("vceremony",s.welcome<0?"시즌 1 개장식":"시즌 1 엔딩 다시 보기","line7"):"")+
    `<h3>${atlasNickname(n)??b.ride}　${s.routes.length} / 3</h3>`+cards+
    (s.routes.length===3?"<p>세 기념패를 모아 놀이기구 위에 왕관이 빛나요.</p>":"")+
    (b.gate&&end?action("vmemory-"+n,s.keepsake<0?"기념패 전시하기":"기념패 바꾸기","line7"):"")+
    (b.grove&&end?action("vseed-"+n,s.plant<0?"씨앗 봉투 열기":"내 화분 돌보기","line7"):"")+
    (b.coast&&end?action("vtune-"+n,coastTuned(n)?"소라에 담긴 이야기":"새 소리 조율하기","line7"):"")+
    (b.post&&end?action("vletter-"+n,s.delivered?"도착한 답장":b.host+"의 우편물 배달하기","line7"):"")+
    (b.inn&&end?action("vguest-"+n,b.host+"의 열쇠 · 편지 읽기","line7"):"")+
    action("go-"+wingId(n,atlasStage(n)),b.gate?"저택으로 돌아가기":b.grove?"나무로 돌아가기":b.coast?"남관으로 돌아가기":b.inn?"동관으로 돌아가기":"마을로 돌아가기","line7"),
    (b.gate?action("vplans-"+n,"설계도","secondary small"):b.grove?action("vroof","옥상 정원","secondary small"):b.coast?action("vscore","소리 수첩","secondary small"):b.post?action("vpost","우표첩","secondary small"):b.inn?action("vdesk","열쇠판","secondary small"):action("vclock","시계탑","secondary small"))+ride);
}
function atlasCard(n,i){
  const b=atlasBook(n);
  if(!atlasSave(n).routes.includes(i)) return;
  show("atlas-dialog",b.routes[i]+" 기념패",`<div class="hill-preview ${"course"+n+i} medal-v">${img(b.family+(4+i))}</div><p>${(b.extra?.songs??rideSongs[n-10])[i]}</p>`,
    action("valbum-"+n,"여행 수첩"));
}
function atlasDrawers(){
  const tabs=chapters.slice(0,chapterIndex()+1).map((c,i)=>action("vtab-"+i,`<b>${i+1}장　${c.label}</b>`,"secondary small")).join("");
  show("atlas-dialog","모든 재료 서랍",`<div class="tabs-v">${tabs}</div>`);
}

function atlasAction(cmd,key,value) {
  if(cmd==="go"&&atlasRoom[key]&&!wingOpen(key)){
    const {a,n}=atlasRoom[key];
    show("locked",rooms[key],`<p>${a}막을 마치면 열려요.</p>`,action("book-"+(n-1),"일지로"));
    return true;
  }
  if(!cmd.startsWith("v")) return false;
  const n=Number(key),i=Number(value);
  if(/^voy\d+$/.test(cmd)&&state[cmd]) {selectDrawer(cmd);return true;}
  switch(cmd) {
    case "vinvite":atlasInvite(n);break;
    case "vbegin":beginAtlas(n);break;
    case "vstory":paperCourse.open(n);break;
    case "vopen":openAtlas();break;
    case "vanswer":{
      const g=atlasNow();
      if(g?.kind==="talk"&&atlasRange(n,2)){
        atlasSave(g.book).answers[storySlot(g)]=n;save();atlasTalk(g);
      }
      break;
    }
    case "vcontinue":if(atlasNow()?.kind==="talk"&&atlasReady()) complete();break;
    case "vdrawers":atlasDrawers();break;
    case "vtab":closeDialog();selectDrawer(chapters[n].drawer);break;
    case "vstyles":wingStyles(n);break;
    case "vstyle":wingStyle(atlasTasks[atlasKey(n,i)]);break;
    case "vpaint":if(wingDraft) wingStyle(wingDraft.g,wingDraft.build,n);break;
    case "vkeep":wingKeep();break;
    case "vact":atlasJournal(n,i);break;
    case "vrecord":atlasRecord(n,i);break;
    case "vguide":atlasJournal(chapterIndex()+1);break;
    case "vjobs":atlasJobs(n);break;
    case "vnote":atlasNote(n,i);break;
    case "vgive":atlasGive(n,i);break;
    case "vclock":atlasClock();break;
    case "vplans":case "vmemory":case "vdisplay":case "vceremony":case "vseal":
    case "vwelcome":case "vcredits":case "vnextcity":
      if(state.voy61) gateAction(cmd,n,i);
      break;
    case "vroof":case "vseed":case "vplant":case "vseason":case "vreplant":case "vswap":case "vholiday":
      if(state.voy51) groveAction(cmd,n,i);
      break;
    case "vscore":case "vtune":case "vturn":case "vhear":case "vshowtime":case "vencore":
      if(state.voy41) coastAction(cmd,n,i);
      break;
    case "vpost":postIndex();break;
    case "vletter":postLetter(n);break;
    case "vsend":postSend(n,i);break;
    case "vwest":postHome();break;
    case "vdesk":if(state.voy21) innDesk();break;
    case "vguest":innGuest(n);break;
    case "vhost":innHost(n);break;
    case "vmeal":innMeal();break;
    case "valbum":atlasAlbum(n);break;
    case "vcard":atlasCard(n,i);break;
    case "vdepart":atlasDepart(n);break;
    case "vride":case "vpark":case "vchange":case "vdrive":case "vhelp":case "vland":driveAtlas(cmd,n,i);break;
    case "vmove":case "vundo":case "vreset":case "vlisten":case "vhint":case "vpass":trialMove(cmd,n);break;
    default:return false;
  }
  return true;
}

// Validate interrupted puzzles, partial installations, old rides, and room
// gates against the imported file, independent of the open game.
function validAtlas(save,complete,record,unique,index) {
  const entered=n=>index>=n-1;
  const built=(n,i)=>complete(atlasKey(n,i));
  const every=(v,len,test)=>Array.isArray(v)&&v.length===len&&v.every(test);
  const room=atlasRoom[save.room];
  if(room&&(!entered(room.n)||(room.a&&!built(room.n,room.a*13)))) return false;
  if(!entered(10)&&save.complete.some(id=>atlasTasks[id])) return false;
  if(entered(10)&&(!save.snow||!complete("frost65"))) return false;
  for(const [id,list] of Object.entries(save.installed)) {
    const g=atlasTasks[id];
    if(g&&(!entered(g.book)||(!complete(id)&&(g.kind!=="craft"||id!==save.task))||
      (complete(id)&&list.length!==g.needs.length))) return false;
  }
  for(const b of atlasBooks){
    const n=b.number,s=save[b.store];
    if(!entered(n)){
      if(s!==undefined||built(n,1)) return false;
      continue;
    }
    if(!record(s)||n>10&&!built(n-1,65)) return false;
    if(s.tale!==undefined && (n<13||!paperCourse.valid(s.tale,n)))return false;
    if(n===12 && s.paper!==undefined && !paperCourse.valid(s.paper))return false;
    if(s.renewedFrom!==undefined && (!Number.isInteger(s.renewedFrom)||s.renewedFrom<1||s.renewedFrom>66))return false;
    if(b.inn&&(typeof s.invited!=="boolean"||(s.invited&&!built(n,65)))) return false;
    if(b.grove&&(![-1,0,1].includes(s.plant)||(s.plant!==-1&&!built(n,65)))) return false;
    if(b.gate&&(!Number.isInteger(s.keepsake)||s.keepsake!==-1&&(!Array.isArray(s.routes)||!s.routes.includes(s.keepsake))))return false;
    if(n===100&&(!atlasRange(s.seals,5)||(s.seals&&!built(100,65))||
      ![-1,0,1].includes(s.welcome)||(s.welcome!==-1&&s.seals!==4)))return false;
    if(b.coast&&(!every(s.tuning,3,v=>atlasRange(v,4))||(!built(n,65)&&s.tuning.some(Boolean)))) return false;
    if(b.post&&(typeof s.delivered!=="boolean"||(s.delivered&&!built(n,65)))) return false;
    const unlocked=i=>i===1||built(n,i-1);
    if(!every(s.answers,10,(x,j)=>{
      const i=Math.floor(j/2)*13+(j%2?7:1);
      return x===-1?!built(n,i):atlasRange(x,2)&&unlocked(i);
    })||!every(s.jobs,5,(v,a)=>atlasRange(v,2)&&(!v||built(n,a*13+5)))||
      !every(s.decor,20,(v,i)=>atlasRange(v,2)&&(!v||built(n,Math.floor(i/4)*13+[4,6,10,12][i%4])))||
      !every(s.moves,4,(m,a)=>{
        const d=trialSpec(n,a),i=13*(a+1);
        return trialValid(d,m)&&(!built(n,i)||trialSolved(d,m))&&(unlocked(i)||atlasEqual(m,trialStart(d)));
      })||!unique(s.routes)||!s.routes.every(r=>atlasRange(r,3))||built(n,65)!==!!s.routes.length) return false;
    const run=s.run;
    if(run!==null&&(!record(run)||!built(n,64)||!atlasRange(run.route,3)||!Array.isArray(run.steps)||run.steps.length>5||
      !run.steps.every((v,k)=>v===rideCue(n,run.route,k).answer))) return false;
  }
  if(entered(51)&&!validGrove(save))return false;
  for(const id of [...save.board,...(Array.isArray(save.abyss?.locker)?save.abyss.locker:[])]) {
    if(typeof id==="string"&&id.startsWith("craft")&&!complete(items[id]?.family?.needs)) return false;
  }
  return true;
}
