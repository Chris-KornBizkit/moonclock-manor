"use strict";

// Manual file transfers stay on the device. Validate all IDs before they reach the renderer.
function isManorSave(s) {
  const record = v => v !== null && typeof v === "object" && !Array.isArray(v);
  const known = (dict, key) => typeof key === "string" && Object.hasOwn(dict, key);
  const unique = list => Array.isArray(list) && new Set(list).size === list.length;
  if (!record(s) || !Array.isArray(s.complete)) return false;
  for(const part of [s.sur,s.eve]){
    if(part?.dispatch!==undefined && (typeof part.dispatch!=="string" ||
        part.dispatch.length>(part===s.sur?100:150) || /[^01-]/.test(part.dispatch)))return false;
  }
  const goals = new Set(s.complete);
  const complete = key => goals.has(key);
  const unlockedTask = key => known(tasks,key) && tasks[key].unlocks.every(complete);
  const delivery = (value,key) => complete(key) ? value === "collected" :
    value === "waiting" || (["stamped","travelling","arrived"].includes(value) && unlockedTask(key));
  const variant = n => n === 0 || n === 1;

  if (!known(rooms,s.room) || goals.size !== s.complete.length || !s.complete.every(unlockedTask) ||
      !unlockedTask(s.task) || typeof s.sound !== "boolean" || typeof s.motion !== "boolean" ||
      !delivery(s.shipment,"mail") || !record(s.installed) || !record(s.design)) return false;
  if (!Array.isArray(s.board) || s.board.length !== 25 || !s.board.every(id =>
    id === null || (known(items,id) && items[id].family))) return false;
  if (!Object.entries(s.installed).every(([key,list]) => unlockedTask(key) && unique(list) &&
    list.every(id=>tasks[key].needs.includes(id)))) return false;
  if (!Object.entries(s.design).every(([key,value]) => known(choices,key) && variant(value))) return false;
  const index = chapterIndex(s);
  const chapter = chapters[index];
  if (!known(chapter.tasks,s.task) || (complete(s.task) && s.task!==chapter.goals[chapter.goals.length-1])) return false;
  for (const [key,field] of Object.entries(choices)) {
    const required = chapterOf[field.need]<=index;
    if (required && !variant(s.design[key])) return false;
  }
  if (!s.hill && (hillRooms.includes(s.room) || s.complete.some(k=>known(hillTasks,k)))) return false;
  if (!s.forest && (forestRooms.includes(s.room) || s.complete.some(k=>known(forestTasks,k)))) return false;
  if (!validAtlas(s,complete,record,unique,index)) return false;
  if (s.road !== undefined && (!(s.voy100?.welcome >= 0) || typeof roadModel === "undefined" ||
      !roadModel.valid(s.road))) return false;
  if (s.sur!==undefined && (!s.road?.message || typeof surModel==="undefined" ||
      !surModel.valid(s.sur) || (s.sur.active && s.road.active))) return false;
  if (s.eve !== undefined && (s.sur?.version !== 2 || s.sur.finale !== 4 || !s.sur.letter ||
      typeof eveModel === "undefined" || !eveModel.valid(s.eve) ||
      (s.eve.active && (s.sur.active || s.road.active)))) return false;
  if (s.snow!==undefined) {
    if (!record(s.snow)||!s.sky||!complete("bloom60")||!validSnowSave(s,complete,unique,record)) return false;
  } else if (snowRooms.includes(s.room)||s.complete.some(k=>known(snowTasks,k))) return false;
  if (s.sky!==undefined) {
    if (!record(s.sky)||!s.abyss||!complete("deep55")||!validSkySave(s,complete,unique,record)) return false;
  } else if (skyRooms.includes(s.room)||s.complete.some(k=>known(skyTasks,k))) return false;
  if (s.abyss) {
    if (!record(s.abyss) || !s.tide || !complete("waveRide") || !validDeepSave(s,complete,unique,record)) return false;
  } else if (deepRooms.includes(s.room) || s.complete.some(k=>known(abyssTasks,k))) return false;
  if (s.tide) {
    const t=s.tide;
    if (!record(t) || !s.playhouse || !complete("premiere") || !delivery(t.mail,"tideMail") ||
        (tideRooms.includes(s.room) && !complete(tideGate[s.room])) ||
        !Array.isArray(t.tiles) || t.tiles.length!==9 ||
        !t.tiles.every((n,i)=>Number.isInteger(n) && n>=0 && n<tileTurns(i)) ||
        (complete("relight") && !lightPath(t.tiles).solved) ||
        !unique(t.relics) || !t.relics.every(n=>[1,2,3].includes(n)) ||
        complete("waveRide")!==(t.relics.length>0)) return false;
    const v=t.trip;
    if (v!==null && (!record(v) || !unlockedTask("waveRide") || ![0,1,2,3].includes(v.height) ||
        !["swing","catch","depths"].includes(v.phase) || (v.height===0 && v.phase!=="swing") ||
        typeof v.paused!=="boolean")) return false;
  } else if (tideRooms.includes(s.room) || s.complete.some(k=>known(tideTasks,k))) return false;
  if (s.playhouse) {
    const p=s.playhouse;
    const seat=n=>[0,1,2].includes(n);
    if (!record(p) || !s.forest || !complete("homecoming") || !delivery(p.mail,"stageMail") ||
        ![0,1,2,3].includes(p.cues) || complete("cue")!==(p.cues===3) ||
        (p.cues>0 && !unlockedTask("cue")) || !unique(p.tickets) || !p.tickets.every(seat) ||
        complete("premiere")!==(p.tickets.length>0) ||
        (theatreRooms.includes(s.room) && !complete(s.room==="villa"?"footbridge":"lounge"))) return false;
    if (p.show!==null && (!record(p.show) || !complete("cue") || !seat(p.show.seat) ||
        ![0,1,2,3].includes(p.show.step) || typeof p.show.paused!=="boolean")) return false;
  } else if (theatreRooms.includes(s.room) || s.complete.some(k=>known(theatreTasks,k))) return false;
  if (s.forest) {
    const f=s.forest;
    const route=r=>Array.isArray(r) && r.length===2 && [0,1].includes(r[0]) && [2,3].includes(r[1]);
    const needsRoom={library:"passage",dome:"study",oak:"skylight"}[s.room];
    if (!record(f) || !s.hill || !complete("flight") || !delivery(f.mail,"pineMail") ||
        (needsRoom && !complete(needsRoom)) || !route(f.route) || typeof f.outbound!=="boolean" ||
        typeof f.tested!=="boolean" || f.tested!==complete("trial") ||
        !unique(f.flowers) || !f.flowers.every(id=>[0,1,2,3].includes(id)) ||
        ![-1,0,1,2,3].includes(f.light) || (f.light!==-1 && f.flowers.length!==4)) return false;
    if (complete("homecoming") ? !(f.flowers.some(n=>n<2) && f.flowers.some(n=>n>=2)) :
        (f.flowers.length!==0 || f.outbound)) return false;
    if (f.trip!==null && (!record(f.trip) || !f.tested || !route(f.trip.route) ||
        ![0,1,2,3].includes(f.trip.step) || typeof f.trip.paused!=="boolean" ||
        typeof f.trip.outbound!=="boolean" || (f.trip.outbound && !complete("homecoming")))) return false;
  }
  if (s.hill && (!s.lake || !record(s.hill))) return false;
  if (s.room !== "parlor" && !complete("door")) return false;
  if (!s.lake) return !["dock","tea"].includes(s.room) && s.complete.every(k=>known(mansionTasks,k));

  const {mail,drawer,cards,voyage} = s.lake;
  const photo = p => record(p) && ["cups","deck","duck","awning"].every(k=>variant(p[k]));
  if (!complete("ride") || (s.room === "dock" && !complete("salon")) ||
      !delivery(mail,"lakeMail") || !chapters.slice(0,index+1).some(c=>c.drawer===drawer) || !record(cards) ||
      complete("album") !== (Object.keys(cards).length > 0) ||
      !Object.entries(cards).every(([route,p])=>known(routes,route) && photo(p))) return false;
  if (s.hill) {
    const h = s.hill;
    const requiredRoom = {saloon:"stairs",terrace:"music",summit:"bridge"}[s.room];
    if (!cards.rose || !cards.rail || !delivery(h.mail,"bellMail") ||
        (requiredRoom && !complete(requiredRoom)) || typeof h.playing !== "boolean" ||
        !Number.isInteger(h.lit) || h.lit<0 || h.lit>7 ||
        (h.lit && !unlockedTask("lights")) || complete("lights") !== (h.lit===7) ||
        (h.playing && !s.forest && !["lights","flight"].includes(s.task))) return false;
    if (h.trip !== null && (!record(h.trip) || !complete("lights") || !known(routes,h.trip.stamp) ||
        ![0,1,2,3,4].includes(h.trip.step))) return false;
    if (complete("flight") !== (h.picture !== null)) return false;
    // Older photos capture only the decor available in the first three chapters.
    if (h.picture !== null && (!record(h.picture) || !known(routes,h.picture.stamp) ||
        !record(h.picture.design) || !Object.entries(choices).every(([k,c])=>
          chapterOf[c.need]>2 || variant(h.picture.design[k])))) return false;
  }
  return voyage === null || (record(voyage) && complete("launch") && known(routes,voyage.route) &&
    [0,1,2].includes(voyage.position) && (voyage.photo === null || photo(voyage.photo)));
}

function downloadGame(data, label) {
  const url = URL.createObjectURL(new Blob([data], {type:"application/json"}));
  const link = document.createElement("a");
  link.download = label + new Date().toISOString().slice(0,10) + ".json";
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

function showRecovery() {
  show("recovery","저장 기록 확인",
    "<p>이 기기의 기록을 읽을 수 없어 원본을 보관했습니다. 원본을 내려받거나 정상 저장 파일을 불러오세요.</p>"+
    action("account","Google 저장 확인","line7")+action("downloadOriginal","원본 내려받기","line7")+action("readSave","저장 파일 불러오기","line7"),
    action("reset","처음부터","secondary small")+action("retrySave","다시 읽기","primary small"));
}

const transferCommands = {
  account: openSaveCenter,
  retrySave() { location.reload(); },
  downloadOriginal() {
    if (unreadableSave !== null) downloadGame(unreadableSave,"moonclock-recovery-");
  },
  transfer() {
    show("transfer","저장 파일",
      "<p>이 기기에서 파일을 내려받아 다른 기기로 보내세요. 새 기기의 첫 화면이나 설정에서 파일을 불러오면 이어서 플레이할 수 있어요.</p>",
      action("writeSave","내려받기") + action("readSave","불러오기","secondary"));
  },
  writeSave() {
    downloadGame(JSON.stringify({game:saveKey, state}),"moonclock-");
  },
  readSave() {
    const input = $("#saveFile");
    input.value = "";
    input.click();
  }
};

document.querySelector("#saveFile").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  let loaded;
  try {
    if (file.size > 524288) throw new Error();
    const backup = JSON.parse(await file.text());
    if (backup.game !== saveKey) throw new Error();
    if (!(await loadSaveParts(backup.state))) return wingLoadError(false);
    if (!isManorSave(backup.state)) throw new Error();
    loaded = backup.state;
  } catch {
    return show("invalid-save","파일을 읽을 수 없어요",
      "<p>달시계 우편국에서 내려받은 저장 파일을 선택해 주세요. 현재 진행 상황은 그대로예요.</p>",
      action("readSave","다시 선택"));
  }
  const number = chapterIndex(loaded)+1;
  const {goals:count,total}=journey.mansion(loaded,number);
  const warning = deviceSaves.slot() ? "현재 기록을 보관하고, 이 파일을 같은 계정의 모든 기기에 적용할까요?" : unreadableSave !== null || $("#titleScreen").hidden ? "이 브라우저의 진행 상황을 파일 내용으로 바꿀까요?" : "여기서 이어서 플레이할까요?";
  show("restore","저장 파일 불러오기",
    `<p>제${number}장 · ${rooms[loaded.room]} · 목표 ${count} / ${total}</p>${loaded.road ? "<p>시즌 2 · 미국 순회 " + journey.counter(2,loaded.road.progress) + "</p>" : ""}${loaded.sur?"<p>시즌 3 · 두 개의 열쇠 "+journey.counter(3,loaded.sur.progress)+"</p>":""}${loaded.eve?"<p>시즌 4 · 여섯 시, 서울역에서 "+journey.counter(4,loaded.eve.progress)+"</p>":""}<p>${warning}</p>`,
    action("close","취소","secondary") + '<button class="primary" id="loadConfirmed">불러오기</button>');
  $("#loadConfirmed").onclick = () => {
    try {
      deviceSaves.replace(JSON.stringify(loaded));
    } catch {
      return show("restore-error","저장 공간이 부족해요","<p>이 브라우저의 저장 공간을 확인해 주세요.</p>");
    }
    location.reload();
  };
});
