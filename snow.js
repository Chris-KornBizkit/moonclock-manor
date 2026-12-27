"use strict";

const canStartSnow=()=>!!state.sky && !state.snow && built8(60) && !state.sky.flight;
const currentSnow=()=>snowTasks[state.task];
const isSnowRoom=()=>!!state.snow && snowRooms.includes(state.room);
const onSnowEvent=()=>!!currentSnow() && currentSnow().kind!=="craft";
const built9=n=>done(snowKey(n));
const engine9=d=>d.paint9?"burgundy9":"emerald9";
const foxName=()=>state.snow.answers[1]?"단추":"설탕";
const snowPeople=[
  ["설","설원역 역장","seol9"],["온","기관사","on9"],["흰여우","견습 배달부","fox9"],["윤","은퇴한 우편원","keeper9"]
];
const snowLines=[
  [0,"역장 설입니다. 들리세요? 우편함의 황동 나팔에 대고 말해 봐요. 저택에서 오는 표가 찍힌 게 정말 오랜만이네요.",
    ["누가 우리 집을 불렀나요?","밤기차예요. 마지막 승객을 아직 태우지 못했다며 밤마다 같은 표를 한 장씩 뱉어 내요."],
    ["얼마나 기다리셨어요?","우리 역 시계로는 이 분이요. 열한 시 오십팔 분에 멈춘 뒤로 제 머리가 이렇게 희어졌지만요."]],
  [2,"하얀 앞발이 내 장화 위에 올라와요. 목줄에 매단 이름표는 뒤집혀 있고, 앞면엔 ‘이름을 불러 주면 따라갑니다’라고 적혀 있어요.",
    ["설탕아, 여기야.","눈처럼 하얀 꼬리가 사방으로 흔들려요. 장갑 속에 간식이 없는지 벌써 세 번째 확인하네요."],
    ["단추야, 이리 와.","동그란 코가 장갑 단추를 콕 눌러요. 이제는 한 발짝도 떨어질 생각이 없나 봐요."]],
  [0,"이 표를 잘 보세요. 날짜도 좌석도 없죠? 어릴 적엔 늦게까지 일하는 엄마에게 이런 표를 그려 줬어요. 아무 때나 타고 집에 오라고요.",
    ["그 표를 아직 가지고 계세요?","엄마가 쓰지 않고 간직했더라고요. 돌아올 때마다 다음에도 쓸 거라고 하셨어요."],
    ["사진 속에 어머니가 있나요?","가운데 모자를 삐딱하게 쓴 분이에요. 내 모자를 몰래 쓰고 찍으셨죠. 크기가 딱 맞았는데."]],
  [0,"주소가 번져도 편지를 열어 보면 안 돼요. 대신 우편원은 봉투에 남은 작은 자국을 읽죠. 이 가방에선 무슨 냄새가 나나요?",
    ["갓 구운 계피 빵이요.","그 집은 등불을 끄고도 오븐을 열어 둬요. 마지막 열차의 기관사 몫까지 구워야 하거든요."],
    ["겨울 숲 냄새가 나요.","솔숲 끝 오두막에서 보냈겠네요. 그 집 아이는 풀 대신 송진으로 봉투를 붙였어요."]],
  [1,"저는 온이에요. 저 녹슨 기관차 밑에서 아버지가 떨어뜨린 너트를 줍던 꼬마요. 언젠가 제가 기관차를 몰면 아버지를 맨 앞에 태우려고 했죠.",
    ["앞자리를 비워 둘게요.","그분은 손님 자리에 앉아 본 적이 없어요. 늘 남이 돌아가는 것만 보셨죠."],
    ["아버지도 기관사였나요?","아뇨. 우편가방을 메고 기차보다 먼저 승강장에 와 있던 사람이에요. 성함은 윤이에요."]],
  [1,"아버지가 지붕을 그리지 않은 이유를 이제야 알겠어요. 창문이 너무 높아 밖을 못 보는 우리 꼬마 손님들을 위해서였어요.",
    ["하늘이 보이는 유리로 덮어요.","맞아요. 작은 키로도 눈이 내리는 걸 볼 수 있게요. 도면에 유리 지붕을 그릴게요."],
    ["아이들 눈높이에도 창을 내요.","옆으로는 눈밭이, 위로는 별이 보이겠어요. 창이 많은 객차가 되겠네요."]],
  [3,"잠깐, 이 쇳소리는… 온이냐? 밤기차가 아직 내 목소리를 기억하는구나. 그때 못 전한 편지들은 무사하니?",
    ["여섯 통 모두 찾았어요.","다행이구나. 한 통이라도 빠지면 그 사람은 내가 약속을 잊은 줄 알 테니."],
    ["저택에서 기다리세요.","나더러 기다리란 사람은 네가 처음이구나. 그럼 난 여기서 현관 불을 켜 두마."]],
  [1,"아버지는 왜 늘 빵을 반으로 자르셨을까요? 퇴근할 때마다 차가운 한쪽을 내 손에 쥐여 주셨죠. 그게 참 서운했어요.",
    ["오늘은 따뜻한 한쪽을 남겨요.","식지 않게 난로 옆에 둘게요. 아버지가 돌아오시면 제가 먼저 건넬래요."],
    ["여우와 반씩 나눠 볼까요?","아, 이렇게 작은 입으로도 반쪽은 다 먹는군요. 아버지도 나를 생각할 때마다 배가 고프셨을까요?"]],
  [3,"마지막 날 눈이 많이 왔어. 손님들을 집에 보내고 나니 정작 내 표가 없더군. 이 분류소에 앉아 누군가 돌아올 때마다 소인을 찍었지.",
    ["이제 윤 선생님 표를 찍을게요.","내 이름 앞에 ‘승객’이라니. 온에게 보여 주면 참 좋아하겠구나."],
    ["온이 맨 앞자리를 비워 뒀어요.","우리 온이가 이제 기차를 모는구나. 발판에 올라가도 창문 밖이 안 보이던 녀석인데."]],
  [3,"‘달태엽 저택에서 기다리는 사람에게.’ 여섯 집에서 내게 보낸 답장이었어. 내 손에 든 가방에서 평생 찾아 헤맨 걸 이제야 읽는구나.",
    ["답장을 쓴 사람들을 초대해요.","그럼 빈 표에 여섯 집 이름을 다시 쓰자꾸나. 오늘 저녁은 다 같이 먹어야지."],
    ["아들 곁에서 첫 운행을 지켜봐요.","앞자리에서 보면 그 애가 일하는 손이 잘 보이겠지. 손님이 되는 것도 썩 좋구나."]]
];
const snowJobs=[
  [0,7,"눈사람의 짝꿍","vine3","승강장의 눈사람에게 겨울에도 지지 않는 꽃을 달아 줄까요?","정원에서 가져온 꽃이 승강장에서도 잘 피네요."],
  [2,10,"눈밭에서 잃은 공","silk3","여우가 입으로 실타래를 밀어요. 술 장식을 매달아 놀잇감을 만들어 주세요.","난로 앞에서 꼬리를 흔들며 놀기 시작했어요."],
  [0,18,"마지막 근무표","parcel4","어머니가 쓰신 옛 근무표를 액자 뒤에 보관하고 싶어요.","어머니도 이 작은 창구에서 일하셨죠."],
  [1,30,"아버지의 연장","brass3","아버지의 작은 연장함에 새 손잡이를 달고 싶어요.","기관고에 제 첫 연장함도 나란히 두었어요."],
  [1,46,"둘을 위한 연주","score3","식당차에 아버지가 흥얼거리던 노래를 남기고 싶어요.","오르골을 감으면 그때로 돌아간 것 같아요."],
  [3,53,"귀가를 알리는 불빛","optic3","저택역에서도 문간 불빛이 보이게 작은 등을 하나 걸어 주겠니?","저 불빛만 보면 이젠 어디서든 집을 찾을 수 있겠어."]
];
function portrait9(i) {
  const [name,title,id]=snowPeople[i],known=i===2 && state.snow.answers[1]!==-1;
  return `<div class="person7">${img(id)}<div><small>${title}</small><strong>${known?foxName():name}</strong></div></div>`;
}
function invite9() {
  if (!canStartSnow()) return;
  show("invite9","제9장 · 집으로 오는 밤기차",
    `<div class="hill-preview snow8"></div><p>‘${airName()}’에서 가져온 빛에 눈송이 하나가 걸렸어요. 유리 너머의 밤기차가 저택의 우편함에 승차권 한 장을 떨어뜨려요.</p><p>5막 · 50개 목표　눈꽃 특급</p>`,
    action("close","나중에","secondary small")+action("begin9","분류소로 가기","primary small"));
}
function begin9() {
  if (!canStartSnow()) return;
  for (const id of Object.keys(snowChoices)) state.design[id]=0;
  state.snow={answers:snowLines.map(()=>-1),jobs:snowJobs.map(()=>0),
    photo:startPhoto9.slice(),mail:[],gauge:[],cars:[],routes:[],run:null};
  state.task=snowKey(1);
  selected=undoBoard=lastNeed=helping7=null;
  go("post"); openSnow();
}
function snowObjective() {
  const g=currentSnow(),end=built9(65),s=state.snow;
  const label=s.run?"이어 타기":end?"다시 타기":g.verb;
  const note=end?`기념 소인　${s.routes.length*2} / 6`:`${g.act+1}막 · ${snowActs[g.act]}`;
  $("#objective").innerHTML=action("openSnow",img(g.n===65?engine9(state.design):g.needs[0],label),"quest-icon")+
    action(end?"stamps9":"openSnow",`<strong>${end?"눈꽃 특급":g.title}</strong><span>${note}</span>`,"quest-body")+(nextAtlas(10)?action("openSnow",label,"secondary small")+action("vinvite-10","10장 시작"):action("openSnow",label));
}
function snowJournal(act=currentSnow()?.act??4) {
  const entries=Object.entries(snowTasks).filter(([id,g])=>g.act===act&&(id===state.task||!journey.plan(1,9).grouped.has(g.n-1))).map(([id,g])=>
    `<button class="entry ${done(id)?"finished":""}" data-action="record9-${g.n}">${done(id)?icon("check"):available(id)?"✦":icon("lock")}<strong>${g.title}</strong>${g.kind==="talk"?"대화":g.kind==="trial"?"체험":rooms[g.room]}</button>`).join("");
  show("journal-page log9","저택 일지",journalTabs(8)+`<p>집으로 오는 밤기차　<b>${progress(8)}</b></p>`+
    segmented(snowActs.map((_,i)=>["act9-"+i,(i+1)+"막"]),"act9-"+act)+`<p><b>${snowActs[act]}</b></p>`+(nextAtlas(10)?action("vinvite-10","10장 시작 · 사막의 역","line7"):"")+entries+journey.log(9,act),
    action("snowGuide","운행 안내","secondary small")+action("goal","현재 목표","primary small"));
}
function snowRecord(n) {
  const k=snowKey(n),g=snowTasks[k];
  if (available(k)) return run("entry-"+k);
  if (!done(k)) return show("locked",g.title,`<p>‘${tasks[g.unlocks[0]].title}’ 다음에 열려요.</p>`,action("act9-"+g.act,"일지로"));
  if (g.kind==="talk") return snowTalk(g,true);
  if (n===65) return openSnow();
  show("memory9",g.title,`<div class="hill-preview ${g.room}"></div><p>${g.story}</p>`,
    action("act9-"+g.act,"일지로","secondary small")+action("go-"+g.room,"다시 방문","primary small"));
}
function snowGuide() {
  const g=currentSnow()??snowTasks.frost65,a=state.abyss,s=state.snow;
  const cards=[
    ["jobs9","seol9","주민 의뢰",s.jobs.filter(v=>v===2).length+" / 6"],
    ["locker7","tool7","창고",a.locker.length+" / "+capacity7(a)],
    ["journal","letter7","저택 일지",progress(8)],["stamps9","deer9","기념 소인첩",s.routes.length*2+" / 6"]
  ];
  show("deep-guide",`${g.act+1}막 · ${snowActs[g.act]}`,`<p>${built9(65)?"각 노선에서 두 집을 들러 답장을 읽고 소인을 모아요.":g.story}</p>`+
    action(built9(65)?"openSnow":"goal",built9(65)?"눈꽃 특급 타기":g.title+"　›","primary small")+
    `<div class="guide7">${cards.map(([cmd,id,title,detail])=>action(cmd,`${img(id)}<b>${title}</b><small>${detail}</small>`,"card7")).join("")}</div>`,
    action("map","저택 지도","secondary small")+action("openBench","작업대","primary small"));
}
function snowTalk(g,archive=false) {
  const [id,line,...choices]=snowLines[g.scene],reply=choices[state.snow.answers[g.scene]];
  const note=g.scene===7?`<p>${foxName()}의 코가 빵 바구니 쪽으로 조금씩 다가와요.</p>`:"";
  show("talk7",g.title,portrait9(id)+note+`<p>“${line}”</p>`+
    (reply?`<blockquote>${reply[0]}</blockquote><p>${reply[1]}</p>`:choices.map(([label],j)=>action("reply9-"+j,label+"　›","line7")).join("")),
    archive?action("act9-"+g.act,"일지로"):reply?action("continue9","이야기 이어가기"):"");
}

function snowScene(room,d,preview=0) {
  const made=n=>built9(n)||n===preview;
  const helped=j=>state.snow.jobs[j]===2;
  const parts=[];
  function put(id,x,y,w,h,cls="") {
    parts.push(`<span class="obj7 ${cls}" style="left:${x}%;bottom:${y}%;width:${w}%;height:${h}%">${img(id)}</span>`);
  }
  if (room==="platform9") {
    if (made(4)) put("lamppost9",1,30,34,50,d.lamp9?"blue9":"");
    if (made(5)) put("steel3",67,29,30,20);
    if (made(6)) put("snowman9",45,21,46,35,d.snow9?"blue9":"");
    if (made(7)) put("fox9",18,23,21,16,"badge7");
    if (helped(0)) put("vine3",64,26,21,18);
  } else if (room==="lodge9") {
    if (made(9)) put(d.seat9?"benchgreen9":"benchred9",1,22,60,30);
    if (made(10)) put(d.shelf9?"whitebooks":"darkbooks",74,33,24,24);
    if (made(11)) {
      put("teatime",45,18,43,24);
      put(d.tea9?"gardenmint8":"gardenrose8",78,20,23,18);
    }
    if (made(12)) put("calendar9",35,59,29,24);
    if (helped(1)) put("silk3",18,21,17,12);
  } else if (room==="ticket9") {
    if (made(15)) put("light7",4,44,16,22);
    if (made(16)) put("counter9",15,23,75,48,d.booth9?"silver9":"");
    if (made(17)) put("letterpress9",2,19,33,24);
    if (made(18)) put(d.clock9?"astro6":"calendar9",68,47,27,26);
    if (made(19)) put("parcel3",61,20,24,17);
    if (helped(2)) put("parcel4",29,43,19,15);
  } else if (room==="sorting9") {
    if (made(21)) put("rack9",2,24,45,44,d.rack9?"red9":"");
    if (made(22)) put("parcel2",15,20,24,15);
    if (made(23)) put("sack9",51,20,45,31);
    if (made(24)) put(d.light9?"lantern":"lantern9",62,53,22,19);
    if (made(25)) put("type3",31,27,18,15);
  } else if (room==="shed9") {
    if (made(29)) put("forge9",3,20,30,21);
    if (made(31)) put("wheel9",62,19,36,24,d.rim9?"gold9":"");
    if (made(35)) put(engine9(d),2,30,96,45);
    else if (made(32)) put("steam5",24,35,51,30);
    else if (made(30)) put("steam3",37,32,23,24);
    if (made(36)) put("lantern9",3,35,14,13);
    if (helped(3)) put("toolbox",34,22,21,13);
  } else if (room==="signal9") {
    if (made(37)) put("lever9",18,24,65,39);
    if (made(38)) put("seal5",5,41,24,21);
    if (made(41)) put("chart6",6,21,27,19);
    if (made(42)) put(d.signal9?"lantern9":"lantern",69,42,25,23);
    if (made(43)) put("bell7",73,21,23,17);
  } else if (room==="diner9") {
    if (made(47)) put("piano9",8,39,46,28,d.keys9?"red9":"");
    if (made(45)) {
      put(d.chair9?"benchred9":"benchgreen9",31,28,67,31);
      put("teatime",2,19,69,33);
    }
    if (made(48)) put("petal4",52,29,16,14);
    if (made(49)) put(d.vine9?"vine3":"wisteria",67,53,33,34);
    if (made(50)) put(d.roof9?"petal6":"chandelier8",28,61,40,27);
    if (made(51)) put("parcel3",68,22,21,15);
    if (helped(4)) put("musicbox",5,31,19,18);
  } else if (room==="terminus9") {
    if (made(56)) put(d.bench9?"benchred9":"benchgreen9",2,20,40,21);
    if (made(57)) put(d.chime9?"petal5":"lilybell8",5,52,16,22);
    if (made(58)) {
      put("caboose9",59,34,43,22);
      put(engine9(d),1,34,59,27,"engine9");
    }
    if (made(60)) put(d.sign9?"crescent":"starvane",78,21,21,18);
    if (made(61)) put("parcel5",52,21,21,14);
    if (made(62)) put("lantern9",62,36,10,10);
    if (made(63)) put(d.flag9?"flagred":"flagblue",74,49,26,27);
    if (helped(5)) put("lamppost9",2,26,19,31);
    if (state.snow.routes.length===3) put("globe9",30,20,28,18);
  }
  const sky=["platform9","terminus9"].includes(room)?" snowfall9":"";
  return `<div class="hill-set ocean-room7 ${room}${sky} ${!made(snowPlaces[room][1]+1)&&!preview?"aged":""}">${parts.join("")}</div>`;
}
function renderSnowRoom() {
  document.body.classList.add("estate-mode");
  closeLiveDecor(true);
  const world=$("#world"),{room}=state;
  world.className="hill-world "+room;
  world.innerHTML=snowScene(room,state.design)+`<div class="hill-actions">
    ${action("jobs9","주민 의뢰","hill-link")}${action("locker7","창고","hill-link")}${action("stamps9","소인첩","hill-link")}</div>`;
  $("#roomUI").innerHTML=action("map",icon("map")+rooms[room]+icon("right"),"place")+
    round("styles9","brush","다시 꾸미기")+round("snowGuide","book","운행 안내")+action("book-8",`${(currentSnow()?.act??4)+1}막 · 일지`,"hill-link act-link7");
}
function snowStyleMenu() {
  const groups=snowRooms.map(room=>{
    const options=Object.keys(snowStyles).filter(n=>built9(n)&&snowTasks[snowKey(n)].room===room);
    return options.length?`<h3>${rooms[room]}</h3>${options.map(n=>action("style9-"+n,snowStyles[n][1],"secondary small")).join("")}`:"";
  }).join("");
  show("styles7","설원역 다시 꾸미기",groups||"<p>가로등을 먼저 켜 주세요.</p>");
}
function snowStyle(n,building=false) {
  const d=draft??={...state.design},g=snowTasks[snowKey(n)];
  const [key,label,...values]=snowStyles[n];
  const buttons=values.map((text,i)=>`<button aria-pressed="${d[key]===i}" data-action="decor9-${key}-${i}">${text}</button>`).join("");
  show(building?"build9":"restyle9",g.title,`<div class="hill-preview sample7">${snowScene(g.room,d,n)}</div>
    <div class="choice"><strong>${label}</strong><div>${buttons}</div></div>`,action("save9",building?"완성하기":"저장하기"));
}
function snowFinished(g) {
  if (g.n===65) return stamps9(true);
  if (g.kind==="trial") {
    const notes=["사진 뒷면에 타공 자국이 여섯 개 있어요. 매표소에서 같은 모양의 구멍을 찾아봐요.",
      "봉투마다 같은 날짜가 적혀 있어요. 눈보라로 기차가 멈춘 다음 날이에요. 기관고에서 기적이 울려요.",
      "신호실에 초록불이 켜져요. 잡음 속에서 누군가 온의 이름을 부르고 있어요.",
      "유리창 너머 저택 불빛이 보여요. 난로가 있는 분류소에 손님이 기다리고 있어요."];
    return show("beat9",`${g.act+1}막 · ${snowActs[g.act]}`,`<div class="hill-preview ${state.room}"></div><p>${notes[g.act]}</p>`,
      action("close","둘러보기","secondary small")+action("openSnow",`${g.act+2}막 시작`,"primary small"));
  }
  if (g.n===17||g.n===29) {
    const source=families.find(f=>f.needs===snowKey(g.n));
    return show("unlock7",source.source+" 발견",img(source.icon)+`<p>작업대의 ‘설원’에서 ${source.items[0]}부터 ${source.items[5]}까지 여섯 단계로 합쳐요.</p>`,action("close","확인"));
  }
  toast(g.kind==="talk"?"대화가 일지에 기록됐어요.":g.title+" 완료!");
}
const snowCommands={
  invite9,begin9,openSnow:()=>openSnow(),snowGuide,styles9:snowStyleMenu,jobs9:()=>showOrders(9),snow:()=>selectDrawer("snow"),
  continue9(){if (currentSnow()?.kind==="talk" && ready()) complete();},
  save9(){
    if (!draft) return;
    state.design=draft;
    if (currentDialog==="build9") return complete();
    closeDialog();save();render();toast("꾸미기를 저장했어요.");
  }
};
function snowAction(kind,key,value) {
  const i=Number(key);
  if (kind==="go" && snowRooms.includes(key) && !canVisit(key)) {
    show("locked",rooms[key],`<p>‘${tasks[snowKey(snowPlaces[key][1])].title}’ 다음에 열려요.</p>`,action("snowGuide","현재 목표"));
  } else if (kind==="style9") snowStyle(i);
  else if (kind==="decor9") {
    draft[key]=Number(value);
    snowStyle(tasks[snowChoices[key].need].n,currentDialog==="build9");
  } else if (kind==="record9") snowRecord(i);
  else if (kind==="act9") snowJournal(i);
  else if (kind==="reply9" && currentSnow()?.kind==="talk") {
    const g=currentSnow();
    state.snow.answers[g.scene]=i;
    save();snowTalk(g);
  } else if (kind==="order9") order8(i,9);
  else if (kind==="accept9" || kind==="give9") editOrder8(kind,i,9);
  else if (kind==="make9") recipe(snowJobs[i][3],errands7.length+skyJobs.length+i);
  else return false;
  return true;
}
