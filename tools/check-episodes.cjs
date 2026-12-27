"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const artFiles=book=>book==="tales.js"?[]:["keepsakes.js",book==="inn-tales.js"?"east-art.js":"west-art.js"];
const pictures=new Map();
function readPack(book,games){
  const files=["story-engine.js",...artFiles(book),book,games];
  Function(["atelier.js",...files,"episodes.js"].map(read).join("\n"));
  const pack=Function("pic",files.map(read).join("\n")+
    "\nreturn {tales,prepareKits,challenges,draw:typeof storyArt==='function'?storyArt:null}")(id=>pictures.get(id)||"");
  if(pack.draw)for(const tale of Object.values(pack.tales))for(const row of tale.kits.slice(1)){
    const id=row[2].split(":")[0];
    pictures.set(id,pack.draw(id));
  }
  return pack;
}
const atelier=read("atelier.js");
const slice=(a,b)=>atelier.slice(atelier.indexOf(a),atelier.indexOf(b));
// Exercise the same matching and search code as the iframe, without a DOM.
const engine=Function("ateliers","layouts","recipes","setKey","game",
  slice("const adjacent=", "function expertInfo")+
  slice("const parts=", "const who=")+"\nreturn {fitGoal,legal,match}");
const puzzles=new Set(),layoutsSeen=new Set(),images=new Set();
function art(id){
  if(images.has(id))return;
  if(pictures.has(id))assert(pictures.get(id)?.startsWith("data:image/svg+xml,"),id);
  else assert(fs.existsSync(path.join(__dirname,"..","assets",id+".webp")), id);
  images.add(id);
}
function checkPuzzle(challenges,id,side) {
  const g=challenges.create(id,side,side==="b"?["a","b","b","a","b","a","a","b","b"]:[]);
  const steps=[];
  let state=g.initial;
  assert(!g.done(state),id);
  while(!g.done(state)){
    const html=g.view(state), k=challenges.guide(g,state);
    assert(!html.includes("undefined"),id);
    for(const [,image] of html.matchAll(/src="assets\/(\w+)\.webp"/g)) art(image);
    assert(steps.length<128 && k>=0 && k<g.count && k<32,id+" "+steps);
    assert(html.includes('data-act="move-'+k+'"'),id);
    assert(!html.split('data-act="move-'+k+'"')[1].split(">")[0].includes("disabled"),id+" blocked hint");
    state=g.move(state,k);
    assert(state,id);
    steps.push(k);
    assert.deepEqual(challenges.replay(g,steps),state,id);
  }
  assert.equal(challenges.replay(g,[...steps,0]),null,id);
}
function checkWork(prepareKits,n,tale) {
  const {kits,layouts,ateliers,recipes}=prepareKits(n,tale);
  for(const key of ["start","a","b"]){
    const label=n+" "+key, kit=kits[key], separate=new Set();
    if(n>=21&&key!=="start")assert.equal(kit.win[1],(n<=30?"east":"west")+n+key);
    for(const [id,[name,image]] of Object.entries(kit)){
      assert(/^(?:[LR]\d|win)$/.test(id) && name,label+" "+id);
      art(image);
      assert(!separate.has(image),label+" duplicate "+image);
      separate.add(image);
    }
    assert(!layoutsSeen.has(ateliers[key].board.join()),label+" layout");
    layoutsSeen.add(ateliers[key].board.join());
    for(const expert of [false,true]){
      const board=expert?[...ateliers[key].board]:layouts[key].split(" ");
      const {fitGoal,legal,match}=engine(ateliers,layouts,recipes,()=>key,{board,expert});
      for(let i=0;i<recipes[key].length;i++){
        const [a,b]=legal();
        assert(a!==b && board[a] && board[b],label+" move "+i);
        board[b]=match(board[a],board[b]);
        assert(kit[board[b]],label);
        board[a]=null;
      }
      if(expert)assert(fitGoal(board),label);
      assert.deepEqual(board.filter(Boolean).sort(),key==="start"?["L7","R7"]:["win"]);
    }
  }
}
for(const [first,last,book,games] of [[13,20,"tales.js","challenges.js"],[21,30,"inn-tales.js","inn-puzzles.js"],[31,40,"post-tales.js","post-puzzles.js"]]){
 const {tales,prepareKits,challenges}=readPack(book,games);
 layoutsSeen.clear();
 for(let n=first;n<=last;n++){
  if(n===30||n===40)assert(tales[n].gift);
  const tale=tales[n];
  assert.equal(tale.scenes.length,5);
  assert.equal(new Set(tale.ends).size,2);
  for(const [id,,,,image] of tale.scenes){
    art(image);
    if(["work","fork"].includes(id))continue;
    assert(!puzzles.has(id),id);
    puzzles.add(id);
    for(const side of ["a","b"])checkPuzzle(challenges,id,side);
  }
  checkWork(prepareKits,n,tale);
 }
 assert.equal(layoutsSeen.size,(last-first+1)*3);
}
assert.equal(puzzles.size,84);
console.log("PASS chapters 13–40: 168 puzzle paths, 84 normal and 84 expert boards, "+images.size+" images");
