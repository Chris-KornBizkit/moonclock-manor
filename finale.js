"use strict";

// Each decade has its own story file. Only the current and earlier ones are registered.
const gateNames=["거울 뒤의 별관","바람의 조선소","자정의 공방 거리","백 번째 문"];
const gateModes=["mirror","wind","mold","lights"];
const gateStyles={
  4:["표식","객실 열쇠","공방 문장"],6:["의자","소파","안락의자"],
  10:["조명","유리등","황동 랜턴"],12:["마감","원색","오팔빛"]
};
const gateChallenges={
  mirror:"거울 무늬 맞추기",wind:"풍향 읽기",mold:"주물 저울 맞추기",lights:"등불 고리 켜기",
  picture:"풍경 조각 돌리기",repeat:"신호 따라 치기",balance:"태엽 압력 조절",pairs:"같은 무늬 찾기",
  path:"순찰로 연결하기",stars:"별무늬 복원",weave:"직물 무늬 짜기",rail:"객차 줄 세우기",
  stamp:"우표 조합하기",graft:"가지 이어 붙이기",beds:"햇빛 자리 맞추기",tide:"수위 맞추기",duet:"화음 맞추기"
};
function seasonBooks(arc,rows){
  const parts=["glass","optic","carve","steel","seal","cedar","petal","brass","rope","astro"];
  const drives=["steam5","brass4","steel4","optic4","score4","astro5","seal4","silk4","petal5","gear4"];
  const trials=["picture","rail","graft","duet","beds","repeat","pairs","balance","tide","weave","stamp","stars","path"];
  return rows.map(([title,label,host,trade,ride,chain,places,nicks,routes,dialogue,ending,songs],index)=>{
    const n=61+arc*10+index,local="craft"+n,levels=chain.split("/"),stops=places.split("/");
    const partner=parts[index],names=nicks.split("/"),drive=drives[(index+arc)%10];
    const track=atlasShuffle(9,n*41).slice(0,6).map(x=>27+x*5);
    const acts=stops.map((place,a)=>{
      const part=levels[[3,4,5,4,5][a]],object=a===4?ride:part;
      const figure=local+[4,5,6,5,6][a];
      const mode=a===4?"":a===index%4?gateModes[arc]:
        a===(index+2)%4&&arc?gateModes[index%arc]:trials[(n*3+a*5)%trials.length];
      const goal=a===4?ride+" 첫 운행":gateChallenges[mode];
      const motif=levels[(a+1)%6];
      const work=[place+" 바닥",["덩굴 차양","맞춤 덮개","방풍 커튼","작업용 천막","탑승 깃발"][a],
        label+" 문양",motif+" 받침대",["대기 의자","작업 의자","창가 자리","휴게석","첫 승객석"][a],
        levels[a<2?2:a<4?3:4]+" 장식",["문턱 걸쇠","수납 걸이","접이식 손잡이","안전 난간","잠금 레버"][a],
        place+" 등불",["문 회전축","작업대 톱니","정밀 태엽","연결축","구동 장치"][a],object];
      const favor=[label+" 길 안내판",host+"의 앞치마",motif+" 창가 장식",place+" 교대 수첩",label+" 탑승 배지"][a];
      const thanks=[stops[0]+" 앞에서 길을 헤매던 친구가 곧장 찾아왔어요.",
        "주머니가 넓어서 "+levels[0]+" 한 움큼도 거뜬히 들어가요.",
        "햇살이 들면 "+motif+" 그림자가 바닥에 길게 드리워져요.",
        "다음 교대자가 "+stops[4]+" 입구를 찾기 쉽도록 약도를 남겼어요.",
        "배지를 달고 가족과 함께 ‘"+routes.split("/")[index%3]+"’ 코스를 한 번 더 타려고요."][a];
      const recipe=[parts[(index+a+1)%10]+3,parts[(index+2*a+4)%10]+3,
        a===2?"@4":parts[(index+a+7)%10]==="glass"?"glass3":parts[(index+a+7)%10]+4,["wood3","silk3","@3","type3","brass4"][a]].join(" ");
      return [[place,a===0?title:place+"의 이야기",dialogue[2*a],dialogue[2*a+1],work.join("/"),goal,favor].join("|"),
        thanks,figure,mode,recipe];
    });
    return {title,label,host,trade,ride,shop:label+" 재료함",chain,partner,drive,names,track,routes,songs,ending,acts};
  });
}

// The pattern, wind turns, weights and lantern masks are derived from the
// chapter seed. A reset, hint or reload always sees exactly the same board.
function gateSolution(d){
  const cells=atlasShuffle(d.size,d.seed);
  if(d.mode==="wind")return atlasShuffle(9,d.seed).slice(0,5).map((v,k)=>(v+d.seed+k)%4);
  return cells.slice(0,d.limit);
}
function gateValue(d,m){
  if(d.mode==="mold")return m.reduce((v,x)=>v+1+atlasShuffle(8,d.seed+17)[x],0);
  if(d.mode==="lights")return m.reduce((mask,x)=>mask^(1<<x)^(1<<((x+1)%8)),0);
  return m.reduce((mask,x)=>mask|(1<<x),0);
}
function gateSolved(d,m){
  return m.length===d.limit&&gateValue(d,m)===gateValue(d,gateSolution(d));
}
function gateHint(d,m){
  const goal=gateSolution(d);
  if(d.mode==="wind")return "다음 방향은 "+["위","오른쪽","아래","왼쪽"][goal[m.length]]+"예요.";
  const extra=m.find(x=>!goal.includes(x));
  if(extra!==undefined)return (extra+1)+"번을 다시 눌러 빼요.";
  return (goal.find(x=>!m.includes(x))+1)+"번을 골라요. 왼쪽 위부터 가로로 세어요.";
}
function gatePuzzle(d,m,grid,tile){
  const solution=gateSolution(d);
  const sample=(mask,len)=>'<div class="gate-sample g'+len+'">'+Array.from({length:len},(_,i)=>
    '<i class="'+(mask&(1<<i)?"lit":"")+'">'+(mask&(1<<i)?"✦":"·")+'</i>').join("")+'</div>';
  if(d.mode==="wind"){
    const arrows=["↑","→","↓","←"],k=Math.min(m.length,4),turn=(d.seed+k)%3-1;
    const flag=arrows[(solution[k]-turn+4)%4];
    return ['<b class="gate-count">'+m.length+' / 5　'+flag+'　'+["왼쪽 90°","그대로","오른쪽 90°"][turn+1]+'</b>'+
      grid(4,i=>tile(i,arrows[i],false)),"위 화살표를 지시대로 돌린 뒤의 방향을 골라요."];
  }
  const want=gateValue(d,solution),now=gateValue(d,m);
  if(d.mode==="mold")return ['<b class="gate-count">무게 '+now+' / '+want+'　추 '+m.length+' / 3</b>'+
    grid(6,i=>tile(i,atlasShuffle(8,d.seed+17)[i]+1,m.includes(i))),"추 세 개로 목표 무게를 맞춰요."];
  if(d.mode==="lights")return ['목표'+sample(want,8)+'현재'+sample(now,8)+grid(8,i=>tile(i,i+1,m.includes(i))),
    "고리 세 개를 골라요. 같은 번호의 등과 다음 등이 함께 뒤집혀요. 8 다음은 1이에요."];
  let mirror=0;
  for(const i of solution)mirror|=1<<(i+2-2*(i%3));
  return ['<div class="gate-pair">'+sample(mirror,9)+grid(9,i=>tile(i,m.includes(i)?"✦":i+1,m.includes(i)))+'</div>',
    "왼쪽 무늬를 거울에 비춘 것처럼 좌우를 바꿔 네 칸을 밝혀요."];
}

function gateCue(n,r,k){
  const b=atlasBook(n),seed=n*17+r*31+k*13,x=atlasShuffle(3,seed)[0],y=seed%4;
  const cue=(cue,labels,answer,tip)=>({cue,labels,answer,tip});
  if(n===100&&k===4)return cue("첫날, 응접실에서 방석을 고친 가구는?",["책장","의자","서랍장"],1,"단우가 잠시 앉아 갈 자리예요.");
  const arrows=["↑","→","↓","←"];
  switch((n+k+r)%10){
    case 0:return cue("거울 속 표시　"+["→","↑","←"][x],["←","↑","→"],x,"좌우를 바꾼 방향으로 가요.");
    case 1:return cue("돛 "+(4-x)+"장　목표 5장",["+1","+2","+3"],x,"부족한 만큼 돛을 더 걸어요.");
    case 2:return cue("주물 "+(8-2*x)+" g　목표 10 g",["2 g","4 g","6 g"],x,"더할 추를 골라요.");
    case 3:return cue("첫 등 "+(x+1)+"번에서 두 칸 전진",["3번","4번","5번"],x,"지금 등은 세지 않아요.");
    case 4:return cue("깃발 "+arrows[y]+"　오른쪽 90°",arrows,(y+1)%4,"시계 방향으로 한 번 돌려요.");
    case 5:return cue("이번 운행의 도착지는?",b.routes,r,"맨 위에 적힌 길을 확인해요.");
    case 6:return cue("재료 ‘"+b.chain[x+1]+"’ 두 개를 합치면?",b.chain.slice(2,5),x,b.chain.slice(1,5).join(" → "));
    case 7:return cue("기적 "+(x+1)+"번　종은 두 배",["2번","4번","6번"],x,"기적 횟수만큼 두 번 울려요.");
    case 8:return cue("배 "+(3+x)+"척 중 두 척이 출항했어요.",["1척","2척","3척"],x,"남은 배를 세어 봐요.");
    default:return cue("등불 신호　"+["● ○ ○","○ ● ○","○ ○ ●"][x],["왼쪽","가운데","오른쪽"],x,"가득 찬 등불을 따라가요.");
  }
}

const gateSeals=["은제비 거울","귀향선의 키","교대종","장미 열쇠"];
function gatePlans(n){
  const arc=Math.floor((n-61)/10),first=61+10*arc;
  const tabs=gateNames.map((_,i)=>`<button data-action="vplans-${61+i*10}" aria-pressed="${arc===i}" ${atlasSave(61+i*10)?"":"disabled"}>${["별관","조선소","공방","정문"][i]}</button>`).join("");
  let count=0;
  const buildings=Array.from({length:10},(_,i)=>{
    const k=first+i,b=atlasBook(k),s=atlasSave(k),won=s?.keepsake>=0;
    if(won)count++;
    const cmd=atlasEnd(k)?"vmemory-"+k:s?"valbum-"+k:nextAtlas(k)?"vinvite-"+k:"";
    const art=won?img(b.family+(4+s.keepsake)):s?img("ride"+k):icon(cmd?"right":"lock");
    return `<button data-action="${cmd}" ${cmd?"":"disabled"}>${art}<b>${k}장${won?" ✓":""}</b></button>`;
  }).join("");
  const end=first+9;
  show("atlas-dialog","저택 설계도 · "+gateNames[arc],
    `<div class="gate-tabs">${tabs}</div><div class="gate-windows">${buildings}</div>
    <p>기념패 전시 ${count} / 10　첫 운행을 마친 자리를 눌러요.</p>`+
    (atlasEnd(end)?`<div class="item-row">${img("token"+end)}<strong>${gateSeals[arc]}</strong>획득</div>`:"")+
    (atlasEnd(100)?action("vceremony","시즌 1 개장식","line7"):nextAtlas(end+1)?action("vinvite-"+(end+1),(end+1)+"장 시작","line7"):""),
    action("vroof","옥상 정원","secondary small")+action("vista","저택 전경","primary small"));
}
function gateMemory(n){
  const b=atlasBook(n),s=atlasSave(n);
  const cards=b.routes.map((name,i)=>{
    const won=s.routes.includes(i);
    return `<button data-action="vdisplay-${n}-${i}" aria-pressed="${s.keepsake===i}" ${won?"":"disabled"}>
      ${won?img(b.family+(4+i)):icon("lock")}<b>${name}</b></button>`;
  }).join("");
  show("atlas-dialog",n+"장 · "+atlasNickname(n),`<p>기념패를 고르면 설계도와 ${b.stops[4].place}에 함께 전시돼요.</p>
    <div class="gate-windows gate-choose">${cards}</div>`+
    (s.keepsake>=0?"<p>"+b.gate.songs[s.keepsake]+"</p>":""),
    action("valbum-"+n,"여행 수첩","secondary small")+action("vplans-"+n,"설계도","primary small"));
}
function gateCeremony(){
  const k=state.voy100.seals;
  if(k===4)return gateEnding();
  const keys=gateSeals.map((name,i)=>`<button data-action="vseal-${i}" ${k===i?"":"disabled"}>${img("token"+(70+i*10))}<b>${i<k?"✓ ":""}${name}</b></button>`).join("");
  const note=["온이 거울을 들어 길을 비추려 해요.","두 길이 포개져요. 리타의 키를 돌려 마지막 배를 불러요.","마지막 배가 닿았어요. 밤 근무가 끝났다고 종을 울려 주세요.","한스가 앞치마를 벗어요. 이제 문을 열 사람이 여기 있네요."][k];
  show("atlas-dialog","백 번째 문 · "+k+" / 4",`<p>${note}</p><div class="gate-windows gate-keys">${keys}</div>`,
    action("close","나중에 계속","secondary small"));
}
function gateEnding(){
  const s=state.voy100;
  const hero=`<div class="gate-night wing1004">${img("ride100")}<i></i><i></i><i></i></div>`;
  if(s.welcome===-1)return show("atlas-dialog","첫 손님을 맞아 주세요",hero+
    "<p>대문이 양쪽으로 열려요. 맨 앞에 단우가 서 있어요. 손에는 첫날 고쳤던 방석이 들려 있어요. “어디에 앉으면 될까요?”</p>",
    action("vwelcome-0","응접실 창가","secondary small")+action("vwelcome-1","정원 첫 줄","primary small"));
  const cushion=choices.pattern.values[state.design.pattern],windowSeat=choices.chair.values[state.design.chair];
  const place=s.welcome?"정원 첫 줄에서 다 같이 발을 굴러요. 옆에서 "+choices.cups.values[state.design.cups]+" 찻잔이 빙글 돌아요.":
    "응접실 "+windowSeat+"에 의자를 놓고 한 사람씩 찻잔을 돌려요.";
  show("atlas-dialog","시즌 1 완결 · 달태엽 저택",hero+
    `<p>${place} 새봄이 ${cushion} 방석을 뒤집자 낡은 손도장 두 개 옆에 새 자국이 하나 찍혀 있어요. 당신의 손자국이에요.</p>
    <p>‘${atlasNickname(100)}’의 마지막 칸에서 온이 손을 흔들어요. 자정이 되자 직원들도 손님들도 같은 문으로 집에 돌아가요. 오늘은 아무도 혼자 남지 않았어요.</p>`,
    action("vista","저택 전경","secondary small")+action("vcredits","마지막 편지","primary small"));
}
function gateAction(cmd,n,i){
  if(cmd==="vplans"&&atlasBook(n)?.gate&&atlasSave(n))return gatePlans(n);
  if(cmd==="vmemory"&&atlasBook(n)?.gate&&atlasEnd(n))return gateMemory(n);
  if(cmd==="vdisplay"&&atlasBook(n)?.gate&&atlasEnd(n)&&atlasSave(n).routes.includes(i)){
    atlasSave(n).keepsake=i;save();render();return gatePlans(n);
  }
  if(!atlasEnd(100))return;
  const s=state.voy100;
  if(cmd==="vceremony")return gateCeremony();
  if(cmd==="vseal"&&s.seals<4&&s.seals===n){
    s.seals++;save();play([392,494,587,784].slice(0,s.seals));return gateCeremony();
  }
  if(s.seals!==4)return;
  if(cmd==="vwelcome"&&atlasRange(n,2)&&s.welcome===-1){
    s.welcome=n;save();render();play([262,330,392,523,659,784]);return gateEnding();
  }
  if(s.welcome===-1)return;
  if(cmd==="vcredits"){
    const books=atlasBooks.filter(b=>b.gate);
    const count=calc=>books.reduce((total,b)=>total+calc(state[b.store]),0);
    return show("atlas-dialog","백 개의 문을 연 당신에게",
      `<p>새봄이 열쇠를 복사해 주민들에게 나눠 줘요. “다음에 오실 땐 손님으로 오세요. 제가 차를 내릴게요.”</p>
       <p>61~100장의 기록<br>운행 ${count(x=>x.routes.length)} / 120　의뢰 ${count(x=>x.jobs.filter(Boolean).length)} / 200<br>전시 ${count(x=>Number(x.keepsake>=0))} / 40</p>
       <p>모든 방과 수집 기록은 그대로 남아요. 문틈에 낯선 봉투가 끼어 있어요.</p>`,
       action("vplans-100","설계도","secondary small")+action("vnextcity","봉투 열기","primary small"));
  }
  if(cmd==="vnextcity")show("atlas-dialog","시즌 2 · 뉴욕행, 백 번째 소인",
    `<div class="item-row">${img("cityMail")}<strong>오늘 오후 11시 59분</strong></div>
    <p>노란 택시가 지나가는 사진 뒷면에 휴대전화 번호가 적혀 있어요. 길 건너 세탁소 유리문에 우리 저택이 비쳐요.</p>
    <p>“여긴 뉴욕이에요. 지하철 막차에서 내렸는데, 플랫폼에 손님을 기다리는 밤기차가 있어요. 이 표에 찍힌 달 모양을 아시나요?”</p><p>미나의 사진 위에 백 칸짜리 노선표가 펼쳐져요. 첫 번째 칸에 호놀룰루의 붉은 우편함이 보여요.</p>`,
    action("go-parlor","응접실로","secondary small")+action("vista","저택 전경","secondary small")+action("road","미국행 표","primary small"));
}
