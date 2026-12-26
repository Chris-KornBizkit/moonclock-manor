"use strict";

// Run with node tools/check-road.cjs. No browser, player save, or network required.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const base = path.resolve(__dirname, "..");
const load = (file, name) => vm.runInNewContext(
  fs.readFileSync(path.join(base, file), "utf8") + "\n" + name, {}, {filename:file});
const M = load("road-model.js", "roadModel");
const {chapters, towns} = load("road-story.js", "roadStory");
const asset = name => assert.ok(fs.statSync(path.join(base, "assets", "road", name+".webp")).size);
assert.equal(towns.length, 100);
assert.equal(chapters.length, 30);
assert.equal(M.total,1950);
assert.equal(towns[10][1], "Juneau");
assert.equal(towns[19][1], "Phoenix");
assert.equal(towns[20][1], "Tucson");
assert.equal(towns[29][1], "Rapid City");
for(let i=0;i<6;i++) asset("album"+i);
asset("aurora");
asset("garden");
asset("darkroom");
asset("expedition");
asset("prints");
assert.equal(towns[0][1], "Honolulu");
assert.equal(towns[9][1], "Seattle");
assert.equal(towns[99][1], "New York");
for (const [c,b] of chapters.entries()) {
  assert.equal(b.stops.length, 5);
  assert.ok(b.stops.every(stop => stop.length===6 && stop.every(Boolean)));
  assert.equal(b.items.length, 6);
  assert.ok([b.routes,b.signals,b.drive].every(group=>group.length===3));
  for (const type of ["ride","gift","host","wide","mark"]) asset(type+c);
  if(c>=10) {
    asset("lamp"+c);
    assert.equal(b.device[2].length,M.solve(c*5+3,[]).mod);
  }
  for (let j=0;j<6;j++) {
    asset("view"+c+j);
    asset("part"+(M.family(c)*10+1+j));
  }
}
const s=M.fresh();
const check=()=>assert.ok(M.valid(JSON.parse(JSON.stringify(s))), "save at "+s.progress);
const invalid=fn=>{const copy=structuredClone(s);fn(copy);assert.equal(M.valid(copy),false)};
invalid(x=>x.run={city:0,route:0,leg:0});
invalid(x=>x.board[0]=21);
invalid(x=>x.looks[0]=1);
invalid(x=>x.display[0]=0);

function craft(id) {
  const index=s.board.indexOf(0);
  assert.ok(index>=0);
  if(id%10===1) assert.ok(M.supply(s,id));
  else {
    const one=craft(id-1), two=craft(id-1);
    assert.ok(M.move(s.board,two,one));
  }
  assert.equal(s.board[index],id);
  return index;
}
function deliver(job=-1) {
  for(const id of M.order(s,job)) craft(id);
  assert.ok(M.install(s,job));
  assert.ok(s.board.every(x=>x===0));
}
function ride(city,route,first){
  s.run={city,route,leg:0};
  for(let i=0;i<5;i++){s.run.leg=i;check()}
  assert.equal(M.arrive(s),first);
  check();
}
check();
for(let p=0;p<M.total;p++){
  const a=M.current(s);
  if(p%13===0) s.progress++;
  else if(p%13===6){s.looks[a]=a%2;s.progress++}
  else if(p%13!==12) deliver();
  else if(a%5===4) ride(M.count(s),2,true);
  else {
    if(a>=100&&a%5===2) {
      assert.equal(M.solve(a,s.moves).kind,30);
      assert.equal(new Set(M.solve(a,[]).value.map((v,i)=>(v+i)%5)).size,5);
      invalid(x=>x.moves=[5]);
      for(let j=0;j<5;j++) assert.ok(M.challenge(s,0));
      assert.equal(s.moves.length,0);
    }
    for(let i=0;!M.solve(a,s.moves).done;i++) {
      assert.ok(i<30);
      assert.ok(M.challenge(s,M.solve(a,s.moves).hint));
      check();
    }
    s.moves=[];
    s.progress++;
  }
  assert.equal(s.progress,p+1);
  check();
  if(s.progress===1300){
    // A completed Phoenix save can have a decorated coach and a replay in progress.
    const old=structuredClone(s);
    old.version=2;
    for(const k of ["display","lights","lamps"]) old[k].length=4;
    for(const k of ["looks","jobs"]) old[k].length=100;
    for(const k of ["routes","furniture","finish"]) old[k].length=20;
    old.board.splice(0,5,21,106,124,141,236);
    old.run={city:17,route:1,leg:2};
    old.jobs.fill(true,95);
    old.lamps[0]=19;old.display[3]=99;old.lights[2]=1;
    [old.furniture[9],old.furniture[19]]=[19,9];
    old.finish[19]=2;
    assert.ok(M.valid(old));
    const next=M.extend(structuredClone(old));
    assert.equal(next.version,3);
    assert.ok(M.valid(next));
    assert.deepEqual(M.extend(structuredClone(next)),structuredClone(next));
    for(const k in old) if(k!=="version")
      assert.deepEqual(Array.isArray(old[k])?next[k].slice(0,old[k].length):next[k],old[k]);
    invalid(x=>x.lamps[4]=19);
    invalid(x=>x.board[0]=251);
  }
  if(s.progress===650){
    // Reconstruct a completed v1 journey with a paused replay and a full mix of bins.
    const old=structuredClone(s);
    old.version=1;
    delete old.lamps;
    old.board.splice(0,7,11,106,111,113,121,124,134);
    old.run={city:5,route:1,leg:3};
    for(const key of ["display","lights"]) old[key].length=2;
    for(const key of ["looks","jobs"]) old[key].length=50;
    for(const key of ["routes","furniture","finish"]) old[key].length=10;
    old.jobs[1]=true;old.display[1]=1;
    [old.furniture[0],old.furniture[9]]=[9,0];
    assert.ok(M.valid(old));
    const next=M.extend(structuredClone(old));
    assert.ok(M.valid(next));
    assert.deepEqual(M.extend(structuredClone(next)),structuredClone(next));
    for(const key in old) if(key!=="version") {
      assert.deepEqual(Array.isArray(old[key])?next[key].slice(0,old[key].length):next[key],old[key]);
    }
    invalid(x=>x.lamps[0]=10);
    invalid(x=>x.board[0]=151);
  }
}
// Extra trips and returning for old requests never gate or advance a chapter.
for(let i=0;i<M.cities;i++) for(let r=0;r<3;r++) ride(i,r,false);
for(let j=M.cities*5-1;j>=0;j--){deliver(j);check()}
assert.ok(s.routes.every(mask=>mask===7));
assert.ok(s.jobs.every(Boolean));
assert.equal(s.progress,1950);
s.lamps=[10,15,12,19,20,29];
check();
invalid(x=>x.lamps[2]=30);
invalid(x=>x.routes[1]=0);
invalid(x=>x.furniture[9]=0);
invalid(x=>x.moves=[1]);
console.log("Season 2 passed: 1950 objectives, 90 routes, 150 requests and all city assets.");
