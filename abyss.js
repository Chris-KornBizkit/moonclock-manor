"use strict";

const canStartDeep=()=>!state.abyss && done("waveRide");
const isDeepRoom=()=>!!state.abyss && deepRooms.includes(state.room);
const currentDeep=()=>abyssTasks[state.task];
const onDeepEvent=()=>!!currentDeep() && currentDeep().kind!=="craft";
const restored7=n=>done(deepKey(n));
const deepLast=()=>restored7(55);
const rideArt7=d=>d.wing7?"rayred7":"rayblue7";
const residents7=[
  ["나래","등대지기","nara7","밤마다 세 번 종을 울리는 건 집에 오는 배에게 보내는 인사예요. 마지막 종은 돌아올 자리가 남아 있다는 뜻이죠."],
  ["준","발명가","jun7","어릴 때 배가 무서워서 조선소 구석에 숨곤 했어요. 그래서 창이 큰 잠수정을 만들었죠. 밖이 잘 보이면 조금 덜 무서우니까요."],
  ["소라","산호 정원사","sora7","산호가 자라는 속도에 맞춰 달력을 만들었어요. 딱 한 장인데, 벌써 다섯 해째 같은 달이에요."]
];
const scenes7=[
  [0,"유리병에 든 초대장","이 편지를 쓴 건 내 언니, 천문학자 은하예요. 저택을 떠난 날 바다에 띄웠는데, 그게 이제야 닿았네요.",
    ["언니는 어디로 갔나요?","별이 보이지 않는 아이들도 별자리를 볼 수 있는 곳을 짓겠다고 했죠. 저 등대 아래예요."],
    ["편지에 답할 수 있나요?","옛 숙소에 걸어 둔 종이 세 개 있어요. 언니와 나만 아는 순서로 치면 저 아래에서 답이 올 거예요."]],
  [1,"낡은 명판 아래","명판을 떼어 낸 건 저예요. 마지막 잠항 뒤에 선장님이 저한테 배를 맡겼어요. 언젠가 새 주인이 이름을 붙일 거라고요.",
    ["‘별마중’으로 할까요?","별을 만나러 가는 배라니, 선장님이 좋아하시겠어요. 저도 오늘은 함께 탈게요."],
    ["‘작은 고래’로 해요.","잠수정이 고래 그림자를 따라다니곤 했대요. 그 이름이면 물고기들도 반기겠죠."] ],
  [2,"산호에 걸린 편지","저기 난파선은 사실 오래된 교실이에요. 은하 선생님이 섬을 돌며 아이들에게 별을 읽어 주셨죠. 이 진주는 그때 쓰던 출석표예요.",
    ["마지막 학생은 누구였나요?","저요. 별자리를 외우지 못해서 늘 남았죠. 선생님은 대신 물고기 이름을 알려 달라고 하셨어요."],
    ["교실은 왜 여기에 있나요?","배가 낡아 마지막 항해를 한 뒤 산호를 심었어요. 지금은 치어들이 매일 등교해요."] ],
  [0,"유리 돔이 품은 밤","언니는 이곳으로 돌아온 아이들의 귀가 시각마다 시계를 하나씩 멈췄어요. 마지막 시계는 아직 내 몫이군요.",
    ["마지막 시계를 같이 돌려요.","먼저 언니의 연구실을 찾아요. 그 시계는 집을 떠난 날이 아니라 처음 함께 별을 본 날에 맞춰야 해요."],
    ["망원경부터 들여다봐요.","렌즈가 우리 집을 가리키네요. 우리가 켠 불빛이 여기서는 별이었어요."] ],
  [0,"둘이서 보는 별","언니가 남긴 마지막 부탁이에요. ‘혼자 온 아이의 옆자리를 비워 두렴. 그 아이가 손을 내밀면 누군가 앉을 수 있도록.’",
    ["나래 씨, 같이 타요.","이제야 언니가 멈춰 둔 시계를 다시 돌릴 수 있겠네요. 내가 첫 손님이 될게요."],
    ["친구들을 모두 초대해요.","준이와 소라에게도 종을 울려야겠어요. 오늘부터 이곳은 누구나 별을 보러 오는 역이에요."] ]
];
const errands7=[
  [0,2,"첫 편지의 답장","비에 젖어도 글씨가 남을 소인틀이 필요해요. 등대에 편지를 한 통 걸어 둘 거예요.","type3","낡은 편지 옆에 오늘 날짜를 찍었어요. 이제 답장이 늦었다고 생각하지 않을래요."],
  [1,12,"조선소의 새 식구","매일 도크를 찾아오는 퍼핀에게 앉을 자리를 만들어 주고 싶어요.","wood3","벌써 자리를 차지했어요! 조선소에 오면 창가를 보세요."],
  [2,23,"정원의 산책등","어린 해마가 밤에 집을 찾아갈 수 있게 빛을 모아 줄래요?","optic3","해마가 등불 아래 꼬리를 말고 잠들었네요."],
  [1,28,"물속에서 듣는 노래","잠수정에서 자꾸 같은 음만 들려요. 작은 악보를 천공해 주실래요?","score3","잠항할 때 듣던 자장가예요. 다시 들으니 물소리와 참 잘 어울리네요."],
  [0,34,"자매의 티타임","언니 몫의 방석을 하나 더 놓아 두고 싶어요.","cloth3","따뜻한 차 한 잔을 준비해 뒀어요. 연구실에서 함께 마셔요."],
  [2,45,"빈자리의 꽃","첫 손님을 위해 바다에서 피는 꽃 아치를 만들고 싶어요.","vine4","글라이더가 돌아올 때마다 등꽃이 살랑일 거예요."]
];
function capacity7(a,sky=state.sky,snow=state.snow,game=state) {
  const cleared=list=>list?.filter(v=>v===2).length??0;
  return 12+2*(cleared(a.errands)+cleared(sky?.jobs)+cleared(snow?.jobs))+atlasCapacity(game);
}
let helping7=null;

function workHint7() {
  const a=state.abyss;
  if (state.sky && helping7>=errands7.length) {
    const snow=state.snow && helping7>=errands7.length+skyJobs.length;
    const id=helping7-errands7.length-(snow?skyJobs.length:0),job=(snow?snowJobs:skyJobs)[id];
    if ((snow?state.snow:state.sky).jobs[id]===1) {
      if (state.board.includes(job[3])||a.locker.includes(job[3])) return action((snow?"order9-":"order8-")+id,"의뢰 물건 전달하기","inline");
      if (drawerFor(items[job[3]].family.id)===state.lake.drawer) return "의뢰 · "+items[job[3]].name+" 만들기";
    }
  }
  if (helping7!==null && a.errands[helping7]===1) {
    const [who,,,,id]=errands7[helping7];
    if (state.board.includes(id)||a.locker.includes(id)) return action("job7-"+helping7,residents7[who][0]+"에게 전달하기","inline");
    if (drawerFor(items[id].family.id)===state.lake.drawer) return residents7[who][0]+"의 의뢰 · "+items[id].name+" 만들기";
  }
  const id=currentNeed(),item=items[id];
  if (atlasEvent() || onSnowEvent() || onSkyEvent() || onDeepEvent() || installed(id) || owns(id)) return "";
  if (a.locker.includes(id)) return action("locker7",item.name+" · 창고에서 꺼내기","inline");
  if (item.level<5 || !state.board.includes(null)) return "";
  const required=2**(item.level-1);
  let collected=0;
  for (const k of state.board) {
    if (k && items[k].family===item.family && items[k].level<item.level) collected+=2**(items[k].level-1);
  }
  return collected>=required?"재료가 충분해요. 같은 물건끼리 합쳐요":item.family.items[0]+" 기준　"+collected+" / "+required+"개";
}

function invite7() {
  if (!canStartDeep()) return;
  show("deep-invite","제7장 · 바다 아래 잠든 별",
    `<div class="hill-preview depths deep-letter">${img("letter7")}</div>
     <p>유리병 안에 편지가 한 장 있어요.<br>“일곱 번째 별을 찾거든 내 동생에게 보여 주세요.”</p><p>5막 · 40개 목표　창고와 주민 의뢰가 열려요.</p>`,
    action("close","나중에","secondary small")+action("begin7","편지 펼치기 · 7장","primary small"));
}
function begin7() {
  if (!canStartDeep()) return;
  for (const id of Object.keys(deepChoices)) state.design[id]=0;
  state.abyss={locker:[],errands:errands7.map(()=>0),replies:deepActs.map(()=>-1),
    signal:0,water:[0,0],trail:[0],stars:[],run:null,encounters:[],routes:[]};
  state.task=deepKey(1);
  selected=undoBoard=lastNeed=null;
  go("harbor");
  openDeep();
}
function deepObjective() {
  const task=currentDeep(),a=state.abyss,opened=deepLast();
  const label=a.run?"이어 타기":opened?"다시 타기":task.verb;
  const note=opened?`해양 도감　${a.encounters.length} / 6`:`${task.act+1}막 · ${deepActs[task.act]}`;
  $("#objective").innerHTML=action("openDeep",img(task.needs[0],label),"quest-icon")+
    action(opened?"seaAlbum":"openDeep",`<strong>${opened?"별가오리 글라이더":task.title}</strong><span>${note}</span>`,"quest-body")+
    (canStartSky()?action("openDeep",label,"secondary small")+action("invite8","8장 시작"):action("openDeep",label));
}
function deepJournal(act=currentDeep()?.act??4) {
  const entries=Object.entries(abyssTasks).filter(([id,g])=>g.act===act&&(id===state.task||!journey.plan(1,7).grouped.has(g.n-1))).map(([id,g])=>
    `<button class="entry ${done(id)?"finished":""}" data-action="record7-${g.n}">${done(id)?icon("check"):available(id)?"✦":icon("lock")}<strong>${g.title}</strong>${g.kind==="talk"?"대화":g.kind==="trial"?"체험":rooms[g.room]}</button>`).join("");
  const tabs=segmented(deepActs.map((_,i)=>["act7-"+i,(i+1)+"막"]),"act7-"+act);
  show("journal-page log7","저택 일지",journalTabs(6)+`<p>바다 아래 잠든 별　<b>${progress(6)}</b></p>${tabs}<p><b>${deepActs[act]}</b></p>`+entries+journey.log(7,act),
    action("deepGuide","탐험 안내","secondary small")+(canStartSky()?action("invite8","8장 시작"):action("goal","현재 목표","primary small")));
}
function record7(n) {
  const k=deepKey(n),g=abyssTasks[k];
  if (available(k)) return run("entry-"+k);
  if (!done(k)) return show("locked",g.title,`<p>‘${tasks[g.unlocks[0]].title}’ 목표 다음에 열려요.</p>`,action("act7-"+g.act,"일지로"));
  if (g.kind==="talk") return talk7(g.act,true);
  if (n===55) return openDeep();
  show("deep-memory",g.title,`<div class="hill-preview ${g.room}"></div><p>${g.story}</p>`,
    action("act7-"+g.act,"일지로","secondary small")+action("go-"+g.room,"다시 방문","primary small"));
}
function deepGuide() {
  const a=state.abyss,task=currentDeep()??abyssTasks.deep55;
  const active=a.errands.filter(v=>v===1).length;
  show("deep-guide",`${task.act+1}막 · ${deepActs[task.act]}`,
    `<p>${deepLast()?"일곱 번째 별이 켜졌어요.":task.story}</p>`+
    action(deepLast()?"openDeep":"goal",deepLast()?"글라이더 타기":task.title+"　›","primary small")+
    `<div class="guide7">${[
      ["people7","nara7","주민 의뢰",active+"건 진행 중"],["locker7","tool7","창고",a.locker.length+" / "+capacity7(a)],
      ["journal","letter7","탐험 일지",progress(6)],["seaAlbum","clown7","해양 도감",a.encounters.length+" / 6"]
    ].map(([cmd,id,title,detail])=>action(cmd,`${img(id)}<b>${title}</b><small>${detail}</small>`,"card7")).join("")}</div>`,
    action("map","저택 지도","secondary small")+action("openBench","작업대","primary small"));
}
function person7(id) {
  const [name,job,portrait]=residents7[id];
  return `<div class="person7">${img(portrait)}<div><small>${job}</small><strong>${name}</strong></div></div>`;
}
function talk7(act,archive=false) {
  const [who,title,line,...options]=scenes7[act],reply=state.abyss.replies[act];
  const answer=options[reply];
  const context=act===2?`<p>‘${state.abyss.replies[1]?"작은 고래":"별마중"}’의 잠망경에 산호 정원이 보여요.</p>`:"";
  show("talk7",title,person7(who)+context+`<p>“${line}”</p>`+
    (answer?`<blockquote>${answer[0]}</blockquote><p>“${answer[1]}”</p>`:
      options.map(([text],i)=>action("say7-"+i,text+"　›","line7")).join("")),
    archive?action("act7-"+act,"일지로"):answer?action("heard7","이야기 이어가기"):"");
}
function people7() {
  const a=state.abyss;
  show("residents7","주민과 의뢰","<p>의뢰는 선택이에요. 한 건을 도울 때마다 창고가 두 칸씩 늘어나요.</p>"+
    residents7.map(([name,job,art],i)=>{
      const jobs=errands7.flatMap(([who,gate],j)=>who===i&&restored7(gate)?[a.errands[j]]:[]);
      return action("person7-"+i,`${img(art)}<span><b>${job} ${name}</b><small>${jobs.includes(1)?"진행 중":jobs.includes(0)?"새 의뢰":jobs.length?"완료 "+jobs.length+" / 2":"이야기를 진행해 만나세요"}</small></span>${icon(jobs.length?"right":"lock")}`,"resident7");
    }).join(""),action("deepGuide","탐험 안내","secondary small")+action("openBench","작업대","primary small"));
}
function resident7(i) {
  const jobs=errands7.map(([who,gate,title],j)=>{
    if (who!==i || !restored7(gate)) return "";
    return action("job7-"+j,`<b>${title}</b><span>${["도와주기","진행 중","✓ 완료"][state.abyss.errands[j]]}</span>`,"toggle");
  }).join("");
  if (!jobs) return show("locked","아직 만나지 못했어요",`<p>${tasks[deepKey(errands7.find(j=>j[0]===i)[1])].title} 이후 의뢰가 열려요.</p>`,action("people7","주민 목록"));
  show("resident-talk7","바닷가에서",person7(i)+`<p>“${residents7[i][3]}”</p>`+jobs,action("people7","주민 목록","secondary small")+action("openBench","작업대","primary small"));
}
function job7(j) {
  const [who,gate,title,line,id,thanks]=errands7[j],a=state.abyss;
  if (!restored7(gate)) return;
  const status=a.errands[j],availableHere=state.board.includes(id)||a.locker.includes(id);
  const cmd=status===0?"accept7":status===2?"person7":availableHere?"give7":"help7";
  const label=status===0?"의뢰 받기":status===2?"돌아가기":availableHere?"한 개 전달하기":"만드는 법";
  show("request7",title,person7(who)+`<p>“${status===2?thanks:line}”</p>`+
    `<div class="item-row">${img(id)}<strong>${items[id].name}</strong><b>${status===2?"✓ 전달":state.board.includes(id)?"작업판":availableHere?"창고":"0 / 1"}</b></div>
     <p>${status===2?"창고가 "+capacity7(a)+"칸으로 늘었어요.":"보상　창고 2칸 확장"}</p>`,
    action("people7","주민 목록","secondary small")+action(cmd+"-"+(status===2?who:j),label,"primary small"));
}
function handleJob7(kind,j) {
  const a=state.abyss,[,gate,, ,id]=errands7[j];
  if (!restored7(gate)) return;
  if (kind==="accept7" && a.errands[j]===0) a.errands[j]=1;
  else if (kind==="give7" && a.errands[j]===1) {
    const cell=state.board.indexOf(id),stored=a.locker.indexOf(id);
    if (cell>=0) state.board[cell]=null;
    else if (stored>=0) a.locker.splice(stored,1);
    else return;
    selected=undoBoard=null;
    a.errands[j]=2;
    play([392,523,784]);
  } else return;
  save(); render(); job7(j);
}

// Transfers invalidate board-only undo so no item can exist in two places.
function locker7(note="") {
  const a=state.abyss,bag=a.locker;
  const slots=(list,op)=>list.map((id,i)=>id?action(op+"-"+i,itemIcon(id,items[id].name)+`<small>${items[id].level}</small>`,"store-item7"+(op==="put7"&&i===selected?" picked7":"")):"").join("");
  show("storage7",`창고　${bag.length} / ${capacity7(a)}`,
    `<p aria-live="polite">${note||"물건을 누르면 창고와 작업판 사이를 오가요."}</p>
     <h3>창고 · 꺼내기</h3><div class="store-grid7">${slots(bag,"get7")||"<span>아직 비어 있어요</span>"}</div>
     <h3>작업판 · 보관하기</h3><div class="store-grid7">${slots(state.board,"put7")||"<span>아직 비어 있어요</span>"}</div>`,
    action(state.voy10?"vjobs-"+(chapterIndex()+1):state.snow?"jobs9":state.sky?"jobs8":"people7","주민 의뢰","secondary small")+action(benchOpen?"close":"openBench","작업대로","primary small"));
}
function transferItem7(i,deposit) {
  const a=state.abyss,bag=a.locker;
  const id=(deposit?state.board:bag)[i];
  if (!id || currentDialog!=="storage7") return;
  if (deposit) {
    if (bag.length>=capacity7(a)) return locker7("창고가 가득 찼어요. 주민 의뢰로 확장할 수 있어요.");
    bag.push(id); state.board[i]=null;
  } else {
    const empty=state.board.indexOf(null);
    if (empty<0) return locker7("작업판에 빈칸이 없어요.");
    state.board[empty]=id; bag.splice(i,1);
  }
  selected=undoBoard=null;
  save(); drawBoard(); play([440,659],.12);
  locker7(items[id].name+(deposit?" 보관 완료":" 꺼내기 완료"));
}

function deepScene(room,d,preview=0) {
  const built=n=>restored7(n)||preview===n;
  const a=state.abyss,art=[];
  // Anchors are measured from the bottom of each portrait backdrop.
  function prop(id,left,bottom,width,height,cls="") {
    art.push(`<span class="obj7 ${cls}" style="left:${left}%;bottom:${bottom}%;width:${width}%;height:${height}%">${img(id)}</span>`);
  }
  if (room==="keeper7") {
    if (built(6)) prop(d.shelf7?"whitebooks":"darkbooks",3,33,24,32);
    if (built(4)) {
      prop(d.bed7?"redbed7":"bluebed7",33,23,63,40);
      prop(d.lamp7?"pearl":"candle",79,36,17,30);
    }
    if (built(5)) prop(d.seat7?"readingchair":"shellseat7",1,19,40,34);
    if (built(7)) prop("seal5",40,54,16,13);
    if (built(8)) prop("chart6",76,20,19,12);
    if (built(10)) prop("bell7",29,61,16,19);
  } else if (room==="yard7") {
    if (built(13)) prop("wharf6",3,21,94,23);
    if (built(14)) prop(built(15)?d.paint7?"greensub7":"goldsub7":"cedar4",7,32,86,39,"sub7");
    if (built(17)) prop("prop7",77,33,20,15);
    if (built(18)) prop("seal6",7,20,31,21);
    if (a.errands[1]===2) prop("puffin7",4,53,16,12,"badge7");
  } else if (room==="cabin7") {
    if (built(21)) prop("periscope7",10,52,21,13,"badge7");
    if (built(19)) prop(d.sofa7?"benchblue":"benchrose",29,23,67,29);
    if (built(20)) {
      prop("desk7",2,19,46,33);
      prop(d.deskLamp7?"light7":"lantern",4,50,16,18);
    }
    if (a.errands[3]===2) prop("musicbox",63,22,20,12);
    art.push(`<b class="ship-name7">${a.replies[1]?"작은 고래":"별마중"}</b>`);
  } else if (room==="reef7") {
    if (built(26)) prop(d.spring7?"heron":"shell",25,33,50,31);
    if (built(25)) prop(d.coral7?"fan7":"blush7",1,18,48,36);
    if (built(27)) prop("light7",72,54,15,20);
    if (built(32)) prop(d.shade7?"lotus":"wisteria",59,21,37,32);
    if (built(33)) prop("clown7",38,41,18,13,"drift7");
    if (a.errands[2]===2) prop("horse7",19,40,13,16,"drift7");
  } else if (room==="wreck7") {
    if (built(28)) prop("rope4",9,39,21,24);
    if (built(29)) prop("chest7",40,20,47,38);
    if (built(30)) prop("moonkey7",17,24,22,18);
    if (built(31)) prop("astro4",4,20,24,17);
  } else if (room==="dome7") {
    if (built(37)) prop(d.skyLamp7?"icebeam":"beam6",3,29,22,24);
    if (built(38)) prop(d.scope7?"silverlens7":"bronzelens7",21,23,70,52);
    if (built(39)) prop(d.orbit7?"sun7":"globe7",64,19,34,28);
    if (built(44)) art.push('<div class="dome-stars7">✧　·　✦　 ·　 ✧</div>');
  } else if (room==="archive7") {
    if (built(41)) prop(d.books7?"darkbooks":"whitebooks",69,32,29,36);
    if (built(40)) {
      prop("desk7",6,26,59,40);
      prop(d.chair7?"readingchair":"shellseat7",54,19,40,31);
    }
    if (built(42)) prop("astro3",42,20,19,14);
    if (built(43)) prop("astro6",36,53,27,23);
    if (a.errands[4]===2) prop("teatime",8,19,29,14);
  } else if (room==="tunnel7") {
    if (built(53)) prop(d.gate7?"wisteria":"rose",2,22,30,31);
    if (built(48)) {
      const tail=built(51)?`<i>${img(d.tail7?"crescent":"starvane")}</i>`:"";
      art.push(`<span class="glider7 ${built(50)?"drift7":""}">${img(rideArt7(d),"별가오리 글라이더")}${tail}</span>`);
    }
    if (built(49)) prop("bell7",78,56,17,18);
    if (built(52)) prop("astro4",7,19,18,13);
    if (a.errands[5]===2) prop("wisteria",9,57,31,27);
    if (a.encounters.length===6) prop("tank7",63,18,34,25);
  }
  return `<div class="hill-set ocean-room7 ${room} ${!built(deepPlaces[room][1]+1)?"aged":""}">${art.join("")}</div>`;
}
function renderDeepRoom() {
  document.body.classList.add("estate-mode");
  closeLiveDecor(true);
  const world=$("#world"),{room}=state;
  world.className="hill-world "+room;
  world.innerHTML=deepScene(room,state.design)+`<div class="hill-actions">
    ${action("people7","주민 의뢰","hill-link")}${action("locker7","창고","hill-link")}${action("seaAlbum","해양 도감","hill-link")}</div>`;
  $("#roomUI").innerHTML=action("map",icon("map")+rooms[room]+icon("right"),"place")+
    round("paint7","brush","다시 꾸미기")+round("deepGuide","book","탐험 안내")+
    action("book-6",`${(currentDeep()?.act??4)+1}막 · 일지`,"hill-link act-link7");
}
function styleMenu7() {
  const groups=deepRooms.map(room=>{
    const options=Object.keys(deepStyles).filter(n=>restored7(n)&&abyssTasks[deepKey(n)].room===room);
    return options.length?`<h3>${rooms[room]}</h3>${options.map(n=>action("style7-"+n,deepStyles[n].map(v=>v[1]).join(" · "),"secondary small")).join("")}`:"";
  }).join("");
  show("styles7","다시 꾸미기",groups||"<p>등대지기 침실을 먼저 복원해 주세요.</p>");
}
function deepStyle(n,building=false) {
  const d=draft??={...state.design},g=abyssTasks[deepKey(n)];
  const rows=deepStyles[n].map(([key,label])=>
    `<div class="choice"><strong>${label}</strong><div>${deepChoices[key].values.map((text,i)=>
      `<button aria-pressed="${d[key]===i}" data-action="decor7-${key}-${i}">${text}</button>`).join("")}</div></div>`).join("");
  show(building?"build7":"restyle7",g.title,
    `<div class="hill-preview sample7">${deepScene(g.room,d,n)}</div>`+rows,
    action("save7",building?"완성하기":"저장하기"));
}
function deepFinished(g) {
  if (g.n===55) return seaAlbum(true);
  if (g.kind==="trial") {
    const notes=["마지막 종에 맞춰 조선소의 문이 열렸어요. 어두운 바닥에 잠수정 한 척이 누워 있어요.",
      "물결이 유리창 위로 올라가요. 아래에서 작은 해마 한 마리가 우리와 눈을 맞춰요.",
      "마지막 치어가 산호 사이로 뛰어들자 하늘을 닮은 유리 지붕이 모습을 드러냈어요.",
      "별자리를 잇자 저택의 불빛이 하나씩 비쳐요. 지하 승강장에 아직 따뜻한 자리가 둘 있어요."];
    return show("chapter-beat7",`${g.act+1}막 · ${deepActs[g.act]}`,
      `<div class="hill-preview ${state.room}"></div><p>${notes[g.act]}</p>`,
      action("close","둘러보기","secondary small")+action("openDeep",`${g.act+2}막 시작`,"primary small"));
  }
  if (g.n===6 || g.n===29) {
    const id=g.n===6?"seal":"astro";
    const source=families.find(f=>f.id===id);
    return show("unlock7",source.source+" 발견",img(source.icon)+`<p>작업대의 ‘심해’에서 ${source.items[0]}부터 ${source.items[5]}까지 여섯 단계를 합쳐요. 보관할 물건은 작업대 위쪽의 창고에 넣어 두세요.</p>`,action("close","확인"));
  }
  toast(g.kind==="talk"?"대화가 일지에 기록됐어요.":g.title+" 완료!");
}
const deepCommands={
  invite7,begin7,deepGuide,openDeep:()=>openDeep(),abyss:()=>selectDrawer("abyss"),
  paint7:styleMenu7,people7,locker7:()=>locker7(),seaAlbum:()=>seaAlbum(),
  heard7(){if (currentDeep()?.kind==="talk" && ready()) complete();},
  save7(){
    if (!draft) return;
    state.design=draft;
    if (currentDialog==="build7") return complete();
    closeDialog();save();render();toast("꾸미기를 저장했어요.");
  }
};
function deepAction(kind,key,value) {
  const i=Number(key);
  if (kind==="go" && deepRooms.includes(key) && !canVisit(key)) {
    show("locked",rooms[key],`<p>‘${tasks[deepKey(deepPlaces[key][1])].title}’ 목표를 마쳐 주세요.</p>`,action("deepGuide","현재 목표"));
  } else if (kind==="style7") deepStyle(i);
  else if (kind==="decor7") {
    draft[key]=Number(value);
    deepStyle(tasks[deepChoices[key].need].n,currentDialog==="build7");
  } else if (kind==="record7") record7(i);
  else if (kind==="act7") deepJournal(i);
  else if (kind==="say7") {
    const a=currentDeep().act;
    state.abyss.replies[a]=i;
    save();talk7(a);
  } else if (kind==="person7") resident7(i);
  else if (kind==="job7") job7(i);
  else if (kind==="accept7" || kind==="give7") handleJob7(kind,i);
  else if (kind==="help7") recipe(errands7[i][4],i);
  else if (kind==="put7" || kind==="get7") transferItem7(i,kind==="put7");
  else return false;
  return true;
}
