"use strict";
const bridge=parent.paperCourse;
const info=bridge.info(window),num=info.n,tale=tales[num];
const {kits,layouts,ateliers,recipes}=prepareKits(num,tale);
const branch=tale.scenes.findIndex(s=>s[0]==="fork");
const workshopIndex=tale.scenes.findIndex(s=>s[0]==="work");
const defaults=()=>({stage:0,solved:false,choice:"",moves:[],board:Array(12).fill(null),
  medals:[],endings:[],expert:false,mute:true,tips:0,before:0,percent:0});
const game=bridge.start(window,defaults());
let catalog, puzzle, position, musicId=0,playing=false;
const current=()=>tale.scenes[game.stage];
const setKey=()=>game.stage===workshopIndex?"start":game.choice;
const isBench=()=>game.stage===workshopIndex||game.stage===branch&&!!game.choice;
const goals=()=>setKey()==="start"?["L7","R7"]:["win"];
const variant=v=>Array.isArray(v)?v[Number(game.choice==="b")]:v;
const item=k=>pic(catalog[k][1]);
const title=i=>tale.scenes[i][1];
const spot=i=>"wing"+num+i;
const chapterEnd=()=>game.solved&&game.stage===4;
const theme=document.documentElement.style;
theme.setProperty("--ink",tale.ink);
theme.setProperty("--glow",tale.glow);
if(!info.motion)document.body.classList.add("still");
document.querySelector("h1").textContent=info.title;
document.querySelector(".overline").textContent="시즌 1　·　제"+num+"장";
$("saved").textContent=num+"장 · 여행 수첩";

function record(){
  game.percent=game.solved?100:isBench()?Math.min(98,Math.floor(100*game.board.filter(x=>x===null).length/(setKey()==="start"?10:11))):
    Math.min(90,game.moves.length*7);
  $("saved").textContent=bridge.store(window,JSON.stringify(game))?num+"장 · 자동 저장됨":"저장 중단 · 저택 설정에서 확인";
}
function freshBoard(){
  game.board=game.expert?[...medalBoard().board]:layouts[setKey()].split(" ");
}
// Re-expand the pieces of a saved workbench before restoring it. Never
// strand a player on a partial board with a missing ingredient.
function completeSet(){
  const inputs=parts();
  function leaves(id){
    const rule=inputs.find(pair=>pair[2]===id);
    return rule?[...leaves(rule[0]),...leaves(rule[1])]:[id];
  }
  const expected=layouts[setKey()].split(" ").sort().join(" ");
  return game.board.filter(Boolean).flatMap(leaves).sort().join(" ")===expected;
}
function initScene(){
  musicId++;playing=false;
  sel=-1;hints=[];historyStack=[];drag=null;
  puzzle=position=null;
  if(isBench()){
    catalog=kits[setKey()];
    if(!completeSet())freshBoard();
  }else if(!game.solved&&(game.stage<branch||game.choice)){
    puzzle=challenges.create(current()[0],game.choice,info.memories);
    position=challenges.replay(puzzle,game.moves);
    if(!position){position=puzzle.initial;game.moves=[]}
  }
}
function next(i){
  game.stage=i;game.solved=false;game.board=Array(12).fill(null);game.moves=[];
  if(i<=branch)game.choice="";
  initScene();record();draw();window.scrollTo(0,0);
}
function solve(){
  game.solved=true;musicId++;playing=false;
  if(game.stage===4&&!game.endings.includes(game.choice))game.endings.push(game.choice);
  record();draw();
  beep(2);setTimeout(()=>beep(4),140);setTimeout(()=>beep(5),310);
  if(num===20&&game.stage===4)chime();
  window.scrollTo(0,0);
}
function draw(){
  nav();
  const [,name,line,result,art]=current(),i=game.stage,done=game.solved;
  theme.setProperty("--bg","url("+assets[spot(i)]+")");
  theme.setProperty("--night","url("+assets["course"+num+Number(game.choice==="b")]+")");
  $("loc").textContent="0"+(i+1)+"　"+info.places[i];
  $("progress").innerHTML=(!done&&isBench()?button("expert",game.expert?"장인 모드 ✓":"장인 도전","expert"):"")+
    tale.scenes.map((_,j)=>'<i class="'+(j<i||j===i&&done?"done":j===i?"now":"")+'"></i>').join("");
  $("progress").setAttribute("aria-label",(i+1)+" / 5");
  $("scene").classList.toggle("final",i===4);
  $("feature").innerHTML=pic(num>=21&&i===4&&game.choice?kits[game.choice].win[1]:done&&isBench()?catalog[goals().at(-1)][1]:art);
  const goodbye=num===40?(game.choice==="b"?"오늘은 종도 자고, 나도 자고. 네 얘기는 집에 가면서 다 들을게.":"보리야, 가방은 여기 두자. 오늘은 우리도 손님이잖니."):info.ride+"의 첫 운행을 기억해 주세요.";
  const quote=done?(i===4?goodbye:title(i+1)+"에서 다음 이야기가 이어져요."):variant(line);
  $("speech").innerHTML='<div class="avatar">'+pic("guest"+num)+'</div><div><b>'+info.host+'</b>'+quote+'</div>';
  if(done)return outcome();
  if(i>=branch&&!game.choice)return fork();
  if(isBench())return workshop();
  header(name,puzzle.desc);
  puzzleView();
}
function workshop(pop=-1){
  header(game.choice?tale.options[Number(game.choice==="b")]:current()[1],
    game.expert?"붙어 있는 재료만 합쳐요. 붉은 테두리 안에서 목표 물건을 완성하세요.":
    "같은 물건과 서로 다른 재료를 합쳐요. 금빛 점과 푸른 점은 서로 다른 작업을 표시해요.");
  showBench(!game.choice,pop);
}
function fork(){
  header(current()[1],"두 갈래 중 하나를 골라요. 완주한 뒤 다른 선택도 해 볼 수 있어요.");
  $("panel").innerHTML=tale.options.map((t,i)=>{
    const k=i?"b":"a",kit=kits[k];
    return button("choose-"+k,pic(kit.win[1])+'<span>'+t+'<small>'+kit.L7[0]+" ＋ "+kit.R7[0]+'</small></span>'+icon("right"),"pick");
  }).join("");
}
function outcome(){
  const i=game.stage,final=i===4;
  const stamp=isBench()&&game.expert?'<span class="medal">✦ 장인 소인 획득</span>':"";
  header(final?variant(tale.ends):title(i),final?num+"장 완주 · 결말 "+game.endings.length+" / 2":"단서 0"+(i+1)+" · 수첩에 기록했어요");
  const art=isBench()?goals().map(item).join(""):pic(current()[4]);
  const souvenirs=final&&num===40?'<div class="luggage" aria-label="두 사람과 함께 탄 아홉 소포">'+info.memories.map((v,j)=>westMemory(j,v)).join("")+'</div>':"";
  const story=final?'<div class="frame finale">'+pic("ride"+num)+'</div>'+souvenirs:art;
  const controls=final?'<div class="prize">'+pic(tale.gift??(num===20?"innkey":tales[num+1].scenes[0][4]))+'<span>'+tale.hook+'</span></div>'+
    button("return",num+"장 완성 · 저택으로")+button("again","다른 결말 도전","btn")+
    '<div class="toolbar">'+small("journal","여행 수첩","journal")+small("replay","첫 장면부터","redo")+'</div>':
    button("next",info.places[i+1]+"에 가기","btn go","right");
  $("panel").innerHTML='<div class="outcome">'+stamp+'<div class="readout">'+story+'<p>'+variant(current()[3])+'</p></div>'+controls+'</div>';
}
const shelfName=firstBook===31?"서문 우편 진열장":"동관 기념품장";
function collectionLink(){
  if(!info.collection)return "";
  const count=info.collection.reduce((sum,row,i)=>sum+(i+firstBook===num?game.endings:row).length,0);
  return button("collection",shelfName+"　"+count+" / 20","btn");
}
function collection(){
  const shelves=info.collection.map((row,i)=>{
    const n=firstBook+i,won=n===num?game.endings:row;
    const boxes=["a","b"].map((side,j)=>{
      const found=won.includes(side);
      return '<div class="souvenir">'+(found?pic(keepsake(n,side))+'<b>'+tales[n].ends[j]+'</b>':'<span>◇</span><b>아직 없는 기념품</b>')+'</div>';
    });
    return '<div class="shelf"><strong>'+n+'장</strong>'+boxes.join("")+'</div>';
  });
  const stamps=info.stamps?'<div class="postmark">배달 소인　'+info.stamps.map(k=>k||"·").join("")+'</div>':"";
  pop(shelfName,stamps+'<p class="note">한 결말마다 기념품을 하나씩 모아요. 저택 일지에서 완주한 장을 열면 다른 결말도 볼 수 있어요.</p>'+shelves.join("")+button("journal","여행 수첩으로"));
}
function journal(){
  const rows=tale.scenes.map((s,i)=>{
    const badge=num>=21&&i===branch&&game.choice?kits[game.choice].win[1]:spot(i);
    const known=i<game.stage||i===game.stage&&game.solved;
    const note=known?variant(s[3]):i===game.stage?"지금 이곳":"아직 열리지 않은 장소";
    return '<div class="logitem">'+pic(badge)+'<div><b>0'+(i+1)+'　'+s[1]+'</b><small>'+note+'</small></div></div>';
  });
  pop(info.host+"의 여행 수첩",collectionLink()+rows.join("")+'<p class="note">결말 '+game.endings.length+' / 2　'+
    game.endings.map(k=>tale.ends[Number(k==="b")]).join(" · ")+'</p><p class="footnote">장인 소인 '+game.medals.length+" / 3　"+
    game.medals.map(k=>k==="start"?title(workshopIndex):tale.options[Number(k==="b")]).join(" · ")+'</p>'+button("dismiss","돌아가기"));
}
function puzzleView(){
  $("panel").innerHTML='<div class="game game-'+current()[0]+'">'+puzzle.view(position)+'</div>'+
    toolbar(small("back","한 수 전","undo"),small("reset","다시 놓기","redo"));
  for(const k of ["back","reset"])document.querySelector('[data-act="'+k+'"]').disabled=!game.moves.length;
  hint(game.moves.length?"다음 수를 골라요.":"막히면 힌트로 다음 수를 볼 수 있어요.");
}
function playMove(i){
  if(puzzle?.song)return beep(0,.52,[523.25,659.25,783.99,880][i]);
  if(current()[0]==="whistle"&&i===3)return beep(0,.45,[262,294,330,349,392,440,494,523][position[1]]);
  if(current()[0]==="signal")return beep(3,i ? .7 : .19);
  beep(challenges.tone(i));
}
function advance(i){
  if(playing||!puzzle||!Number.isInteger(i)||i<0||i>=puzzle.count)return;
  const nextPos=puzzle.move(position,i);
  if(!nextPos)return hint(puzzle.wrong||"여기서는 움직일 수 없어요. 다른 곳을 눌러 보세요.");
  if(game.moves.length>=128)return hint("한 수 되돌리거나 다시 놓아 주세요.");
  position=nextPos;game.moves.push(i);
  playMove(i);
  if(puzzle.done(position))return solve();
  record();puzzleView();
}
function helpNext(){
  if(playing)return;
  game.tips++;record();
  if(isBench()){
    const pair=legal();
    if(!pair.length)return hint("막힌 길이에요. 되돌리거나 장인 모드에서 다시 놓으세요.");
    sel=-1;hints=pair;redraw();
    const [a,b]=pair.map(i=>game.board[i]);
    return hint((pair[0]+1)+"번 "+who(a)+" ＋ "+(pair[1]+1)+"번 "+who(b)+" → "+who(match(a,b)));
  }
  const i=challenges.guide(puzzle,position);
  const el=document.querySelector('[data-act="'+(i<0?"back":"move-"+i)+'"]');
  if(!el)return;
  el.classList.add("suggested");
  hint(i<0?"한 수 전으로 돌아가서 다른 길을 찾아요.":"금빛 테두리 · "+el.getAttribute("aria-label"));
}
async function listen(){
  if(playing)return;
  playing=true;const id=++musicId;
  for(const note of puzzle.song){
    if(musicId!==id)return;
    const el=document.querySelector('[data-act="move-'+note+'"]');
    el.classList.add("lit");playMove(note);hint(el.getAttribute("aria-label"));
    await new Promise(resolve=>setTimeout(resolve,560));
    if(musicId!==id)return;
    el.classList.remove("lit");
    await new Promise(resolve=>setTimeout(resolve,130));
  }
  if(musicId===id){playing=false;hint(puzzle.afterSong||"들린 순서대로 눌러요. 필요하면 다시 들을 수 있어요.")}
}
function chime(){
  const id=musicId;
  for(let j=0;j<12;j++)setTimeout(()=>{
    if(id!==musicId)return;
    beep([0,2,4,5][j%4]);
    document.querySelector(".finale")?.setAttribute("data-hour",j+1+"시");
  },600+j*290);
}
function act(v){
  const [k,a]=v.split("-");
  if(k==="exit"||k==="return")return bridge.leave(window,k==="return");
  if(k==="dismiss")return $("modal").close();
  if(k==="journal")return journal();
  if(k==="collection"&&info.collection)return collection();
  if(k==="sound"){game.mute=!game.mute;record();nav();beep();return popUp(game.mute?"소리 끔":"소리 켬")}
  if(k==="help")return pop("여행 안내",'<p class="note">다섯 장소에서 수수께끼를 풀고 답장을 만들어요. 저택의 재료는 소모되지 않아요. 퍼즐은 한 수씩 되돌릴 수 있고 맞춘 기록은 자동 저장돼요.</p><p class="note">합성은 두 재료를 차례로 누르거나 끌어 겹쳐요. 조합법에서 재료를 확인하세요. 완주한 뒤 다른 결말도 모을 수 있어요.</p>'+button("dismiss","계속하기"));
  if(k==="next"&&game.solved&&game.stage<4)return next(game.stage+1);
  if(chapterEnd()&&(k==="again"||k==="replay"))return next(k==="again"?branch:0);
  if(game.solved)return;
  if(k==="choose"&&!game.choice&&["a","b"].includes(a)){
    game.choice=a;initScene();record();return draw();
  }
  if(k==="hint")return helpNext();
  if(isBench()){
    if(k==="expert")return expertInfo();
    if(k==="expertSwap"||k==="expertRestart")return switchBoard(k==="expertSwap");
    if(k==="recipe")return recipe();
    if(k==="undo"&&historyStack.length){game.board=historyStack.pop();sel=-1;hints=[];record();workshop()}
    return;
  }
  if(!puzzle)return;
  if(k==="move")return advance(Number(a));
  if(k==="listen")return listen();
  if(k==="reset"||k==="back"){
    game.moves.splice(k==="reset"?0:-1);
    initScene();record();puzzleView();
  }
}
initScene();
draw();
