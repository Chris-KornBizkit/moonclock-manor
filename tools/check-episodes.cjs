"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const read = name => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
const eastArt=Function(read("east-art.js")+";return eastArt")();
const pic=id=>eastArt(id)||"";
function readPack(book,games){
  // These are classic scripts in the same iframe and must share one scope.
  Function(["atelier.js","story-engine.js",...(book==="inn-tales.js"?["east-art.js"]:[]),book,games,"episodes.js"].map(read).join("\n"));
  return Function("pic",read("story-engine.js")+"\n"+read(book)+"\n"+read(games)+
  "\nreturn {tales,prepareKits,challenges}")(pic);}
const atelier=read("atelier.js");
const slice=(a,b)=>atelier.slice(atelier.indexOf(a),atelier.indexOf(b));
// Exercise the same matching and search code as the iframe, without a DOM.
const engine=Function("ateliers","layouts","recipes","setKey","game",
  slice("const adjacent=", "function expertInfo")+
  slice("const parts=", "const who=")+"\nreturn {fitGoal,legal,match}");
const puzzles=new Set(),layoutsSeen=new Set(),images=new Set();
function art(id){
  if(images.has(id))return;
  if(id.startsWith("east"))assert(eastArt(id)?.startsWith("data:image/svg+xml,"),id);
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
    if(n>=21&&key!=="start")assert.equal(kit.win[1],"east"+n+key);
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
for(const [first,last,book,games] of [[13,20,"tales.js","challenges.js"],[21,30,"inn-tales.js","inn-puzzles.js"]]){
 const {tales,prepareKits,challenges}=readPack(book,games);
 layoutsSeen.clear();
 for(let n=first;n<=last;n++){
  if(n===30)assert(tales[n].gift);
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
assert.equal(puzzles.size,54);
console.log("PASS chapters 13–30: 108 puzzle paths, 54 normal and 54 expert boards, "+images.size+" images");
