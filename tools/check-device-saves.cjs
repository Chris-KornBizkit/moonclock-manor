"use strict";

// Run with node tools/check-device-saves.cjs. Simulate browser tabs without any network access.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "..", "device-saves.js"), "utf8");
const saveKey = "moonClockManor.chapter1.v1";
const initial = JSON.stringify({ complete: ["seat"], board: [1,2,3] });
const devices = [initial, '{"road":{"progress":356}}', '{"eve":{"progress":432}}'];

function browser(legacy) {
  const data = new Map([[saveKey, legacy]]);
  const localStorage = {
    get length() { return data.size; },
    key: i => [...data.keys()][i],
    getItem: k => data.get(k) ?? null,
    setItem(k,v) {
      if (this.full) throw Error("quota");
      data.set(k, v);
    },
    removeItem: k => data.delete(k)
  };
  const tab = () => vm.runInNewContext(source + "\ndeviceSaves", { localStorage, saveKey, crypto });
  return { tab, localStorage, data };
}

const ids = new Set();
for (const raw of devices) {
  const {tab, localStorage, data} = browser(raw);
  const guest = tab(), second = tab();
  assert.equal(guest.read(), raw);
  assert.equal(second.read(), raw);
  assert.equal(data.size, 1);
  const slot = guest.create("owner", "휴대폰", raw);
  ids.add(slot.id);
  localStorage.full = true;
  assert.throws(() => guest.select(slot, true), /quota/);
  assert.equal(tab().read(), raw);
  localStorage.full = false;
  guest.select(slot, true);
  assert.throws(() => second.write("stale"), /stale/);
  const game = tab(), other = tab();
  assert.equal(game.read(), raw);
  assert.equal(other.read(), raw);
  const sent = game.slot();
  game.write("next mission");
  assert.throws(() => other.write("stale"), /stale/);
  game.acknowledge(sent, 1, 1000);
  assert.equal(game.slot().dirty, true);
  assert.equal(game.slot().raw, "next mission");
  game.acknowledge(game.slot(), 2, 2000);
  assert.equal(game.slot().dirty, false);
  assert.equal(game.list("stranger").length, 0);
  localStorage.full = true;
  assert.throws(() => game.write("full"), /quota/);
  assert.equal(tab().read(), "next mission");
  localStorage.full = false;
  assert.ok(game.replace("import"));
  const restored = tab();
  assert.equal(restored.read(), "import");
  assert.notEqual(restored.slot().id, slot.id);
  const prior = restored.list("owner").find(s => s.id === slot.id);
  assert.equal(prior.raw, "next mission");
  restored.select(prior);
  const session = tab();
  assert.equal(session.read(), "next mission");
  session.select(null);
  const offline = tab();
  assert.equal(offline.read(), raw);
  assert.equal(data.get(saveKey), raw);
  assert.equal(offline.replace("new local"), false);
  assert.equal(offline.backup(), raw);
  assert.equal(tab().read(), "new local");
}
assert.equal(ids.size, 3);
console.log("Device saves passed: guest originals, three slots, tab conflicts, quota, offline edits, imports and logout.");

// Three separate installations start with their own linked game. The shared
// slot is a new working copy, never an in-place edit of any original.
for (const raw of devices) {
  const { tab, localStorage } = browser(raw);
  const old = tab();
  old.read();
  const original = old.create("owner", "기존 기기", raw);
  old.select(original, true);
  const game = tab();
  assert.equal(game.read(), raw);
  const first = { raw: devices[2], revision: 1, synced: 1, dirty: false, name: "PC" };
  localStorage.full = true;
  assert.throws(() => game.adopt("owner", null, first), /quota/);
  assert.equal(tab().read(), raw);
  localStorage.full = false;
  game.adopt("owner", null, first);
  assert.equal(tab().read(), devices[2]);
  assert.equal(game.shared("other"), null);
  const clean = game.slot();
  game.write("offline move");
  assert.throws(() => game.adopt("owner", clean, first), /changed/);
  const sent = game.slot();
  game.write("another move");
  assert.notEqual(game.slot().draft, sent.draft);
  game.acknowledge(sent, 2, 4);
  assert.equal(game.slot().dirty, true);
  assert.equal(game.slot().raw, "another move");
  game.acknowledge(game.slot(), 3, 5);
  game.adopt("owner", game.slot(), { ...first, revision: 4, raw: "phone update" });
  assert.equal(tab().read(), "phone update");
  game.replace("restored game");
  const next = tab();
  assert.equal(next.read(), "restored game");
  assert.ok(next.slot().replace && next.slot().dirty);
  assert.equal(next.slot().revision, 4);
  assert.ok(next.list("owner").some(s => s.preserved && s.raw === "phone update"));
  assert.equal(next.list("owner").find(s => s.id === original.id).raw, raw);
  next.select(null);
  const guest = tab();
  assert.equal(guest.read(), raw);
  assert.equal(guest.shared("owner").raw, "restored game");
  guest.adopt("other", null, { ...first, raw: "different account" });
  assert.equal(tab().read(), "different account");
  assert.equal(guest.shared("owner").raw, "restored game");
}
console.log("Shared saves passed: three originals, offline races, recovery, account switching and quota.");
