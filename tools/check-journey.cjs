"use strict";

// Run offline with node tools/check-journey.cjs. No device storage or network.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const context=vm.createContext({assert,window:{}});
const run=code=>vm.runInContext(code,context);
for(const name of ["abyss-data","sky-data","snow-data","atlas-stories","inn-stories","post-stories",
  "atlas-data","chapter","atlas-trials","atlas","inn","post","coast","finale","coast-stories","grove-stories",
  "mirror-stories","weather-stories","hearth-stories","jubilee-stories","road-model","sur-model","eve-model","journey","paper-course","sur-story","eve-data"]){
  const file=name+".js";
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,"..",file),"utf8"),context,{filename:file});
}
run(`
for(const bundle of wingBundles) registerStories(bundle.gate?"gate":bundle.id,bundle.stories());
assert.equal(chapters.length,100);
let count1=0;
for(const [i,b] of chapters.entries()){
  const p=journey.plan(1,i+1);
  count1+=p.count;
  for(const offset of p.grouped)assert.equal(tasks[b.goals[offset]].kind,"craft");
  if(i<9 || i===11)continue;
  const current=state[b.store]={renewedFrom:1,answers:Array(10).fill(0)};
  for(const vote of [0,1]){
    current.answers.fill(vote);
    const combos=new Map();
    for(let j=0;j<b.goals.length;j++){
      const key=b.goals[j],g=tasks[key];
      const display=journey.style(g);
      if(display)assert(display.every(label=>!!label),key);
      if(g.kind!=="craft"||p.grouped.has(j))continue;
      state.task=key;
      const req=journey.task().needs;
      assert.equal(new Set(req).size,2,key);
      for(const [slot,id] of req.entries()){
        assert(items[id]?.family,key+" missing "+id);
        assert.equal(journey.slot(id),g.needs[slot]);
        const gate=items[id].family.needs;
        if(gate)assert(chapterOf[gate]<i || (chapterOf[gate]===i&&b.goals.indexOf(gate)<j),key+" requires "+gate);
      }
      const pair=req.slice().sort().join("/");
      combos.set(pair,1+(combos.get(pair)||0));
      assert(combos.get(pair)<=2,key+" repeated "+pair);
    }
  }
  delete current.renewedFrom;
  for(const id of b.goals)assert.equal(journey.task(tasks[id]),tasks[id]);
}
assert.equal(count1,4105);
// Exercise the production bridge without a browser profile. Start in the
// middle of a partially installed legacy job, then replay a different route.

const document = {
  createElement:()=>({style:{},focus(){},remove(){},contentWindow:{}}),
  body:{append(el){window.child=el.contentWindow;}}
};
const closeDialog=()=>{}, closeBench=()=>{}, render=()=>{};
const deviceSaves={write:raw=>{window.serialized=JSON.parse(raw)}};
const paperCourse=window.paperCourse;
const initialBoard=Array(12).fill("leaf");
const draft={stage:0,choice:"",board:initialBoard,picked:[],rot:Array(16).fill(0),steps:0,
  solved:false,endings:[],expert:false,medals:[],tips:0,mute:true};
assert(!paperCourse.valid({...draft,board:Array(12).fill("constructor")}));
const storyDraft={...draft,board:Array(12).fill(null),moves:[],percent:0,before:0};
assert(!paperCourse.valid({...storyDraft,moves:[-1]},13));
assert(!paperCourse.valid({...storyDraft,board:Array(12).fill("constructor")},13));
for(let n=12;n<=40;n++)for(const offset of [1,5,15,33,45,56,65]){
  const task=atlasKey(n,offset);
  const previous=chapters[n-1].goals.slice(0,offset-1);
  const installed=tasks[task].kind==="craft"?{[task]:[tasks[task].needs[0]]}:{};
  const record={
    answers:Array.from({length:10},(_,i)=>13*Math.floor(i/2)+(i%2?7:1)<offset?1:-1),
    decor:Array(20).fill(0),jobs:Array(5).fill(0),routes:[],run:null,
    moves:[0,1,2,3].map(a=>trialStart(trialSpec(n,a)))
  };
  const reward=n>=31?"delivered":"invited";
  if(n>=21)record[reward]=false;
  const old=record.answers.slice();
  state={board:["wood3"],abyss:{locker:["gear3"]},[chapters[n-1].store]:record,task,
    complete:previous.slice(),installed,sound:true};
  const original=JSON.stringify(state);
  paperCourse.open();
  const p=paperCourse.start(window.child,{...(n===12?draft:storyDraft)});
  if(n>12)assert.equal(p.before,offset-1);
  assert.equal(p.stage,Math.floor((offset-1)/13));
  assert.equal(original,JSON.stringify(state));
  for(;p.stage<5;p.stage++){
    if(p.stage>=3)p.choice=n===12?"invite":"a";
    p.solved=true;
    assert(paperCourse.store(window.child,JSON.stringify(p)));
    assert.equal(state.complete.length,(p.stage+1)*13);
    if(p.stage<4){
      const d=trialSpec(n,p.stage);
      assert(trialValid(d,record.moves[p.stage])&&trialSolved(d,record.moves[p.stage]));
    }
  }
  assert.deepEqual(state.complete.slice(0,previous.length),previous);
  assert(old.every((v,j)=>v===-1||v===record.answers[j]));
  assert.deepEqual(state.board,["wood3"]);
  assert.deepEqual(state.abyss.locker,["gear3"]);
  if(installed[task])assert.deepEqual(installed[task],tasks[task].needs);
  assert.equal(state.task,atlasKey(n,65));
  assert.equal(window.serialized.complete.length,65);
  if(n>=21){assert.equal(record[reward],false);record[reward]=true;}
  const again=JSON.stringify(record.routes);
  assert(paperCourse.store(window.child,JSON.stringify({...p,stage:4,choice:n===12?"dinner":"b"})));
  assert.equal(again,JSON.stringify(record.routes));
  if(n>=21)assert.equal(record[reward],true);
  assert.equal(state.complete.length,65);
  paperCourse.leave(window.child,false);
}
for(const [k,M,count] of [[2,roadModel,4280],[3,surModel,3340],[4,eveModel,5350]]){
  const s=M.fresh();
  s.intro=true;
  let seen=0;
  function checkMix(id){
    const text=journey.mixLabel(k,s,id,x=>x);
    if(!text)return;
    const parts=text.split(" · ")[1].split(" + ").map(Number);
    assert.equal(new Set(parts).size,2);
    for(const x of parts)assert(x>0);
    s.board[0]=parts[0];s.board[1]=parts[1];
    assert(M.valid(s),"invalid material at "+s.progress);
    assert(journey.mix(k,s,id,1,0));
    assert.equal(s.board[1],0);
    assert.equal(s.board[0],id);
    s.board[0]=0;
  }
  while(s.progress<M.total){
    const pos=s.progress;
    const city=k===2?M.count(s):M.at(pos).city;
    const p=journey.plan(k,city+1);
    const local=pos-p.start;
    assert(!p.grouped.has(local));
    assert.equal(journey.travel(k,pos).goals,seen++);
    if(k===2){
      const a=M.current(s);
      if(pos%13===6){s.looks[a]=a%2;s.progress++}
      else if(pos%65===64){s.run={city,route:1,leg:4};assert(M.arrive(s))}
      else if(M.order(s).length){
        const needs=M.order(s);
        checkMix(needs[0]);
        needs.forEach((id,i)=>s.board[i]=id);
        assert(M.install(s));
      }else s.progress++;
    }else{
      const t=M.at(pos);
      if(!local){
        journey.choose(s,city,city%2);
        const town=(k===3?surStory:eveData.towns)[city];
        const note=journey.sceneChoice(k,s,city,town);
        assert(note.labels.length===2 && note.result && !JSON.stringify(note).includes("undefined"));
      }
      if(t.kind==="craft"){
        checkMix(M.recipe(s));
        s.board[0]=M.recipe(s);
        assert(M.deliver(s));
      }else if(local===p.length-1){
        s.trip={city,course:1,leg:2};
        assert(M.finishTrip(s));
      }else{
        if(t.kind==="assemble")for(let i=0;i<3;i++)assert(M.fit(s,i));
        assert(M.advance(s));
      }
    }
    journey.follow(k,s);
    assert(s.progress>pos && s.progress<=p.start+p.length);
    assert(M.valid(s),"invalid save at "+k+" / "+s.progress);
  }
  assert.equal(seen,count);
  assert.equal(journey.travel(k,M.total).goals,seen);
  assert.equal(journey.travel(k,M.total).total,seen);
}
`);
console.log("Journey pacing passed across 450 chapters, including 203 legacy workshop saves, recipe gates, alternate merges, old jobs and finales.");
