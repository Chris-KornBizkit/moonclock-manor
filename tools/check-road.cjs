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
// Zoom uses a fixed world size for each painting. Detect a mismatched crop before release.
function asset(name, aspect) {
  const file = path.join(base, "assets", "road", name+".webp");
  if (!aspect) return assert.ok(fs.statSync(file).size, name);
  const data = fs.readFileSync(file);
  assert.equal(data.toString("ascii", 8, 12), "WEBP", name);
  let w, h;
  switch (data.toString("ascii", 12, 16)) {
    case "VP8 ":
      w = data.readUInt16LE(26) & 0x3fff;
      h = data.readUInt16LE(28) & 0x3fff;
      break;
    case "VP8L":
      w = (data.readUInt32LE(21) & 0x3fff) + 1;
      h = ((data.readUInt32LE(21) >>> 14) & 0x3fff) + 1;
      break;
    case "VP8X":
      w = data.readUIntLE(24, 3) + 1;
      h = data.readUIntLE(27, 3) + 1;
      break;
    default: assert.fail("Unknown WebP format for " + name);
  }
  assert.equal(w/h, aspect, name + " " + w + "x" + h);
}
assert.equal(towns.length, 100);
assert.equal(chapters.length, 40);
chapters.push(...load("road-south.js","roadSouth"), ...load("road-lakes.js","roadLakes"));
assert.equal(chapters.length,60);
chapters.push(...load("road-glass.js","roadGlass"), ...load("road-tide.js","roadTide"));
assert.equal(chapters.length,80);
chapters.push(...load("road-gears.js","roadGears"), ...load("road-midnight.js","roadMidnight"));
assert.equal(chapters.length,100);
assert.equal(towns[80][1],"Charlotte");
assert.equal(towns[89][1],"Albany");
assert.equal(towns[90][1],"Burlington");
assert.equal(towns[98][1],"Jersey City");
for(const id of ["horology","pressroom","collector","projection","timepiece","philately","prints8","prints9",
  "celebration","armchair","homeward","start","train","sleeper","engine"]) asset(id);
for(const id of ["ny0","ny1","ny2"]) asset(id, 1);
assert.equal(towns[60][1],"Toledo");
assert.equal(towns[69][1],"Atlanta");
assert.equal(towns[70][1],"Birmingham");
assert.equal(towns[79][1],"Charleston");
for(const id of ["glazier","sunroom","lantern","clipper","glassbell","coastlight","prints6","prints7"]) asset(id);
assert.equal(towns[40][1],"Tulsa");
assert.equal(towns[49][1],"New Orleans");
assert.equal(towns[50][1],"Jackson");
assert.equal(towns[59][1],"Detroit");
for(const id of ["concert","signal","studio","workshop","prints4","prints5","cockpit","gramophone"]) asset(id);
assert.equal(M.total,6500);
assert.equal(towns[10][1], "Juneau");
assert.equal(towns[19][1], "Phoenix");
assert.equal(towns[20][1], "Tucson");
assert.equal(towns[29][1], "Rapid City");
assert.equal(towns[30][1], "Bismarck");
assert.equal(towns[39][1], "Oklahoma City");
for(let i=0;i<20;i++) asset("album"+i);
asset("aurora");
asset("garden");
asset("darkroom");
asset("expedition");
asset("prints");
asset("prints3");
asset("radio");
asset("sorting");
assert.equal(towns[0][1], "Honolulu");
assert.equal(towns[9][1], "Seattle");
assert.equal(towns[99][1], "New York");
for (const [c,b] of chapters.entries()) {
  assert.equal(b.stops.length, 5);
  assert.ok(b.stops.every(stop => stop.length===6 && stop.every(Boolean)));
  assert.equal(b.items.length, 6);
  assert.ok([b.routes,b.signals,b.drive].every(group=>group.length===3));
  for (const type of ["ride","gift","mark"]) asset(type+c);
  asset("wide"+c, 2);
  asset("host"+c, 1);
  if(c>=40) {
    assert.ok(b.memory && (c<50?b.sound:c<60?b.module:c<70?b.pane:c<80?b.shell:c<90?b.dial:b.stamp));
    assert.ok(b.gift && b.gift.length<=22,b.gift);
    if(c>=60) {
      asset((c<70?"pane":c<80?"shell":c<90?"dial":"stamp")+c);
      assert.equal(new Set(b.stops.map(place=>place[1])).size,5);
    }
    assert.ok(/^https:\/\//.test(b.guide));
  }
  if(c>=30&&c<40) {
    assert.equal(b.letter.length,5);
    assert.ok(b.letter.every(Boolean));
    for(let j=0;j<3;j++) {
      const answers=[0,1,2].map(k=>chapters[30+(c-30+k*(j+2))%10].letter[1+j]);
      assert.equal(new Set(answers).size,3);
    }
  }
  if(c>=10) {
    asset("lamp"+c);
    assert.equal(b.device[2].length,M.solve(c*5+3,[]).mod);
  }
  for (let j=0;j<6;j++) {
    asset("view"+c+j, 2/3);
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
    if(a>=450&&a%5===2) {
      const t=M.solve(a,[]);
      assert.ok(t.pairs);
      for(let j=0;j<4;j++) assert.equal(t.deck.filter(v=>v===j).length,2);
      const wrong=t.deck.findIndex(v=>v!==t.deck[0]);
      assert.ok(M.challenge(s,0));
      assert.ok(!M.challenge(s,0));
      assert.ok(M.challenge(s,wrong));
      check();
      assert.equal(M.solve(a,s.moves).face.length,2);
      invalid(x=>x.moves=[0,0]);
      invalid(x=>x.moves=[8]);
      invalid(x=>x.moves=[0,wrong,(wrong+1)%8]);
      for(let j=0;j<2;j++) assert.ok(M.challenge(s,M.solve(a,s.moves).hint));
      assert.equal(M.solve(a,s.moves).value.length,2);
      assert.ok(!M.challenge(s,s.moves[0]));
      check();
    }
    if(a>=400&&a<450&&a%5===2){
      const t=M.solve(a,[]);
      assert.ok(t.gear&&!t.done);
      for(let k=0;k<64;k++){
        const moves=[0,1,2].flatMap(i=>Array((k>>(2*i))%4).fill(i));
        const v=M.solve(a,moves);
        if(!v.done){
          const next=M.solve(a,[...moves,v.hint]);
          assert.equal(next.value[v.hint],(v.value[v.hint]+1)%4);
          if(v.hint<2) assert.equal(next.value[v.hint+1],(v.value[v.hint+1]+3)%4);
        }
      }
      invalid(x=>x.moves=[3]);
    }
    if(a>=300&&a<400&&a%5===2) {
      const t=M.solve(a,[]);
      assert.ok(!t.done);
      assert.ok(a<350?t.pane:t.beacon);
      invalid(x=>x.moves=[t.size]);
      invalid(x=>x.moves=Array(t.mod).fill(1));
      // Check every reachable set of switches, including arbitrary mistakes.
      for(let code=0;code<t.mod**t.size;code++){
        const moves=[];
        for(let j=0;j<t.size;j++)
          moves.push(...Array(Math.floor(code/t.mod**j)%t.mod).fill(j));
        const before=M.solve(a,moves);
        if(before.done) continue;
        assert.ok(before.hint>=0&&before.hint<t.size);
        const after=M.solve(a,[...moves,before.hint]);
        if(t.pane) {
          assert.equal(after.value[before.hint],(before.value[before.hint]+1)%4);
        } else {
          assert.equal(after.plan.filter(Boolean).length,before.plan.filter(Boolean).length-1);
          for(let j=0;j<9;j++){
            const d=Math.abs(j%3-before.hint%3)+Math.abs(Math.floor(j/3)-Math.floor(before.hint/3));
            assert.equal(after.value[j]!==before.value[j],d<=1);
          }
        }
      }
    }
    if(a>=250&&a<300&&a%5===2) {
      const t=M.trial(a);
      assert.equal(new Set(t.path).size,9);
      assert.equal(t.wires[t.path[0]][0],2);
      assert.equal(t.wires[t.path[8]][1],0);
      for(let j=0;j<8;j++) {
        const k=t.path[j],l=t.path[j+1],d=t.wires[k][1];
        assert.equal(l,k+[1,3,-1,-3][d]);
        assert.equal(t.wires[l][0],(d+2)%4);
        assert.ok(Math.abs(k%3-l%3)<=1);
      }
      assert.ok(!M.solve(a,[]).done);
      invalid(x=>x.moves=[9]);
    }
    if(a>=200&&a<250&&a%5===2) {
      const t=M.solve(a,[]);
      assert.ok(t.melody&&t.goal.length===5);
      assert.ok(t.goal.every(n=>n>=0&&n<5));
      assert.equal(M.challenge(s,(t.hint+1)%5),false);
      invalid(x=>x.moves=[(t.hint+1)%5]);
    }
    if(a>=150&&a<200&&a%5===2) {
      const t=M.solve(a,[]);
      assert.ok(t.letter);
      assert.equal(M.challenge(s,(t.hint+1)%3),false);
      assert.equal(s.moves.length,0);
      invalid(x=>x.moves=[(t.hint+1)%3]);
    }
    if(a>=100&&a%5===(a>=150?1:2)) {
      assert.ok(M.solve(a,[]).film);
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
  if([2600,3250,3900,4550,5200,5850].includes(s.progress)) {
    const old=structuredClone(s);
    const n=old.progress/65;
    old.version=n/10;
    if(n<60) delete old.engine;
    else old.engine={trim:2,whistle:1,started:true};
    if(n<=60) delete old.panes;
    else {old.panes.length=n/5; old.panes[4]=9;}
    if(n<80){delete old.shells;delete old.beacon}
    else {old.shells.length=n/5;old.shells[3]=9;old.beacon=true}
    if(n<90) delete old.dials;
    else {old.dials.length=18;old.dials[6]=9}
    delete old.stamps;
    delete old.midnight;
    delete old.message;
    if(n===40) delete old.tracks;
    else { old.tracks.length=n/5; old.tracks[1]=9; }
    for(const key of ["display","lights","lamps","letters"]) old[key].length=n/5;
    for(const key of ["looks","jobs"]) old[key].length=n*5;
    for(const key of ["routes","furniture","finish"]) old[key].length=n;
    old.board.splice(0,5,11,124,133,236,M.family(n-1)*10+6);
    old.run={city:n-1,route:0,leg:3};
    old.jobs.fill(true,n*5-5);
    old.letters[3]=9;old.lamps[0]=n-1;old.display[1]=n*5-1;old.lights[0]=2;
    [old.furniture[0],old.furniture[n-1]]=[n-1,0];
    old.finish[n-1]=2;
    assert.ok(M.valid(old));
    const next=M.extend(structuredClone(old));
    assert.equal(next.version,old.version+1);
    assert.ok(M.valid(next));
    assert.deepEqual(M.extend(structuredClone(next)),structuredClone(next));
    for(const k in old) if(k!=="version")
      assert.deepEqual(Array.isArray(old[k])?next[k].slice(0,old[k].length):next[k],old[k]);
    invalid(x=>x.tracks[n/5]=0);
    invalid(x=>x.board[1]=M.family(n+1)*10+1);
    if(n===50) invalid(x=>x.engine.started=true);
    if(n===40) invalid(x=>x.tracks[0]=0);
    if(n===60) invalid(x=>x.panes[1]=0);
    if(n===80) invalid(x=>x.dials[0]=0);
    if(n===90) {
      invalid(x=>x.stamps[0]=0);
      invalid(x=>x.midnight=1);
    }
    if(n===70) {
      invalid(x=>x.shells[0]=0);
      invalid(x=>x.beacon=true);
    }
  }
  if(s.progress===1950){
    const old=structuredClone(s);
    old.version=3;
    delete old.letters;
    for(const k of ["display","lights","lamps"]) old[k].length=6;
    for(const k of ["looks","jobs"]) old[k].length=150;
    for(const k of ["routes","furniture","finish"]) old[k].length=30;
    old.board.splice(0,6,11,134,145,221,246,336);
    old.run={city:29,route:1,leg:4};
    old.jobs.fill(true,145);
    old.lamps[5]=29;old.display[4]=149;old.lights[5]=2;
    [old.furniture[0],old.furniture[29]]=[29,0];
    old.finish[29]=1;
    assert.ok(M.valid(old));
    const next=M.extend(structuredClone(old));
    assert.equal(next.version,4);
    assert.ok(M.valid(next));
    assert.deepEqual(M.extend(structuredClone(next)),structuredClone(next));
    for(const k in old) if(k!=="version")
      assert.deepEqual(Array.isArray(old[k])?next[k].slice(0,old[k].length):next[k],old[k]);
    invalid(x=>x.letters[0]=0);
    invalid(x=>x.board[0]=351);
    invalid(x=>x.lamps[7]=29);
  }
  if(s.progress===2015){
    invalid(x=>x.letters[6]=1);
    invalid(x=>x.letters[7]=0);
    s.letters[6]=0;
    check();
  }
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
assert.equal(s.progress,6500);
s.lamps=[10,15,12,19,20,29,30,39,40,49,50,59,60,69,70,79];
s.letters=[0,1,2,3,4,5,8,9,0,1,4,9,5,2,6,1];
s.tracks=[0,1,2,3,4,5,6,7,8,9,-1,0,1,2,3,4];
s.panes=[0,1,2,3,4,5,6,7,8,9,-1,1,3,4,5,6];
s.shells=[9,8,7,6,5,4,3,2,1,0,-1,0,1,2,3,4];
for(const key of ["lamps","letters","tracks","panes","shells"]) s[key].push(-1,-1,-1,-1);
s.lamps.splice(16,4,80,89,90,99);
s.dials=[...s.panes];s.stamps=[...s.shells];
s.dials[19]=9;s.stamps[19]=9;
s.beacon=true;
s.engine={trim:1,whistle:2,started:true};
check();
invalid(x=>x.letters[0]=10);
invalid(x=>x.letters.length=7);
invalid(x=>x.lamps[2]=100);
invalid(x=>x.dials[2]=10);
invalid(x=>x.stamps[2]=-2);
invalid(x=>x.midnight=12);
invalid(x=>x.message=1);
for(let i=1;i<=11;i++){s.midnight=i;check()}
s.message=3;check();
invalid(x=>x.message=4);
invalid(x=>x.panes[1]=10);
invalid(x=>x.shells[2]=-2);
invalid(x=>x.beacon=1);
invalid(x=>x.engine.trim=3);
invalid(x=>x.engine.whistle=-1);
invalid(x=>x.engine.started="true");
invalid(x=>x.tracks[1]=10);
invalid(x=>x.routes[1]=0);
invalid(x=>x.furniture[9]=0);
invalid(x=>x.moves=[1]);
console.log("Season 2 passed: 6500 objectives, 300 routes, 500 requests, 10 letters, 10 melodies, 10 circuits, 10 panes, 10 beacon puzzles, 10 gear puzzles, 10 memory games, finale and all city assets.");
