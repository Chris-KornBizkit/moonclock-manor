"use strict";

// The fourth journey is self-contained. Keep this file free of DOM, story and image dependencies
// so that a backup can be validated without loading any of the travel screens.
const eveModel = (() => {
  const featured = new Set([
    1, 3, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 125, 126, 130, 135, 140, 145, 146, 147, 148, 149,
    150,
  ]);
  const cities = 150,
    sections = 15,
    ordinary = ["meet", "craft", "find", "craft", "read", "focus", "pick", "craft", "close"];
  const extended = [
    "meet",
    "craft",
    "find",
    "tour",
    "craft",
    "read",
    "focus",
    "handoff",
    "pick",
    "craft",
    "pair",
    "test",
    "close",
  ];
  const lists = Array.from({ length: cities }, (_, i) => (featured.has(i + 1) ? extended : ordinary));
  const ends = [];
  for (const list of lists) ends.push((ends.at(-1) || 0) + list.length * 5);
  const total = ends.at(-1);
  const bounds = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
  const unlocked = (s, c) => s.progress >= ends[c] - lists[c].length;
  const completed = (s, c) => s.progress >= ends[c];
  const canRide = (s, c) => s.progress >= ends[c] - 1;
  function at(progress) {
    const finished = progress === total;
    const city = finished ? cities - 1 : ends.findIndex((end) => end > progress);
    const width = lists[city].length;
    const local = Math.min(progress, total - 1) - (ends[city - 1] || 0);
    const step = local % width,
      act = Math.floor(local / width);
    let kind = lists[city][step];
    if (city === 149 && act === 3 && step === 9) kind = "assemble";
    return { city, act, step, width, kind, finished, group: Math.floor(city / 10) };
  }
  function fresh() {
    return {
      version: 1,
      active: true,
      intro: false,
      progress: 0,
      board: Array(16).fill(0),
      routes: Array(cities).fill(0),
      train: Array(sections * 3).fill(-1),
      hall: Array(sections * 3).fill(-1),
      tones: Array(sections * 2).fill(0),
      trip: null,
      dial: 0,
      moves: [],
      journal: 0,
      parts: 0,
      finale: 0,
      tickets: 0,
      letter: 0,
      reel: [],
      show: -1,
    };
  }
  const hasCard = (s, id) => bounds(id, 0, cities * 3 - 1) && !!(s.routes[Math.floor(id / 3)] & (1 << id % 3));
  const assembly = ends[149] - 17;
  function valid(s) {
    if (
      !s ||
      s.version !== 1 ||
      typeof s.active !== "boolean" ||
      typeof s.intro !== "boolean" ||
      !bounds(s.progress, 0, total) ||
      (!s.intro && s.progress !== 0) ||
      !bounds(s.dial, 0, 7)
    )
      return false;
    const t = at(s.progress);
    const arr = (a, n, test) => Array.isArray(a) && a.length === n && a.every(test);
    if (
      !arr(
        s.board,
        16,
        (v) =>
          v === 0 || (Number.isInteger(v) && bounds(v % 10, 1, 4) && bounds(Math.floor(v / 10), 0, t.city + 3))
      )
    )
      return false;
    if (!arr(s.routes, cities, (v, i) => bounds(v, 0, 7) && (completed(s, i) ? v > 0 : v === 0))) return false;
    for (const table of [s.train, s.hall]) {
      if (
        !arr(
          table,
          sections * 3,
          (v, i) =>
            v === -1 || (bounds(v, 0, cities - 1) && unlocked(s, v) && Math.floor(v / 10) === Math.floor(i / 3))
        )
      )
        return false;
      const list = table.filter((v) => v >= 0);
      if (new Set(list).size !== list.length) return false;
    }
    if (
      !arr(s.tones, sections * 2, (v) => bounds(v, 0, 2)) ||
      !bounds(s.journal, 0, Math.floor(s.routes.filter(Boolean).length / 10))
    )
      return false;
    if (!Array.isArray(s.moves) || s.moves.length > 36) return false;
    if (s.moves.length) {
      if (!hasTrial(t)) return false;
      const game = trial(t, []);
      if (!s.moves.every((i) => bounds(i, 0, game.keys - 1))) return false;
    }
    if (!bounds(s.parts, s.progress > assembly ? 7 : 0, s.progress < assembly ? 0 : 7)) return false;
    if (
      !bounds(s.finale, 0, t.finished ? 7 : 0) ||
      !bounds(s.tickets, s.finale > 1 ? 3 : 0, s.finale ? 3 : 0) ||
      !bounds(s.letter, s.finale === 7 ? 1 : 0, s.finale === 7 ? 3 : 0)
    )
      return false;
    if (
      !Array.isArray(s.reel) ||
      s.reel.length > 3 ||
      !s.reel.every((id) => hasCard(s, id)) ||
      new Set(s.reel).size !== s.reel.length ||
      (s.reel.length && s.finale !== 7)
    )
      return false;
    if (
      !bounds(s.show, -1, 14) ||
      (s.show !== -1 && (s.trip !== null || s.reel.length !== 3 || s.finale !== 7))
    )
      return false;
    const ride = s.trip;
    return (
      ride === null ||
      !!(
        ride &&
        bounds(ride.city, 0, cities - 1) &&
        canRide(s, ride.city) &&
        bounds(ride.course, 0, 2) &&
        bounds(ride.leg, 0, 2)
      )
    );
  }
  function recipe(s) {
    const t = at(s.progress);
    if (t.kind !== "craft") return 0;
    const n = lists[t.city].slice(0, t.step).filter((x) => x === "craft").length;
    const local = (t.city + 3) * 10;
    // A city-specific line advances from a raw component to the exhibited object.
    const shared = [0, 10, 20],
      common = shared[(t.city + t.act) % 3],
      other = shared[(t.city + t.act + 1) % 3];
    return [
      [2, local + 2, common + 2],
      [other + 2, local + 2, common + 3],
      [common + 2, local + 3, other + 2],
      [other + 3, local + 2, local + 4],
      [common + 2, 12, 3],
    ][t.act][n];
  }
  function supply(s, family) {
    const i = s.board.indexOf(0);
    if (i < 0 || ![0, 1, 2, at(s.progress).city + 3].includes(family)) return false;
    s.board[i] = family * 10 + 1;
    return true;
  }
  function move(s, a, b) {
    if (!bounds(a, 0, 15) || !bounds(b, 0, 15) || a === b || !s.board[a]) return false;
    const v = s.board[a];
    if (!s.board[b]) s.board[b] = v;
    else if (s.board[b] === v && v % 10 < 4) s.board[b] = v + 1;
    else return false;
    s.board[a] = 0;
    return true;
  }
  function advance(s) {
    if (s.progress >= total || s.trip || (s.progress === assembly && s.parts !== 7)) return false;
    s.progress++;
    s.dial = 0;
    s.moves = [];
    return true;
  }
  function deliver(s) {
    const id = recipe(s),
      pos = s.board.indexOf(id);
    if (s.trip || !id || pos === -1) return false;
    s.board[pos] = 0;
    return advance(s);
  }
  function fit(s, i) {
    if (s.progress !== assembly || !bounds(i, 0, 2) || !unlocked(s, 146 + i)) return false;
    s.parts |= 1 << i;
    return true;
  }
  function finishTrip(s) {
    const t = s.trip;
    if (!t || t.leg !== 2) return false;
    s.routes[t.city] |= 1 << t.course;
    s.trip = null;
    if (s.progress === ends[t.city] - 1) advance(s);
    return true;
  }
  function install(s, room, i, id) {
    if (!["train", "hall"].includes(room) || !bounds(i, 0, 44)) return false;
    if (id !== -1 && (!bounds(id, 0, 149) || !unlocked(s, id) || Math.floor(id / 10) !== Math.floor(i / 3)))
      return false;
    const prev = s[room].indexOf(id);
    if (id >= 0 && prev !== -1) s[room][prev] = -1;
    s[room][i] = id;
    return true;
  }
  function editReel(s, id) {
    if (s.finale !== 7 || s.show !== -1 || !hasCard(s, id)) return false;
    const pos = s.reel.indexOf(id);
    if (pos >= 0) s.reel.splice(pos, 1);
    else if (s.reel.length < 3) s.reel.push(id);
    else return false;
    return true;
  }
  function beginShow(s) {
    if (s.finale !== 7 || s.trip || s.show !== -1 || s.reel.length !== 3) return false;
    s.show = 0;
    return true;
  }
  function nextShow(s) {
    if (s.show === -1) return false;
    s.show = s.show === 14 ? -1 : s.show + 1;
    return true;
  }
  function seat(s, i) {
    if (s.finale !== 1 || !bounds(i, 0, 1)) return false;
    s.tickets |= 1 << i;
    return true;
  }
  function endScene(s, letter) {
    if (s.progress !== total || s.trip || s.finale >= 7 || (s.finale === 1 && s.tickets !== 3)) return false;
    if (s.finale === 6) {
      if (!bounds(letter, 1, 3)) return false;
      s.letter = letter;
      s.journal = 15;
    }
    s.finale++;
    return true;
  }
  const target = (t) => 1 + ((t.city * 5 + t.act * 3 + t.step) % 7);
  const hasTrial = (t) => !t.finished && t.kind === "close" && (t.act === 1 || t.act === 2);
  // A move list makes the puzzles deterministic and reversible across reloads.
  // Workshop puzzles repair a strip of film. Regional puzzles operate the different devices.
  const modes = [
    "wheel",
    "swap",
    "beat",
    "flip",
    "balance",
    "wheel",
    "swap",
    "balance",
    "beat",
    "track",
    "flip",
    "wheel",
    "swap",
    "beat",
    "track",
  ];
  function trial(t, moves) {
    const seed = t.city % 10,
      group = t.group;
    const mode = t.act === 1 ? "film" : modes[group];
    const size = mode === "track" ? 5 : mode === "wheel" ? 3 : 4;
    const list = Array.from({ length: size }, (_, i) => i);
    if (mode === "beat") {
      const goal = Array.from(
        { length: 4 + (seed % 3) },
        (_, i) => (i * (seed % 2 ? 3 : 1) + Math.floor(i / 3) + group + seed) % 4
      );
      let n = 0;
      for (let i of moves) n = goal[n] === i ? n + 1 : 0;
      return { mode, keys: 4, goal, value: list, done: n === goal.length, hint: goal[n], matched: n };
    }
    if (mode === "film" || mode === "swap") {
      const goal = list.slice();
      const value = list.slice();
      function swap(i) {
        [value[i], value[i + 1]] = [value[i + 1], value[i]];
      }
      for (let k = 0; k < 3 + 2 * (seed % 3); k++) swap((seed + k + (k % 2) * group + t.act) % 3);
      for (let i of moves) swap(i);
      const hint = value.findIndex((v, i) => i < 3 && v > value[i + 1]);
      return { mode, keys: 3, goal, value, done: hint === -1, hint };
    }
    const mod = mode === "flip" ? 2 : mode === "wheel" ? 6 : mode === "track" ? 3 : 4;
    const goal = list.map((i) => (seed + group * 3 + i * (1 + (seed % 3))) % mod);
    const value = goal.slice();
    function turn(i, dir) {
      value[i] = (value[i] + mod + dir) % mod;
      if (i + 1 < size && mode !== "wheel") {
        const sign = mode === "balance" ? -1 : 1;
        value[i + 1] = (value[i + 1] + mod + sign * dir) % mod;
      }
    }
    for (const i of list) {
      const offset = 1 + ((i * 3 + group + seed) % (mod - 1));
      for (let k = 0; k < offset; k++) turn(i, -1);
    }
    for (const i of moves) turn(i, 1);
    const hint = value.findIndex((v, i) => v !== goal[i]);
    return { mode, keys: size, mod, goal, value, done: hint === -1, hint };
  }
  function challenge(s, i) {
    const t = at(s.progress);
    if (!hasTrial(t) || s.moves.length >= 36) return false;
    const g = trial(t, s.moves);
    if (g.done || !bounds(i, 0, g.keys - 1)) return false;
    s.moves.push(i);
    return true;
  }
  return {
    cities,
    sections,
    total,
    ends,
    at,
    fresh,
    valid,
    advance,
    unlocked,
    completed,
    canRide,
    recipe,
    deliver,
    supply,
    move,
    install,
    finishTrip,
    hasCard,
    editReel,
    beginShow,
    nextShow,
    seat,
    endScene,
    fit,
    target,
    trial,
    hasTrial,
    challenge,
  };
})();
