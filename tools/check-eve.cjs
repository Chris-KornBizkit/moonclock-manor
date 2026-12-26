"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const base = path.join(__dirname, "..");
const code = ["eve-model.js", "eve-data.js"].map((f) => fs.readFileSync(path.join(base, f), "utf8")).join("\n");
const [M, { towns, regions, maps, walks }] = vm.runInNewContext(code + "\n[eveModel,eveData];");
const assets = path.join(base, "assets", "eve");
const expected = new Set();
function art(id) {
  expected.add(id + ".webp");
}
const restore = (s) => JSON.parse(JSON.stringify(s));
function check(s) {
  const copy = restore(s);
  assert(M.valid(copy), "Invalid save at " + s.progress);
  return copy;
}
assert.equal(M.total, 7250);
assert.equal(towns.length, 150);
assert.equal(regions.length, 15);
assert.equal(maps.length, 18);
assert.equal(towns.filter((t) => t.country === "대한민국").length, 25);
assert.equal(towns.filter((t) => t.archive).length, 11);
assert.equal(towns[0].name, "타히티·파페에테");
assert(towns[149].name.startsWith("서울역"));
assert(towns.slice(125).every((t) => t.country === "대한민국"));
assert.equal(new Set(towns.map((t) => t.name)).size, 150);
for (const [i, [a, b, [left, right, south, north]]] of maps.entries()) {
  expected.add("m" + i + ".svg");
  for (const {
    n,
    xy: [lon, y],
  } of towns.slice(a, b)) {
    const x = lon < 0 ? lon + 360 : lon;
    assert(x >= left && x <= right && y >= south && y <= north, "Pin " + n + " outside map " + i);
  }
}
for (const [prefix, n] of Object.entries({
  g: 160,
  wings: 16,
  rail: 16,
  book: 15,
  cast: 4,
  duo: 4,
  final: 4,
})) {
  for (let i = 0; i < n; i++) art(prefix + i);
}
for (const n of [1, 2, 147, 148, 149, 150]) art("s" + n + "-3");
let s = check(M.fresh()),
  nCraft = 0,
  nTrials = 0,
  major = 0;
assert(!M.seat(s, 0) && !M.fit(s, 0) && !M.endScene(s, 1) && !M.beginShow(s) && !M.editReel(s, 0));
assert(!M.install(s, "train", 0, 0));
s.intro = true;
function merge(id) {
  if (id % 10 === 1) {
    assert(M.supply(s, Math.floor(id / 10)));
    return;
  }
  merge(id - 1);
  merge(id - 1);
  assert(M.move(s, s.board.indexOf(id - 1), s.board.lastIndexOf(id - 1)));
}
function deliver(c, course) {
  const progress = s.progress;
  assert(M.canRide(s, c));
  s.trip = { city: c, course, leg: 0 };
  assert(!M.finishTrip(s) && !M.advance(s));
  s.trip.leg++;
  s = check(s);
  s.trip.leg++;
  assert(M.finishTrip(s));
  assert(M.hasCard(s, c * 3 + course));
  assert.equal(s.progress, progress + (progress === M.ends[c] - 1 ? 1 : 0));
}
for (const [c, town] of towns.entries()) {
  assert.equal(town.n, c + 1);
  assert.equal(town.part, Math.floor(c / 10));
  assert.equal(town.chain.length, 4);
  assert.equal(town.gift, town.chain[3]);
  assert(
    [town.title, town.npc, town.ask, town.reply, town.letter, town.event, ...town.chain, ...town.sites].every(
      (x) => x && !/[<>"]/.test(x)
    )
  );
  assert.equal(town.sites.length, 3);
  for (let j = 0; j < 3; j++) art("s" + town.n + "-" + j);
  if (M.at(s.progress).width === 13) major++;
  while (s.progress < M.ends[c] - 1) {
    const t = M.at(s.progress);
    assert.equal(t.city, c);
    if (t.kind === "craft") {
      const id = M.recipe(s);
      assert(id);
      assert(!M.deliver(s));
      merge(id);
      assert(M.deliver(s));
      nCraft++;
    } else if (t.kind === "assemble") {
      assert(!M.advance(s));
      assert(M.fit(s, 2));
      assert(M.fit(s, 1));
      s = check(s);
      assert(!M.advance(s));
      assert(M.fit(s, 0));
      assert(M.advance(s));
    } else if (M.hasTrial(t)) {
      let game = M.trial(t, s.moves);
      assert(!game.done);
      while (!game.done) {
        assert(M.challenge(s, game.hint), "Puzzle at " + s.progress);
        if (s.moves.length === 1) s = check(s);
        game = M.trial(t, s.moves);
      }
      assert(s.moves.length <= 16);
      nTrials++;
      assert(M.advance(s));
    } else {
      if (t.kind === "focus") s.dial = M.target(t);
      assert(M.advance(s));
      if (t.kind === "close" && t.act === 3) {
        assert(M.unlocked(s, c));
        assert(M.install(s, "train", t.group * 3, c));
        assert(M.install(s, "train", t.group * 3 + 1, c));
        assert.equal(s.train[t.group * 3], -1);
        assert(M.install(s, "hall", t.group * 3, c));
      }
    }
    check(s);
  }
  deliver(c, c % 3);
  if (c % 10 === 9 && c < 149) s.journal++;
  s = check(s);
}
assert.equal(major, 25);
assert.equal(nTrials, 300);
assert.equal(s.progress, M.total);
assert(M.at(s.progress).finished);
assert(!M.advance(s));
const before = check(s);
for (let letter = 1; letter <= 3; letter++) {
  s = restore(before);
  assert(M.endScene(s));
  assert(!M.endScene(s));
  assert(M.seat(s, 1));
  s = check(s);
  assert(!M.endScene(s));
  assert(M.seat(s, 0));
  while (s.finale < 6) {
    assert(M.endScene(s));
    s = check(s);
  }
  assert(!M.endScene(s, 4));
  assert(M.endScene(s, letter));
  assert.equal(s.letter, letter);
  assert(!M.endScene(s, 1));
  assert(!M.editReel(s, 1));
  for (const id of [0, 4, 8]) assert(M.editReel(s, id));
  assert(!M.editReel(s, 12));
  assert(M.beginShow(s));
  assert(!M.editReel(s, 0));
  for (let i = 0; i < 15; i++) {
    s = check(s);
    assert.equal(s.show, i);
    assert(M.nextShow(s));
  }
  assert.equal(s.show, -1);
  assert(M.editReel(s, 0));
  assert(!M.beginShow(s));
}
for (let c = 0; c < 150; c++) for (let i = 0; i < 3; i++) if (!M.hasCard(s, c * 3 + i)) deliver(c, i);
assert(s.routes.every((r) => r === 7));
for (const patch of [
  { progress: 7251 },
  { routes: [] },
  { tickets: 1 },
  { parts: 3 },
  { moves: [1] },
  { reel: [1, 1] },
  { letter: 0 },
  { train: Array(45).fill(0) },
  { trip: { city: 150, course: 0, leg: 0 } },
]) {
  assert(!M.valid({ ...s, ...patch }));
}
for (const c of [147, 148]) {
  const stops = walks[c].stops;
  assert(walks[c].course && walks[c].title);
  assert.equal(stops.length, 5);
  assert.equal(stops[0].act + stops[0].step, 0);
  assert.equal(new Set(stops.map((v) => v.photo)).size, 5);
  let previous = -1;
  for (const v of stops) {
    const local = v.act * 13 + v.step;
    assert(local > previous && local < 65);
    previous = local;
    assert(v.story && v.label && v.title);
    if (v.photo < 3) assert.equal(v.label, towns[c].sites[v.photo]);
    art("s" + (c + 1) + "-" + v.photo);
  }
}
assert(walks[147].stops[1].label.includes("연무장길"));
assert(walks[148].stops[1].label.includes("더현대 서울"));
assert.equal(walks[148].stops[2].label, "여의도 한강공원");
assert.equal(expected.size, 697);
for (const f of expected) {
  const b = fs.readFileSync(path.join(assets, f));
  if (f.endsWith(".svg")) assert(b.includes("<svg"));
  else assert(b.toString("ascii", 8, 12) === "WEBP" && b.length > 500, f);
}
console.log(
  "Season 4 passed.",
  M.total,
  "objectives,",
  nCraft,
  "deliveries,",
  nTrials,
  "puzzles, 450 routes, 3 endings, 15 stops and",
  expected.size,
  "assets."
);
