"use strict";

const canStartSky=()=>!state.sky && !!state.abyss && deepLast() && !state.abyss.run;
const isSkyRoom=()=>!!state.sky && skyRooms.includes(state.room);
const currentSky=()=>skyTasks[state.task];
const onSkyEvent=()=>!!currentSky() && currentSky().kind!=="craft";
const built8=n=>done(skyKey(n));
const skyPeople=[
  ["나래","등대지기","nara7"],["다미","조향사","dami8"],["이안","비행사","ian8"],["은하","천문학자","eunha8"]
];
const skyLines=[
  [0,"언니랑 어릴 때 이 종을 나눠 가졌어요. 하나를 울리면 다른 하나도 떨렸죠. 지금 손바닥에 대 봐요. 느껴져요?",
    ["아주 작게 떨려요.","그럼 언니도 자기 종을 쥐고 있겠죠. 이번엔 내가 찾아갈래요."],
    ["손을 같이 대 볼까요?","그래요. 둘이 들으니까 물결 사이에 한 음이 더 들려요. 저 다리 건너편이에요."]],
  [1,"여긴 꽃이 피는 시간을 유리에 담아 두는 정원이에요. 제일 늦게 피는 저 꽃은 해마다 같은 날, 딱 한 번만 열리죠.",
    ["누가 심었나요?","은하 선생님이요. 돌아왔을 때 동생이 가장 먼저 알아볼 꽃이라고 하셨어요."],
    ["그날이 언제죠?","오늘이에요. 향이 사라지기 전에 공방으로 와요. 병에 담아 드릴게요."]],
  [1,"이 향은 두 자매가 처음 춤을 배운 아침이에요. 빵이 타서 선생님이 잠깐 나가셨대요. 그 틈에 누가 누구 발을 밟았을까요?",
    ["나래가 언니 발을요.","정답! 한 박자 늦게 내딛는 버릇이 있었거든요. 언니는 그다음부터 한 박자씩 쉬었대요."],
    ["은하가 동생 발을요.","실은 동생이었어요. 언니는 동생이 또 미안해할까 봐 양쪽 다 자기 신발인 척했대요."]],
  [0,"이건 언니에게 보내려다 만 편지예요. ‘다음 무도회는 내가 먼저 손을 내밀게.’ 그 약속을 못 지키고 배를 타고 떠났어요.",
    ["지금이라도 보내요.","종이엔 아직 빈칸이 남아 있네요. 오늘 날짜를 적을게요."],
    ["만나면 바로 손을 내밀어요.","그럼 연습을 좀 해야겠어요. 한 곡만 같이 춰 줄래요?"]],
  [0,"방금 들었죠? 하프가 멈추면 종이 대답해요. 어릴 적엔 언니가 말 대신 종으로 날 달래 주곤 했어요.",
    ["지금도 언니가 치는 걸까요?","궁금해서 견딜 수가 없네요. 꼭대기까지 같이 가요."],
    ["한 박자 늦게 따라가 봐요.","발을 늦추니 계단이 울려요. 우리 둘만 알던 계단 속 비밀이에요."]],
  [2,"잠깐, 저 줄을 당기면 제가 거꾸로 매달려요! 전 이안이에요. 은하 선생님의 편지를 하늘에 펼치는 일을 맡았죠.",
    ["편지가 얼마나 큰데요?","저택 지붕만 해요. 받는 분이 바다 멀리 계시거든요. 그런데 혹시 옆에 계신 분이…"],
    ["종은 누가 울렸어요?","선생님이 매달아 둔 추요. 바람이 불어도 똑같은 한 박자를 기다려 주게 만들었죠."]],
  [2,"장갑에 수놓은 이 선을 따라가면 바람을 갈아탈 수 있어요. 우리 비행대에서 새로 만든 바람길인데, 이름을 지어 주시겠어요?",
    ["‘꽃마중’이 좋겠어요.","처음 떠난 곳에 다시 피는 꽃이네요. 깃발에 그 이름을 새길게요."],
    ["‘한 박자’로 할게요.","마음이 급한 날에도 한 번 쉬어 가도록요. 출항할 때마다 불러 드릴게요."]],
  [0,"이 별은 내가 등대에서 보낸 불빛이에요. 언니는 그걸 매일 기록한 거군요. 우린 서로를 기다리면서 계속 같은 하늘을 보고 있었네요.",
    ["바구니를 넓혀 둘까요?","네. 언니와 풍경을 나눠 볼 수 있게요."],
    ["언니에게 보여 줄까요?","전망대에서 기다린다고 이안이 귀띔해 줬어요. 이번엔 도망가지 않을 거예요."]],
  [3,"쉿, 나래가 오는 동안 잠깐만요. 제가 만든 정원의 꽃은 바다 쪽에서 보면 글자예요. 동생이 떠난 날 끝내 하지 못한 말이죠.",
    ["이제 직접 말할 수 있어요.","말보다 먼저 손을 잡고 싶네요. 동생의 손이 내 손보다 커졌을까요?"],
    ["그 편지, 같이 읽고 싶어요.","아래쪽에서 보면 꽃밖에 안 보이죠. 전망대의 시곗바늘을 맞추면 보여요."]],
  [0,"‘먼저 가렴. 집은 내가 밝혀 둘게.’ 언니, 그날 나더러 떠나라는 뜻인 줄 알았어. 그래서 늦었어. 자, 이번엔 내가 먼저 손 내민다?",
    ["두 사람에게 하프를 연주해 줘요.","은하가 한 박자를 쉬고 나래의 손을 잡아요. 두 사람의 첫 춤이 끝나자 여덟 번째 불빛이 켜져요."],
    ["조용히 은종을 울려요.","은하가 주머니에서 짝을 꺼내요. 이번에는 두 종이 한자리에서 같은 시각에 울려요."]]
];
const skyJobs=[
  [1,7,"달나방의 쉼터","vine3","달나방이 숨을 잎을 엮어 주세요. 가마 불에 날개가 데지 않게요.","정원 화분 옆에 작은 손님이 찾아왔어요."],
  [0,13,"돌아온 날의 소인","type3","이번에는 답장을 꼭 부치고 싶어요. 오늘 날짜를 찍을까요?","날짜를 찍어 공방 창가에 두었어요."],
  [1,21,"혼자 추던 왈츠","score3","한 박자 쉬는 부분을 악보에 남겨 주세요.","무도회장에 작은 오르골을 놓았어요."],
  [2,31,"바람의 속도","seal4","종탑 위 바람을 읽으려면 밸브가 하나 더 필요해요.","탑에 바람을 읽는 계기가 생겼어요."],
  [2,43,"두 번째 손님","sail4","여분의 비단으로 아이들에게 나눠 줄 연을 만들까요?","계류장 위에 작은 연이 떠 있어요."],
  [3,49,"저녁별의 자리","astro4","집에서도 북쪽을 찾도록 작은 별 나침반을 놓고 싶어요.","전망대 난간에 별 나침반을 달았어요."]
];
function portrait8(id) {
  const [name,job,art]=skyPeople[id];
  return `<div class="person7">${img(art)}<div><small>${job}</small><strong>${name}</strong></div></div>`;
}
function invite8() {
  if (!canStartSky()) return;
  const sub=state.abyss.replies[1]?"작은 고래":"별마중";
  show("invitation8","제8장 · 꽃이 피는 시각",
    `<div class="hill-preview lily7"></div><p>잠수정 ‘${sub}’의 창 너머에서 은종이 울렸어요. 나래가 간직한 편지에 붉은 꽃 한 송이가 피어나요.</p><p>5막 · 45개 목표　꽃등 열기구</p>`,
    action("close","나중에","secondary small")+action("begin8","은종 따라가기","primary small"));
}
function begin8() {
  if (!canStartSky()) return;
  for (const id of Object.keys(skyChoices)) state.design[id]=0;
  state.sky={answers:skyLines.map(()=>-1),jobs:skyJobs.map(()=>0),lights:initialLights8,
    perfume:[],weights:[],weave:woven8.slice(),flight:null,routes:[],pane:0};
  state.task=skyKey(1);
  selected=undoBoard=lastNeed=null;
  go("shore8");
  openSky();
}
function skyObjective() {
  const g=currentSky(),end=built8(60),s=state.sky;
  const label=s.flight?"이어 타기":end?"다시 타기":g.verb;
  const note=end?`빛의 꽃창　${s.routes.length*2} / 6`:`${g.act+1}막 · ${skyActs[g.act]}`;
  const image=g.n===60?airArt(state.design):g.needs[0];
  $("#objective").innerHTML=action("openSky",img(image,label),"quest-icon")+
    action(end?"panes8":"openSky",`<strong>${end?"꽃등 열기구":g.title}</strong><span>${note}</span>`,"quest-body")+
    (canStartSnow()?action("openSky",label,"secondary small")+action("invite9","9장 시작"):action("openSky",label));
}
function skyJournal(act=currentSky()?.act??4) {
  const entries=Object.entries(skyTasks).filter(([id,g])=>g.act===act&&(id===state.task||!journey.plan(1,8).grouped.has(g.n-1))).map(([id,g])=>
    `<button class="entry ${done(id)?"finished":""}" data-action="record8-${g.n}">${done(id)?icon("check"):available(id)?"✦":icon("lock")}<strong>${g.title}</strong>${g.kind==="talk"?"대화":g.kind==="trial"?"체험":rooms[g.room]}</button>`).join("");
  show("journal-page log8","저택 일지",journalTabs(7)+`<p>꽃이 피는 시각　<b>${progress(7)}</b></p>`+
    segmented(skyActs.map((_,i)=>["act8-"+i,(i+1)+"막"]),"act8-"+act)+`<p><b>${skyActs[act]}</b></p>`+entries+journey.log(8,act),
    action("skyGuide","정원 안내","secondary small")+(canStartSnow()?action("invite9","9장 시작"):action("goal","현재 목표","primary small")));
}
function skyRecord(n) {
  const k=skyKey(n),g=skyTasks[k];
  if (available(k)) return run("entry-"+k);
  if (!done(k)) return show("locked",g.title,`<p>‘${tasks[g.unlocks[0]].title}’ 다음에 열려요.</p>`,action("act8-"+g.act,"일지로"));
  if (g.kind==="talk") return skyTalk(g,true);
  if (n===60) return openSky();
  show("memory8",g.title,`<div class="hill-preview ${g.room}"></div><p>${g.story}</p>`,
    action("act8-"+g.act,"일지로","secondary small")+action("go-"+g.room,"다시 방문","primary small"));
}
function skyGuide() {
  const g=currentSky()??skyTasks.bloom60,a=state.abyss,s=state.sky;
  const cards=[
    ["jobs8","dami8","주민 의뢰",s.jobs.filter(v=>v===2).length+" / 6"],
    ["locker7","tool7","창고",a.locker.length+" / "+capacity7(a)],
    ["journal","letter7","저택 일지",progress(7)],["panes8","seed8","빛의 꽃창",s.routes.length*2+" / 6"]
  ];
  show("deep-guide",`${g.act+1}막 · ${skyActs[g.act]}`,`<p>${built8(60)?"꽃등을 띄우고 빈 꽃잎에 하늘빛을 채워요.":g.story}</p>`+
    action(built8(60)?"openSky":"goal",built8(60)?"다시 비행하기":g.title+"　›","primary small")+
    `<div class="guide7">${cards.map(([cmd,id,title,detail])=>action(cmd,`${img(id)}<b>${title}</b><small>${detail}</small>`,"card7")).join("")}</div>`,
    action("map","저택 지도","secondary small")+action("openBench","작업대","primary small"));
}
function skyTalk(g,archive=false) {
  const i=(g.n-1)/6,[id,line,...choices]=skyLines[i],reply=choices[state.sky.answers[i]];
  const note=i===7?`<p>‘${airName()}’의 바구니가 바람에 살짝 흔들려요.</p>`:"";
  show("talk7",g.title,portrait8(id)+note+`<p>“${line}”</p>`+
    (reply?`<blockquote>${reply[0]}</blockquote><p>${reply[1]}</p>`:choices.map(([label],j)=>action("reply8-"+j,label+"　›","line7")).join("")),
    archive?action("act8-"+g.act,"일지로"):reply?action("continue8","이야기 이어가기"):"");
}

// The same request board handles both chapters, keeping each save array separate.
function orderBook(chapter) {
  return chapter===9
    ? {s:state.snow,jobs:snowJobs,people:snowPeople,key:snowKey,portrait:portrait9,title:"설원역 의뢰",previous:"jobs8",locked:"watch9"}
    : {s:state.sky,jobs:skyJobs,people:skyPeople,key:skyKey,portrait:portrait8,title:"유리 정원 의뢰",previous:"people7",locked:"lilybell8"};
}
function jobs8() { showOrders(8); }
function showOrders(chapter) {
  const {s,jobs,people,key,title,previous,locked}=orderBook(chapter);
  const list=jobs.map(([who,gate,title],j)=>{
    const open=done(key(gate)),[name,,art]=people[who];
    return action("order"+chapter+"-"+j,`${img(open?art:locked)}<span><b>${open?title:"아직 닫힌 의뢰"}</b><small>${open?name+" · "+["새 의뢰","진행 중","전달 완료"][s.jobs[j]]:"목표 "+gate+" 완료 후"}</small></span>${icon(open?"right":"lock")}`,"resident7");
  }).join("");
  show("residents7",title,`<p>한 건을 도울 때마다 창고가 2칸씩 늘어나요. 본편은 언제든 이어 갈 수 있어요.</p>${list}`,
    action(previous,(chapter-1)+"장 주민","secondary small")+action("openBench","작업대","primary small"));
}
function order8(j,chapter=8) {
  const {s,jobs,key,portrait}=orderBook(chapter);
  const [who,gate,title,id,line,thanks]=jobs[j];
  if (!done(key(gate))) return show("locked",title,`<p>‘${tasks[key(gate)].title}’ 다음에 열려요.</p>`,action("jobs"+chapter,"돌아가기"));
  const a=state.abyss,step=s.jobs[j];
  const where=state.board.includes(id)?"작업판":a.locker.includes(id)?"창고":"";
  const command=step===2?"close":(!step?"accept":where?"give":"make")+chapter+"-"+j;
  show("request7",title,portrait(who)+`<p>“${step===2?thanks:line}”</p>
    <div class="item-row">${img(id)}<strong>${items[id].name}</strong><b>${step===2?"✓ 전달":where||"0 / 1"}</b></div>
    <p>${step===2?"현재 창고 "+capacity7(a)+"칸":"보상　창고 2칸 확장"}</p>`,
    action("jobs"+chapter,"의뢰 목록","secondary small")+action(command,step===2?"닫기":!step?"의뢰 받기":where?"한 개 전달하기":"만드는 법","primary small"));
}
function editOrder8(kind,j,chapter=8) {
  const {s,jobs:requests,key}=orderBook(chapter);
  const [,gate,,id]=requests[j],jobs=s.jobs,a=state.abyss;
  if (!done(key(gate))) return;
  if (kind==="accept"+chapter && !jobs[j]) jobs[j]=1;
  else if (kind==="give"+chapter && jobs[j]===1) {
    const cell=state.board.indexOf(id),stored=a.locker.indexOf(id);
    if (cell>=0) state.board[cell]=null;
    else if (stored>=0) a.locker.splice(stored,1);
    else return;
    selected=undoBoard=helping7=null;
    jobs[j]=2;
    play([392,523,784]);
  } else return;
  save();render();order8(j,chapter);
}

// Scene anchors are percentages of the portrait stage, shared by previews and the map.
function skyScene(room,d,preview=0) {
  const made=n=>built8(n)||preview===n;
  const helped=j=>state.sky.jobs[j]===2;
  const parts=[];
  function prop(id,x,y,w,h,cls="") {
    parts.push(`<span class="obj7 ${cls}" style="left:${x}%;bottom:${y}%;width:${w}%;height:${h}%">${img(id)}</span>`);
  }
  if (room==="shore8") {
    if (made(2)) prop("beam6",6,40,15,15);
    if (made(3)) prop("rope3",74,22,22,15);
    if (made(4)) prop(d.bridge8?"arch8":"bridge8",4,23,92,40);
  } else if (room==="grove8") {
    if (made(5)) prop("wisteria",68,55,33,32);
    if (made(6)) prop("kiln8",70,22,27,20);
    if (made(10)) prop(d.pool8?"shell":"basin8",24,32,55,38);
    if (made(9)) prop(d.urn8?"gardenmint8":"gardenrose8",2,22,35,29);
    if (made(8)) prop(d.lily8?"petal3":"petal4",35,20,25,20);
    if (made(12)) parts.push('<i class="spark8">✦　✧　✦　✧</i>');
    if (helped(0)) prop("moth8",11,50,17,12,"badge7 drift7");
  } else if (room==="scent8") {
    if (made(14)) prop("darkbooks",69,39,30,28);
    if (made(15)) {
      prop("table8",9,22,80,45);
      prop(d.perfume8?"pearl":"candle",8,40,20,19);
    }
    if (made(16)) prop("seal3",62,23,22,17);
    if (made(17)) prop("optic3",5,20,18,14);
    if (made(18)) prop("bottle8",41,47,21,17,d.flask8?"dew8":"");
    if (helped(1)) prop("letter7",27,24,23,15);
  } else if (room==="hall8") {
    if (made(21)) {
      prop("fountain8",6,26,40,45);
      prop(d.mirror8?"gardenrose8":"gardenmint8",1,21,26,22);
    }
    if (made(22)) {
      prop("harp8",50,20,49,38);
      prop(d.music8?"light7":"lantern",76,47,17,19);
    }
    if (made(23)) prop(d.crystal8?"petal6":"chandelier8",23,54,54,35);
    if (helped(2)) prop("musicbox",28,21,21,17);
  } else if (room==="tower8") {
    if (made(26)) prop("steel3",3,20,31,27);
    if (made(27)) prop("gear4",75,46,22,15);
    if (made(28)) prop("score3",4,50,16,15);
    if (made(30)) {
      prop("chime8",9,26,82,43);
      prop(d.cord8?"rose":"wisteria",58,48,32,24);
    } else if (made(29)) prop("petal5",27,30,46,34);
    if (made(32)) prop("starvane",62,20,32,26);
    if (made(35)) prop("rope4",14,23,19,18);
    if (helped(3)) prop("seal5",63,61,19,15);
  } else if (room==="loom8") {
    if (made(33)) prop(d.blind8?"shellseat7":"readingchair",54,24,45,34);
    if (made(34)) {
      prop("desk7",4,22,68,40);
      prop("spool8",9,41,39,26);
    }
    if (made(39)) prop(d.wingtip8?"sail3":"kite8",58,50,35,29,"drift7");
    if (made(40)) prop("moth8",10,23,19,12,"badge7");
    if (made(41)) prop("sail5",47,19,34,24);
  } else if (room==="port8") {
    if (made(42)) prop("wharf6",2,18,96,20);
    if (made(44) && !made(47)) prop("wicker8",23,26,54,35);
    if (made(45)) prop(d.padding8?"benchblue":"benchrose",0,21,44,21);
    if (made(46)) prop("kiln8",73,23,23,19);
    if (made(47)) prop(airArt(d),13,27,74,58,made(48)?"drift7":"");
    if (made(56)) prop(d.beacon8?"icebeam":"beam6",3,41,17,14);
    if (made(57)) prop("chart6",16,20,23,16);
    if (made(58)) prop("rope3",60,18,23,14);
    if (made(59)) {
      prop(d.flag8?"flagblue":"flagred",74,48,26,29);
      parts.push(`<b class="ship-name7">${airName()}</b>`);
    }
    if (helped(4)) prop("kite8",1,63,22,22,"drift7");
  } else if (room==="lookout8") {
    if (made(52)) parts.push(paneWheel8());
    if (made(50)) prop(d.skyseat8?"benchblue":"bench8",3,24,56,29);
    if (made(51)) prop(d.spy8?"silverlens7":"bronzelens7",49,25,48,38);
    if (made(53)) {
      prop("teatime",28,18,39,25);
      prop(d.tea8?"gardenmint8":"gardenrose8",2,21,20,18);
    }
    if (made(54)) prop(d.dial8?"astro5":"astro6",69,19,24,20);
    if (helped(5)) prop("astro4",8,45,18,13);
  }
  const aged=!made(skyPlaces[room][1]+1) && !preview;
  return `<div class="hill-set ocean-room7 ${room} ${aged?"aged":""}">${parts.join("")}</div>`;
}
function renderSkyRoom() {
  document.body.classList.add("estate-mode");
  closeLiveDecor(true);
  const world=$("#world"),{room}=state;
  world.className="hill-world "+room;
  world.innerHTML=skyScene(room,state.design)+`<div class="hill-actions">
    ${action("jobs8","주민 의뢰","hill-link")}${action("locker7","창고","hill-link")}${action("panes8","빛의 꽃창","hill-link")}</div>`;
  $("#roomUI").innerHTML=action("map",icon("map")+rooms[room]+icon("right"),"place")+
    round("styles8","brush","다시 꾸미기")+round("skyGuide","book","정원 안내")+action("book-7",`${(currentSky()?.act??4)+1}막 · 일지`,"hill-link act-link7");
}
function skyStyleMenu() {
  const groups=skyRooms.map(room=>{
    const options=Object.keys(skyStyles).filter(n=>built8(n)&&skyTasks[skyKey(n)].room===room);
    return options.length?`<h3>${rooms[room]}</h3>${options.map(n=>action("style8-"+n,skyStyles[n][0][1],"secondary small")).join("")}`:"";
  }).join("");
  show("styles7","다시 꾸미기",groups||"<p>정원으로 가는 다리를 먼저 고쳐 주세요.</p>");
}
function skyStyle(n,building=false) {
  const d=draft??={...state.design},g=skyTasks[skyKey(n)];
  const rows=skyStyles[n].map(([key,label])=>
    `<div class="choice"><strong>${label}</strong><div>${skyChoices[key].values.map((text,i)=>
      `<button aria-pressed="${d[key]===i}" data-action="decor8-${key}-${i}">${text}</button>`).join("")}</div></div>`).join("");
  show(building?"build8":"restyle8",g.title,`<div class="hill-preview sample7">${skyScene(g.room,d,n)}</div>`+rows,
    action("save8",building?"완성하기":"저장하기"));
}
function skyFinished(g) {
  if (g.n===60) return panes8(true);
  if (g.kind==="trial") {
    const notes=["이슬이 한꺼번에 피어나요. 공방 창문을 두드리던 달나방도 날개를 활짝 펴요.","커튼이 열려요. 거울에 비친 탑에서 하프의 빈 박자에 맞춰 작은 종이 울려요.","세 종이 화음을 이루자 재봉실의 창이 열려요. 바람이 편지를 한 장 밀어 넣어요.","하늘 가득 비단이 펼쳐져요. 옥상에서 손을 흔드는 사람의 옷깃에 은종이 달려 있어요."];
    return show("beat8",`${g.act+1}막 · ${skyActs[g.act]}`,
      `<div class="hill-preview ${state.room}"></div><p>${notes[g.act]}</p>`,
      action("close","둘러보기","secondary small")+action("openSky",`${g.act+2}막 시작`,"primary small"));
  }
  if (g.n===6||g.n===34) {
    const source=families.find(f=>f.needs===skyKey(g.n));
    return show("unlock7",source.source+" 발견",img(source.icon)+`<p>작업대의 ‘하늘’에서 ${source.items[0]}부터 ${source.items[5]}까지 여섯 단계로 합쳐요.</p>`,action("close","확인"));
  }
  toast(g.kind==="talk"?"대화가 일지에 기록됐어요.":g.title+" 완료!");
}
const skyCommands={
  invite8,begin8,openSky:()=>openSky(),skyGuide,styles8:skyStyleMenu,jobs8,sky:()=>selectDrawer("sky"),
  continue8(){if (currentSky()?.kind==="talk" && ready()) complete();},
  save8(){
    if (!draft) return;
    state.design=draft;
    if (currentDialog==="build8") return complete();
    closeDialog();save();render();toast("꾸미기를 저장했어요.");
  }
};
function skyAction(kind,key,value) {
  const i=Number(key);
  if (kind==="go" && skyRooms.includes(key) && !canVisit(key)) {
    show("locked",rooms[key],`<p>‘${tasks[skyKey(skyPlaces[key][1])].title}’ 다음에 열려요.</p>`,action("skyGuide","현재 목표"));
  } else if (kind==="style8") skyStyle(i);
  else if (kind==="decor8") {
    draft[key]=Number(value);
    skyStyle(tasks[skyChoices[key].need].n,currentDialog==="build8");
  } else if (kind==="record8") skyRecord(i);
  else if (kind==="act8") skyJournal(i);
  else if (kind==="reply8" && currentSky()?.kind==="talk") {
    const g=currentSky();
    state.sky.answers[(g.n-1)/6]=i;
    save();skyTalk(g);
  } else if (kind==="order8") order8(i);
  else if (kind==="accept8" || kind==="give8") editOrder8(kind,i);
  else if (kind==="make8") recipe(skyJobs[i][3],errands7.length+i);
  else return false;
  return true;
}
