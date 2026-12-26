"use strict";
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const context = vm.createContext({});
for (const file of ["sur-model.js", "sur-story.js"]) vm.runInContext(fs.readFileSync(file, "utf8"), context);
const { M, towns } = vm.runInContext("({M:surModel,towns:surStory})", context);
const s = M.fresh();
assert(M.valid(s));
s.intro = true;
assert.equal(towns.length, 100);
let puzzles = 0;
let crafts = 0;
function createItem(id) {
  const level = id % 10;
  if (level === 1) {
    assert(M.supply(s, Math.floor(id / 10)));
    return;
  }
  const count = () => s.board.filter((n) => n === id - 1).length;
  while (count() < 2) createItem(id - 1);
  assert(M.move(s, s.board.indexOf(id - 1), s.board.lastIndexOf(id - 1)));
}
while (s.progress < M.total) {
  const t = M.at(s.progress);
  assert.equal(towns[t.city].dialog[t.act].length, 2);
  assert(M.valid(s));
  if (t.kind === "craft") {
    const id = M.recipe(s);
    if (t.act === 3 && t.step === t.width - 2) assert.equal(id, (t.city + 3) * 10 + 4);
    createItem(id);
    assert(M.deliver(s));
    crafts++;
  } else if (M.hasTrial(t)) {
    let game = M.trial(t, s.moves);
    assert(!game.done);
    for (let i = 0; i < 30 && !game.done; i++) {
      assert(M.challenge(s, game.hint));
      assert(M.valid(s));
      game = M.trial(t, JSON.parse(JSON.stringify(s)).moves);
    }
    assert(game.done);
    puzzles++;
    assert(M.advance(s));
  } else if (t.kind === "close" && t.act === 4) {
    for (const course of [2, 0, 1]) {
      s.trip = { city: t.city, course, leg: 0 };
      assert(M.valid(s));
      s.trip.leg = 1;
      assert(M.valid(s));
      s.trip.leg = 2;
      assert(M.finishTrip(s));
    }
    if (t.city === 9) {
      const legacy = {
        ...s,
        version: 1,
        routes: s.routes.slice(0, 10),
        train: s.train.slice(0, 3),
        hall: s.hall.slice(0, 3),
        tones: s.tones.slice(0, 2),
      };
      for (const field of ["moves", "letter", "finale", "journal"]) delete legacy[field];
      assert(M.valid(legacy));
      assert(M.valid(M.upgrade(legacy)));
      assert.equal(M.at(M.upgrade(legacy).progress).city, 10);
    }
  } else {
    assert(M.advance(s));
    if (t.kind === "close" && t.act === 3) {
      const shelf = Math.floor(t.city / 10) * 3;
      assert(M.install(s, "train", shelf, t.city));
      assert(M.install(s, "hall", shelf + 2, t.city));
    }
  }
}
assert.equal(s.progress, 4620);
assert.equal(puzzles, 90);
assert.equal(crafts, 2060);
assert(s.routes.every((v) => v === 7));
assert(M.valid(JSON.parse(JSON.stringify(s))));
for (const patch of [
  { progress: 4621 },
  { letter: 4 },
  { finale: 4 },
  { journal: 11 },
  { moves: [2] },
  { board: [1] },
  { trip: { city: 100, course: 0, leg: 0 } },
  { tones: [0, 3] },
  { routes: Array(10).fill(0) },
])
  assert(!M.valid({ ...s, ...patch }));
s.finale = 4;
s.letter = 2;
s.journal = 10;
assert(M.valid(s));
const { stops, regions } = vm.runInContext("({stops:surStops,regions:surRegions})", context);
assert.equal(stops.length, 100);
assert.equal(new Set(stops.map((t) => t.country)).size, 35);
assert.equal(regions.length, 10);
for (const [i, town] of towns.entries()) {
  const [x, y] = stops[i].xy;
  const [map, [west, east, south, north]] = regions[Math.floor(i / 10)].map;
  assert(x > west && x < east && y > south && y < north);
  assert(fs.existsSync("assets/sur/" + map + ".svg"));
  assert(town.chain.length === 4 && town.sites.length >= 3);
  assert.equal(town.chain[3], town.gift);
  assert(fs.statSync("assets/sur/book" + Math.floor(i / 10) + ".webp").size > 1000);
  assert(town.dialog.every((pair) => pair.length === 2 && pair.every(Boolean)));
  assert(fs.statSync("assets/sur/" + (i < 10 ? "o" : "gift") + i + ".webp").size > 250);
  for (let j = 0; j < town.sites.length; j++)
    assert(fs.statSync("assets/sur/c" + String(i + 1).padStart(2, "0") + "-" + j + ".webp").size > 1000);
}
console.log(
  "Season 3 passed:",
  s.progress,
  "objectives,",
  crafts,
  "deliveries, 90 local puzzles, 300 routes, save roundtrip and chapter images."
);
