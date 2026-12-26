"use strict";

// Run the actual initial sync with a fake cloud and a separate in-memory device.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const client = read("cloud-saves.js").replace(/await import\("\.\/cloud-store\.mjs[^"]*"\)/, "api");
const source = ["road-model.js", "sur-model.js", "eve-model.js", "device-saves.js"]
  .map(read).join("\n") + "\n" + client;
const key = "test";
const uid = "player";
const chapter = (n, goals = 0) => ({ n, complete: ["a", "b", "c"].slice(0, goals) });
const save = (s, synced, name = "기기") => ({ name, raw: JSON.stringify(s), synced, revision: 1 });

async function sync(items, { guest, local, current, guestTime } = {}) {
  const data = new Map();
  if (guest) data.set(key, JSON.stringify(guest));
  if (guestTime) data.set(key + ".device.guestSavedAt", String(guestTime));
  for (const slot of local || []) data.set(key + ".device.slot." + slot.id, JSON.stringify(slot));
  const start = { ...save(guest || chapter(1), 0), id: "starting", uid, dirty: false };
  data.set(key + ".device.active", start.id);
  data.set(key + ".device.slot." + start.id, JSON.stringify(start));
  const before = new Map(data);
  const originalItems = JSON.stringify(items);
  let created = 0, result;
  const noop = () => {};
  const context = vm.createContext({
    Blob, saveKey: key, document: { addEventListener: noop }, window: { addEventListener: noop },
    navigator: { userAgent: "test" }, clearTimeout, setTimeout: noop, gameStarted: false, saveFailed: false, unreadableSave: null,
    localStorage: {
      get length() { return data.size; },
      key: i => [...data.keys()][i],
      getItem: k => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v)
    },
    chapters: Array.from({ length: 100 }, () => ({ goals: ["a", "b", "c"] })),
    chapterIndex: s => s.n - 1, isManorSave: s => s && !s.invalid,
    loadSaveParts: async s => !s.offline, serializeGame: () => JSON.stringify(chapter(1)),
    api: {
      user: () => ({ uid }), ready: noop, latest: async () => current, watch: noop,
      list: async () => items,
      initialize: async (_, name, raw) => { created++; return { raw, name, revision: 1, synced: 123 }; }
    }
  });
  const { vault, cloud } = vm.runInContext(source + "\n({vault:deviceSaves,cloud:cloudSaves})", context);
  vault.read();
  await cloud.resume(raw => { result = JSON.parse(raw); return true; });
  for (const [k, raw] of before) if (k !== key + ".device.active") assert.equal(data.get(k), raw);
  assert.equal(JSON.stringify(items), originalItems);
  assert.equal(created, !current && result ? 1 : 0);
  return result;
}

(async () => {
  const a = chapter(12), b = chapter(35), c = chapter(52);
  for (const order of [[a,b,c], [c,b,a], [b,c,a]]) {
    assert.deepEqual(await sync(order.map((s, i) => save(s, i + 1))), c);
  }
  const more = chapter(35, 2);
  assert.deepEqual(await sync([save(more, 1), save(chapter(35, 1), 2)]), more);
  assert.deepEqual(await sync([save(more, 5), save(c, 1)]), c);
  const tie = { ...more, sound: true };
  assert.deepEqual(await sync([save(more, 8), save(tie, 9)]), tie);
  assert.deepEqual(await sync([save(tie, 9)], { guest: more, guestTime: 10 }), more);
  assert.deepEqual(await sync([save(tie, 9)], { guest: more }), tie);
  const us = { road: { progress: 6500 } }, sur = { sur: { progress: 1 } };
  const eve = { eve: { progress: 0, active: false } };
  assert.deepEqual(await sync([save(us, 2), save(sur, 1)]), sur);
  assert.deepEqual(await sync([save(us, 12), save(sur, 11), save(eve, 2)]), eve);
  assert.deepEqual(await sync([save(a, 1), save({ ...eve, invalid: true }, 3), { raw: "{" }]), a);
  assert.equal(await sync([save(a, 1), save({ ...eve, offline: true }, 2)]), undefined);
  assert.deepEqual(await sync([save(a, 4)], { guest: c }), c);
  assert.deepEqual(await sync([save(a, 5)], { local: [
    { ...save(b, 3), uid, id: "dirty", dirty: true, changed: 6 },
    { ...save(c, 4), uid: "other", id: "foreign" },
    { ...save(c, 6), uid, id: "backup", preserved: true }
  ] }), b);
  assert.deepEqual(await sync([save(c, 5, "복원 전 계정 기록"), save(c, 6, "동시 진행 · PC"), save(b, 4)]), b);
  assert.deepEqual(await sync([save(c, 5)], { guest: b, current: save(a, 1) }), a);
  console.log("PASS initial sync, season/chapter/goal/time ordering, existing account, invalid saves and originals");
})().catch(error => { console.error(error); process.exitCode = 1; });
