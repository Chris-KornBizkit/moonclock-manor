"use strict";

// Save transfers stay on the device. Validate all IDs before they reach the renderer.
function isManorSave(s) {
  const record = v => v !== null && typeof v === "object" && !Array.isArray(v);
  const known = (dict, key) => typeof key === "string" && Object.hasOwn(dict, key);
  const unique = list => Array.isArray(list) && new Set(list).size === list.length;
  const complete = key => s.complete.includes(key);
  const unlockedTask = key => known(tasks,key) && tasks[key].unlocks.every(complete);
  const delivery = (value,key) => complete(key) ? value === "collected" :
    value === "waiting" || (["stamped","travelling","arrived"].includes(value) && unlockedTask(key));
  const variant = n => n === 0 || n === 1;

  if (!record(s) || !known(rooms,s.room) || !unique(s.complete) || !s.complete.every(unlockedTask) ||
      !unlockedTask(s.task) || typeof s.sound !== "boolean" || typeof s.motion !== "boolean" ||
      !delivery(s.shipment,"mail") || !record(s.installed) || !record(s.design)) return false;
  if (!Array.isArray(s.board) || s.board.length !== 25 || !s.board.every(id =>
    id === null || (known(items,id) && items[id].family))) return false;
  if (!Object.entries(s.installed).every(([key,list]) => unlockedTask(key) && unique(list) &&
    list.every(id=>tasks[key].needs.includes(id)))) return false;
  if (!Object.entries(s.design).every(([key,value]) => known(choices,key) && variant(value))) return false;
  const chapter = s.hill ? hillTasks : s.lake ? lakeTasks : mansionTasks;
  if (!known(chapter,s.task) || (complete(s.task) && !["ride","album","flight"].includes(s.task))) return false;
  for (const [key,field] of Object.entries(choices)) {
    const required = s.hill || known(mansionTasks,field.need) || (s.lake && known(lakeTasks,field.need));
    if (required && !variant(s.design[key])) return false;
  }
  if (!s.hill && (hillRooms.includes(s.room) || s.complete.some(k=>known(hillTasks,k)))) return false;
  if (s.hill && (!s.lake || !record(s.hill))) return false;
  if (s.room !== "parlor" && !complete("door")) return false;
  if (!s.lake) return !["dock","tea"].includes(s.room) && s.complete.every(k=>known(mansionTasks,k));

  const {mail,drawer,cards,voyage} = s.lake;
  const photo = p => record(p) && ["cups","deck","duck","awning"].every(k=>variant(p[k]));
  if (!complete("ride") || (s.room === "dock" && !complete("salon")) ||
      !delivery(mail,"lakeMail") || !(s.hill?["house","lake","hill"]:["house","lake"]).includes(drawer) || !record(cards) ||
      complete("album") !== (Object.keys(cards).length > 0) ||
      !Object.entries(cards).every(([route,p])=>known(routes,route) && photo(p))) return false;
  if (s.hill) {
    const h = s.hill;
    const requiredRoom = {saloon:"stairs",terrace:"music",summit:"bridge"}[s.room];
    if (!cards.rose || !cards.rail || !delivery(h.mail,"bellMail") ||
        (requiredRoom && !complete(requiredRoom)) || typeof h.playing !== "boolean" ||
        !Number.isInteger(h.lit) || h.lit<0 || h.lit>7 ||
        (h.lit && !unlockedTask("lights")) || complete("lights") !== (h.lit===7) ||
        (h.playing && !["lights","flight"].includes(s.task))) return false;
    if (h.trip !== null && (!record(h.trip) || !complete("lights") || !known(routes,h.trip.stamp) ||
        ![0,1,2,3,4].includes(h.trip.step))) return false;
    if (complete("flight") !== (h.picture !== null)) return false;
    if (h.picture !== null && (!record(h.picture) || !known(routes,h.picture.stamp) ||
        !record(h.picture.design) || !Object.keys(choices).every(k=>variant(h.picture.design[k])))) return false;
  }
  return voyage === null || (record(voyage) && complete("launch") && known(routes,voyage.route) &&
    [0,1,2].includes(voyage.position) && (voyage.photo === null || photo(voyage.photo)));
}

const transferCommands = {
  transfer() {
    show("transfer","저장 파일",
      "<p>이 기기에서 파일을 내려받아 다른 기기로 보내세요. 새 기기의 첫 화면이나 설정에서 파일을 불러오면 이어서 플레이할 수 있어요.</p>",
      action("writeSave","내려받기") + action("readSave","불러오기","secondary"));
  },
  writeSave() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({game:saveKey, state})], {type:"application/json"}));
    const link = document.createElement("a");
    link.download = "moonclock-" + new Date().toISOString().slice(0,10) + ".json";
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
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
    if (file.size > 65536) throw new Error();
    const backup = JSON.parse(await file.text());
    if (backup.game !== saveKey || !isManorSave(backup.state)) throw new Error();
    loaded = backup.state;
  } catch {
    return show("invalid-save","파일을 읽을 수 없어요",
      "<p>달태엽 저택에서 내려받은 저장 파일을 선택해 주세요. 현재 진행 상황은 그대로예요.</p>",
      action("readSave","다시 선택"));
  }
  const number = loaded.hill ? 3 : loaded.lake ? 2 : 1;
  const goals = chapters[number-1].goals;
  const count = goals.filter(key=>loaded.complete.includes(key)).length;
  const warning = $("#titleScreen").hidden ? "이 브라우저의 진행 상황을 파일 내용으로 바꿀까요?" : "여기서 이어서 플레이할까요?";
  show("restore","저장 파일 불러오기",
    `<p>제${number}장 · ${rooms[loaded.room]} · 목표 ${count} / ${goals.length}</p><p>${warning}</p>`,
    action("close","취소","secondary") + '<button class="primary" id="loadConfirmed">불러오기</button>');
  $("#loadConfirmed").onclick = () => {
    try {
      localStorage.setItem(saveKey,JSON.stringify(loaded));
    } catch {
      return show("restore-error","저장 공간이 부족해요","<p>이 브라우저의 저장 공간을 확인해 주세요.</p>");
    }
    location.reload();
  };
});
