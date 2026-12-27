"use strict";

// The paper workshop shares the current device/account slot. A completed act
// unlocks the same room and collectible as the corresponding original act.
window.paperCourse = (() => {
  let frame, owner;
  const routeNames = ["invite","dinner"];
  const tokens = new Set("leaf paper pattern fold wing bird thread bow petal flower ink bottle feather pen script sealed bead wax stamp card invite veg dew water broth pot ore spoon pair meal swatch wrap dinner".split(" "));
  const acts = ["종이학과 매듭 편지","사라진 네 글자","단풍 물레방아","다온의 답장","종이학 비행탑"];
  const current = () => atlasNow()?.book===12 && !atlasEnd(12) && !state.voy12.run;
  const ownsFrame = w => frame && frame.contentWindow===w && owner===state.voy12;
  function valid(p) {
    const list=(v,n,check)=>Array.isArray(v)&&v.length===n&&v.every(check);
    const unique=(v,choices)=>Array.isArray(v)&&new Set(v).size===v.length&&v.every(x=>choices.includes(x));
    return !!p && Number.isInteger(p.stage) && p.stage>=0 && p.stage<=4 &&
      (routeNames.includes(p.choice) || (p.choice==="" && p.stage<4 && !(p.stage===3&&p.solved))) &&
      list(p.board,12,x=>x===null||tokens.has(x)) &&
      unique(p.picked,[0,1,2,3,4,5]) && p.picked.length<=4 &&
      list(p.rot,16,x=>Number.isInteger(x)&&x>=0&&x<4) &&
      unique(p.endings,routeNames) && unique(p.medals,[...routeNames,"start"]) &&
      [p.solved,p.expert,p.mute].every(x=>typeof x==="boolean") &&
      Number.isInteger(p.steps) && p.steps>=0 && p.steps<5 &&
      Number.isSafeInteger(p.tips) && p.tips>=0;
  }
  function objective(){
    const p=state.voy12.paper, a=p?.stage??atlasNow().act;
    updateMarkup($("#objective"),action("paper12",img("craft126","종이학"),"quest-icon")+
      action("paper12","<strong>"+acts[a]+"</strong><span>다온의 편지 · "+(a+1)+"막</span>","quest-body")+
      action("paper12",p?"이어하기":"편지 열기"));
  }
  function open(){
    if(!state.voy12||frame||state.voy12.run)return;
    closeDialog();
    closeBench();
    owner=state.voy12;
    frame=document.createElement("iframe");
    frame.title="12장 · 강을 거슬러 온 종이학";
    frame.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;background:#112c2c;z-index:9999";
    frame.srcdoc='<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="paper.css?v=33"></head><body><script src="paper.js?v=33"></script></body></html>';
    frame.onload=()=>{
      if(frame && !frame.contentDocument.getElementById("wrap")){
        leave(frame.contentWindow,false);
        toast("편지를 불러오지 못했어요. 연결을 확인하고 다시 열어 주세요.");
      }
    };
    document.body.append(frame);
    frame.focus();
  }
  function start(w,defaults){
    if(!ownsFrame(w))throw Error("No active workshop");
    if(owner.paper)return JSON.parse(JSON.stringify(owner.paper));
    if(current()){
      defaults.stage=atlasNow().act;
      if(defaults.stage===4)defaults.choice=routeNames[owner.answers[7]]||"invite";
    }
    defaults.mute=!state.sound;
    return defaults;
  }
  function finishAct(p){
    const a=p.stage;
    if(!current()||atlasNow().act!==a)return;
    // Retain existing dialogue choices, decorations, installed parts and
    // solved puzzles. Encode new puzzles in the legacy album format as well.
    for(const i of [2*a,2*a+1]){
      if(owner.answers[i]===-1)owner.answers[i]=Number(p.choice==="dinner");
    }
    if(a<4){
      const d=trialSpec(12,a);
      if(!trialSolved(d,owner.moves[a])){
        owner.moves[a]=[()=>trailRoute(d).slice(),()=>heatHint(d,[]),()=>d.target.slice(),
          ()=>d.target.map((_,i)=>i).sort((x,y)=>d.target[x]-d.target[y])][a]();
      }
    }else owner.routes.push(routeNames.indexOf(p.choice));
    const last=13*(a+1);
    owner.renewedFrom??=atlasNow().n;
    for(let i=a*13+1;i<=last;i++){
      const key=atlasKey(12,i);
      if(done(key))continue;
      if(state.installed[key]){
        for(const id of tasks[key].needs)if(!state.installed[key].includes(id))state.installed[key].push(id);
      }
      state.complete.push(key);
      completedGoals.add(key);
    }
    savedHistory=null;
    state.task=atlasKey(12,Math.min(last+1,65));
    state.room=tasks[state.task].room;
  }
  function store(w,raw){
    if(!ownsFrame(w))return false;
    const p=JSON.parse(raw);
    if(!valid(p))return false;
    if(p.solved)finishAct(p);
    owner.paper=p;
    save();
    return !saveFailed;
  }
  function leave(w,album){
    if(!ownsFrame(w))return;
    frame.remove();
    frame=owner=null;
    render();
    if(album&&atlasEnd(12))atlasAlbum(12,true);
  }
  return {current,objective,open,start,store,valid,leave};
})();
