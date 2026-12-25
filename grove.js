"use strict";

const groveStyles={
  4:["표식","물뿌리개","공방 문장"],
  6:["의자","장미 소파","덩굴 벤치"],
  10:["조명","유리등","황동 랜턴"],
  12:["마감","원색","오팔빛"]
};
const potImage=(n,variety)=>"pot"+n+variety;
const seasonNames=["봄","여름","가을","겨울"];
const seasonGoals=[0,3,6,10];
function plantedCount(game=state){
  return groveStories.filter((_,i)=>game["voy"+(51+i)]?.plant>=0).length;
}
function validGrove(game){
  const {pots,season}=game.voy51;
  return Array.isArray(pots)&&pots.length===10&&new Set(pots).size===10&&
    pots.every(n=>Number.isInteger(n)&&atlasRange(n-51,10))&&
    atlasRange(season,4)&&plantedCount(game)>=seasonGoals[season];
}
function groveShelves(from,readonly=false){
  const {pots,season}=state.voy51;
  const cells=pots.map(n=>{
    const s=atlasSave(n),planted=s?.plant>=0,ready=atlasEnd(n);
    const cmd=from?"vswap-"+from+"-"+n:ready?"vseed-"+n:s?"valbum-"+n:nextAtlas(n)?"vinvite-"+n:"";
    const label=planted?atlasBook(n).grove.plants[s.plant]:ready?"심기":s?"진행 중":cmd?"출발":"잠김";
    const art=planted?img(potImage(n,s.plant)):ready?img("craft513"):cmd?icon("right"):icon("lock");
    if(readonly)return `<span class="roof-pot">${art}</span>`;
    return `<button class="roof-pot ${n===from?"lift-pot":""}" ${cmd?'data-action="'+cmd+'"':"disabled"}
      aria-label="${n}장 ${label}">${art}<b>${n}${!from&&ready&&!planted?" 심기":"장"}</b></button>`;
  }).join("");
  return `<div class="roof-shelf roof-${season}">${cells}</div>`;
}
function groveRoof(from=0){
  const n=plantedCount(),season=state.voy51.season;
  const tabs=seasonNames.map((name,i)=>`<button data-action="vseason-${i}" aria-pressed="${i===season}"
    ${seasonGoals[i]>n||from?"disabled":""}>${name}${seasonGoals[i]>n?" · "+seasonGoals[i]+"개":""}</button>`).join("");
  const tip=from?"위치를 바꿀 두 번째 자리를 눌러요.":n===10?"모든 화분이 자랐어요. 계절과 배치를 자유롭게 바꿔 보세요.":"첫 운행 뒤 씨앗을 심어요. 화분을 누르면 품종과 자리를 바꿀 수 있어요.";
  show("atlas-dialog grove-roof","옥상 사계절 정원",
    `<div class="roof-tabs">${tabs}</div>${groveShelves(from)}
    <p aria-live="polite"><b>${n} / 10</b>　${tip}</p>`+
    (!from&&n===10?action("vholiday","2월 30일 · 소풍 가기","line7"):""),
    from?action("vroof","이동 취소","secondary small"):
    action("vscore","소리 수첩","secondary small")+action("goal","현재 목표","primary small"));
}
function groveSeed(n){
  const b=atlasBook(n),s=atlasSave(n),planted=s.plant>=0;
  const varieties=b.grove.plants.map((name,i)=>`<button class="seed-choice" data-action="vplant-${n}-${i}" aria-pressed="${s.plant===i}">
    ${img(potImage(n,i))}<b>${name}</b><small>${s.plant===i?"✓ 심은 품종":planted?"바꿔 심기":"심기"}</small></button>`).join("");
  show("atlas-dialog grove-seed",n+"장 · "+b.label+" 화분",
    `<div class="seed-tag">${img(s.answers[9]?"ride"+n:b.family+6)}${atlasNickname(n)} · ${b.host}의 씨앗</div>
    <div class="seed-pair">${varieties}</div><p>${planted?b.grove.reflection:"꽃을 고르면 옥상과 놀이기구 곁에 함께 피어요. 언제든 비용 없이 다시 심을 수 있어요."}</p>`+
    (planted?action("vreplant-"+n,"화분 자리 바꾸기","line7"):""),
    action("vroof","옥상 정원","secondary small")+action("valbum-"+n,"여행 수첩","primary small"));
}
function grovePicnic(){
  if(plantedCount()!==10)return;
  show("atlas-dialog grove-picnic","2월 30일 · 첫 소풍",
    `<div class="picnic-view">${groveShelves(0,true)}<div>${img("guest51","새봄")}${img("relic601","소풍상")}${img("guest60","단우")}</div></div>
    <p>새봄이가 도시락 보자기를 펴자 꼭 열 송이의 자수가 보여요. 해마다 소풍을 기다리며 한 송이씩 수놓은 거예요.</p>
    <p>“오늘은 뭘 수놓을 거니?”<br>“오늘은요, 선생님이랑 놀 건데요.”</p>
    <p>${seasonNames[state.voy51.season]} 풍경 속에서 두 사람은 해 질 때까지 자리를 뜨지 않았어요.</p>`,
    action("vroof","옥상 정원","secondary small")+action("go-wing604","회전정원","primary small"));
}
function groveAction(cmd,n,i){
  const garden=state.voy51;
  if(cmd==="vroof")return groveRoof();
  if(cmd==="vholiday")return grovePicnic();
  if(cmd==="vseason"){
    if(!atlasRange(n,4)||plantedCount()<seasonGoals[n])return;
    garden.season=n;
  }else{
    const s=atlasSave(n);
    if(!atlasBook(n)?.grove||!s||!atlasEnd(n))return;
    if(cmd==="vseed")return groveSeed(n);
    if(cmd==="vreplant"&&s.plant>=0)return groveRoof(n);
    if(cmd==="vswap"&&s.plant>=0){
      const pots=garden.pots,a=pots.indexOf(n),b=pots.indexOf(i);
      if(a<0||b<0)return;
      [pots[a],pots[b]]=[pots[b],pots[a]];
    }else if(cmd==="vplant"&&atlasRange(i,2)){
      const before=plantedCount();
      s.plant=i;
      const unlocked=seasonGoals.indexOf(plantedCount());
      if(before<plantedCount()&&unlocked>0)garden.season=unlocked;
      save();render();play([392,494,587,784]);
      return groveRoof();
    }else return;
  }
  save();
  play([392,523]);
  groveRoof();
}

// Use the same two predicates for puzzle taps, hints and interrupted saves.
// The repeated junction in the branch path creates a tempting dead end.
function graftLinks(d){
  const [a,b,c,e,f,g]=atlasShuffle(6,d.seed+37),path=[a,b,c,a,e,f,g];
  return atlasShuffle(6,d.seed).map(i=>[path[i],path[i+1]]);
}
function validGraft(d,m){
  const links=graftLinks(d);
  let tip=atlasShuffle(6,d.seed+37)[0];
  for(const i of m){
    if(links[i][0]!==tip)return false;
    tip=links[i][1];
  }
  return new Set(m).size===m.length;
}
function bedLight(d){
  // Always leave one complete permutation of sunny squares.
  const columns=atlasShuffle(4,d.seed);
  return columns.flatMap((col,row)=>{
    const options=atlasShuffle(4,d.seed+73*row).filter(c=>c!==col);
    return [col,...options.slice(0,1+row%2)].map(c=>row*4+c);
  });
}
function validBeds(d,m){
  const sunny=bedLight(d);
  return m.every(i=>sunny.includes(i))&&new Set(m.map(i=>i%4)).size===m.length&&
    new Set(m.map(i=>Math.floor(i/4))).size===m.length;
}
function groveSteps(d,m){
  if(m.length===d.limit)return [];
  for(let i=0;i<d.size;i++){
    const next=m.concat(i);
    if(!trialValid(d,next))continue;
    const tail=groveSteps(d,next);
    if(tail)return [i,...tail];
  }
  return null;
}
function groveHint(d,m){
  const plan=groveSteps(d,m);
  if(!plan)return "이대로는 끝까지 갈 수 없어요. 한 수 전으로 돌아가요.";
  const i=plan[0];
  return d.mode==="beds"?(1+Math.floor(i/4))+"번째 줄 왼쪽에서 "+(i%4+1)+"번째 칸에 심어요.":(i+1)+"번 가지를 이어요.";
}
function grovePuzzle(d,m){
  if(d.mode==="beds"){
    const sunny=bedLight(d);
    const cells=Array.from({length:16},(_,i)=>{
      const shaded=!sunny.includes(i),picked=m.includes(i);
      return `<button class="tile-v" data-action="vmove-${i}" ${shaded?"disabled":""}
        aria-label="${Math.floor(i/4)+1}행 ${1+i%4}열 ${shaded?"그늘":"햇빛"}" aria-pressed="${picked}">${shaded?"":picked?"✿":"☀"}</button>`;
    }).join("");
    return [`<div class="trial-grid-v bed-grid">${cells}</div>`,
      "햇빛이 드는 칸에 꽃 네 송이를 심어요. 가로줄과 세로줄마다 한 송이씩만 놓아요. 다시 누르면 뽑아요."];
  }
  const links=graftLinks(d),start=atlasShuffle(6,d.seed+37)[0];
  const shape=i=>`<span class="bud-${i}">${"◆●▲★♥✿"[i]}</span>`;
  const chain=[start,...m.map(i=>links[i][1])].map(shape).join(" › ");
  const cells=links.map(([a,b],i)=>`<button class="tile-v" data-action="vmove-${i}" ${m.includes(i)?"disabled":""}
    aria-pressed="${m.includes(i)}"><small>${i+1}</small><b>${shape(a)}→${shape(b)}</b></button>`).join("");
  return [`<div class="graft-line">${chain}</div><div class="trial-grid-v graft-grid">${cells}</div>`,
    "끝 무늬와 왼쪽 무늬가 맞는 가지를 이어 여섯 개를 모두 써요. 길이 끊기면 한 수 전으로 돌아가요."];
}

// Each fork has a stable answer so a saved vehicle can resume mid-course.
function groveCue(n,r,k){
  const [x,y,z]=atlasShuffle(3,79*n+43*r+17*k);
  const ask=(cue,labels,answer,tip)=>({cue,labels,answer,tip});
  switch(n){
    case 51:{
      const signs=["뿌리","돌","흙"];
      return ask("왼쪽부터　"+[x,y,z].map(i=>signs[i]).join(" · "),["왼쪽","가운데","오른쪽"],[x,y,z].indexOf(2),"부드러운 흙 쪽으로만 굴을 파요.");
    }
    case 52:{
      const height=1+r+k;
      return ask("수면 "+height+"　목표 "+(height+2*(x+1)),["한 번","두 번","세 번"],x,"누를 때마다 두 칸씩 높이 뛰어요.");
    }
    case 53:{
      const flowers=["꽃","잎","열매"],side=(k+r)%2;
      return ask((side?"뒷면":"앞면")+"　"+flowers[x]+" → "+flowers[y]+" → "+flowers[z],flowers,side?x:z,"앞면은 왼쪽부터, 뒷면은 오른쪽부터 읽고 마지막 그림을 찾아요.");
    }
    case 54:{
      const turn=["왼쪽","직진","오른쪽"],mirror=(r+k)%2;
      return ask((mirror?"마주 보는":"나란히 선")+" 벌 · "+turn[x],turn,mirror?2-x:x,"마주 보는 벌의 춤은 좌우를 바꾸고 나란히 서면 그대로 따라가요.");
    }
    case 55:{
      const jars=[x,y,z].map(i=>i+3+r+k);
      return ask(jars.join(" · ")+" 알",["왼쪽","가운데","오른쪽"],jars.indexOf(3+r+k),"열매가 가장 적게 실린 바구니를 골라요.");
    }
    case 56:{
      const hour=9+(r+k)%4,add=x+1;
      return ask(hour+"시에서 "+add+"시간 뒤",[1,2,3].map(i=>((hour+i-1)%12+1)+"시"),x,"한 시간마다 시곗바늘을 한 칸 돌려요. 열두 시 다음은 한 시예요.");
    }
    case 57:{
      const colors=["노랑","주황","빨강"];
      return ask([x,y,z,x,y].map(i=>colors[i]).join(" · ")+" · □",colors,z,"세 가지 색이 같은 순서로 반복돼요.");
    }
    case 58:{
      const cost=3+k+r;
      return ask("밤 "+cost+"닢　낸 돈 "+(cost+x+1)+"닢",["한 닢","두 닢","세 닢"],x,"밤값을 치르고 돌려받을 동전 수를 골라요.");
    }
    case 59:{
      const tile=["나무","얼음","눈"],track=[x,y,z],target=(r+k)%3;
      return ask(["감속","가속","멈춤"][target]+"　"+track.map(i=>tile[i]).join(" · "),["왼쪽","가운데","오른쪽"],track.indexOf(target),"나무는 느리게, 얼음은 빠르게, 눈은 멈춰요.");
    }
    case 60:{
      const j=(r*4+k)%10,person=groveStories[j];
      return ask(person.host+"의 놀이기구",[x,y,z].map(i=>groveStories[(j+i)%10].ride),[x,y,z].indexOf(0),
        person.label+"에서 만난 "+person.trade+"의 첫 운행을 떠올려요.");
    }
  }
}
