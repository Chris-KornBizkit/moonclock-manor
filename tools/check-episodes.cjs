"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const {tales,prepareKits,challenges} = Function(read("tales.js")+"\n"+read("challenges.js")+
  "\nreturn {tales,prepareKits,challenges}")();
const atelier=read("atelier.js");
const slice=(a,b)=>atelier.slice(atelier.indexOf(a),atelier.indexOf(b));
// Exercise the same matching and search code as the iframe, without a DOM.
const engine=Function("ateliers","layouts","recipes","setKey","game",
  slice("const adjacent=", "function expertInfo")+
  slice("const parts=", "const who=")+"\nreturn {fitGoal,legal,match}");
const puzzles=new Set(),layoutsSeen=new Set(),images=new Set();
function art(id){
  if(images.has(id))return;
  assert(fs.existsSync(path.join(__dirname,"..","assets",id+".webp")), id);
  images.add(id);
}
function checkPuzzle(id,side) {
  const g=challenges.create(id,side,side==="b"?["a","b","b","a","b","a","a"]:[]);
  const steps=[];
  let state=g.initial;
  assert(!g.done(state),id);
  while(!g.done(state)){
    const html=g.view(state), k=challenges.guide(g,state);
    assert(!html.includes("undefined"),id);
    for(const [,image] of html.matchAll(/src="assets\/(\w+)\.webp"/g)) art(image);
    assert(steps.length<128 && k>=0 && k<g.count && k<32,id+" "+steps);
    assert(html.includes('data-act="move-'+k+'"'),id);
    state=g.move(state,k);
    assert(state,id);
    steps.push(k);
    assert.deepEqual(challenges.replay(g,steps),state,id);
  }
  assert.equal(challenges.replay(g,[...steps,0]),null,id);
}
function checkWork(n,tale) {
  const {kits,layouts,ateliers,recipes}=prepareKits(n,tale);
  for(const key of ["start","a","b"]){
    const label=n+" "+key, kit=kits[key], separate=new Set();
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
for(let n=13;n<=20;n++){
  const tale=tales[n];
  assert.equal(tale.scenes.length,5);
  assert.equal(new Set(tale.ends).size,2);
  for(const [id,,,,image] of tale.scenes){
    art(image);
    if(["work","fork"].includes(id))continue;
    assert(!puzzles.has(id),id);
    puzzles.add(id);
    for(const side of ["a","b"])checkPuzzle(id,side);
  }
  checkWork(n,tale);
}
assert.equal(puzzles.size,24);
assert.equal(layoutsSeen.size,24);
console.log("PASS chapters 13–20: 48 puzzle paths, 24 normal and 24 expert boards, "+images.size+" images");
