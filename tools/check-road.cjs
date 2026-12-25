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
assert.equal(chapters.length, 10);
assert.equal(towns[0][1], "Honolulu");
assert.equal(towns[9][1], "Seattle");
assert.equal(towns[99][1], "New York");
for (const [c,b] of chapters.entries()) {
  assert.equal(b.stops.length, 5);
  assert.ok(b.stops.every(stop => stop.length===6 && stop.every(Boolean)));
  assert.equal(b.items.length, 6);
  assert.ok([b.routes,b.signals,b.drive].every(group=>group.length===3));
  for (const type of ["ride","gift","host","wide","mark"]) asset(type+c);
  for (let j=0;j<6;j++) {
    asset("view"+c+j);
    asset("part"+(c*10+11+j));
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
}
// Extra trips and returning for old requests never gate or advance a chapter.
for(let i=0;i<10;i++) for(let r=0;r<3;r++) ride(i,r,false);
for(let j=49;j>=0;j--){deliver(j);check()}
assert.ok(s.routes.every(mask=>mask===7));
assert.ok(s.jobs.every(Boolean));
assert.equal(s.progress,650);
invalid(x=>x.routes[1]=0);
invalid(x=>x.furniture[9]=0);
invalid(x=>x.moves=[1]);
console.log("Season 2 passed: 650 objectives, 30 routes, 50 requests and all city assets.");
