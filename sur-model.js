"use strict";

// Season three is an optional branch of the original atomic save.
const surModel = (() => {
  const featured = new Set([1, 12, 39, 64, 85, 100]);
  const cities = 100,
    sections = cities / 10;
  const widths = Array.from({ length: cities }, (_, i) => (featured.has(i + 1) ? 13 : 9));
  const ends = widths.map((_, i) => widths.slice(0, i + 1).reduce((sum, n) => sum + 5 * n, 0));
  const total = ends.at(-1);
  const inside = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const sequence = (n) =>
    n === 13
      ? [
          "hello",
          "craft",
          "look",
          "craft",
          "file",
          "craft",
          "reply",
          "craft",
          "look",
          "craft",
          "file",
          "craft",
          "close",
        ]
      : ["hello", "craft", "look", "craft", "file", "reply", "craft", "craft", "close"];
  function at(progress) {
    const finished = progress === total,
      city = finished ? cities - 1 : ends.findIndex((end) => end > progress);
    const local = finished ? widths[city] * 5 - 1 : progress - (ends[city - 1] || 0);
    const act = Math.floor(local / widths[city]),
      step = local % widths[city];
    return { city, act, step, width: widths[city], kind: sequence(widths[city])[step], finished };
  }
  function fresh() {
    return {
      version: 2,
      active: true,
      intro: false,
      progress: 0,
      board: Array(16).fill(0),
      routes: Array(cities).fill(0),
      train: Array(3 * sections).fill(-1),
      hall: Array(3 * sections).fill(-1),
      tones: Array(2 * sections).fill(0),
      dial: 0,
      trip: null,
      moves: [],
      finale: 0,
      letter: 0,
      journal: 0,
    };
  }
  // The first Mexico build stored one carriage and a ten-stop route.
  function upgrade(saved) {
    if (saved.version === 2) return saved;
    const copy = fresh();
    for (const key of ["active", "intro", "progress", "board", "dial", "trip"]) copy[key] = saved[key];
    for (const key of ["routes", "train", "hall", "tones"])
      copy[key].splice(0, saved[key].length, ...saved[key]);
    return copy;
  }
  const unlocked = (s, city) => s.progress >= (ends[city - 1] || 0) + widths[city] * 4;
  const completed = (s, city) => s.progress >= ends[city];
  const canRide = (s, city) => s.progress >= ends[city] - 1;
  function valid(s) {
    if (
      !s ||
      ![1, 2].includes(s.version) ||
      typeof s.active !== "boolean" ||
      typeof s.intro !== "boolean" ||
      !inside(s.progress, 0, total) ||
      (!s.intro && s.progress !== 0) ||
      !inside(s.dial, 0, 7)
    )
      return false;
    const array = (a, n, test) => Array.isArray(a) && a.length === n && a.every(test);
    const legacy = s.version === 1,
      limit = legacy ? 10 : cities,
      groups = limit / 10;
    if (legacy && s.progress > ends[9]) return false;
    const current = at(s.progress);
    if (
      !array(
        s.board,
        16,
        (v) =>
          v === 0 ||
          (inside(v % 10, 1, 4) && inside(Math.floor(v / 10), 0, 3 + Math.min(current.city, limit - 1)))
      )
    )
      return false;
    if (!array(s.routes, limit, (v, i) => inside(v, 0, 7) && (completed(s, i) ? v > 0 : v === 0))) return false;
    for (const room of [s.train, s.hall]) {
      if (
        !array(
          room,
          3 * groups,
          (v, i) =>
            v === -1 || (inside(v, 0, limit - 1) && unlocked(s, v) && Math.floor(i / 3) === Math.floor(v / 10))
        )
      )
        return false;
      const shown = room.filter((v) => v >= 0);
      if (new Set(shown).size !== shown.length) return false;
    }
    if (!array(s.tones, groups * 2, (v) => inside(v, 0, 2))) return false;
    if (!legacy) {
      if (
        !inside(s.journal, 0, Math.floor(s.routes.filter(Boolean).length / 10)) ||
        !inside(s.finale, 0, current.finished ? 4 : 0) ||
        !inside(s.letter, 0, s.finale === 4 ? 3 : 0) ||
        (s.finale === 4 && !s.letter) ||
        !Array.isArray(s.moves) ||
        s.moves.length > 30
      )
        return false;
      if (s.moves.length) {
        if (!hasTrial(current)) return false;
        const game = trial(current, []);
        if (s.moves.some((i) => !inside(i, 0, game.size - 1))) return false;
      }
    }
    const t = s.trip;
    return (
      t === null ||
      !!(
        t &&
        inside(t.city, 0, limit - 1) &&
        canRide(s, t.city) &&
        inside(t.course, 0, 2) &&
        inside(t.leg, 0, 2)
      )
    );
  }
  function recipe(s) {
    const { city, act, step, width } = at(s.progress);
    // Deliver the locally made keepsake immediately before installing it.
    if (act === 3 && step === width - 2) return (3 + city) * 10 + 4;
    const slot = sequence(widths[city])
      .slice(0, step)
      .filter((v) => v === "craft").length;
    const family = [0, 3 + city, 1, 3 + city, 2, 0][(slot + act) % 6];
    return family * 10 + 2 + Number((slot + act) % 3 === 1);
  }
  function supply(s, family) {
    const pos = s.board.indexOf(0);
    if (pos < 0 || ![0, 1, 2, 3 + at(s.progress).city].includes(family)) return false;
    s.board[pos] = family * 10 + 1;
    return true;
  }
  function move(s, from, to) {
    if (!inside(from, 0, 15) || !inside(to, 0, 15) || from === to || !s.board[from]) return false;
    const value = s.board[from];
    if (!s.board[to]) s.board[to] = value;
    else if (s.board[to] === value && value % 10 < 4) s.board[to] = value + 1;
    else return false;
    s.board[from] = 0;
    return true;
  }
  function advance(s) {
    if (s.progress >= total) return false;
    s.progress++;
    s.dial = 0;
    s.moves = [];
    return true;
  }
  function deliver(s) {
    if (at(s.progress).kind !== "craft") return false;
    const slot = s.board.indexOf(recipe(s));
    if (slot < 0) return false;
    s.board[slot] = 0;
    return advance(s);
  }
  function finishTrip(s) {
    const t = s.trip;
    if (!t || t.leg !== 2) return false;
    s.routes[t.city] |= 1 << t.course;
    if (s.progress === ends[t.city] - 1) advance(s);
    s.trip = null;
    return true;
  }
  function install(s, room, slot, id) {
    if (!["train", "hall"].includes(room) || !inside(slot, 0, sections * 3 - 1)) return false;
    if (
      id !== -1 &&
      (!inside(id, 0, cities - 1) || !unlocked(s, id) || Math.floor(slot / 3) !== Math.floor(id / 10))
    )
      return false;
    const previous = s[room].indexOf(id);
    if (id >= 0 && previous >= 0) s[room][previous] = -1;
    s[room][slot] = id;
    return true;
  }
  function hasTrial(t) {
    return t.city >= 10 && !t.finished && t.kind === "close" && t.act === 1;
  }
  // Replaying a short move list keeps all local puzzles resumable and reversible.
  function trial(t, moves) {
    const group = Math.floor(t.city / 10);
    const seed = t.city % 10;
    const size = group === 3 ? 3 : group === 7 ? 5 : 4;
    const cells = Array.from({ length: size }, (_, i) => i);
    const sequence = [1, 5, 9].includes(group);
    if (sequence) {
      const goal = cells.map((i) => (i * (seed % 2 ? 3 : 1) + seed + group) % size);
      if (group === 5) goal.push(goal[0]);
      if (group === 9) goal.push(goal[1], goal[3]);
      const value = [];
      for (const i of moves) {
        if (i === goal[value.length]) value.push(i);
        else value.length = 0;
      }
      return {
        size,
        group,
        sequence,
        goal,
        value,
        done: value.length === goal.length,
        hint: goal[value.length],
      };
    }
    const mod = group === 2 ? 2 : group === 3 ? 5 : 4;
    const goal = cells.map((i) => (group === 6 ? 0 : (seed + group + 2 * i) % mod));
    const value = goal.slice();
    function turn(i, dir) {
      value[i] = (value[i] + mod + dir) % mod;
      if (i + 1 < size && [2, 4, 6, 8].includes(group)) {
        const change = group === 4 || group === 6 ? -dir : dir;
        value[i + 1] = (value[i + 1] + mod + change) % mod;
      }
    }
    for (const i of cells) {
      const amount = 1 + ((seed + i * 3) % (mod - 1));
      for (let k = 0; k < amount; k++) turn(i, -1);
    }
    for (const i of moves) turn(i, 1);
    const hint = value.findIndex((v, i) => v !== goal[i]);
    return { size, group, sequence, mod, value, goal, hint, done: hint < 0 };
  }
  function challenge(s, i) {
    const t = at(s.progress);
    if (!hasTrial(t)) return false;
    const game = trial(t, s.moves);
    if (game.done || !inside(i, 0, game.size - 1) || s.moves.length === 30) return false;
    s.moves.push(i);
    return true;
  }
  return {
    cities,
    sections,
    widths,
    ends,
    total,
    at,
    fresh,
    upgrade,
    valid,
    unlocked,
    completed,
    canRide,
    advance,
    recipe,
    supply,
    move,
    deliver,
    finishTrip,
    install,
    hasTrial,
    trial,
    challenge,
  };
})();
