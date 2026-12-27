"use strict";

// A save keeps its original story coordinates. Only after the player finishes
// an action do we include its routine follow-ups in the same transaction.
const journey = (() => {
  const plans = new Map();
  const majors = [
    [], [10, 15, 20, 30, 40, 45, 50, 60, 70, 80, 90, 95, 100],
    [1, 6, 10, 18, 26, 30, 40, 50, 58, 60, 70, 80, 90, 95, 100],
    [1, 12, 39, 64, 85, 100]
  ];
  const short = (start, end, large, count, head = []) => {
    const ids = [];
    for (let n=start; n<=end; n++) if (!large.includes(n) && !head.includes(n)) ids.push(n);
    return new Set([...head, ...ids.sort((a,b) => (a*57%137)-(b*57%137)).slice(0,count-head.length)]);
  };
  const concise = [null, short(10,100,majors[1],39,[12]), short(1,100,majors[2],50),
    short(1,100,[...majors[3],57,69,81,82],50)];
  const medium3 = Array.from({length:100},(_,i)=>i+1).filter(n =>
    !majors[3].includes(n) && !concise[3].has(n) && ![57,69,81,82].includes(n));
  const short4 = new Set();
  function size(season,n,width) {
    if (season===1) {
      if (n<7) return chapters[n-1].goals.length;
      if (n<10) return [40,45,50][n-7];
      return majors[1].includes(n)?60:concise[1].has(n)?32:48;
    }
    if (season===2) return majors[2].includes(n)?60:concise[2].has(n)?34:48;
    if (season===3) return width===13?50:concise[3].has(n)?28:
      [57,69,81,82].includes(n)?45:medium3.indexOf(n)<20?37:36;
    if (width===13) return 54;
    if (!short4.size) {
      const featured = eveModel.ends.flatMap((end,i)=>end-(eveModel.ends[i-1]||0)===65?[i+1]:[]);
      for (const id of short(1,150,featured,75)) short4.add(id);
    }
    return short4.has(n)?28:38;
  }
  function plan(season,n) {
    const id=season*1000+n;
    if (plans.has(id)) return plans.get(id);
    const model=season===3?surModel:season===4?eveModel:null;
    const start=model?model.ends[n-2]||0:(n-1)*65;
    const length=model?model.ends[n-1]-start:season===2?65:chapters[n-1].goals.length;
    const width=length/5;
    const count=size(season,n,width);
    const possible=[];
    for (let i=0; i<length && count<length; i++) {
      const a=Math.floor(i/width), j=i%width;
      let cost=0;
      if (season===1) {
        const task=tasks[chapters[n-1].goals[i]];
        if (task.kind!=="craft") continue;
        if (n<10) {
          if (!i || [6,17,29,34].includes(i+1)) continue;
          cost=/벤치|의자|소파|조명|난간|램프|등불|바닥|테이블|커튼/.test(task.title)?100:45;
        } else {
          if (i===1 || (i===7 && [13,18].includes(n))) continue; // The local workshop opens here.
          cost=[0,64,70,44,51,100,0,0,53,91,68,0,0][j];
        }
      } else if (season===2) {
        cost=[0,0,80,55,45,73,0,0,43,72,52,15,0][j];
      } else {
        const t=model.at(start+i);
        if (season===3) {
          if (t.act===3 && j===width-2) continue;
          cost=({craft:68,look:40,file:54})[t.kind]||0;
          if (t.kind==="craft" && Math.floor(surModel.recipe({progress:start+i})/10)===n+2) cost=22;
        } else {
          if (t.kind==="craft" && eveModel.recipe({progress:start+i})%10===4) continue;
          if(n===147&&a===2&&t.kind==="focus")continue;
          if(n>=148&&a===0&&["pair","pick"].includes(t.kind))continue;
          if(n===150&&a===3&&["pair","pick","find"].includes(t.kind))continue;
          if (a===2 && (t.kind==="pair" || (n>=126 && t.kind==="pick"))) continue;
          cost=({craft:72,focus:55,find:41,pick:37,pair:33})[t.kind]||0;
          if (t.kind==="craft" && Math.floor(eveModel.recipe({progress:start+i})/10)===n+2) cost=19;
        }
      }
      if (cost) possible.push([i,cost+((n*29+i*17+a*11)%37)]);
    }
    const grouped=new Set(possible.sort((a,b)=>b[1]-a[1]).slice(0,length-count).map(row=>row[0]));
    const prefix=[0];
    for(let i=0;i<length;i++)prefix.push(prefix[i]+Number(!grouped.has(i)));
    const value={start,length,width,grouped,prefix,count:prefix[length]};
    plans.set(id,value);
    return value;
  }
  function follow(season,s) {
    const model=season===3?surModel:season===4?eveModel:null;
    if(s.progress >= (model?.total??6500)) return;
    const n=model?model.at(s.progress).city+1:Math.floor(s.progress/65)+1;
    const p=plan(season,n);
    while(p.grouped.has(s.progress-p.start)) {
      if(model) { if(!model.advance(s)) break; }
      else s.progress++;
    }
  }
  function section(season,city,act,step) {
    const p=plan(season,city+1),offset=act*p.width;
    const total=p.prefix[offset+p.width]-p.prefix[offset];
    return Math.min(total,1+p.prefix[offset+step]-p.prefix[offset])+" / "+total;
  }
  function travel(season,raw) {
    const model=season===3?surModel:season===4?eveModel:null;
    const chapter=model?model.at(raw).city+1:Math.min(100,Math.floor(raw/65)+1);
    const p=plan(season,chapter);
    let goals=p.prefix[raw-p.start];
    for(let i=1;i<chapter;i++)goals+=plan(season,i).count;
    return {chapter,goals,total:[0,0,4280,3340,5350][season]};
  }
  function mansion(save,n) {
    const b=chapters[n-1],p=plan(1,n);
    const completed=b.goals.filter(key=>save===state?done(key):save.complete.includes(key)).length;
    if(n>=13 && n<=40 && completed<65){
      const story=save[b.store]?.tale;
      const act=Math.floor(completed/13);
      const start=p.prefix[13*act], width=p.prefix[13*act+13]-start;
      const progress=story?.stage===act?Math.floor(story.percent*width/100):0;
      return {goals:Math.max(p.prefix[completed],start+Math.min(width-1,progress)),total:p.count};
    }
    if(n===12 && completed<65){
      const paper=save.voy12?.paper;
      const base=[0,10,14,15,27,32];
      const act=Math.floor(completed/13);
      const inherited=base[act]+Math.floor(completed%13*(base[act+1]-base[act])/13);
      if(!paper)return {goals:inherited,total:32};
      const step=paper.solved?base[paper.stage+1]:base[paper.stage]+
        (paper.stage===0?paper.board.filter(x=>!x).length:paper.stage===1?paper.picked.length:
          paper.stage===3 && paper.choice?1+paper.board.filter(x=>!x).length:paper.stage===4?paper.steps:0);
      return {goals:Math.min(31,Math.max(inherited,step)),total:32};
    }
    return {goals:p.prefix[completed],total:p.count};
  }
  function log(n,act){
    const p=plan(1,n);
    const list=chapters[n-1].goals.filter((key,i)=>tasks[key].act===act&&p.grouped.has(i)&&done(key));
    if(!list.length)return "";
    return "<details><summary>함께 완료된 작업 · "+list.length+"개</summary>"+
      list.map(key=>action("record"+n+"-"+tasks[key].n,tasks[key].title,"line7")).join("")+"</details>";
  }
  function joinNext(key) {
    const n=chapterOf[key]+1;
    if(n<7||n===12)return;
    if(n>=10)state["voy"+n].renewedFrom??=tasks[key].n+1;
    const p=plan(1,n), ids=chapters[n-1].goals;
    let i=ids.indexOf(key)+1;
    while(p.grouped.has(i)&&available(ids[i])&&!state.installed[ids[i]]){
      state.complete.push(ids[i]);completedGoals.add(ids[i]);i++;
    }
  }
  // Keep the original task table immutable for old save validation.
  // A chapter already in play switches after its first unfinished job.
  const updated=(g,s=state)=>g?.book && s["voy"+g.book]?.renewedFrom<=g.n;
  const records=[
    ["지워진 서명","손님 명부에 만든 사람의 이름만 없어요. 이름을 찾으려면?", "도구의 자국 대조","첫 손님에게 묻기","손잡이에 남은 이니셜을 베꼈어요.","손님이 기억한 별명을 명부 여백에 적었어요."],
    ["빈 객실의 주인","열쇠는 돌아왔는데 문 안에서 발소리가 나요.","문 아래 쪽지 넣기","발소리 따라가기","접힌 쪽지에 저녁 약속이 적혀 돌아왔어요.","계단 끝에서 몰래 연습하던 악사를 만났어요."],
    ["반송된 짐","성냥갑 열차에 빈칸이 한 칸뿐이에요. 무엇을 실을까요?","주소 없는 소포","잃어버린 짐표","소포 안에 짐표를 그린 아이의 그림이 있어요.","짐표 뒷면의 집 모양이 소포의 그림과 맞아요."],
    ["파도 속 한 소절","방송이 끝날 때 짧은 노래가 끊겨요. 어디서 받을까요?","소라에 녹음","창 아래서 받아쓰기","소라를 뒤집자 가려진 목소리가 앞 소절과 이어져요.","음표 대신 가사를 적으니 누군가의 이름이 돼요."],
    ["정원사의 휴일","달력 밖의 하루, 정원사를 쉬게 하려면?","밤이슬 모으기","물 주는 순번 짜기","잎 아래 모은 이슬이 빈 화분까지 흘러들어요.","당번표에 어젯밤 다녀간 손님의 서명이 생겼어요."],
    ["거울 뒤쪽","유리 뒷면의 서명이 거꾸로 새겨졌어요.","김을 불어 읽기","종이에 떠 보기","김이 걷히기 전 지워진 성을 읽었어요.","종이를 빛에 비추자 필체가 명부와 겹쳐요."],
    ["귀항선","먼바다에 신호 하나가 떠 있어요. 배가 길을 찾으려면?","수심 재기","별자리 그리기","낮은 암초 옆에 작은 배가 지날 길을 표시했어요.","별 세 개를 이으니 돌아올 항구의 지붕이 보여요."],
    ["자정 교대","모두가 무대에 서는 동안 누가 공방을 지킬까요?","교대표 돌리기","태엽 예약","한 줄씩 자리를 비켜 준 덕에 마지막 일꾼도 객석에 앉았어요.","자동으로 멈춘 태엽 덕에 야식이 식기 전에 모였어요."],
    ["마지막 초대","손님 명부에 남은 빈 줄, 오늘은 누구 차례일까요?","막 뒤의 제작자","야간 근무자","기름 묻은 손으로 쓴 이름 곁에 첫 박수 소리가 남았어요.","빈 객석에 외투가 걸리고, 무대 뒤에서 답장이 와요."]
  ];
  function exhibit(n,a,step){
    const b=atlasBook(n), g=b.tasks[atlasKey(n,13*a+step)];
    if(!updated(g)||![6,10].includes(step))return null;
    const local=b.family+(step===6?2+a%3:5+a%2);
    const companion=step===6?b.partner+(2+(n+a)%2):n>10?"craft"+(n-1)+(3+a%3):b.partner+3;
    return [local,companion];
  }
  function style(g){
    const pair=exhibit(g.book,g.act,g.step);
    if(!pair)return null;
    return [g.step===6?"공방 전시":"여행 수집품",...pair.map(x=>items[x].name)];
  }
  const canal=[
    ["보랏빛 가면","다온의 종이학에 매달려 있던 가면이에요. 어디부터 살펴볼까요?","안감을 살핀다","이 자국을 뜬다","안감 틈에서 꽃무늬 한지 조각이 나왔어요. 다온의 공방에서 떠 온 종이예요.","본을 뜬 종이에 아이의 작은 앞니 두 개가 선명해요."],
    ["지워진 서명","안쪽에 달라붙은 한지에 글씨가 비쳐요.","등에 비춘다","깃털로 턴다","빛에 비친 ‘리오’의 마지막 획은 아직 삐뚤빼뚤해요.","오래된 금가루가 떨어지며 리오의 첫 도장이 보여요."],
    ["열 번째 승객","장부의 작은 손바닥에 손가락이 네 개뿐이에요.","잉크를 대조한다","배 밑을 본다","먹물 옆에 가느다란 흰 털이 붙어 있어요.","뱃전에 남은 발톱 자국이 모두 네 줄이에요."],
    ["춤 선생님의 초대","목걸이에 접힌 쪽지가 매달려 있어요.","직접 읽는다","리오에게 건넨다","‘울다가 와도 된단다.’ 마지막 줄엔 발도장이 찍혀 있어요.","리오는 첫 줄을 읽더니 한참 동안 고양이를 쓰다듬었어요."],
    ["리오의 첫 춤","돌아온 가면은 어디에 둘까요?","빈자리에 건다","고양이에게 준다","빈자리의 가면은 웃는 쪽과 우는 쪽이 똑같이 빛나요.","고양이가 가면을 깔고 앉아 첫 춤이 끝날 때까지 기다려요."]
  ];
  function prompt(g){
    if(!updated(g)||g.book===12||g.step!==7)return null;
    if(g.book===13)return canal[g.act];
    if(g.act===g.book%4)return records[Math.max(0,Math.floor((g.book-11)/10))];
    const b=atlasBook(g.book),stop=b.stops[g.act];
    const part=b.chain[Math.min(5,g.act+1)], tool=stop.work[9];
    return [
      ["남겨진 물건",stop.place+"에서 주인이 적히지 않은 물건이 나왔어요.","제작 흔적 찾기","보관함 열기","‘"+part+"’에 남은 자국이 공방의 도구와 맞아요.","‘"+tool+"’ 아래서 지난 방문자의 표찰을 찾았어요."],
      ["제작자의 부탁",b.host+"의 기록에 비어 있는 한 줄을 채워요.","모형을 남긴다","과정을 그린다","‘"+part+"’ 모형을 공방의 첫 견본으로 보관해요.","손으로 그린 ‘"+tool+"’ 옆에 날짜를 적었어요."],
      ["두 증언",stop.place+"의 흔적을 어느 쪽에서 확인해 볼까요?","공방에서 대조","현장에서 대조","‘"+part+"’에 묻은 가루를 채취했어요.","‘"+tool+"’ 틈에 남은 흔적을 탁본으로 떴어요."],
      ["시운전 기록","첫 시험의 증거를 다음 근무자에게 남겨요.","표본을 붙인다","설계도에 표시","‘"+part+"’ 옆에 첫 시험을 통과한 시각이 남았어요.","붉은 선이 ‘"+tool+"’에서 멈췄던 위치를 짚어요."],
      ["첫 운행의 기념품",b.ride+"의 첫 승객에게 어떤 기억을 선물할까요?","공방의 작품","출발지 풍경","‘"+part+"’에 첫 승객의 이름을 새겼어요.",stop.place+" 풍경을 담은 그림엽서가 도착했어요."]
    ][g.act];
  }
  const newRecipes=new Map();
  function task(g=tasks[state.task]){
    if(!updated(g)||g.kind!=="craft"||g.n===2||g.step===12||g.book===12)return g;
    const b=atlasBook(g.book), stop=b.stops[g.act], a=g.act;
    const vote=atlasSave(g.book).answers[2*a+(g.step>7?1:0)];
    const key=b.number*1000+g.n*3+vote;
    if(newRecipes.has(key))return newRecipes.get(key);
    const index=a*9+g.step-2-Number(g.step>7);
    const tools=["brass3","seal3","optic3","steel3","cloth3","glass3","vine3","score3","petal3","silk3","carve3","astro3","steam3","sail3","wood3"];
    // Cycle four local stages against fifteen tools, without repeating a pair.
    const supply=tools[(index*7+b.number)%tools.length];
    const local=b.family+(2+index%4);
    const lining=[13,18].includes(g.book)&&a===0&&g.step===8;
    const partner=lining?"craft123":b.number>10?"craft"+(b.number-1)+(2+a%4):b.partner+(a%2?2:4);
    const extra=lining||(vote===1&&g.step===8)?partner:supply;
    const pair=exhibit(g.book,a,g.step);
    const title=pair?items[pair[0]].name+" 전시":lining?(g.book===13?"가면 안감 덧대기":"꽃무늬 면지 붙이기"):g.step===2?stop.place+"의 흔적":g.title;
    const story=pair?stop.place+"에 둘 물건을 골라요. 완성한 뒤에도 붓으로 전시품을 바꿀 수 있어요.":
      g.step===2?b.host+"의 도구가 남아 있어요. "+items[local].name+"에 남은 자국을 대조해 봐요.":
      g.step===4?"‘"+stop.place+"’에서 찾은 증거에 표식을 남겨요.":
      lining?(g.book===13?"다온의 꽃무늬 한지로 가면의 해진 안감을 덧대요.":"다온의 꽃무늬 한지를 책 표지 안쪽 면지로 써요."):
      g.step===8?(vote===1?"지난 여정에서 가져온 재료를 꺼냈어요. ":"공방에서 도구를 빌렸어요. ")+items[extra].name+"에 "+items[local].name+" 조각을 맞춰 봐요.":
      "‘"+stop.work[9]+"’에 쓸 "+g.title+" 작업이에요. "+b.host+"의 공방에서 "+items[local].name+"부터 준비해요.";
    const value={...g,title,story,needs:[local,extra]};
    newRecipes.set(key,value);
    return value;
  }
  function slot(item){
    const original=tasks[state.task], active=task(original);
    if(active===original)return item;
    return original.needs[active.needs.indexOf(item)];
  }
  function counter(season,raw){
    const {goals,total}=travel(season,raw);
    return goals+" / "+total;
  }
  function chapterCount(n,raw){
    const p=plan(2,n);
    return p.prefix[Math.min(65,raw-p.start)]+" / "+p.count;
  }
  // Starting in the middle of an old sequence must still allow that exact job.
  function mixParts(season,s,id){
    if(!id||id%10<2)return null;
    const f=Math.floor(id/10);
    if(season===2){
      const a=roadModel.current(s);
      if(roadModel.common(f))return null;
      const channel=Math.max(0,s.looks[a]);
      return [id-1,111+10*((a+channel)%3)+Number(id%10>=4)];
    }
    const t=(season===3?surModel:eveModel).at(s.progress);
    if(t.finished||s.trip||t.kind!=="craft")return null;
    const side=Number(s.dispatch?.[t.city]==="1");
    const helper=f<3 ? t.city+3 : (t.city+t.act+side)%3;
    return [id-1,helper*10+1+Number(id%10>=3)];
  }
  function mix(season,s,id,x,y){
    const pair=mixParts(season,s,id);
    if(!pair||x===y||!pair.includes(s.board[x])||!pair.includes(s.board[y])||s.board[x]===s.board[y])return false;
    s.board[x]=0;
    s.board[y]=id;
    return true;
  }
  function mixLabel(season,s,id,name){
    const pair=mixParts(season,s,id);
    return pair?"교차 합성 · "+pair.map(name).join(" + "):"";
  }
  const addresses=[
    ["상자 속 반쪽 영수증","원본을 맡기기","탁본을 남기기","원본의 접힌 모서리에 상자 번호가 찍혀 있어요.","흑연이 묻지 않은 자리에 다른 주소가 떠올라요."],
    ["두 사람의 소인","항구에 보내기","마을에 보관","뱃전에 묶인 편지에 출항 시각이 적혀 왔어요.","우편함에서 잉크 색만 다른 사본이 나왔어요."],
    ["토마스의 시험 엽서","바닷길로 띄우기","육로로 부치기","소금 자국 속에 누나의 새 일터 이름이 남았어요.","배달원이 적은 길 끝에서 누나의 필체를 알아봤어요."],
    ["누나의 새 주소","이름표 따라가기","인계 기록 읽기","일터가 바뀔 때마다 이름표를 옮겨 달았네요.","서명이 그날그날 다른 주소에서 이어져요."],
    ["한 통의 원본","함께 펼치기","둘만 남겨 두기","둘이 동시에 읽다 같은 단어에서 웃음을 터뜨렸어요.","문이 닫히고 잠시 후 안에서 두 사람의 웃음이 들려요."]
  ];
  const shifts=[
    ["마지막 상영","라니와 영사 교대","관객석에서 신호","라니가 처음으로 객석에서 엔딩을 봤어요.","마지막 관객의 손짓을 보고 영사기를 멈췄어요."],
    ["표 두 장의 자리","옆자리를 비우기","다음 편 예약","빈자리에 당번 모자가 놓였어요.","다음 표엔 출발 시각 대신 두 이름이 나란히 찍혔어요."],
    ["필름 운반 당번","한 통씩 나르기","수레로 함께 옮기기","빈 통을 되돌려 주는 길에 새 손잡이를 찾았어요.","수레에 남은 긴 끈이 두 칸을 이었어요."],
    ["늦은 회신","야간 우편 받기","새벽에 직접 배달","불 꺼진 창구 아래서 동료의 답장을 발견했어요.","첫차 승객이 접은 시간표를 보여 줬어요."],
    ["교대하는 손","반대편에서 잡기","옆에서 함께 잡기","잠시 손을 놓아도 불이 켜져 있네요.","둘이 한 손씩 내자 빈손으로 표를 받을 수 있었어요."],
    ["여섯 시 당번표","별에게 자리 양보","해진과 인계 확인","별이 앉은 자리에서 해진에게 손을 흔들어요.","해진이 이름을 지운 당번표에 새 서명이 생겨요."]
  ];
  function sceneChoice(season,s,city,town){
    const rows=season===3?addresses:shifts;
    const row=rows[Math.floor(city/(season===3?20:25))];
    const [site,second,third]=town.sites;
    const [one,two,three]=town.chain;
    const side=s.dispatch?.[city], prior=s.dispatch?.[city-1];
    const history=season===3?["앞서 보낸 봉투에 새 소인이 찍혔어요.","지난 배달 기록을 겹쳐 볼 수 있어요."]:["앞선 당번의 표를 받았어요.","교대 확인을 마쳤어요."];
    const last=prior==="0"||prior==="1"?history[Number(prior)]:"";
    const variations=season===3?[
      row,
      ["지워진 수취인","영수증 대조","필압 탁본",town.npc+"의 영수증에 두 번째 주소가 찍혀 있어요.",one+" 뒷면에서 지워진 이름이 나왔어요."],
      ["엇갈린 소인","노에미에게 전달","토마스에게 전달","노에미가 "+second+" 풍경의 소인을 알아봤어요.","토마스의 답장에 "+third+" 소인이 찍혀 왔어요."],
      ["증거 봉투","사진을 넣는다","물건을 맡긴다",site+" 사진 속에 사라진 ‘"+three+"’ 모양이 보여요.",town.npc+"의 손에 ‘"+two+"’ 표본을 맡겼어요."],
      ["지도 여백","옛 지명 기록","새 주소 기록","우편 지도를 겹치자 "+site+" 자리에 옛 우체통이 남았어요.","새 배달 도장이 "+third+"에서 찍혔어요."]
    ]:[
      row,
      ["빈 당번 칸","먼저 나선다","마지막에 남는다",town.npc+"에게 첫 상영을 볼 시간이 생겼어요.","마지막 손님이 "+third+" 풍경에 손을 흔들었어요."],
      ["객실의 손잡이","혼자 시험하기","둘이 잡아 보기","‘"+two+"’ 하나로 손잡이 높이를 맞췄어요.","둘이서 ‘"+three+"’의 무게를 반씩 나누었어요."],
      ["멈춘 영사기","필름 잇기","소리로 안내",second+" 풍경 앞에 멈춰 있던 필름이 다시 움직여요.","불이 꺼진 사이 "+town.npc+"의 목소리가 객실을 채워요."],
      ["늦은 승객","승강장 지키기","객실에서 기다리기","마지막 표에 "+site+"의 불빛이 번져요.","옆자리에 ‘"+town.gift+"’ 상자를 안고 누군가 앉았어요."]
    ];
    const special=season===3?[0,9,56,68,80,81,99]:[0,2,9,29,49,125,129,134,139,144,145,146,147,148,149];
    const chosen=variations[special.includes(city)?0:city%5];
    const note=season===3?(city>=40&&city<60?"토마스의 편지 · ":"노에미의 가방 · "):"교대 수첩 · ";
    return {heading:note+chosen[0],labels:chosen.slice(1,3),last,
      result:side==="0"||side==="1"?site+" · "+chosen[3+Number(side)]:""};
  }
  function choose(s,city,i){
    const log=(s.dispatch||"").padEnd(city+1,"-");
    s.dispatch=log.slice(0,city)+i+log.slice(city+1);
  }
  return {plan,follow,section,travel,mansion,joinNext,log,task,slot,prompt,exhibit,style,
    counter,chapterCount,mix,mixLabel,sceneChoice,choose};
})();
