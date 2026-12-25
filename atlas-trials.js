"use strict";

// All puzzles are deterministic. Only the player's moves are saved.
const atlasTrials=[
  ["picture","repeat","balance","stars"],
  ["repeat","stars","balance","picture"],
  ["path","balance","stars","pairs"],
  ["stars","picture","balance","repeat"],
  ["path","balance","pairs","stars"],
  ["pairs","picture","repeat","balance"],
  ["repeat","pairs","path","stars"],
  ["path","pairs","repeat","balance"],
  ["picture","balance","repeat","path"],
  ["stars","path","picture","repeat"],
  ["stars","order","path","pairs"]
];
const atlasRange=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
const atlasEqual=(a,b)=>a.length===b.length && a.every((v,i)=>v===b[i]);
function atlasShuffle(size,seed) {
  const a=Array.from({length:size},(_,i)=>i);
  for(let i=size-1;i>0;i--) {
    seed=(seed*9301+49297)%233280;
    const j=Math.floor(seed/233280*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function trialSpec(n,a) {
  const mode=atlasBook(n).stops[a].trial??atlasTrials[n-10][a],seed=31*n+13*a;
  const mix=atlasShuffle(9,seed),seq=mix.slice(0,4);
  const types={
    mirror:[9,4],wind:[4,5],mold:[6,3],lights:[8,3],
    picture:[4,4],repeat:[4,6],balance:[3,5],stars:[9,9],
    path:[9,9],pairs:[8,8],order:[5,5],weave:[6,6],measure:[6,3],rail:[4,10],stamp:[6,3],duet:[4,6],tide:[5,5],graft:[6,6],beds:[16,4]
  };
  const [size,limit]=types[mode];
  const target=mode==="rail"?atlasShuffle(5,seed):mode==="stamp"?[]:mode==="weave"||mode==="measure"?atlasShuffle(6,seed).slice(0,3):mode==="stars"?mix.slice(0,4+a%3):mode==="repeat"?
    mix.slice(0,6).map((v,i)=>(i+v)%4):mode==="order"?atlasShuffle(5,seed):
    mode==="pairs"?atlasShuffle(8,seed).map(x=>x%4):seq.map(x=>1+x%3);
  if(mode==="rail"&&target.every((v,i)=>v===i))target.reverse();
  return {n,a,seed,mode,size,limit,target};
}
const pathSolutions=[
  [0,1,2,5,4,3,6,7,8],[0,3,6,7,4,1,2,5,8],
  [0,1,4,3,6,7,8],[0,3,4,1,2,5,8],[0,1,2,5,8],[0,3,6,7,8]
];
function trailRoute(d) {return pathSolutions[d.seed%pathSolutions.length];}
function countBeats(moves) {return moves.reduce((v,i)=>v+[3,5,-2][i],0);}
function heatGoal(d) {return [10,12,14,16,18][d.seed%5];}
function nearTile(x,y) {return Math.abs(Math.floor(x/3)-Math.floor(y/3))+Math.abs(x%3-y%3)===1;}
function trialValid(d,m) {
  if(!Array.isArray(m)||m.length>d.limit||!m.every(v=>atlasRange(v,d.size))) return false;
  switch (d.mode) {
    case "wind":return m.every((v,i)=>v===gateSolution(d)[i]);
    case "mirror":case "mold":case "lights":return new Set(m).size===m.length;
    case "graft":return validGraft(d,m);
    case "beds":return validBeds(d,m);
    case "duet":return m.every((x,i)=>x===duetNotes(d)[i]);
    case "tide":return new Set(m).size===m.length;
    case "rail":return !!postCars(d,m);
    case "picture": return m.length===4;
    case "stamp": case "weave": case "measure": case "stars": case "order": return new Set(m).size===m.length;
    case "pairs": return new Set(m).size===m.length && m.every((x,i)=>!(i%2)||d.target[x]===d.target[m[i-1]]);
    case "balance": return m.every((_,i)=>atlasRange(countBeats(m.slice(0,i+1)),21));
    case "repeat": return m.every((x,i)=>x===d.target[i]);
    case "path": return new Set(m).size===m.length && m.every((x,i)=>i?nearTile(x,m[i-1]):x===0);
  }
}
function trialSolved(d,m) {
  switch (d.mode) {
    case "mirror":case "mold":case "lights":return gateSolved(d,m);
    case "tide":return tideHeights(d,m).every(v=>v===0);
    case "rail":return postSwap(postCars(d,m))<0;
    case "stamp":return m.length===3&&postInk(d,m)===511;
    case "weave":return innCloth(d.target)===innCloth(m);
    case "measure":return m.length===3&&innWeight(d,m)===innWeight(d,d.target);
    case "stars": return d.target.length===m.length && m.every(x=>d.target.includes(x));
    case "picture": return m.every(x=>!x);
    case "balance": return m.length===5 && countBeats(m)===heatGoal(d);
    case "order": return m.length===5&&m.every((x,i)=>d.target[x]===i);
    case "path": return atlasEqual(m,trailRoute(d));
    default:return m.length===d.limit;
  }
}
const trialStart=d=>d.mode==="picture"?d.target.slice():[];
function heatHint(d,m) {
  if(m.length===5) return trialSolved(d,m)?[]:null;
  for(const i of [1,0,2]){
    const next=[...m,i];
    if(!trialValid(d,next)) continue;
    const solution=heatHint(d,next);
    if(solution) return [i,...solution];
  }
  return null;
}
function trialAdvice(d,m) {
  const back="한 수 전으로 돌아가 보세요.";
  switch(d.mode) {
    case "picture":return (m.findIndex(Boolean)+1)+"번 조각을 돌려요. 금빛 점이 위를 향하게 해요.";
    case "balance":{
      const step=heatHint(d,m);
      return step?"다음 변화는 "+["+3","+5","−2"][step[0]]+"예요.":back;
    }
    case "path":{
      const p=trailRoute(d);
      return m.some((v,i)=>v!==p[i])?back:"왼쪽 위부터 세어 "+(p[m.length]+1)+"번 칸을 눌러요.";
    }
    case "repeat":return "다음은 "+["도","미","솔","시"][d.target[m.length]]+"예요.";
    case "pairs":{
      const x=m.length%2?m.at(-1):d.target.findIndex((_,i)=>!m.includes(i));
      const y=d.target.findIndex((v,i)=>i!==x&&v===d.target[x]);
      return (x+1)+"번과 "+(y+1)+"번은 한 쌍이에요.";
    }
    case "order":return m.some((v,i)=>d.target[v]!==i)?back:"다음은 "+(d.target.indexOf(m.length)+1)+"번 그림이에요.";
    case "mirror":case "wind":case "mold":case "lights":return gateHint(d,m);
    case "graft":case "beds":return groveHint(d,m);
    case "duet":case "tide":return coastHint(d,m);
    case "stamp":case "rail":return postHint(d,m);
    case "weave":case "measure":return innHint(d,m);
    case "stars":return (d.target.find(x=>!m.includes(x))??m.find(x=>!d.target.includes(x)))+1+"번 칸을 바꿔요.";
  }
}
function trialPanel(note="",miss=-1) {
  const g=atlasNow(),s=atlasSave(g.book),d=trialSpec(g.book,g.act),m=s.moves[g.act];
  const win=trialSolved(d,m),t=d.target;
  let body="",rule="",cols=3;
  const tile=(i,content,on,cls="")=>`<button class="tile-v ${cls}" aria-label="${i+1}번" data-action="vmove-${i}" aria-pressed="${!!on}">${content}</button>`;
  const grid=(num,cell)=>`<div class="trial-grid-v ${d.mode}-v" style="--cols:${cols}">${Array.from({length:num},(_,i)=>cell(i)).join("")}</div>`;
  if(atlasBook(d.n).gate&&gateModes.includes(d.mode)){
    cols=d.mode==="wind"?2:d.mode==="lights"?4:3;
    [body,rule]=gatePuzzle(d,m,grid,tile);
  }else if(d.mode==="picture"){
    cols=2;rule="그림을 눌러 돌려요. 각 조각의 금빛 점을 위로 맞춰요.";
    body=grid(4,i=>tile(i,`<i style="background-image:url(assets/${g.room}.webp);background-position:${i%2*100}% ${Math.floor(i/2)*100}%;transform:rotate(${90*m[i]}deg)"></i>`,!m[i]));
  } else if(d.mode==="graft"||d.mode==="beds"){
    [body,rule]=grovePuzzle(d,m);
  } else if(d.mode==="duet"||d.mode==="tide"){
    [body,rule]=coastPuzzle(d,m,tile);
  } else if(d.mode==="stamp"||d.mode==="rail"){
    [body,rule]=postTrial(d,m,tile);
  } else if(d.mode==="weave"||d.mode==="measure"){
    [body,rule]=innPuzzle(d,m,tile);
  } else if(d.mode==="stars"){
    rule="누른 별과 위아래, 양옆이 함께 뒤집혀요. 아홉 별을 모두 켜요.";
    body=grid(9,i=>{
      const on=([...m,...t].filter(x=>x===i||nearTile(i,x)).length%2)===0;
      return tile(i,on?"★":"☆",on);
    });
  } else if(d.mode==="balance"){
    rule="눈금 0~20 안에서 다섯 번 눌러 "+heatGoal(d)+"에 맞춰요.";
    body=`<div class="v-meter">${img("craft"+g.book+4)}<b>${countBeats(m)} / ${heatGoal(d)}</b><progress max="20" value="${countBeats(m)}"></progress></div>`+
      `<p>${Array.from({length:5},(_,i)=>["+3","+5","−2"][m[i]]??"○").join("　")}</p>`+grid(3,i=>tile(i,["+3","+5","−2"][i]));
  } else if(d.mode==="repeat"){
    cols=4;rule="악보를 왼쪽부터 연주해요. 같은 음이 다시 나올 수도 있어요.";
    const names=["도","미","솔","시"];
    body=`<div class="v-notes">${t.map((v,i)=>`<b class="${m.length>i?"sung":""}">${names[v]}</b>`).join("")}</div>`+
      grid(4,i=>tile(i,names[i],m.at(-1)===i))+action("vlisten","한 번 듣기","line7");
  } else if(d.mode==="pairs"){
    cols=4;rule="같은 그림을 두 개씩 찾아요. 숫자는 카드 위치예요.";
    body=grid(8,i=>tile(i,m.includes(i)||miss===i?img("craft"+g.book+(t[i]+1)):i+1,m.includes(i)));
  } else if(d.mode==="path"){
    const path=trailRoute(d);
    rule="왼쪽 위부터 오른쪽 아래까지 금빛 길을 따라 한 칸씩 이어요.";
    body=grid(9,i=>{
      const j=path.indexOf(i),next=path[j+1];
      const arrow=({1:"→",3:"↓","-1":"←","-3":"↑"})[next-i];
      return tile(i,m.includes(i)?m.indexOf(i)+1:j<0?"·":arrow||"⚑",m.includes(i));
    });
  } else {
    rule=d.n===60?"씨앗고부터 과수원까지, 51~55장에서 만난 다섯 사람을 순서대로 골라요.":d.n===50?"소라문에서 전파항까지 41장부터 만난 다섯 사람을 순서대로 골라요.":d.n===40?"소포역에서 수정굴까지, 31장부터 만난 다섯 사람을 순서대로 골라요.":d.n===30?"동관에서 처음 만난 다섯 손님을 21장부터 순서대로 골라요.":"사막역에서 과자마을까지, 만났던 순서대로 다섯 사람을 골라요.";
    body=grid(5,i=>tile(i,m.includes(i)?m.indexOf(i)+1:img("guest"+((d.n===60?51:d.n===50?41:d.n===40?31:d.n===30?21:10)+t[i])),m.includes(i)));
  }
  show("atlas-dialog trial-v",g.title,body+`<p aria-live="polite">${win?"완성했어요. 다음 장소가 열려요.":note||rule}</p>`,
    win?action("vpass","다음 막으로"):action("vhint","힌트","secondary small")+(d.mode==="picture"?"":action("vundo","한 수 전","secondary small"))+action("vreset","다시 풀기","secondary small"));
}
function trialMove(cmd,i) {
  const g=atlasNow();
  if(g?.kind!=="trial"||g.act===4||!currentDialog.includes("trial-v")) return;
  const s=atlasSave(g.book),d=trialSpec(g.book,g.act),m=s.moves[g.act];
  if(trialSolved(d,m)) {
    if(cmd==="vpass") complete();
    return;
  }
  if(cmd==="vhint") return trialPanel(trialAdvice(d,m));
  if(cmd==="vlisten") return play(d.target.map(i=>[262,330,392,494][i]),.6,.32);
  let next=m.slice(),note="",miss=-1;
  if(cmd==="vreset") next=trialStart(d);
  else if(cmd==="vundo") {
    if(d.mode==="picture") next=trialStart(d);
    else if(d.mode==="pairs"&&m.length%2===0) next.splice(-2);
    else next.pop();
  } else if(cmd==="vmove"&&atlasRange(i,d.size)){
    if(d.mode==="picture") next[i]=(m[i]+1)%4;
    else if(["stars","weave","measure","stamp","tide","beds","mirror","mold","lights"].includes(d.mode)&&m.includes(i)) next.splice(m.indexOf(i),1);
    else if(d.mode==="pairs"&&m.includes(i)) return;
    else next.push(i);
    if(!trialValid(d,next)){
      if(d.mode==="pairs"){
        miss=i;next=m.slice(0,-1);
        note=(m.at(-1)+1)+"번과 다른 그림이에요. 다시 한 쌍을 골라요.";
      }else return trialPanel(({wind:"화살표를 바람만큼 돌려 봐요.",mold:"추 하나를 내려놓고 바꿔 보세요.",mirror:"빛이 든 칸을 다시 누르면 지워져요.",lights:"고리를 눌러 선택을 취소해요.",beds:"햇빛이 드는 빈 줄과 빈 열을 골라요.",graft:"앞가지의 끝과 같은 무늬로 이어요. 막히면 한 수 전으로 가요.",rail:"왼쪽 번호가 더 큰 두 칸을 찾아요.",stamp:"붙인 우표를 한 번 더 눌러 떼고 다른 무늬를 골라요.",measure:"선택한 추를 한 번 더 눌러 빼고 다른 추를 올려요.",balance:"눈금이나 횟수를 벗어났어요. 한 수 전으로 돌아가요.",path:"바로 옆의 빈칸을 골라요.",order:"이미 고른 사람이에요."})[d.mode]||"다음 음을 다시 확인해요.");
    }
  } else return;
  s.moves[g.act]=next;
  save();drawBoard();
  const pitch = d.mode==="duet" ? coastHz[i] : d.mode==="repeat" ? [262,330,392,494][i] : null;
  play(pitch ? [pitch] : trialSolved(d,next) ? [392,494,587,784] : [392],.32,.12);
  trialPanel(note,miss);
}

// Each route has five stations. The correct control follows from the visible
// conditions, never from a timer. Closing the dialog preserves that station.
const rideSongs=[
  ["모래 언덕 위에 동생의 이름을 크게 썼어요.","우물 속에 두 사람이 나란히 손을 흔들어요.","양탄자에 내일의 날짜를 새겼어요."],
  ["산양이 길을 내주고 객실에 슬쩍 탔어요.","구름 위로 우편 자루가 가볍게 떠올라요.","산 정상에서 우체국 창 두 개가 동시에 열려요."],
  ["댓잎이 종이학 뒤에 줄지어 날아요.","접어 둔 소원이 물살을 거슬러 집으로 향해요.","다온과 아버지가 둥근 밥상에 앉아요."],
  ["가면을 벗은 리오가 종을 쳐요.","고양이가 뱃전에 앞발을 올려 거울을 들여다봐요.","첫 불꽃 때 무도회 손님들이 모두 야옹거렸어요."],
  ["마을을 한 바퀴 돌아도 계피 냄새가 남아요.","크림에 찍힌 다섯 손가락은 할머니 것이에요.","폭포 뒤에는 어제의 반죽이 자라고 있어요."],
  ["비를 피하던 수달이 버섯 밖으로 나와요.","작은 꼬리 세 개가 나란히 물살을 갈라요.","물안개 속에서 새 숲이 자랄 언덕을 찾았어요."],
  ["광차가 지나간 자리에 유리 모래가 반짝여요.","동굴 양쪽에서 두 아이가 동시에 웃어요.","다리 끝에서 두 사람이 빨간 돌을 바꿔 가져요."],
  ["수련이 조개 그네를 살며시 밀어 올려요.","바다가 마레의 음을 이어서 노래해요.","할머니의 마지막 진주가 저절로 목걸이에 끼워져요."],
  ["용과 아이들이 꽃밭 위로 날아올라요.","성벽을 반으로 접자 길고 넓은 식탁이 돼요.","에다가 새 종이를 강가에 펼쳐요."],
  ["얼음 위 두 줄의 썰매 자국이 만나 한 줄이 돼요.","혜성의 꼬리에 이든이 보낸 신호가 비쳐요.","어머니와 소년이 한 이불을 덮고 극광을 봐요."],
  ["찻잔을 타던 첫 손님들이 장미를 던져요.","오리배들이 저마다 한 손님씩 태우고 따라와요.","열두 번 종이 울리자 저택의 모든 창이 열려요."]
];
function rideCue(n,r,k) {
  if(atlasBook(n).gate) return gateCue(n,r,k);
  if(atlasBook(n).grove) return groveCue(n,r,k);
  if(atlasBook(n).coast) return coastCue(n,r,k);
  if(atlasBook(n).post) return postCue(n,r,k);
  if(atlasBook(n).inn) return innCue(n,r,k);
  const z=(n*7+r*11+k*13+k*r*2)%31;
  const x=z%3,y=(z+k+1)%3;
  const make=(cue,labels,answer,tip)=>({cue,labels,answer,tip});
  const sign=v=>v>0?"+"+v:String(v);
  switch(n) {
    case 10:{
      const wind=y-1,target=3+wind+(x-1)*2;
      return make("고도 3　바람 "+sign(wind)+"　목표 "+target,["하강 −2","유지","상승 +2"],x,"고도에 바람을 먼저 더하고 목표까지 움직여요.");
    }
    case 11:{
      const load=[2,4,6][x],mass=10-load;
      return make("승객 "+mass+"칸　허용 10칸",["짐 2칸","짐 4칸","짐 6칸"],x,"객실 무게가 딱 10칸이 되도록 짐을 실어요.");
    }
    case 12:{
      const a=["↙","↑","↘"],mirror=(k+r)%2;
      return make((mirror?"물에 비친 그림자":"실제 날개")+"　"+a[x],["↙ 왼쪽","↑ 직진","↘ 오른쪽"],mirror?2-x:x,"물에 비친 그림자는 좌우가 바뀌었어요. 실제 날개 방향을 골라요.");
    }
    case 13:{
      const pattern=["왼발","모아","오른발"],start=(r+1)%3;
      return make("♪ "+pattern[(start+k)%3]+"  ·  "+pattern[(start+k+1)%3]+"  ·  ?",pattern,(start+k+2)%3,"왼발 → 모아 → 오른발 순으로 반복해요. 다음 박자를 골라요.");
    }
    case 14:{
      const fruit=["딸기","레몬","민트"];
      return make(fruit[y]+"에서 "+fruit[(y+x+1)%3]+"까지",["1칸","2칸","3칸"],x,"딸기 → 레몬 → 민트 순으로 한 바퀴 돌아요. 몇 칸을 돌까요?");
    }
    case 15:{
      const banks=["왼쪽","가운데","오른쪽"];
      return make("바위　"+banks.filter((_,i)=>i!==x).join(" · "),banks,x,"바위가 없는 물길로 노를 저어요.");
    }
    case 16:{
      const speed=4+x;
      return make("속도 "+speed+"　내리막 +"+y+"　목표 "+(speed+y-x*2),["그대로","감속 2","감속 4"],x,"경사만큼 빨라진 뒤의 속도에서 브레이크로 줄여요.");
    }
    case 17:{
      const chord=["도","미","솔"];
      return make("화음　"+chord[(x+1)%3]+" + "+chord[(x+2)%3]+" + ?",chord,x,"세 음이 겹치도록 빠진 현을 뜯어요.");
    }
    case 18:{
      const p=[["용","날개","성벽"],["아이","장갑","성문"],["바람","잉크","종이"]][r];
      return make(p.map((v,i)=>i===x?"___":v).join("  ·  "),[p[1],p[2],p[0]],(x+2)%3,"원래 문장을 되찾아요. "+p.join(" → "));
    }
    case 19:{
      const rays=["빨강","초록","파랑"];
      return make(rays[(x+1)%3]+" + ? = "+["노랑","청록","자홍"][x],rays,x,"빛을 섞어요. 빨강+초록은 노랑, 초록+파랑은 청록, 파랑+빨강은 자홍이에요.");
    }
    case 20:{
      const list=atlasShuffle(10,k+29*r+17).slice(0,3).map(i=>atlasBooks[i]);
      return make(list[x].ride+"의 주인공은?",list.map(b=>b.host),x,"저택에 초대한 손님을 찾아요. "+list[x].label+"에서 만났어요.");
    }
  }
}
function atlasDepart(n) {
  const b=atlasBook(n),s=atlasSave(n);
  if(!s||!done(atlasKey(n,64))) return;
  if(s.run) return atlasRide(n);
  show("atlas-dialog",b.ride,`<p>다섯 구간을 지나 기념패를 받아요. 한 코스를 마치면 ${n}장이 완성돼요.</p>`+
    b.routes.map((name,i)=>action("vride-"+n+"-"+i,`<span>${name}</span><b>${s.routes.includes(i)?"✓ 완주":"출발 ›"}</b>`,"route7 wing-v course"+n+i)).join(""),
    action("valbum-"+n,"기념패 보기","secondary small"));
}
function atlasRide(n,note="",moved=false) {
  const b=atlasBook(n),s=atlasSave(n),r=s.run;
  if(!r) return;
  const k=r.steps.length,arrived=k===5,route=r.route;
  const points=[14,28,43,57,72,86];
  const cue=arrived?null:rideCue(n,route,k);
  const track=b.extra?innTrack(n,route,k,moved):`<div class="ride-v ${"course"+n+route}">
    <div class="ride-track-v">${points.map((p,i)=>`<i style="left:${p}%" class="${i<=k?"visited":""}"></i>`).join("")}</div>
    <div class="vehicle-v ${moved?"rolling":""}" style="left:${points[k]}%;--from:${k===0?0:(points[k-1]-points[k])*3}%">${img("ride"+n)}</div>
    </div>`;
  const content=arrived?`<p>${(b.extra?.songs??rideSongs[n-10])[route]}</p>`:
    `<p class="ride-cue-v">${cue.cue}</p><div class="controls-v">${cue.labels.map((v,i)=>action("vdrive-"+n+"-"+i,v,"small primary")).join("")}</div><p aria-live="polite">${note||cue.tip}</p>`;
  show("atlas-dialog drive-v",b.routes[route]+"　"+k+" / 5",track+content,
    arrived?action("vland-"+n,"기념패 받기"):action("vpark-"+n,"코스 변경","secondary small")+action("vhelp-"+n,"길 안내","secondary small"));
}
function driveAtlas(cmd,n,i) {
  const s=atlasSave(n);
  if(!s||!done(atlasKey(n,64))) return;
  if(cmd==="vride"&&!s.run&&atlasRange(i,3)) {
    s.run={route:i,steps:[]};
    save();objective();return atlasRide(n);
  }
  const r=s.run;
  if(!r) return;
  if(cmd==="vpark"){
    return show("atlas-dialog","출발지로 돌아갈까요?","<p>이번 운행만 처음부터 다시 시작해요. 모은 기념패는 그대로예요.</p>",
      action("vdepart-"+n,"계속 타기","secondary small")+action("vchange-"+n,"코스 선택","primary small"));
  }
  if(cmd==="vchange"){s.run=null;save();objective();return atlasDepart(n);}
  if(r.steps.length===5){
    if(cmd!=="vland") return;
    if(!s.routes.includes(r.route)) s.routes.push(r.route);
    s.run=null;
    if(!done(atlasKey(n,65))&&state.task===atlasKey(n,65)) return complete();
    save();render();return atlasAlbum(n);
  }
  const d=rideCue(n,r.route,r.steps.length);
  if(cmd==="vhelp") return atlasRide(n,"‘"+d.labels[d.answer]+"’ 버튼을 눌러요.");
  if(cmd!=="vdrive") return;
  if(i!==d.answer) return atlasRide(n,"잠깐 멈췄어요. "+d.tip);
  r.steps.push(i);save();play([330+i*55,494+i*55],.26,.13);
  atlasRide(n,"",true);
}
