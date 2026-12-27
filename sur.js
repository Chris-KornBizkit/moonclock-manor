"use strict";

const surView = (function () {
  const M = surModel,
    towns = surStory;
  const title = "두 개의 열쇠";
  const names = ["여행", "합성", "지도", "꾸미기", "엽서"];
  const pages = ["story", "bench", "map", "decor", "album"];
  const tabs = ["letter", "box", "map", "brush", "book"];
  const materials = [
    ["얇은 종이", "먹지 받침", "압인틀", "양면 압인판"],
    ["황동 조각", "황동 고리", "경첩", "쇠 잠금장치"],
    ["천 조각", "안감", "방수 덮개", "우편 자루"],
  ];
  const count = () => s.routes.filter(Boolean).length;
  const regionOf = (city) => Math.floor(city / 10);
  const maxSection = () => regionOf(at().city);
  const wingArt = (index) => (index === 0 ? "room1" : "wing" + (index + 1));
  const postalRoute = (c) => surChallenges[regionOf(c)]?.route || "야간 배달";
  const collectible = (c) => (c < 10 ? "o" + c : "gift" + c);
  const displayedCity = () =>
    ["archive", "card", "courses"].includes(page) ? city : (s.trip?.city ?? at().city);
  let exhibition = 0,
    albumSection = 0,
    reading = 0,
    replay = -1;
  const acts = ["첫 만남", "작업장의 부탁", "기록 대조", "여행 도구 설치", "야간 배달"];
  let root,
    s,
    page,
    cam,
    city,
    slot,
    room,
    place,
    chosen,
    wide,
    photo,
    prior,
    notice,
    undo = null;
  function currentPage() {
    if (!s.intro) return "intro";
    if (s.trip) return "ride";
    if (last()) return "finish";
    if (s.journal < Math.floor(count() / 10)) {
      reading = Math.floor(count() / 10) - 1;
      return "journal";
    }
    return "story";
  }
  const A = (id) => "assets/sur/" + id + ".webp";
  const site = (c, j) => "c" + String(c + 1).padStart(2, "0") + "-" + j;
  const pic = (id, alt = "", cls = "") =>
    `<img class="${cls}" src="${A(id)}" alt="${alt}" draggable="false" decoding="async">`;
  const button = (id, label, cls = "", attrs = "") =>
    `<button type="button" class="${cls}" data-sur="${id}" ${attrs}>${label}</button>`;
  const main = (id, label) => button(id, label, "s-main");
  const prop = (i) => "o" + i;
  const itemName = (id) => {
    const f = Math.floor(id / 10),
      n = (id % 10) - 1;
    return (materials[f] || towns[f - 3].chain)[n];
  };
  function itemImage(id) {
    const f = Math.floor(id / 10),
      level = id % 10;
    if (f < 3 && level === 1) return pic(prop(12 + f));
    if (f === 0) return pic([null, prop(12), prop(4), prop(0), prop(15)][level]);
    if (f < 3) return img((f === 1 ? "gear" : "cloth") + Math.min(level, 3));
    return pic(collectible(f - 3));
  }
  const at = () => M.at(s.progress);
  const last = () => s.progress === M.total;
  const archiveMax = () => at().city;
  const courseSite = (c, n) => (c === 0 ? [1, 0, 3][n] : c >= 9 ? n : [0, 1, 3][n]);
  const sealCount = (c) => [0, 1, 2].filter((i) => s.routes[c] & (1 << i)).length;
  function store() {
    save();
    root?.classList.toggle("save-failed", saveFailed);
  }
  function tell(line) {
    const el = root.querySelector(".s-toast");
    el.textContent = line;
    el.hidden = false;
    clearTimeout(notice);
    notice = setTimeout(() => {
      el.hidden = true;
    }, 2000);
  }
  function go(target) {
    clearTimeout(notice);
    root.querySelector(".s-toast").hidden = true;
    page = target;
    slot = -1;
    undo = null;
    draw();
  }
  function open() {
    if (root?.isConnected) return;
    s = state.sur ? M.upgrade(state.sur) : M.fresh();
    replay = -1;
    exhibition = albumSection = maxSection();
    city = at().city;
    slot = -1;
    room = "train";
    place = 0;
    chosen = -1;
    wide = false;
    photo = 0;
    prior = "map";
    page = currentPage();
    root = document.createElement("dialog");
    root.id = "sur";
    root.setAttribute("aria-label", "시즌 3 · " + title);
    root.innerHTML =
      '<div class="s-shell"><header></header><article></article><nav></nav><div class="s-toast" role="status" hidden></div><button class="s-save" data-sur="download">저장 파일 내려받기</button></div>';
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sur]");
      if (b) handle(b.dataset.sur);
    });
    root.addEventListener("cancel", (e) => {
      e.preventDefault();
      if (page === "options") leave();
      else go("options");
    });
    document.body.append(root);
    try {
      root.showModal();
      document.body.classList.add("sur-away");
      draw();
      state.sur = s;
      if (state.eve) state.eve.active = false;
      state.road.active = false;
      s.active = true;
      store();
    } catch (e) {
      root.remove();
      document.body.classList.remove("sur-away");
      throw e;
    }
  }
  function leave() {
    s.active = false;
    store();
    cam?.destroy();
    clearTimeout(notice);
    root.close();
    root.remove();
    document.body.classList.remove("sur-away");
    render();
  }
  const zoomButtons = () =>
    button("plus", "＋", "", "aria-label='확대'") +
    button("minus", "−", "", "aria-label='축소'") +
    button("fit", "⛶", "", "aria-label='전체 보기'");
  function backdrop(
    content,
    { w = 720, h = 720, fit = "cover", label = "", note = "", extra = "", controls = true } = {}
  ) {
    return `<div class="s-hero"><div class="s-port" data-width="${w}" data-height="${h}" data-fit="${fit}"><div class="s-world">${content}</div></div>
      ${label ? `<div class="s-caption"><small>${note}</small><strong>${label}</strong></div>` : ""}
      ${controls ? '<div class="s-zoom">' + zoomButtons() + "</div>" : ""}${extra}</div>`;
  }
  const panel = (html, cls = "") => `<section class="s-panel ${cls}">${html}</section>`;
  const kicker = (t) => `<small class="s-kicker">${t}</small>`;
  const textRow = (lead, body) => `<h2>${lead}</h2><p>${body}</p>`;
  function intro() {
    const line = [
      "",
      "미나, 네 자리는 늘 여기 있었어.",
      "내일은 내가 첫차를 기다릴게.",
      "같이 호놀룰루에 답장을 보내자.",
    ][state.road.message];
    return (
      backdrop(pic("room3"), { label: title, note: "시즌 3　/　멕시코행 야간 우편" }) +
      panel(
        kicker("뉴욕에서 돌아온 다음 날") +
          textRow(
            "찻잔 아래의 영수증",
            `미나가 어젯밤 보낸 답장, “${line}” 영수증 뒷면에는 빛바랜 글씨와 붉은 실로 묶인 황동 열쇠가 남았어요.`
          ) +
          `<blockquote>누나, 이 열쇠 아직 가지고 있어? 내 것은 아직 잘 돌아가.</blockquote>` +
          main("begin", "봉투 열기 · 멕시코시티")
      )
    );
  }
  function stagePhoto(t) {
    if (t.city >= 10) return [0, 0, 1, 1, 2][t.act];
    return [0, t.city === 0 || t.city === 3 ? 5 : 2, 1, 2, 0][t.act];
  }
  function task(t) {
    const note=journey.sceneChoice(3,s,t.city,towns[t.city]);
    if(t.kind==="hello" && t.act===0){
      const town=towns[t.city];
      return textRow(note.heading,town.dialog[0][0])+
        (note.last?"<small>"+note.last+"</small>":"")+
        '<div class="s-row">'+button("sendTo:0",note.labels[0])+button("sendTo:1",note.labels[1])+"</div>";
    }
    return (t.kind==="hello"&&t.act===4&&note.result?"<p>"+note.result+"</p>":"")+storyTask(t);
  }
  function storyTask(t) {
    const town = towns[t.city];
    if (t.kind === "hello" || t.kind === "reply")
      return (
        textRow(
          t.act === 1 && t.city >= 10 && t.kind === "hello"
            ? "오늘의 기록"
            : town.npc + "의 " + (t.kind === "hello" ? "부탁" : "답장"),
          town.dialog[t.act][t.kind === "hello" ? 0 : 1]
        ) + main("next", t.kind === "hello" ? "이야기 듣기" : "답장을 수첩에 넣기")
      );
    if (t.kind === "craft") {
      const id = M.recipe(s),
        has = s.board.includes(id);
      return (
        `<div class="s-order">${itemImage(id)}<div>${kicker("납품할 합성품")}<h2>${itemName(id)}</h2></div></div>` +
        main(has ? "deliver" : "bench", has ? "완성품 건네기" : "작업대에서 합치기")
      );
    }
    if (t.kind === "look" || t.kind === "file") {
      const look = t.kind === "look",
        later = t.step >= 8;
      const nearby = towns[(t.city + 1 + t.act) % M.cities];
      let heading = look ? "기록 속 단서" : "우편물 분류";
      let correct = look ? town.clue : town.answer;
      let other = look ? nearby.clue : nearby.answer;
      let prompt = look
        ? `노에미의 메모에 ‘${correct}’ 표시가 있어요. 같은 흔적을 찾아 주세요.`
        : `${town.npc}의 표찰에는 ‘${correct}’라고 적혀 있어요. 어느 칸에 넣을까요?`;
      if ((t.act === 1 && look) || (t.act === 3 && !look) || (later && look)) {
        const stage = later ? 2 : t.act === 1 ? 0 : 1;
        heading = "작업장의 재료함";
        correct = town.chain[stage];
        other = nearby.chain[stage];
        if (correct === other) other = town.chain[stage + 1];
        prompt =
          "‘" +
          town.chain[stage + 1] +
          "’ 제작 순서예요. ‘" +
          correct +
          "’ 한 개가 있어요. 무엇을 더 꺼낼까요?";
      } else if ((t.act === 2 && !look) || (t.act === 4 && look) || later) {
        const j = stagePhoto(t);
        heading = "배달지 확인";
        correct = town.sites[j];
        other = nearby.sites[stagePhoto({ ...t, city: (t.city + 1 + t.act) % M.cities })];
        prompt = "지금 보이는 풍경을 엽서에 그렸어요. 어느 장소의 소인을 찍을까요?";
      } else if ((t.act === 3 && look) || (t.act === 4 && !look)) {
        heading = "수취인 대조";
        correct = town.npc;
        other = nearby.npc === correct ? towns.find((n) => n.npc !== correct).npc : nearby.npc;
        prompt = "‘" + town.gift + "’ 옆에 놓인 편지예요. 이곳에서 부탁을 건넨 사람의 이름을 찾아 주세요.";
      }
      if (correct === other) other = towns.find((v) => v.clue !== correct).clue;
      const right = button("found", correct),
        wrong = button("miss", other);
      return (
        textRow(heading, prompt) +
        `<div class="s-row">${(t.act + t.step + t.city) % 2 ? right + wrong : wrong + right}</div>`
      );
    }
    if (t.act === 4)
      return (
        textRow(
          postalRoute(t.city),
          "세 코스 중 한 곳에 배달하면 다음 이야기가 열려요. 나머지 코스는 엽서첩에서 다시 찾아갈 수 있어요."
        ) + main("courses:" + t.city, "배달 코스 고르기")
      );
    if (t.act === 3) {
      const start = regionOf(t.city) * 3;
      const shelves = [
        ["train", "밤기차"],
        ["hall", "저택"],
      ];
      const selectors = shelves
        .map(([id, name]) => {
          const items = s[id].slice(start, start + 3);
          if (items.includes(-1)) return "";
          const positions = items.map(
            (n, i) => `<option value="${i}">${["왼쪽", "가운데", "오른쪽"][i]} · ${towns[n].gift}</option>`
          );
          return `<label class="s-select">${name} 교체<select name="shelf-${id}">${positions.join("")}</select></label>`;
        })
        .join("");
      const help = selectors
        ? "가득 찬 선반은 바꿀 자리를 골라 주세요. 기존 장식은 보관함에 남아요."
        : "장식을 놓을 곳을 골라 주세요. 꾸미기에서 자리와 조명을 바꿀 수 있어요.";
      return (
        textRow(town.gift + " 완성", help) +
        selectors +
        `<div class="s-row">${shelves.map(([id, name]) => button("furnish:" + id, name + "에 설치")).join("")}</div>`
      );
    }
    const target = dialTarget(t);
    const proofImage = "url(" + A(site(t.city, stagePhoto(t))) + ")";
    const proof =
      t.act === 2
        ? `<div class="s-proof" style="background-image:${proofImage}" aria-label="나뉜 기록 사진"><i style="background-image:${proofImage};background-position:right calc(50% + ${(s.dial - target) * 8}px)"></i></div>`
        : "";
    return (
      `<div class="s-align">${kicker(["소인 맞추기", "도면 맞추기", "두 기록 포개기"][t.act])}<h2>${town.clue}</h2>
      ${proof}<div class="s-rule" aria-hidden="true"><i style="left:${(target + 0.5) * 12.5}%">▼</i><b style="left:${(s.dial + 0.5) * 12.5}%">◆</b></div>
      <label>기준 ${target + 1} · 현재 ${s.dial + 1}<input type="range" min="0" max="7" value="${s.dial}" aria-label="기록 위치"></label></div>` +
      main("align", "무늬 포개기")
    );
  }
  const dialTarget = (t) => ((t.city * 3 + t.act * 2) % 7) + 1;
  function stepPage() {
    if (last()) return finish();
    if (s.trip) return ride();
    const t = at(),
      town = towns[t.city],
      j = M.hasTrial(t) ? 1 : stagePhoto(t);
    const scenery = backdrop(pic(site(t.city, j), town.sites[j]), {
      label: town.sites[j],
      note: `${surStops[t.city].country}　·　${t.city + 1} / ${M.cities}`,
    });
    if (M.hasTrial(t)) return scenery + panel(challenge(t), "s-puzzle");
    return (
      scenery +
      panel(
        `<div class="s-meter">${Array.from({ length: 5 }, (_, i) => `<i class="${i <= t.act ? "lit" : ""}"></i>`).join("")}</div>` +
          kicker(`${t.act + 1}막 · ${t.act === 0 ? town.title : acts[t.act]}　 ${journey.section(3,t.city,t.act,t.step)}`) +
          task(t)
      )
    );
  }
  function bench() {
    const t = at(),
      wanted = !s.trip && !last() && t.kind === "craft" ? M.recipe(s) : 0,
      current = slot >= 0 ? s.board[slot] : 0;
    const drawer = wanted ? Math.floor(wanted / 10) : -1;
    const steps = wanted ? Array.from({ length: wanted % 10 }, (_, i) => itemName(drawer * 10 + 1 + i)) : [];
    const mix=journey.mixLabel(3,s,wanted,itemName);
    const ready = wanted && s.board.includes(wanted);
    const order = wanted
      ? `${itemImage(wanted)}<div>${kicker("현재 의뢰")}<h2>${itemName(wanted)}</h2><small>${ready ? "완성했어요." : steps.slice(0, -1).join(" → ") + " 두 개를 합치세요."}${mix&&!ready?"<br>"+mix:""}</small></div>${ready ? button("deliver", "납품", "s-main") : ""}`
      : kicker("여행 재료를 미리 준비할 수 있어요.");
    return `<div class="s-scroll">${panel(`<div class="s-order">${order}</div>`)}
      <div class="s-board">${s.board.map((n, i) => button("slot:" + i, n ? itemImage(n) + `<small>${n % 10}</small>` : "", i === slot ? "on" : "", `aria-label="${i + 1}번 칸 ${n ? itemName(n) : "비어 있음"}"`)).join("")}</div>
      <div class="s-drawers">${[0, 1, 2, t.city + 3].map((f) => button("supply:" + f, itemImage(f * 10 + 1) + `<b>${itemName(f * 10 + 1)}</b>`, f === drawer ? "on" : "")).join("")}</div>
      ${panel(
        `<p>${current ? itemName(current) + " · 짝이 될 재료나 빈칸을 눌러 주세요." : "서랍에서 재료를 꺼내 같은 물건 두 개를 겹치거나 차례로 누르세요."}</p>` +
          `<div class="s-row">${button("undo", "되돌리기", "", undo ? "" : "disabled")}${button("discard", "재료 반환", "", current ? "" : "disabled")}${button("resume", "여행으로")}</div>`
      )}</div>`;
  }
  function archive(c) {
    const town = towns[c],
      built = M.completed(s, c);
    return (
      backdrop(pic(site(c, photo), town.sites[photo]), {
        label: town.sites[photo],
        note: `${town.name}　·　여행 수첩`,
      }) +
      panel(
        kicker(`${c + 1}장 · ${town.title}`) +
          "<small>"+journey.sceneChoice(3,s,c,town).result+"</small>"+
          `<div class="s-chips">${town.sites.map((p, i) => button("site:" + i, p, photo === i ? "on" : "", built || i === 0 || at().act >= i ? "" : "disabled")).join("")}</div>` +
          (built
            ? main("courses:" + c, "배달 다시 가기 · 엽서 " + sealCount(c) + "/3")
            : main("resume", "현재 이야기 이어가기"))
      )
    );
  }

  function groupPicker(name, selected, heading, limit = maxSection()) {
    const options = surRegions
      .slice(0, limit + 1)
      .map(
        (g, i) =>
          `<option value="${i}" ${selected === i ? "selected" : ""}>${i * 10 + 1}–${i * 10 + 10}장　${g.region}</option>`
      )
      .join("");
    return `<label class="s-select">${heading}<select name="${name}">${options}</select></label>`;
  }
  function changeSection(name, value) {
    if (name === "mapGroup") {
      city = value * 10;
      wide = false;
    }
    if (name === "station") {
      city = value;
      wide = false;
    }
    if (name === "bookGroup") albumSection = value;
    if (name === "exhibit") {
      exhibition = value;
      place = 0;
    }
    if (name === "journal") reading = value;
    draw();
  }
  function map() {
    const group = regionOf(city),
      first = group * 10;
    const [file, b, w, h] = wide ? ["continent", [-119, -31, -59, 33], 690, 800] : surRegions[group].map;
    const points = surStops.map(({ xy: [lon, lat] }) => [
      ((lon - b[0]) / (b[1] - b[0])) * w,
      ((b[3] - lat) / (b[3] - b[2])) * h,
    ]);
    const start = wide ? 0 : first,
      end = wide ? M.cities : first + 10;
    const path = (from, to) =>
      points
        .slice(from, to)
        .map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1))
        .join(" ");
    const all = `<polyline points="${path(start, end)}"/>`;
    const trip = [];
    const air = [10, 26, 51, 56, 57, 72, 73, 90, 93];
    const sea = [27, 33, 34, 40, 92, 95, 96];
    for (let c = start + 1; c < end && c <= archiveMax(); c++) {
      const mode = air.includes(c) ? "flight" : sea.includes(c) || (c > 10 && c < 26) ? "boat" : "land";
      trip.push(`<polyline class="lit ${mode}" points="${path(c - 1, c + 1)}"/>`);
    }
    let markers = "";
    for (let c = start; c < end; c++) {
      const [x, y] = points[c];
      if (wide && c > archiveMax()) continue;
      if (wide && c !== city && c !== archiveMax() && c % 10 !== 0) {
        trip.push(`<circle cx="${x}" cy="${y}" r="2" fill="#ffd283"/>`);
        continue;
      }
      const label = wide ? (c === city || c === archiveMax() ? c + 1 : Math.floor(c / 10) + 1) : c + 1;
      const pinCity = c === city ? " on" : "";
      markers += `<button class="s-pin${pinCity}" data-x="${x}" data-y="${y}" data-sur="pin:${c}"
        aria-label="${c + 1}장 · ${towns[c].name}" ${c > archiveMax() ? "disabled" : ""}>${wide && c !== city && c !== archiveMax() ? "◆" : label}</button>`;
    }
    const mapArt = `<img src="assets/sur/${file}.svg" alt="">
      <svg class="s-track" viewBox="0 0 ${w} ${h}">${all}${trip.join("")}</svg>${markers}`;
    const stations = towns
      .slice(first, first + 10)
      .map((v, i) => {
        const c = first + i,
          locked = c > archiveMax();
        return `<option value="${c}" ${city === c ? "selected" : ""} ${locked ? "disabled" : ""}>${c + 1}장 · ${v.name}${locked ? "　미개방" : ""}</option>`;
      })
      .join("");
    const detail = group === 0 ? "멕시코 상세" : "구간 상세";
    const header = `<div class="s-map-bar">${button("detail", detail, wide ? "" : "on")}${button("continent", "중남미 전도", wide ? "on" : "")}${zoomButtons()}</div>`;
    return (
      header +
      backdrop(mapArt, { w, h, controls: false, fit: "contain" }) +
      panel(
        '<div class="s-legend"><span>육로</span><span>물길</span><span>항공</span></div>' +
          groupPicker("mapGroup", group, "구간") +
          `<label class="s-select">도시<select name="station">${stations}</select></label>` +
          main("archive:" + city, surStops[city].country + " · " + towns[city].name + " 방문")
      )
    );
  }
  function decor() {
    const train = room === "train",
      base = exhibition * 3,
      arr = s[room].slice(base, base + 3);
    const section = surRegions[exhibition],
      tone = s.tones[exhibition * 2 + (train ? 0 : 1)];
    const colors = ["호박빛", "청록빛", "장밋빛"];
    const visible = towns.flatMap((t, i) => (regionOf(i) === exhibition && M.unlocked(s, i) ? [i] : []));
    const things = arr
      .map((id, i) =>
        id < 0 ? "" : `<img class="s-display d${i}" src="${A(collectible(id))}" alt="${towns[id].gift}">`
      )
      .join("");
    const complete = count() >= (exhibition + 1) * 10;
    const reward = complete
      ? `<img class="s-display hull" src="${A(train ? "o10" : "o0")}" alt="${train ? "우편정 모형" : "양면 소인기"}">`
      : "";
    const image = train ? "room0" : wingArt(exhibition);
    const shelf = '<div class="s-shelf"></div>';
    const scene =
      pic(image) +
      `<div class="s-light tone${tone}"></div>` +
      shelf +
      things +
      (exhibition === 0 ? reward : "");
    const options = visible
      .map((i) =>
        button(
          "install:" + i,
          pic(collectible(i)) + `<span>${towns[i].gift}</span>`,
          arr[place] === i ? "on" : ""
        )
      )
      .join("");
    const places = ["왼쪽", "가운데", "오른쪽"]
      .map((v, i) => button("place:" + i, v, place === i ? "on" : ""))
      .join("");
    const controls = `<div class="s-row">${button("room:train", "밤기차", train ? "on" : "")}${button("room:hall", "저택", train ? "" : "on")}${button("light", "조명 · " + colors[tone])}</div>`;
    return (
      backdrop(scene, {
        fit: "contain",
        label: train ? exhibition + 1 + "호차 · " + section.region : section.room,
        note: complete ? "구간 완주　·　기념 전시" : "여행 전시실",
      }) +
      panel(
        groupPicker("exhibit", exhibition, "구간") +
          controls +
          (visible.length
            ? `<div class="s-row">${places}</div><div class="s-catalog">${options}${button("install:-1", "비우기")}</div>`
            : "<p>이 구간 첫 도시의 4막에서 기념품을 완성해 선반에 올릴 수 있어요.</p>") +
          (complete ? button("journal:" + exhibition, section.title + "　·　기록 보기", "s-link") : "")
      )
    );
  }
  function album() {
    const total = s.routes.reduce((a, _, i) => a + sealCount(i), 0),
      start = albumSection * 10;
    const sections = towns
      .slice(start, start + 10)
      .map((town, i) => {
        const c = start + i;
        const cards = [0, 1, 2]
          .map((j) => {
            const location = courseSite(c, j),
              label = town.sites[location],
              got = s.routes[c] & (1 << j);
            const art = got
              ? `<i class="s-stamp" style="background-image:url(${A("book" + albumSection)});background-position:${j * 50}% ${(i * 100) / 9}%"></i>`
              : "<i>◇</i>";
            return button(
              got ? `card:${c},${j}` : "courses:" + c,
              art + `<span>${got ? label : j + 1 + "코스"}</span>`,
              "",
              M.canRide(s, c) ? "" : "disabled"
            );
          })
          .join("");
        return `<section><h3>${c + 1}　${town.name}</h3><div>${cards}</div></section>`;
      })
      .join("");
    return `<div class="s-scroll s-album">${kicker("CORREO NOCTURNO")}
        <h2>여행 엽서첩 <small>${total} / ${M.cities * 3}</small></h2>
        ${groupPicker("bookGroup", albumSection, "구간")}
        ${M.completed(s, 81) ? button("compare", "두 나라의 이과수　·　펼쳐 보기", "s-link") : ""}
        ${sections}</div>`;
  }
  function compare() {
    return `<div class="s-scroll">${kicker("81장　/　82장")}<h2>두 나라의 이과수</h2>
      <div class="s-diptych">${[80, 81].map((i, j) => button("falls:" + i, pic(site(i, 1 - j)) + surStops[i].country)).join("")}</div>
      <p>밀라그로스가 보낸 물결에 루카스의 넓은 하늘이 이어졌어요. 강 건너 남매가 같은 순간을 남긴 사진이에요.</p>
      ${main("album", "엽서첩으로")}</div>`;
  }

  function courses() {
    const town = towns[city];
    return (
      backdrop(pic(city === 9 ? "room2" : site(city, 0)), {
        label: city === 9 ? "첫 해상 우편정" : town.name + " · " + postalRoute(city),
        note: "배달 노선",
      }) +
      panel(
        kicker(`${city + 1}장 · 엽서 ${sealCount(city)} / 3`) +
          `<div class="s-course">${[0, 1, 2].map((i) => button("depart:" + i, `<b>${i + 1}</b><span>${town.sites[courseSite(city, i)]}</span><em>${s.routes[city] & (1 << i) ? "재운행" : "출발　›"}</em>`)).join("")}</div>`
      )
    );
  }
  function ride() {
    const t = s.trip;
    if (!t) return stepPage();
    const town = towns[t.city];
    const excursion = t.leg === 1 && ((t.city === 0 && t.course === 1) || (t.city === 3 && t.course === 2));
    const j = excursion ? 4 : courseSite(t.city, t.course);
    const choices = [
      ["보낼 봉투", "짐표 묶기"],
      ["도착 표찰", "표찰 맞추기"],
      ["수취인 장부", "소인 찍기"],
    ];
    const [object, verb] = choices[t.leg];
    const other = towns[(t.city + 1) % M.cities].answer;
    const answer = button("rideStep", town.answer),
      decoy = button("miss", other);
    return (
      backdrop(pic(site(t.city, j)), {
        label: town.sites[j],
        note: `${surStops[t.city].country}　·　${t.course + 1}코스　·　${t.leg + 1} / 3`,
      }) +
      panel(
        kicker(t.leg === 0 ? "출발 준비" : t.leg === 1 ? "경유지 인계" : "우편 도착") +
          textRow(
            object,
            [
              `${town.gift} 옆에 야간 우편을 실어 주세요.`,
              `${excursion ? (t.city === 3 ? "치와와로 환승한 뒤 협곡 철도를 탔어요. " : "도심에서 북동쪽 유적지로 이동했어요. ") : ""}${town.sites[j]}에 도착했어요. ‘${town.answer}’ 표찰을 찾아 주세요.`,
              `${town.npc}에게 봉투가 닿았어요. 여행 엽서에 날짜를 찍어요.`,
            ][t.leg]
          ) +
          (t.leg === 1
            ? `<div class="s-row">${(t.city + t.course) % 2 ? answer + decoy : decoy + answer}</div>`
            : main("rideStep", verb))
      )
    );
  }
  function card() {
    const j = courseSite(city, chosen);
    return (
      backdrop(pic(site(city, j)), {
        fit: "contain",
        label: towns[city].sites[j],
        note: "우편 소인　·　" + (chosen + 1) + "코스",
      }) +
      panel(
        kicker(towns[city].name + " 발신") +
          textRow("도착한 엽서", towns[city].dialog[4][1]) +
          main(
            prior === "reward" ? "resume" : "album",
            prior === "reward" ? (last() ? "항해 일지 열기" : "다음 이야기로") : "엽서첩으로"
          )
      )
    );
  }

  function journal() {
    const group = surRegions[reading],
      pending = s.journal <= reading;
    const country = surStops[reading * 10 + 9].country;
    const image = reading === 0 ? "room2" : wingArt(reading);
    const goOn = reading === 9 ? "마지막 항구로" : towns[(reading + 1) * 10].name + "행 우편 받기";
    const next = pending ? main("continue", goOn) : main("resume", "현재 여정으로");
    return (
      backdrop(pic(image), { label: group.room, note: country + "　·　" + (reading + 1) * 10 + "장 완주" }) +
      panel(
        kicker("저택에서 온 소식") +
          textRow(group.title, group.summary) +
          next +
          `<div class="s-row">${button("showWing", "전시실 둘러보기")}${button("bookLeg", "구간 엽서")}</div>`
      )
    );
  }
  const replies = [
    "토마스, 이번에는 내가 기다릴게.",
    "미나, 첫 창구의 불을 켜 줘.",
    "어느 집에 살든 편지 써 줘.",
  ];
  const homecoming = [
    [
      "창가의 두 자리",
      "토마스가 부두에서 반쯤 열린 여행함을 내밀어요. 배의 벤치에 앉은 두 사람 사이로 오래된 영수증이 미끄러져 나옵니다.",
      "처음 받은 영수증에 함께 서명하기",
    ],
    [
      "두 개의 열쇠",
      "노에미가 손바닥을 펼칩니다. 멕시코시티에서부터 간직한 황동 열쇠를 돌려줄 시간이 왔어요. 동생은 똑같은 열쇠를 꺼내 웃습니다.",
      "열쇠를 건네고 여행함 열기",
    ],
    [
      "움직이는 주소",
      "“이제 어디로 보내면 되니?” 토마스가 산티아고에서 만든 주소 변경표를 내밀어요. “일단 여기로. 내가 먼저 옮겨도 따라올 거야.”",
      "비글 해협에서 저택으로 편지 부치기",
    ],
    [
      "마지막 창구",
      "저택에는 보내는 편지와 돌아오는 편지를 나란히 받는 두 창구가 생겼어요. 미나가 세계 지도 밑에 놓인 봉투를 가리킵니다. 첫 줄에 무슨 말을 남길까요?",
      "",
    ],
  ];
  function finish() {
    const index = replay >= 0 ? replay : s.finale;
    if (index < 4) {
      const [heading, body, command] = homecoming[index];
      let next = main("sign", command);
      if (index === 3)
        next =
          replay >= 0
            ? main("resume", "내가 쓴 편지 읽기")
            : replies.map((r, i) => button("write:" + i, r, "s-reply")).join("");
      return (
        backdrop(pic("ending" + index), {
          note: "100장 · 우수아이아　" + (index + 1) + " / 4",
          label: heading,
        }) + panel(`<p>${body}</p>` + next)
      );
    }
    const cards = s.routes.reduce((a, _, i) => a + sealCount(i), 0);
    return (
      backdrop(pic("ending3"), { label: "세계 우편실 개관", note: "시즌 3　·　100장 완주" }) +
      panel(
        kicker("두 개의 열쇠　·　엽서 " + cards + " / 300") +
          textRow(
            "“" + replies[s.letter - 1] + "”",
            "노에미와 토마스가 한 봉투에 두 이름을 씁니다. 우편실에는 이제 어느 곳으로든 보낼 수 있는 빈 봉투가 한 장 남았어요."
          ) +
          main("tahiti", state.eve ? "시즌 4 · 서울행 여정 이어가기" : "시즌 4 · 타히티로 봉투 보내기") +
          button("leave", "달태엽 저택으로 돌아가기", "s-link") +
          `<div class="s-row">${button("map", "중남미 지도")}${button("decor", "전시실")}${button("again", "다시 보기")}</div>`
      )
    );
  }
  function challenge(t) {
    const game = M.trial(t, s.moves);
    const { instruction, title } = surChallenges[game.group];
    const symbols = [
      null,
      ["⚑", "☾", "☀", "★"],
      ["○", "●"],
      ["1", "2", "3", "4", "5"],
      ["1", "2", "3", "4"],
      ["잎", "달", "배", "해"],
      ["↑", "→", "↓", "←"],
      ["가", "나", "다", "라"],
      ["↑", "→", "↓", "←"],
      ["청", "금", "백", "홍"],
    ][game.group];
    const target = game.goal
      .map(
        (value, i) =>
          `<b class="${game.sequence && i < game.value.length ? "chosen" : ""}">${symbols[value]}</b>`
      )
      .join("");
    const keys = Array.from({ length: game.size }, (_, i) => {
      const value = game.sequence ? i : game.value[i],
        ok = !game.sequence && value === game.goal[i];
      const label = game.group === 3 ? `<i class="s-pressure" style="--level:${20 * (value + 1)}%"></i>` : "";
      return button("turn:" + i, label + `<span>${symbols[value]}</span>`, ok ? "on" : "");
    }).join("");
    return (
      kicker(towns[t.city].name + "　·　2막") +
      textRow(title, instruction) +
      `<div class="s-pattern">${target}</div>
       <div class="s-keys">${keys}</div>
       <div class="s-row">${button("puzzleHint", "힌트")}${button("backTurn", "한 수 취소", "", s.moves.length ? "" : "disabled")}${button("zero", "처음부터")}</div>` +
      (game.done
        ? main("solved", "확인하고 출발하기")
        : "<p>" +
          (game.sequence
            ? game.value.length + " / " + game.goal.length + "개를 순서대로 맞췄어요."
            : "왼쪽부터 위아래 표시를 맞춰 주세요.") +
          "</p>")
    );
  }

  function options() {
    return `<div class="s-scroll">${pic("room3", "", "s-cover")}${panel(kicker("달시계 우편국 · 시즌 3") + textRow(title, `중남미 순회 ${journey.counter(3,s.progress)} 목표 · 이 기기에 자동 저장`) + main("resume", "여행 이어가기") + button("account", "기기와 계정 · Google 저장", "s-link") + `<div class="s-row">${button("sound", state.sound ? "효과음 켜짐" : "효과음 꺼짐")}${button("download", "저장 파일 받기")}${button("leave", "저택으로")}</div>`)}</div>`;
  }
  function draw() {
    cam?.destroy();
    cam = null;
    const p = page,
      t = at();
    const c = displayedCity();
    const labels = {
      intro: title,
      map: "중남미 지도",
      bench: "우편 작업대",
      decor: "나의 여행 전시실",
      album: "여행 수첩",
      journal: "도착한 편지",
      options: "여행 설정",
      finish: "두 개의 열쇠",
      compare: "두 나라의 이과수",
    };
    const label = labels[p] || c + 1 + "장 · " + towns[c].name;
    document.title = "달시계 우편국 · " + title + " · " + label;
    root.querySelector("header").innerHTML =
      button("options", icon("settings"), "s-orb", "aria-label='여행 설정'") +
      `<div><small>시즌 3　·　두 개의 열쇠</small><b>${label}</b></div>` +
      button("resume", count() + " / " + M.cities, "s-count", "aria-label='현재 여정'");
    root.querySelector("nav").innerHTML = pages
      .map((k, i) =>
        button(
          k,
          icon(tabs[i]) + `<span>${names[i]}</span>`,
          k === p ? "on" : "",
          "aria-label='" + names[i] + "'"
        )
      )
      .join("");
    root.querySelector("nav").hidden = !s.intro;
    const article = root.querySelector("article");
    const scroll = article.dataset.page === p && (p === "bench" || p === "decor") ? article.scrollTop : 0;
    article.dataset.page = p;
    article.innerHTML = {
      intro,
      story: stepPage,
      bench,
      map,
      decor,
      album,
      archive: () => archive(city),
      courses,
      ride,
      card,
      finish,
      options,
      journal,
      compare,
    }[p]();
    article.scrollTop = scroll;
    const port = article.querySelector(".s-port");
    if (port) cam = surCamera(port);
    for (const select of article.querySelectorAll("select")) {
      if (select.name.startsWith("shelf-")) continue;
      select.onchange = () => changeSection(select.name, Number(select.value));
    }
    const range = article.querySelector("input[type=range]");
    if (range) {
      range.oninput = () => {
        s.dial = Number(range.value);
        range.parentNode.firstChild.textContent = `기준 ${dialTarget(t) + 1} · 현재 ${s.dial + 1}`;
        const fragment = article.querySelector(".s-proof i");
        if (fragment)
          fragment.style.backgroundPosition = "right calc(50% + " + (s.dial - dialTarget(t)) * 8 + "px)";
        article.querySelector(".s-rule b").style.left = (s.dial + 0.5) * 12.5 + "%";
        store();
      };
    }
    if (p === "bench") bindBoard(article.querySelector(".s-board"));
    root.classList.toggle("save-failed", saveFailed);
  }
  function advance() {
    M.advance(s);
    journey.follow(3,s);
    store();
    go("story");
  }
  function resume() {
    replay = -1;
    go(currentPage());
  }
  function bindBoard(board) {
    let start = -1;
    board.onpointerdown = (e) => {
      const b = e.target.closest("button");
      if (b) {
        start = Number(b.dataset.sur.split(":")[1]);
        b.setPointerCapture(e.pointerId);
      }
    };
    board.onpointercancel = () => {
      start = -1;
    };
    board.onpointerup = (e) => {
      const b = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-sur^='slot:']");
      const i = b ? Number(b.dataset.sur.split(":")[1]) : -1;
      if (start >= 0 && i >= 0 && i !== start) {
        const before = s.board.slice();
        if (journey.mix(3,s,M.recipe(s),start,i) || M.move(s, start, i)) {
          undo = before;
          slot = -1;
          store();
          draw();
        }
      }
      start = -1;
    };
  }
  function handle(value) {
    const [cmd, arg] = value.split(":"),
      i = Number(arg),
      t = at();
    if (cmd === "plus" || cmd === "minus") return cam?.zoom(cmd === "plus" ? 1.4 : 1 / 1.4);
    if (cmd === "fit") return cam?.reset();
    if (cmd === "account") return openSaveCenter();
    if (cmd === "download") return transferCommands.writeSave();
    if (cmd === "tahiti") return openEvening(leave, tell);
    if (cmd === "leave") return leave();
    if (cmd === "options") return go("options");
    if (cmd === "sound") {
      state.sound = !state.sound;
      store();
      draw();
      return play([440, 523]);
    }
    if (cmd === "begin") {
      s.intro = true;
      store();
      return resume();
    }
    if (cmd === "resume" || cmd === "story") return resume();
    if (!s.intro) return;

    if (cmd === "journal" && i < Math.floor(count() / 10)) {
      reading = i;
      return go("journal");
    }
    if (cmd === "showWing") {
      exhibition = reading;
      room = "hall";
      place = 0;
      return go("decor");
    }
    if (cmd === "bookLeg") {
      albumSection = reading;
      return go("album");
    }
    if (cmd === "continue") {
      s.journal = Math.max(s.journal, reading + 1);
      exhibition = albumSection = maxSection();
      store();
      return resume();
    }
    if (cmd === "sign" && last()) {
      if (replay >= 0) replay++;
      else {
        s.finale++;
        store();
      }
      play([392, 493, 587]);
      return draw();
    }
    if (cmd === "write" && s.finale === 3) {
      s.letter = i + 1;
      s.finale = 4;
      s.journal = 10;
      store();
      play([392, 493, 587, 784, 988], 0.6, 0.17);
      return draw();
    }
    if (cmd === "again" && last()) {
      replay = 0;
      return go("finish");
    }
    if (cmd === "compare") return go("compare");
    if (cmd === "falls") {
      city = i;
      photo = i === 80 ? 1 : 0;
      return go("archive");
    }
    if (cmd === "turn") {
      if (!M.challenge(s, i)) return tell("처음부터 다시 맞추거나 한 수를 취소해 보세요.");
      const game = M.trial(t, s.moves);
      if (game.sequence && !game.value.length) tell("순서가 달라요. 첫 기호부터 다시 시작해요.");
      else play([330 + i * 72], 0.12);
      store();
      return draw();
    }
    if (cmd === "solved" && M.trial(t, s.moves).done) return advance();
    if (cmd === "puzzleHint") {
      const game = M.trial(t, s.moves);
      return tell(game.done ? "모두 맞았어요." : game.hint + 1 + "번째 칸을 눌러 보세요.");
    }
    if (cmd === "backTurn" || cmd === "zero") {
      if (cmd === "zero") s.moves = [];
      else s.moves.pop();
      store();
      return draw();
    }
    if (cmd === "miss")
      return tell(
        "다시 살펴볼까요? 정답은 ‘" +
          root.querySelector('[data-sur="found"],[data-sur="rideStep"]').textContent +
          "’입니다."
      );
    if (cmd === "sendTo" && t.kind === "hello" && !t.act && !s.trip && (i===0||i===1)) {
      journey.choose(s,t.city,i);
      return advance();
    }
    if (cmd === "next" || cmd === "found") return advance();
    if (cmd === "align")
      return s.dial === dialTarget(t) ? advance() : tell("두 표시가 포개지도록 위치를 맞춰 주세요.");
    if (cmd === "furnish") {
      const section = regionOf(t.city);
      const start = section * 3;
      const empty = s[arg].slice(start, start + 3).indexOf(-1);
      const dest = empty < 0 ? Number(root.querySelector('[name="shelf-' + arg + '"]').value) : empty;
      M.advance(s);
      journey.follow(3,s);
      M.install(s, arg, start + dest, t.city);
      exhibition = section;
      room = arg;
      place = dest;
      store();
      go("story");
      return tell(towns[t.city].gift + " 설치 완료");
    }
    if (cmd === "supply") {
      const before = s.board.slice();
      if (!M.supply(s, i)) return tell("빈칸을 만들거나 재료를 반환해 주세요.");
      undo = before;
      store();
      return draw();
    }
    if (cmd === "slot") {
      if (slot >= 0 && slot !== i) {
        const before = s.board.slice();
        if (journey.mix(3,s,M.recipe(s),slot,i) || M.move(s, slot, i)) {
          undo = before;
          slot = -1;
          store();
          return draw();
        }
      }
      slot = slot === i || !s.board[i] ? -1 : i;
      return draw();
    }
    if (cmd === "discard" && slot >= 0) {
      undo = s.board.slice();
      s.board[slot] = 0;
      slot = -1;
      store();
      return draw();
    }
    if (cmd === "undo" && undo) {
      s.board = undo;
      undo = null;
      slot = -1;
      store();
      return draw();
    }
    if (cmd === "deliver" && !s.trip && M.deliver(s)) {
      journey.follow(3,s);
      store();
      play([392, 523], 0.13);
      return go("story");
    }
    if (cmd === "continent" || cmd === "detail") {
      wide = cmd === "continent";
      return draw();
    }
    if (cmd === "pin" && i <= archiveMax()) {
      city = i;
      wide = false;
      return draw();
    }
    if (cmd === "archive" && i <= archiveMax()) {
      city = i;
      photo = 0;
      return go("archive");
    }
    if (cmd === "site") {
      photo = i;
      return draw();
    }
    if (cmd === "room") {
      room = arg;
      return draw();
    }
    if (cmd === "place") {
      place = i;
      return draw();
    }
    if (cmd === "light") {
      const k = exhibition * 2 + (room === "train" ? 0 : 1);
      s.tones[k] = (s.tones[k] + 1) % 3;
      store();
      return draw();
    }
    if (cmd === "install" && M.install(s, room, exhibition * 3 + place, i)) {
      store();
      return draw();
    }
    if (cmd === "courses" && M.canRide(s, i)) {
      if (s.trip) return go("ride");
      city = i;
      return go("courses");
    }
    if (cmd === "depart" && !s.trip && M.canRide(s, city)) {
      s.trip = { city, course: i, leg: 0 };
      store();
      return go("ride");
    }
    if (cmd === "rideStep" && s.trip) {
      if (s.trip.leg < 2) {
        s.trip.leg++;
        store();
        return draw();
      }
      city = s.trip.city;
      chosen = s.trip.course;
      M.finishTrip(s);
      store();
      play([392, 493, 659], 0.3, 0.13);
      prior = "reward";
      return go("card");
    }
    if (cmd === "card") {
      [city, chosen] = arg.split(",").map(Number);
      prior = "album";
      return go("card");
    }
    if (cmd === "album" && (page === "card" || page === "compare")) {
      albumSection = regionOf(city);
      return go("album");
    }
    if (pages.includes(cmd)) {
      if (cmd === "map") {
        city = t.city;
        wide = false;
      }
      if (cmd === "album") albumSection = maxSection();
      return go(cmd);
    }
  }
  return { open };
})();
