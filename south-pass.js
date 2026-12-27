"use strict";

// The dedicated top-level link enters the merge route immediately. Ordinary
// visits and account changes on the main game page keep their original pace.
const southPass = (() => {
  const requested = window.top===window && new URLSearchParams(location.search).get("start")==="41";
  function clearRequest(){
    if(!requested)return;
    try { history.replaceState(null,"",location.pathname); } catch { /* file preview */ }
  }
  const eligible = () => {
    const n=chapterIndex()+1;
    return (n===14 && atlasEnd(14) || n===15 && !atlasEnd(15)) &&
      !state.voy16 && !state.voy41;
  };
  const key = id => saveKey+".beforeSouth."+(deviceSaves.slot()?.id || "guest")+"."+id;
  function original(){
    const id=state.voy41?.pass;
    if(typeof id!=="string"||!/^[a-f0-9-]{36}$/.test(id))return null;
    try { return localStorage.getItem(key(id)); } catch { return null; }
  }
  function settings(){
    if(eligible())return action("southOffer","<strong>41장 바로 가기</strong><span>기존 머지 방식 ›</span>","toggle");
    return original()?action("southBackup","<strong>이동 전 기록</strong><span>원본 내려받기 ›</span>","toggle"):"";
  }
  function download(){
    const raw=original();
    if(raw)downloadGame(JSON.stringify({game:saveKey,state:JSON.parse(raw)}),"moonclock-before-41-");
  }
  function offer(){
    if(!eligible())return;
    const linked=deviceSaves.slot()?.shared;
    show("south-offer","41장 · 소라문으로 이동",
      '<div class="item-row">'+img("coastShell")+'<strong>파도 소리가 나는 초인종</strong></div>'+
      '<p>이 기기에 이동 전 기록을 보관하고 15~40장의 남은 목표를 건너뜁니다. 모든 구역이 완주 상태로 열리고, 결말 한 개와 주민 부탁, 초대, 우편 배달이 기록돼요.</p>'+
      '<p>보드와 보관함은 그대로예요. 이동 전 기록은 이 기기의 설정에서 파일로 받을 수 있어요.</p>'+
      (linked?"<p>같은 Google 계정의 다른 기기에도 41장 진행이 동기화돼요.</p>":""),
      action("close","그대로 하기","secondary small")+action("southStart","41장 시작"));
  }
  // The legacy game requires consecutive unlocks and one route per finished
  // chapter. Keep earned choices, partial workshops, decorations and errands.
  function prepare(raw,id){
    const next=JSON.parse(raw), complete=new Set(next.complete);
    for(let n=15;n<=40;n++){
      const b=atlasBook(n),s=next[b.store]??=newAtlasRecord(n);
      s.answers=s.answers.map(v=>v===-1?0:v);
      s.moves=s.moves.map((m,i)=>{
        const d=trialSpec(n,i);
        return trialSolved(d,m)?m:paperCourse.completedTrial(d);
      });
      finishBook(n,s,!next.sound);
      for(let i=1;i<=65;i++){
        const k=atlasKey(n,i);
        if(complete.has(k))continue;
        if(next.installed[k])for(const item of tasks[k].needs)
          if(!next.installed[k].includes(item))next.installed[k].push(item);
        next.complete.push(k);
      }
    }
    next.voy41={...newAtlasRecord(41),pass:id};
    next.task=atlasKey(41,1);
    next.lake.drawer="voy41";
    next.room=wingId(41,0);
    if(!isManorSave(next))throw Error("invalid");
    return next;
  }
  // Give each completed book one playable ending. Bonus routes, alternate
  // endings and artisan medals remain available through the journal.
  function finishBook(n,s,mute){
    const prior=s.tale,choice=prior?.choice||((s.routes[0]??s.answers[9])===1?"b":"a");
    if(!s.routes.length)s.routes.push(choice==="a"?0:1);
    if(!prior?.endings.length)s.tale={
      stage:4,solved:true,choice,moves:[],board:Array(12).fill(null),
      medals:prior?.medals??[],endings:[choice],expert:prior?.expert??false,
      mute:prior?.mute??mute,tips:prior?.tips??0,before:65,percent:100
    };
    s.jobs.fill(1);
    s.run=null;
    if(atlasBook(n).inn)s.invited=true;
    if(atlasBook(n).post)s.delivered=true;
    delete s.skippedFrom;
  }
  function upgradeFirstPass(){
    // Only saves created by the original chapter pass have these two markers.
    if(!state.voy41?.pass||!state.voy40?.skippedFrom||saveFailed||unreadableSave!==null)return;
    const next=JSON.parse(JSON.stringify(state));
    for(let n=15;n<=40;n++){
      const s=next[atlasBook(n).store];
      if(s?.skippedFrom)finishBook(n,s,!next.sound);
    }
    if(!isManorSave(next))return;
    try{
      deviceSaves.write(JSON.stringify(next));
    }catch{
      return toast("완주 표시를 저장하지 못했어요. 새로고침 후 다시 확인해 주세요.");
    }
    state=next;
    render();
  }
  async function start(direct=false){
    if(!eligible()||(!direct && (currentDialog!=="south-offer"||!popup.open)))return;
    const owner=state,slot=deviceSaves.slot()?.id;
    show("south-load","소라문을 여는 중","<p>41장의 지도와 저장 기록을 확인하고 있어요.</p>",action("close","취소","secondary"));
    const panel=popup.firstElementChild;
    const ready=await loadWings(41);
    if(!popup.open||popup.firstElementChild!==panel)return;
    if(!ready)return wingLoadError(false);
    let next;
    try{
      if(state!==owner||!eligible()||deviceSaves.slot()?.id!==slot||unreadableSave!==null||saveFailed||
         !deviceSaves.current()||!isManorSave(state))throw Error("changed");
      const raw=JSON.stringify(state),id=crypto.randomUUID();
      next=prepare(raw,id);
      const data=JSON.stringify(next);
      if(new Blob([data]).size>524288)throw Error("oversize");
      localStorage.setItem(key(id),raw);
      deviceSaves.write(data);
    }catch(e){
      return show("south-error","이동을 멈췄어요","<p>현재 기록을 바꾸지 않았어요. 다른 탭의 진행과 이 기기의 저장 공간을 확인한 뒤 새로고침해 주세요.</p>",
        action("close","닫기","secondary")+action("writeSave","현재 기록 받기"));
    }
    clearRequest();
    state=next;
    lastNeed=selected=undoBoard=helping7=savedHistory=null;
    closeDialog();
    closeBench();
    render();
    openAtlas();
  }
  function onLoad(){
    upgradeFirstPass();
    if(!requested||popup.open||unreadableSave!==null)return;
    if(eligible())return start(true);
    if(state.voy41){
      clearRequest();
      if(state.task===atlasKey(41,1))openAtlas();
      return;
    }
    show("south-info","15장 기록에서 출발해요","<p>14장을 마쳤거나 15장을 진행 중인 기록에서만 이동할 수 있어요. 플레이하던 브라우저나 계정을 확인해 주세요.</p>",
      action("close","닫기","secondary")+action("account","기기와 계정"));
  }
  return {onLoad,settings,offer,start,download};
})();
