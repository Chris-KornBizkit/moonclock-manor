"use strict";

// All story workshops share the active save. No local storage in the iframe.
// A completed act opens the same rooms and keepsakes as the original chapter.
window.paperCourse = (() => {
  let frame, owner, book;
  const routeNames = ["invite","dinner"];
  const tokens = new Set("leaf paper pattern fold wing bird thread bow petal flower ink bottle feather pen script sealed bead wax stamp card invite veg dew water broth pot ore spoon pair meal swatch wrap dinner".split(" "));
  const acts = ["종이학과 매듭 편지","사라진 네 글자","단풍 물레방아","다온의 답장","종이학 비행탑"];
  const supports = n => Number.isInteger(n) && n>=12 && n<=40;
  const current = () => {
    const n=atlasNow()?.book;
    return supports(n) && !atlasEnd(n) && !atlasSave(n).run;
  };
  const ownsFrame = w => frame && frame.contentWindow===w && owner===atlasSave(book);
  function valid(p,n=12) {
    const list=(v,len,check)=>Array.isArray(v)&&v.length===len&&v.every(check);
    const unique=(v,choices)=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(x=>choices.includes(x));
    const paths=n===12?routeNames:["a","b"];
    if(!p || !atlasRange(p.stage,5) || !unique(p.endings,paths) ||
       !unique(p.medals,[...paths,"start"]) || ![p.solved,p.expert,p.mute].every(x=>typeof x==="boolean") ||
       !Number.isSafeInteger(p.tips) || p.tips<0) return false;
    if(n!==12){
      return supports(n) && (p.choice===""||paths.includes(p.choice)) &&
        (!p.solved||p.stage<4||paths.includes(p.choice)) &&
        list(p.board,12,x=>x===null||typeof x==="string"&&/^[LR][0-9]$|^win$/.test(x)) &&
        Array.isArray(p.moves) && p.moves.length<=128 && p.moves.every(x=>atlasRange(x,32)) &&
        atlasRange(p.before,66) && atlasRange(p.percent,101);
    }
    return (routeNames.includes(p.choice) || (p.choice==="" && p.stage<4 && !(p.stage===3&&p.solved))) &&
      list(p.board,12,x=>x===null||tokens.has(x)) &&
      unique(p.picked,[0,1,2,3,4,5]) && p.picked.length<=4 &&
      list(p.rot,16,x=>atlasRange(x,4)) && atlasRange(p.steps,5);
  }
  function objective(){
    const n=atlasNow().book,b=atlasBook(n);
    const p=n===12?state.voy12.paper:atlasSave(n).tale, a=p?.stage??atlasNow().act;
    const title=n===12?acts[a]:b.stops[a].heading;
    updateMarkup($("#objective"),action("vstory-"+n,img(b.family+6,b.label),"quest-icon")+
      action("vstory-"+n,"<strong>"+title+"</strong><span>"+b.host+"의 편지 · "+(a+1)+"막</span>","quest-body")+
      action("vstory-"+n,p?"이어하기":"편지 열기"));
  }
  function open(n=atlasNow()?.book){
    if(!supports(n)||frame||!atlasSave(n)||atlasSave(n).run)return;
    closeDialog();
    closeBench();
    book=n;
    owner=atlasSave(n);
    const el=frame=document.createElement("iframe");
    el.title=n+"장 · "+atlasBook(n).title;
    el.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;background:#112c2c;z-index:9999";
    const pack=n<=20?["tales","challenges"]:n<=30?["keepsakes","east-art","inn-tales","inn-puzzles"]:
      ["keepsakes","west-art","post-tales","post-puzzles"];
    const files=n===12?["atelier","paper"]:["atelier","story-engine",...pack,"episodes"];
    el.srcdoc='<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="paper.css?v=33">'+
      (n===12?"":'<link rel="stylesheet" href="episodes.css?v=36">')+
      (n>=21?'<link rel="stylesheet" href="'+(n<=30?"east":"west")+'.css?v=36">':"")+
      '</head><body>'+files.map(id=>'<script src="'+id+'.js?v=36"></script>').join("")+'</body></html>';
    el.onload=()=>{
      if(frame===el&&!el.contentDocument.querySelector("#panel > *")){
        leave(el.contentWindow,false);
        toast("편지를 불러오지 못했어요. 연결을 확인하고 다시 열어 주세요.");
      }
    };
    document.body.append(el);
    el.focus();
  }
  function info(w){
    if(!ownsFrame(w))throw Error("No active workshop");
    const b=atlasBook(book),first=b.post?31:b.inn?21:13;
    return {n:book,title:b.title,host:b.host,ride:b.ride,places:b.stops.map(s=>s.place),
      motion:state.motion,
      collection:first>13?Array.from({length:10},(_,i)=>[...(atlasSave(first+i)?.tale?.endings||[])]):null,
      memories:Array.from({length:first>13?9:7},(_,i)=>atlasSave(first+i)?.tale?.endings[0]||""),
      stamps:b.post?Array.from({length:10},(_,i)=>atlasSave(31+i)?.delivered?atlasBook(31+i).post.mail.mark:""):null};
  }
  function start(w,defaults){
    if(!ownsFrame(w))throw Error("No active workshop");
    const saved=book===12?owner.paper:owner.tale;
    if(saved)return JSON.parse(JSON.stringify(saved));
    if(current()&&atlasNow().book===book){
      defaults.stage=atlasNow().act;
      if(book===12 && defaults.stage===4)defaults.choice=routeNames[owner.answers[7]]||"invite";
    }
    if(book>12)defaults.before=atlasEnd(book)?65:atlasNow().n-1;
    defaults.mute=!state.sound;
    return defaults;
  }
  // Encode the newly solved puzzle in the format understood by older clients.
  function completedTrial(d){
    switch(d.mode){
      case "stamp":return atlasShuffle(6,d.seed).flatMap((v,i)=>v<3?[i]:[]);
      case "rail":{
        const moves=[];
        for(let k=postSwap(postCars(d,moves));k>=0;k=postSwap(postCars(d,moves)))moves.push(k);
        return moves;
      }
      case "path":return trailRoute(d).slice();
      case "balance":return heatHint(d,[]);
      case "picture":return [0,0,0,0];
      case "pairs":case "order":return d.target.map((_,i)=>i).sort((x,y)=>d.target[x]-d.target[y]);
      case "weave":case "measure":case "stars":case "repeat":return d.target.slice();
      default:throw Error("Unknown album puzzle");
    }
  }
  function finishAct(p){
    const a=p.stage;
    if(!current()||atlasNow().book!==book||atlasNow().act!==a)return;
    const side=Number(p.choice==="dinner"||p.choice==="b");
    for(const i of [2*a,2*a+1])if(owner.answers[i]===-1)owner.answers[i]=side;
    if(a<4){
      const d=trialSpec(book,a);
      if(!trialSolved(d,owner.moves[a]))owner.moves[a]=completedTrial(d);
    }else owner.routes.push(side);
    const last=13*(a+1);
    owner.renewedFrom??=atlasNow().n;
    for(let i=a*13+1;i<=last;i++){
      const key=atlasKey(book,i);
      if(done(key))continue;
      if(state.installed[key]){
        for(const id of tasks[key].needs)if(!state.installed[key].includes(id))state.installed[key].push(id);
      }
      state.complete.push(key);
      completedGoals.add(key);
    }
    savedHistory=null;
    state.task=atlasKey(book,Math.min(last+1,65));
    state.room=tasks[state.task].room;
  }
  function store(w,raw){
    if(!ownsFrame(w))return false;
    const p=JSON.parse(raw);
    if(!valid(p,book))return false;
    if(p.solved)finishAct(p);
    if(book===12)owner.paper=p;
    else owner.tale=p;
    save();
    return !saveFailed;
  }
  function leave(w,album){
    if(!ownsFrame(w))return;
    frame.remove();
    frame=owner=null;
    render();
    if(album&&atlasEnd(book))atlasAlbum(book,true);
  }
  return {supports,current,objective,open,info,start,store,valid,leave,completedTrial};
})();
