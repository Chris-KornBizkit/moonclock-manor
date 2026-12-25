"use strict";

// A book owns its drawer and save record. Task IDs never depend on translated text.
const atlasKey=(n,i)=>"v"+n+"_"+i;
const wingId=(n,a)=>"wing"+n+a;
const atlasBook=n=>atlasBooks[n-10];
const atlasRoom={},atlasTasks={},atlasItems={},atlasChapters=[],atlasFamilies=[];
const partners=["optic","rope","silk","glass","petal","cedar","steel","score","type","astro","steam"];
const atlasFigures=[
  ["counter9","relic100","kiln8","relic101"],
  ["lamppost9","relic110","relic111","lilybell8"],
  ["vine3","relic120","wheel9","relic121"],
  ["counter9","relic130","jig","relic131"],
  ["benchred9","kiln8","relic140","relic141"],
  ["relic150","spool8","toolbox","relic151"],
  ["railbox","relic160","forge9","relic161"],
  ["gardenrose8","relic170","relic171","seal5"],
  ["wheel9","relic180","chisels","relic181"],
  ["lantern9","relic190","optic4","relic191"],
  ["chair","globe9","relic200","relic201"]
];
// Per-location parts for the fourth, seventh and ninth repairs, then the
// optional commission. A local level is written as @ plus its number.
const wingRecipes=[
  ["brass3 type3 steel4 parcel4","gear3 parcel4 brass4 steam3","steel3 @4 steam4 brass3","seal4 optic3 seal4 rope3","seal3 optic4 brass4 parcel4"],
  ["rope3 wood3 brass4 petal4","brass3 type3 steel3 parcel3","steel3 seal4 @4 cloth3","rope4 score4 brass4 silk3","carve3 rope4 steam4 sail3"],
  ["seal3 cedar3 steel3 wood3","glass3 steel3 brass3 silk3","cedar3 brass3 seal4 gear3","glass3 silk3 steel4 cloth3","@4 rope4 brass4 wood4"],
  ["parcel3 rope3 steel4 sail3","glass3 wood4 brass4 @3","cedar3 rope4 brass4 cedar3","petal4 score3 steel4 petal5","@4 seal4 score4 parcel4"],
  ["glass3 brass3 steel4 parcel4","cedar3 steam3 seal4 brass3","brass3 steel3 wood4 silk3","glass3 rope4 score4 sail3","@4 seal4 steam4 cloth3"],
  ["cedar3 wood3 brass4 wood3","silk3 steel3 brass4 silk3","cedar3 rope4 cedar4 cloth3","parcel3 seal4 steel4 sail3","carve4 seal4 steam4 cloth3"],
  ["cedar3 steel4 seal4 optic3","type3 seal3 wood4 parcel3","steel4 steam3 seal4 rope3","brass3 rope4 wood4 silk3","steel4 seal4 steam4 glass3"],
  ["rope3 seal3 astro4 cedar3","glass3 brass3 optic4 @3","score3 brass3 wood4 score4","cedar3 seal4 steel4 @4","carve4 steam4 score4 silk3"],
  ["cedar3 seal3 sail4 parcel3","glass3 steel3 brass4 silk3","cloth3 rope4 steam4 cloth3","parcel3 silk3 score4 type3","sail4 steel4 brass4 @5"],
  ["seal3 rope3 brass4 cloth3","cedar3 glass3 astro4 parcel3","glass3 seal4 steam4 seal3","parcel3 rope4 astro4 cloth3","carve4 steel4 seal4 steam3"],
  ["parcel5 rope4 steel4 cloth3","parcel4 silk3 brass4 parcel5","steel3 astro4 steam5 brass4","glass3 brass4 score4 cedar3","@5 steam4 astro5 optic4"]
];

// Each repair has a primary part and a finishing material. The local craft
// advances as the passenger learns to use their new workshop.
function atlasParts(n,a,j) {
  const b=atlasBook(n),own=b.family,other=b.partner;
  const [detail,fixture,shaft]=b.stops[a].materials;
  const local=own+Math.min(5,3+Math.floor(a/2));
  const set=[
    ["wood"+(a?4:3),"gear3"],
    ["cloth3",a%2?"silk3":"sail3"],
    ["brass3",own+3],
    [a===4?"brass4":"wood3",detail],
    ["wood4","cloth3"],
    [local,other+3],
    [fixture,"gear3"],
    [a===3?"petal5":"optic4","glass3"],
    ["gear4",shaft],
    [own+[4,5,6,5,6][a],a===4?"steam5":"gear3"]
  ];
  if(b.inn) {
    const theme=[["vine3","petal4"],["seal3","glass3"],["score3","brass4"],["steel3","vine4"],
      ["silk3","score4"],["seal3","optic4"],["astro3","astro4"],["carve3","brass4"],
      ["silk3","sail4"],["parcel3","petal5"]][n-21];
    set[1]=["cloth3",a%2?theme[0]:"sail3"];
    set[4]=[a===1||a===3?"wood4":"wood3",a===4?"silk4":"cloth3"];
    set[7]=[a===3?"petal5":"optic4",a===4?theme[1]:"glass3"];
    set[9]=[own+[4,5,6,5,6][a],a===4?"steam5":a===1?theme[1]:"gear3"];
  }
  if(b.post||b.coast||b.grove||b.gate) {
    // Previous stops supply the next chapter, with no dependency on optional deliveries.
    const previous=n===31?"parcel":"craft"+(n-1);
    set[1]=["cloth3",a===0?previous+3:a===2?"silk3":"sail3"];
    set[4]=[a%2?"wood4":"wood3",a===4?"silk4":"cloth3"];
    set[6]=[fixture,a===3?previous+4:"gear3"];
    set[7]=[a===4?"petal5":"optic4",a===1&&other!=="glass"?other+4:"glass3"];
    set[9]=[own+[4,5,6,5,6][a],a===4?"steam5":a===2?previous+4:"gear3"];
  }
  if(b.gate){
    if(a===1)set[1]=["cloth3",other+3];
    if(a===3)set[7]=["petal5",own+4];
    if(a===4)set[9]=[own+6,b.gate.drive];
  }
  if(b.grove) {
    // Bring a piece of the previous ride up the tree. No optional harvests required.
    if(a===1) set[1]=["cloth3",other+3];
    if(a===2) set[4]=["wood4","vine3"];
    if(a===3) set[7]=["petal5",own+4];
    if(a===4) set[9]=[own+6,b.grove.drive];
  }
  if(a===2) set[2]=["brass3",own+4];
  if(set[j][0]===set[j][1]) set[j][0]="brass3";
  return set[j];
}
const atlasStyles={
  4:["표식","별","초승달"],
  6:["의자","자주","청록"],
  10:["조명","호박빛","비취빛"],
  12:["마감","원색","오팔빛"]
};
function registerAtlasBook(b) {
  const n=b.number,store="voy"+n,family="craft"+n;
  b.store=store;
  b.family=family;
  b.extra=b.gate??b.grove??b.coast??b.post??b.inn;
  b.partner=b.extra?.partner??partners[n-10];
  b.tasks={};
  atlasFamilies.push({id:family,source:b.shop,items:b.chain,icon:family+6,needs:atlasKey(n,2)});
  atlasChapters.push({title:b.title,tasks:b.tasks,drawer:store,label:b.label,sources:[family,b.partner,"wood","gear"],store});
  atlasItems["guest"+n]={name:b.host};
  atlasItems["ride"+n]={name:b.ride};
  b.stops.forEach((s,a)=>{
    const room=wingId(n,a);
    atlasRoom[room]={n,a,place:s.place};
    s.figure=a===4?"ride"+n:s.figure??atlasFigures[n-10][a];
    s.materials=(s.parts??wingRecipes[n-10][a]).replaceAll("@",family).split(" ");
    s.gift=s.materials[3];
    for(let step=1;step<=13;step++) {
      const i=a*13+step,slot=step>7?step-3:step-2;
      const kind=step===1||step===7?"talk":step===13?"trial":"craft";
      const title=step===1?s.heading:step===7?s.place+"의 단서":step===13?s.challenge:s.work[slot];
      const story=step===1?s.opening:step===7?s.discovery:step===13?s.challenge:
        [s.place+"의 바닥부터 손봐요. "+(a?"다음 작업을 할 발판이 생겨요.":b.shop+"에서 "+b.chain[0]+"부터 합칠 수 있게 돼요."),
         b.extra?"‘"+s.work[1]+"’에 맞춰 재단해요. 다음에는 "+b.chain[2]+"에 표식을 새겨요.":"바람이 드는 틈을 막고 부드러운 천을 덧대요.",
         b.chain[2]+"에 문양을 새겨요. 선택한 표식이 "+s.place+"에 남아요.",
         b.extra?"이 작업을 마치면 ‘"+s.favor+"’ 의뢰도 받을 수 있어요.":"작은 부품을 손이 닿는 높이에 달아요. 주민의 부탁도 확인해 보세요.",
         "잠시 머물 수 있는 자리를 꾸며요. 붓으로 언제든 다시 바꿀 수 있어요.",
         "현지에서 만든 "+b.chain[Number(atlasParts(n,a,slot)[0].slice(-1))-1]+"에 정교한 장식을 더해요.",
         "움직이는 부분이 걸리지 않게 조정해요.",
         "어두워져도 이곳을 찾을 수 있게 불을 밝혀요.",
         b.extra?"톱니를 돌려 보고 다음 공정에 쓸 ‘"+b.chain[[3,4,5,4,5][a]]+"’ 재료를 준비해요.":"톱니가 한 바퀴를 온전히 도는지 확인해요.",
         a===4?b.ride+"의 첫 운행을 준비해요.":s.challenge+"에 쓸 마지막 부품을 맞춰요."][slot];
      const needs=kind==="craft"?atlasParts(n,a,slot):[(kind==="talk"?"guest":"ride")+n];
      const verb=kind==="talk"?"이야기":step===13?(a===4?"탑승하기":"도전하기"):atlasStyles[step]?"꾸미기":"완성하기";
      const prev=i===1?n===10?"frost65":atlasKey(n-1,65):atlasKey(n,i-1);
      b.tasks[atlasKey(n,i)]={book:n,n:i,act:a,step,room,title,story,kind,verb,needs,unlocks:[prev]};
    }
  });
  Object.assign(atlasTasks,b.tasks);
}
for (const book of atlasBooks) registerAtlasBook(book);
