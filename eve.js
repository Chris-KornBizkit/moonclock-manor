"use strict";

const eveView = (function () {
  const M = eveModel,
    { towns, regions, maps, walks } = eveData;
  const title = "여섯 시, 서울역에서";
  const names = ["여행", "합성", "지도", "꾸미기", "엽서"];
  const pages = ["story", "bench", "map", "decor", "album"];
  const tabs = ["letter", "box", "map", "brush", "book"];
  const materials = [
    ["편지지", "접은 봉투", "초대장", "동반 승차권"],
    ["톱니", "회전축", "태엽 장치", "시계"],
    ["필름 조각", "필름 띠", "필름 릴", "영사기"],
  ];
  const acts = ["도착한 편지", "손끝의 기술", "빛과 시간", "시험 무대", "저녁 우편"];
  const count = () => s.routes.filter(Boolean).length;
  const regionOf = (c) => Math.floor(c / 10);
  const maxSection = () => regionOf(at().city);
  const wingArt = (i) => "wings" + i;
  const collectible = (c) => "g" + c;
  const postalRoute = (c) => (towns[c].archive ? "기록실 회신" : "저녁 특별편");
  const displayedCity = () =>
    ["archive", "card", "courses", "walkbook"].includes(page) ? city : (s.trip?.city ?? at().city);
  let walkPos, walkFrom;
  let exhibition, albumSection, reading, replay, replaySeats, parkStop;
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
    if (s.show >= 0) return "theatre";
    if (s.trip) return "ride";
    if (last()) return "finish";
    if (s.journal < Math.floor(count() / 10)) {
      reading = Math.floor(count() / 10) - 1;
      return "journal";
    }
    return "story";
  }
  const A = (id) => "assets/eve/" + id + ".webp";
  const site = (c, j) => "s" + (c + 1) + "-" + j;
  const pic = (id, alt = "", cls = "") =>
    `<img class="${cls}" src="${A(id)}" alt="${alt}" draggable="false" decoding="async">`;
  const button = (id, label, cls = "", attrs = "") =>
    `<button type="button" class="${cls}" data-eve="${id}" ${attrs}>${label}</button>`;
  const main = (id, label) => button(id, label, "s-main");
  const itemName = (id) => {
    const f = Math.floor(id / 10),
      n = (id % 10) - 1;
    return (materials[f] || towns[f - 3].chain)[n];
  };
  function itemImage(id) {
    const f = Math.floor(id / 10),
      level = (id % 10) - 1;
    if (f >= 3) return pic(collectible(f - 3));
    return pic(
      collectible(
        [
          [151, 151, 154, 154],
          [153, 153, 153, 158],
          [152, 152, 152, 150],
        ][f][level]
      )
    );
  }
  const at = () => M.at(s.progress);
  const last = () => s.progress === M.total;
  const archiveMax = () => at().city;
  const courseSite = (c, n) => n;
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
    s = state.eve || M.fresh();
    parkStop = 0;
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
    root.id = "eve";
    root.setAttribute("aria-label", "시즌 4 · " + title);
    root.innerHTML =
      '<div class="s-shell"><header></header><article></article><nav></nav><div class="s-toast" role="status" hidden></div><button class="s-save" data-eve="download">저장 파일 내려받기</button></div>';
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-eve]");
      if (b) handle(b.dataset.eve);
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
      state.eve = s;
      state.sur.active = false;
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
  const replies = [
    "토마스, 이번에는 내가 기다릴게.",
    "미나, 첫 창구의 불을 켜 줘.",
    "어느 집에 살든 편지 써 줘.",
  ];

  function intro() {
    const i = state.sur.letter - 1;
    const answer = [
      "토마스가 우편정 창을 두 번 두드렸어요. “이번엔 둘이 기다려 줄 차례인가 봐.”",
      "미나는 왼쪽 등만 켜고 오른쪽 스위치에 ‘교대할 사람’이라는 쪽지를 달았어요.",
      "노에미와 토마스의 엽서에는 이런 부탁이 적혀 있었어요. “주소 대신 하는 일을 써도 배달이 될까요?”",
    ][i];
    return (
      backdrop(pic("s2-3"), { label: "세계 우편실의 첫 영업일", note: "우수아이아에서 돌아온 답장" }) +
      panel(
        kicker("창가 수첩　·　" + replies[i]) +
          textRow(
            "새 봉투 한 장",
            answer + " 미나가 두 사람의 엽서를 새 봉투에 넣어 첫 교환 상대로 정한 타히티의 사진사에게 보냅니다."
          ) +
          main("begin", "파페에테 시장에 배달하기")
      )
    );
  }
  const dialTarget = M.target;
  const stagePhoto = (t) => [0, 0, 1, 2, 2][t.act];
  const lights = [
    "날짜판",
    "교대 홈",
    "영사등",
    "양면 활자",
    "인계 기어",
    "해 그림자",
    "동반 좌석",
    "유리 구슬",
    "뱃고동",
    "선로",
    "손 그림자",
    "반사경",
    "검표기",
    "등불",
    "귀환 신호",
  ];
  const closeup = {
    0: ["cast3", "장터의 사진사"],
    2: ["cast0", "영사 기사 라니"],
    29: ["cast0", "필름 밖의 사람"],
    49: ["cast1", "라니의 첫 관람"],
    125: ["duo0", "항구에서 만난 별"],
    129: ["duo1", "해진의 사진"],
    146: ["s147-3", "차창을 짚은 작은 손"],
    147: ["duo2", "나란히 걸린 장갑"],
    148: ["cast2", "스위치를 맡은 미나"],
    149: ["duo3", "나란히 선 두 사람"],
  };
  const station = [
    [
      "오후 5시 40분",
      "서울로7017",
      "파페에테에서 받은 초대장을 옛 역의 둥근 지붕 위에 겹쳐요. 여섯 시의 작은 구멍으로 시계가 보여요.",
    ],
    [
      "오후 5시 50분",
      "중앙홀",
      "해진이 그린 줄 알았던 그림을 뒤집자 맨 아래 감춰졌던 초대 문구가 나타나요. “이번에는 둘이서 타세요.”",
    ],
    [
      "오후 5시 59분",
      "임시 우편 창구",
      "해진이 스위치로 향하자 별도 반대편에서 일어나요. 미나의 창구로 두 좌석의 당김끈을 잇기로 해요.",
    ],
    [
      "오후 6시",
      "광장의 첫차",
      "라니가 필름을 돌립니다. 네 밤에 걸쳐 만든 창과 객차, 점등판을 올리면 첫 승객을 맞을 수 있어요.",
    ],
    [
      "첫 바퀴",
      "두 사람에게",
      "마지막 배달은 두 사람에게 돌려줄 표예요. 같은 봉투를 들고 광장에서 첫차의 종을 울려요.",
    ],
  ];
  function walkIndex(t) {
    const stops = walks[t.city].stops;
    return stops.filter((stop) => stop.act < t.act || (stop.act === t.act && stop.step <= t.step)).length - 1;
  }
  function walkScene(t) {
    return walks[t.city]?.stops[walkIndex(t)];
  }

  function localStory(t, line) {
    const stop = walkScene(t);
    if (!stop) return;
    const { city: c, act: a, kind: k, step } = t;
    const craft = c === 147;
    if (a < 4 && a === stop.act && step === stop.step && !(k === "meet" && a === 0)) {
      return line(
        stop.title,
        stop.story,
        craft
          ? ["문 안으로 들어가기", "가죽끈 자르기", "별의 가방 살펴보기", "두 좌석 돌리기"][a]
          : k === "handoff"
            ? "잔디 위 점등판 켜기"
            : ["수신기 열기", "햇빛에 비춰 보기", "마지막 전선 찾기", "미나에게 신호 보내기"][a]
      );
    }
    if (k === "tour") {
      const detail = craft
        ? [
            "",
            "신발 밑창을 꿰매던 바늘과 나무 구두틀이 그대로 남아 있어요. 실을 꿸 때마다 낡은 재봉틀이 기차 소리를 내요.",
            "서울숲 벤치에 두 사람 사이만큼 간격을 두고 끈을 걸어요. 가방 속에서 ‘야간 근무 윤별’ 명찰이 떨어져요.",
            "해진이 손잡이를 조금 낮춰요. 이제 둘은 창에서 눈을 떼지 않고도 줄을 잡을 수 있어요.",
            "호수 건너 빌딩 창마다 불이 켜져요. 그중 딱 한 줄이 꺼진 채예요. 여의도 쪽에서 미나가 연락해 왔어요.",
          ]
        : [
            "하얀 난간 아래로 폭포가 쏟아져요. 물소리 사이로 짧게 두 번, 길게 한 번. 소리가 난 곳에 손잡이를 대 봐요.",
            "5층 사운즈 포레스트의 나무 그림자가 움직일 때마다 종이에 맺힌 열네 개의 점이 반짝여요.",
            "반포에서 물줄기가 잦아드는 동안에도 꺼진 자리는 한 곳이에요. 같은 신호를 받은 미나가 선을 따라가고 있어요.",
            "노을 속 남산서울타워의 불이 보이기 시작해요. 그쪽을 바라보며 인계등의 높이를 맞춰요.",
            "남산 아래 서울역 쪽으로 길이 이어져요. 다음 배달에는 오래전 받은 봉투가 필요해요.",
          ];
      return line(
        stop.label,
        detail[a],
        [
          "소리 받아 적기",
          "작은 흔적 확인하기",
          "두 기록 대조하기",
          craft ? "차창 고정하기" : "인계등 고정하기",
          "마지막 봉투 챙기기",
        ][a]
      );
    }
    if (k === "read" && a === 0)
      return craft
        ? line(
            "포개 본 두 손",
            "손잡이 본을 고르던 해진이 별의 손을 펼쳐 봐요. “이 손이 언제 이렇게 컸지?” 포갠 두 사람의 손이 꼭 맞아요.",
            "같은 크기로 두 장 고르기"
          )
        : line(stop.title, stop.story, "회신 조각 펼치기");
    if (k === "read" && a === 1 && !craft)
      return line(
        "한강으로 가는 길",
        "열네 개의 점 끝에 연필로 쓴 글씨가 보여요. ‘강바람에 종이가 날아가지 않도록 두 사람이 한쪽씩 잡을 것.’",
        "화살표를 강 쪽으로 맞추기"
      );
    if (k === "handoff" && a === 0)
      return craft
        ? line(
            "성수의 작은 우편함",
            "“손잡이 두 개가 완성되면 이 우편함에 편지를 넣어 주세요.” 공방 주인이 양쪽에 구멍이 뚫린 종이를 건네요.",
            "두 사람 몫 신청하기"
          )
        : line(
            "폭포 위에서 온 쪽지",
            "뒷면에 ‘나뭇잎 사이로 빛이 들어오는 곳’이라고 적혀 있어요. 위층 안내도에서 실내 정원을 찾아요.",
            "5층에 표시하기"
          );
    if (k === "handoff" && a === 1 && craft)
      return line(
        "구두 장인의 선물",
        "“왼쪽 끈은 제가 잡을게요.” 별이 말하자 해진이 웃어요. “그럼 오른쪽은 내 거네.” 같은 길이로 박음질을 끝냈어요.",
        "좌석에 나란히 걸기"
      );
    if (k === "pick" && a === 0)
      return craft
        ? choose(t, "팝업 입구", "오늘 하루 우편국이 열린 곳을 찾아요.", "성수 연무장길", "잠실 석촌호수")
        : choose(
            t,
            "물소리의 출처",
            "두 번 짧고 한 번 긴 신호를 맨 처음 받은 곳은?",
            "워터폴 가든",
            "반포대교 분수"
          );
    if (k === "pair" && a === 0)
      return craft
        ? choose(
            t,
            "짝이 될 손잡이",
            "해진과 별의 손잡이를 어디서 만들까요?",
            "제화 공장 안 공방",
            "서울숲 벤치"
          )
        : choose(
            t,
            "회신 조각 읽기",
            "더현대 서울에서 햇빛이 드는 실내 정원으로 가요.",
            "5층 사운즈 포레스트",
            "1층 워터폴 가든"
          );
    if (k === "pick" && a === 1)
      return craft
        ? choose(t, "해진의 표식", "엄지에 닿는 박음질은 어떤 모양인가요?", "반달", "나뭇잎")
        : choose(t, "잔디 위 시험대", "점등판을 펴고 손잡이를 당긴 곳은?", "여의도 한강공원", "남산서울타워");
    if (k === "pair" && a === 1)
      return craft
        ? choose(t, "실을 꿴 바늘", "가죽끈을 꿰맨 이 공장에서는 예전에 무엇을 만들었죠?", "수제화", "필름")
        : choose(
            t,
            "빈칸 하나",
            "사운즈 포레스트에서 빛에 비춰 본 작은 구멍은 몇 개였나요?",
            "열네 개",
            "두 개"
          );
    if (k === "test" && a === 0)
      return line(
        craft ? "팝업 입장권" : "더현대 서울 안내도",
        craft
          ? "주황색 봉투를 열면 공방으로 가는 두 장의 입장권이 들어 있어요."
          : "워터폴 가든에서 주운 종이를 들고 5층으로 올라가요. 나뭇잎 그림자가 보이기 시작해요.",
        craft ? "두 장 꺼내기" : "쪽지 챙기기"
      );
    if (k === "close" && a === 0)
      return line(
        craft ? "공방 문 앞에서" : "물소리가 멀어질 때",
        craft
          ? "작업대에는 오래된 가죽과 새 차축 핀이 놓여 있습니다."
          : "유리 지붕을 통과한 햇빛에서 희미하던 선을 읽을 수 있을 것 같아요.",
        craft ? "가죽 공방으로" : "사운즈 포레스트로"
      );
    if (k === "pair" && a === 4 && !craft)
      return choose(
        t,
        "첫 신호의 기억",
        "강으로 나오기 전 어느 곳을 먼저 방문했죠?",
        "더현대 서울",
        "남산서울타워"
      );
  }

  function walkPage(c) {
    const path = walks[c],
      stops = path.stops;
    const end = M.completed(s, c) ? stops.length - 1 : walkIndex(at());
    const stop = stops[walkPos];
    const buttons = stops
      .map((v, i) =>
        button(
          "walkTo:" + i,
          i + 1,
          i === walkPos ? "on" : "",
          `aria-label="${v.label}" ${i > end ? "disabled" : ""}`
        )
      )
      .join("");
    const next =
      walkPos < end
        ? main("walkTo:" + (walkPos + 1), "다음　·　" + stops[walkPos + 1].label)
        : main("walkBack", walkFrom === "album" ? "엽서첩으로" : "여행 수첩으로");
    return (
      backdrop(pic(site(c, stop.photo), stop.label), {
        label: stop.label,
        note: path.title + "　·　" + (walkPos + 1) + " / " + stops.length,
      }) +
      panel(
        kicker("서울 산책　·　" + (c + 1) + "장") +
          textRow(stop.title, stop.story) +
          '<div class="s-row e-walk">' +
          buttons +
          "</div>" +
          next
      )
    );
  }

  function scenery(t) {
    const { city: c, act: a, kind } = t,
      v = towns[c],
      j = stagePhoto(t);
    let image = site(c, j),
      label = v.sites[j];
    const stop = walkScene(t);
    if (stop) {
      image = site(c, stop.photo);
      label = stop.label;
    } else if (kind === "tour") {
      image = site(c, (j + 1) % 3);
      label = v.sites[(j + 1) % 3];
    }
    if (a === 2 && kind === "read" && closeup[c]) [image, label] = closeup[c];
    if (c === 0 && a === 0 && kind === "read") [image, label] = ["s1-3", "초대장의 작은 구멍"];
    if (c === 146 && a === 2 && kind === "focus") [image, label] = ["s147-3", "그림에 남은 손"];
    if (c === 147 && a === 3 && kind === "read") [image, label] = ["s148-3", "비워 둔 두 자리"];
    if (c === 148 && a === 3 && kind === "handoff") [image, label] = ["s149-3", "열네 곳에서 오는 신호"];
    if (c === 149 && a === 3 && ["assemble", "pair", "test", "close"].includes(kind))
      [image, label] = ["s150-3", "광장의 이동식 극장"];
    // A trace of Byeol's hand on the paper comes into focus with the zoom controls, too.
    const trace =
      image === "s147-3"
        ? `<svg class="e-trace" viewBox="0 0 619 619" aria-label="종이에 찍힌 어린 별의 손자국">
      <g fill="#ab573e" stroke="#843e26" transform="translate(212 326) rotate(-16)">
        <path d="M-8 13 Q-14 4 -11 -3 Q-7 -9 4 -7 Q9 -6 11 1 L15 -1 Q20 -2 17 3 L9 13 Q0 20 -8 13Z"/>
        <ellipse cx="-13" cy="-9" rx="2.8" ry="5.5" transform="rotate(-21 -13 -9)"/>
        <ellipse cx="-7" cy="-15" rx="3.2" ry="7.2" transform="rotate(-10 -7 -15)"/>
        <ellipse cx="1" cy="-17" rx="3.4" ry="8.2"/>
        <ellipse cx="9" cy="-13" rx="3.1" ry="7.3" transform="rotate(13 9 -13)"/>
      </g>
    </svg>`
        : "";
    return backdrop(pic(image, label) + trace, {
      fit: image === "s150-3" ? "contain" : "cover",
      label,
      note: v.country + "　·　" + (v.archive ? "우편 기록실" : c === 149 ? station[a][0] : c + 1 + " / 150"),
    });
  }
  function stepPage() {
    const t = at(),
      v = towns[t.city];
    const meter =
      '<div class="s-meter">' +
      acts.map((_, i) => '<i class="' + (i <= t.act ? "lit" : "") + '"></i>').join("") +
      "</div>";
    return (
      scenery(t) +
      panel(
        meter +
          kicker(
            t.act +
              1 +
              "막 · " +
              (t.city === 149 ? station[t.act][1] : t.act === 0 ? v.title : acts[t.act]) +
              "　" +
              journey.section(4,t.city,t.act,t.step)
          ) +
          task(t),
        M.hasTrial(t) ? "s-puzzle" : ""
      )
    );
  }
  function choose(t, head, body, correct, other) {
    const right = button("found", correct),
      wrong = button("miss", other === correct ? "다음 우편까지 보류" : other);
    return (
      textRow(head, body) +
      '<div class="s-row">' +
      ((t.city * 7 + t.act * 3 + t.step + Math.floor(t.step / 2)) % 2 ? right + wrong : wrong + right) +
      "</div>"
    );
  }
  const decisions = {
    0: [
      "봉투에 남은 표시",
      "바늘구멍 두 줄을 잇자 짧은 바늘은 아래로, 긴 바늘은 위로 향했어요.",
      "여섯 시",
      "열두 시",
    ],
    2: [
      "날짜 변경선",
      "라로통가가 월요일 18시일 때, 23시간 앞선 아피아의 소인은?",
      "화요일 17시",
      "월요일 17시",
    ],
    9: [
      "물 위의 주소",
      "상영이 끝나고도 스위치 앞에 서 있을 수신인을 찾아요.",
      "마지막에 불을 끄는 분",
      "처음 입장한 손님",
    ],
    29: [
      "스크린 밖으로",
      "모두가 영화에 나온 줄 알았는데 아직 한 사람이 빠졌어요.",
      "영사기를 돌린 라니",
      "앞줄의 관객",
    ],
    49: [
      "손잡이 두 개",
      "상영을 계속하면서 라니도 영화를 볼 수 있으려면?",
      "다음 사람이 먼저 잡기",
      "필름이 끝날 때까지 기다리기",
    ],
    125: [
      "교대할 때",
      "야간 근무 중인 별이 손짓해요. 아직 한 사람이 내리고 있어요.",
      "하선장을 계속 비추기",
      "지금 등 끄기",
    ],
    129: ["뜯지 않은 표", "왼쪽 안주머니에는 누구의 표가 있었을까요?", "어린 별", "재봉사 복순"],
    134: ["해진에게 부칠 사본", "한 장만 받으면 누가 기다렸는지 모를 거예요.", "두 장을 나란히", "어른 표만"],
    139: ["호숫가 교대", "표가 또 해진에게 돌아가지 않게 하려면?", "한 칸을 비워 두기", "첫 칸에도 해진 쓰기"],
    144: [
      "한 사람의 거리",
      "다음 깃발에서 불이 켜졌어요. 이곳의 당번은?",
      "다음 사람에게 인계",
      "끝까지 같이 뛰기",
    ],
    145: ["바다 건너 교대", "두 번째 응답에 섬에서 만난 영사 기사 목소리가 들려요.", "라니", "윤별"],
    146: [
      "동그란 그림",
      "안에 나란히 놓인 두 의자와 작은 손. 별이 그린 것은?",
      "두 사람이 볼 차창",
      "하늘에 뜬 달",
    ],
    147: ["걸이에 남은 장갑", "이제 누가 일하러 돌아가야 할까요?", "둘 다 앉기", "별이 남기"],
    148: [
      "마지막 불",
      "저택에서 오른쪽 창구를 맡아 줄 사람에게 보내세요.",
      "미나에게 연결",
      "해진에게 돌려보내기",
    ],
    149: ["빈 봉투의 주인", "초대장 원본을 돌려받을 승객은?", "윤해진 · 윤별", "라니 · 미나"],
  };
  // Ask about the evidence on the player's own route before lighting each Korean stop.
  const nightShift = [
    ["영도대교 아래", "별이 직접 비추고 있는 곳은 어디죠?", "마지막 승객이 내리는 곳", "떠난 배의 뒷모습"],
    ["대숲을 나온 뒤", "울퉁불퉁한 길에서도 무엇이 흔들리지 않았나요?", "자전거의 등", "대나무 잎"],
    ["월지에 비친 손", "사진에서 어느 부분을 살려야 어린 별을 볼 수 있죠?", "연못의 반영", "다리 위 지붕"],
    ["마지막 절", "단원이 기다린 사람은 누구였죠?", "장단을 치던 동료", "객석의 첫 손님"],
    ["왼손이 닿는 자리", "해진이 표를 넣어 둔 곳은?", "작업복 안주머니", "재봉틀 서랍"],
    ["두 글자", "별이 명패에서 ‘기사님’을 지우고 새긴 말은?", "엄마", "손님"],
    ["갈대밭의 길", "마지막에 퇴근하는 사람을 위해 어디까지 불을 켰나요?", "여수 돌산대교", "순천만 입구"],
    [
      "파도 한 번",
      "녹음에서 한 사람의 대답이 들려요. 출발해도 될까요?",
      "언니의 대답도 기다리기",
      "바로 출발하기",
    ],
    ["돌담 너머", "건너편의 대답을 보려면 먼저 무엇을 해야 하죠?", "우리 등을 잠시 덮기", "등을 더 높이 들기"],
    ["해진의 첫 회신", "편지 속에서 끝까지 기다렸는지 묻는 사람은 누구죠?", "별", "미나"],
    ["무대 뒤 전시", "해진의 일지에서 어느 장을 꺼내야 할까요?", "아무것도 안 보이는 끝장", "서명이 적힌 표지"],
    ["한지에 남은 말", "마지막 장을 비스듬히 비추면 보이는 문장은?", "다음번엔 같이 타자", "나중에 혼자 타렴"],
    ["강물의 방향", "두 야경을 이어 붙이자 무엇이 함께 펼쳐졌나요?", "의자 두 개", "우편 창구"],
    ["모형 열차", "다음 정비사가 손잡이를 넘겨받는 지점은?", "승강장 한 칸 앞", "역을 지난 직후"],
    ["마지막 당직", "다른 사람도 교대를 신청할 수 있도록 남겨 둔 것은?", "빈칸", "해진의 도장"],
    ["싸 둔 활자", "아직 표에 찍히지 않은 승객의 이름은?", "윤별", "윤해진"],
    ["동해의 첫차", "표 뒷면에 비친 글씨는 무엇이었나요?", "별의 근무 시간", "첫차의 출발 시각"],
    [
      "갯배를 끄는 법",
      "사공이 손을 잠시 놓아도 배가 움직인 까닭은?",
      "옆 손이 이어 잡아서",
      "바람에 돛이 펴져서",
    ],
    ["빈 역", "모두 함께 타 보니 무엇이 모자랐나요?", "귀환 신호를 받을 사람", "페달을 밟을 사람"],
    ["다음 깃발", "한 사람이 얼마만큼만 맡으면 될까요?", "다음 불이 보일 때까지", "공연이 끝날 때까지"],
    ["바다 건너", "팔라우의 라니보다 먼저 답을 보낸 곳은?", "피지의 부두", "서울역 광장"],
    ["배접지 아래", "그림 속 타원이 차창임을 알려 준 단서는?", "나란한 의자", "달의 그림자"],
    ["장갑 두 켤레", "해진이 발견한 작은 장갑의 주인은?", "별", "표구사 문경"],
    ["열네 번째 회신", "이제 세계 우편실에서 누가 신호를 받아 줄까요?", "미나", "해진"],
    ["시계의 구멍", "세계 우편실과 서울역을 이어 줄 첫 물건은?", "타히티의 초대장", "대전의 선로 자"],
  ];
  function question(t) {
    const { city: c, act: a, kind } = t,
      v = towns[c],
      j = stagePhoto(t),
      other = towns[(c + 1 + a) % 150];
    if (kind === "pick" && a === 2 && c >= 125) return choose(t, ...nightShift[c - 125]);
    if (c === 149 && a === 3) {
      if (kind === "find")
        return choose(t, "마지막 배선", "반포에서 시험한 부품을 찾아요.", "한강 점등판", "항구 환영등");
      if (kind === "pick")
        return choose(t, "차창 확인", "첫차에 끼울 종로의 작품을 골라요.", "두 사람의 달창", "한지 투과등");
      return choose(t, "객차 확인", "성수에서 나란히 앉을 수 있게 만든 객차는?", "교대 객차", "야경 전망차");
    }
    if (kind === "find") {
      const item = a === 1 ? 0 : 1;
      if (a === 1 || a === 3)
        return choose(
          t,
          "재료 짝 찾기",
          "‘" + v.chain[item + 1] + "’ 제작 중이에요. ‘" + v.chain[item] + "’ 한 개에 무엇을 더할까요?",
          v.chain[item],
          v.chain[item + 1]
        );
      if (a === 2)
        return choose(t, "원판 대조", "창밖에 보이는 장소를 필름 통에 적어 주세요.", v.sites[j], v.sites[2]);
      if (a === 4)
        return choose(t, "동봉할 작품", "이번 편지와 함께 전시하게 된 물건을 골라요.", v.gift, other.gift);
      return choose(
        t,
        v.archive ? "출처 카드" : "우편국 찾기",
        v.name + " 소인이 찍힌 편지예요. 어느 지역의 기록일까요?",
        v.country,
        towns[(c + 37) % 150].country === v.country ? towns[0].country : towns[(c + 37) % 150].country
      );
    }
    if (kind === "pair") {
      if (a === 2 && decisions[c]) return choose(t, ...decisions[c]);
      const k = (j + 1) % 3;
      const pair = [
        ["회신 명단", "이곳에서 처음 편지를 보낸 사람을 찾아요.", v.npc, other.npc],
        ["작업 순서", "‘" + v.chain[1] + "’ 두 개를 합치면 무엇이 되죠?", v.chain[2], v.chain[0]],
        ["필름 복원", "다른 지역의 사진을 빼고 이번 기록을 한 묶음으로 만들어요.", v.sites[k], other.sites[k]],
        ["마지막 부품", "‘" + v.gift + "’ 바로 전 단계의 재료를 남겨 주세요.", v.chain[2], v.chain[0]],
        ["회신 주소", "오늘의 첫 풍경을 떠올려 보세요.", v.sites[0], v.sites[2]],
      ][a];
      return choose(t, ...pair);
    }
    const pick = [
      ["모퉁이 소인", "첫 풍경의 이름과 같은 소인을 찾아요.", v.sites[0], v.sites[1]],
      ["재료 서랍", "이곳의 합성 재료 중 맨 처음 꺼낸 것은?", v.chain[0], other.chain[0]],
      ["메모의 주인", "방금 들은 답장을 누구의 편지에 끼울까요?", v.npc, other.npc],
      ["전시 명패", "‘" + v.chain[2] + "’으로 완성하는 작품의 이름은?", v.gift, other.gift],
      ["마지막 풍경", "세 번째 필름에 남은 장소를 골라요.", v.sites[2], v.sites[0]],
    ][a];
    return choose(t, ...pick);
  }
  function task(t) {
    const note=journey.sceneChoice(4,s,t.city,towns[t.city]);
    if(t.kind==="meet" && t.act===0){
      const town=towns[t.city];
      return textRow(note.heading,t.city===149?station[0][2]:town.ask)+
        (note.last?"<small>"+note.last+"</small>":"")+
        '<div class="s-row">'+button("sendTo:0",note.labels[0])+button("sendTo:1",note.labels[1])+"</div>";
    }
    return (t.kind==="meet"&&t.act===4&&note.result?"<p>"+note.result+"</p>":"")+storyTask(t);
  }
  function storyTask(t) {
    const { act: a, city: c, kind } = t,
      town = towns[c],
      r = regions[t.group],
      j = stagePhoto(t),
      [one, two, three, gift] = town.chain;
    const line = (head, body, verb) => textRow(head, body) + main("next", verb);
    const local = localStory(t, line);
    if (local) return local;
    if (kind === "meet") {
      if (c === 149)
        return line(
          station[a][1],
          station[a][2],
          ["시계에 엽서 맞추기", "두 사람의 이름 확인하기", "손줄 내리기", "첫차 준비하기", "마지막 우편 받기"][
            a
          ]
        );
      return [
        line(town.npc, "“" + town.ask + "”", town.archive ? "기록 봉투 열기" : "부탁 맡기"),
        line(
          town.title,
          town.archive
            ? town.event
            : "작업대에 ‘" +
                one +
                "’ 재료가 도착했어요. 도면에는 ‘" +
                two +
                "’부터 두 개씩 짝지으라는 표시가 있어요.",
          "작업 도면 펴기"
        ),
        line(r.title, r.question + " 이번 단서는 ‘" + town.sites[1] + "’ 필름에 있어요.", "두 번째 필름 걸기"),
        line(
          gift + " 제작",
          three + " 두 개를 맞물려 마지막 형태를 만들어요. 시험 장소는 " + town.sites[2] + " 풍경 앞이에요.",
          "시험대 열기"
        ),
        line(town.npc + "의 편지", "“" + town.letter + "”", "엽서에 옮겨 적기"),
      ][a];
    }
    if (t.kind === "craft") {
      const id = M.recipe(s),
        has = s.board.includes(id);
      return (
        `<div class="s-order">${itemImage(id)}<div>${kicker("납품할 합성품")}<h2>${itemName(id)}</h2></div></div>` +
        main(has ? "deliver" : "bench", has ? "완성품 건네기" : "작업대에서 합치기")
      );
    }

    if (["pick", "find", "pair"].includes(kind)) return question(t);
    if (kind === "read") {
      if (c === 149)
        return line(
          ...[
            ["윤별", "“엄마, 저기 시계 좀 봐. 내 그림이랑 겹쳐 보니까 진짜 바늘이 움직여.”", "바늘 맞추기"],
            [
              "해진의 초대장",
              "“이번에는 둘이서 타세요.” 글씨 밑으로 열다섯 구간의 소인이 둥글게 이어져 있어요.",
              "초대장을 봉투에 넣기",
            ],
            [
              "윤해진",
              "“내가 쓴 말이 이렇게 멀리 돌고 돌아 우리한테 올 줄이야.” 해진이 한 걸음 물러나 별의 손을 잡아요.",
              "미나에게 답장하기",
            ],
            [
              "조립 수첩",
              "종로의 달창을 성수의 교대 객차에 달고, 한강 점등판을 연결해요. 저택의 전시품은 그대로 남아요.",
              "점등판 맞추기",
            ],
            [
              "윤별",
              "“오늘은 엄마도 나도 마지막 손님이다.” 별은 한 번도 쓰지 못했던 표를 다시 펼쳐요.",
              "표 두 장 챙기기",
            ],
          ][a]
        );
      const archive = town.archive ? "기록실 보관본 · " + town.npc : "봉투 안의 기록";
      const lines = [
        [
          archive,
          town.archive
            ? "발신자가 고른 자료만 열어요. 사진에 없는 시간과 목소리는 빈칸으로 보관합니다."
            : town.event,
        ],
        ["현지 제작 노트", [one, two, three, gift].join(" → ")],
        [town.npc, "“" + town.reply + "”"],
        [
          town.sites[2],
          c === 148
            ? "먼저 도착한 열네 구간의 회신을 모아요. 마지막 전선은 미나의 창구로 이어집니다."
            : c === 147
              ? "두 작업 장갑을 걸고 나란한 두 좌석에 처음으로 앉아 봅니다."
              : r.scene,
        ],
        [
          "소인 찍기 전",
          town.name +
            "에서 보낼 엽서 세 장 중 첫 장을 고를 차례예요. 나머지는 엽서첩에서 언제든 배달할 수 있어요.",
        ],
      ];
      return line(
        ...lines[a],
        c === 146 && a === 2
          ? "작은 손 확대해 보기"
          : ["단서 기억하기", "도면에 표시하기", "답장 보관하기", "조명 맞추러 가기", "배달 준비하기"][a]
      );
    }
    if (kind === "tour")
      return line(
        town.sites[(j + 1) % 3],
        [
          "봉투 속 두 번째 풍경이에요. 모서리까지 확대해 그림의 윤곽을 기억해요.",
          "조금 전과 다른 높이에 카메라를 두고 부품이 드리울 그림자를 살펴요.",
          "세 번째 풍경으로 영사기를 돌려 빛이 바뀌는 방향을 따라가요.",
          "첫 번째 필름을 다시 걸어요. 출발할 때 보았던 색과 비교해요.",
          "첫 풍경의 이름을 엽서 뒷면에 옮겨 적어요.",
        ][a],
        "풍경을 필름에 담기"
      );
    if (kind === "handoff") {
      if (c === 148 && a === 3)
        return (
          textRow("미나에게 연결", "열네 곳의 회신이 차례로 켜집니다.") +
          signals(14) +
          main("next", "오른쪽 창구로 넘기기")
        );
      return line(
        ["수취인 장부", "손잡이 교대", "영상과 소리", "막이 열리기 전", "우편실 교대"][a],
        [
          town.npc + "의 이름을 읽어 주면 미나가 같은 봉투에 출발지를 적어요.",
          "라니가 필름을 바꿀 동안 한쪽 손잡이를 잡고 있어요.",
          "현장에 남은 소리는 그대로 두고, 내 목소리로 다음 장면을 읽어 줘요.",
          "이번에는 미나가 검표를 해요. 좌석에서 불빛이 잘 보이는지 확인하세요.",
          "봉투는 우편실에 맡기고 받을 사람의 이름을 한 번 더 불러 보세요.",
        ][a],
        ["미나에게 전하기", "손잡이 받기", "다음 장면 읽기", "좌석에 앉아 보기", "이름 부르기"][a]
      );
    }
    if (kind === "test")
      return line(
        ["초대장 시험", "필름 시험", "인계 시험", "첫 점등", "발송 시험"][a],
        [
          town.name + "의 소인 옆에 초대장을 포개 보세요.",
          "필름이 한 컷씩 이어지도록 끊어진 네 조각을 맞출 차례예요.",
          lights[t.group] + " 표시가 목표에 닿으면 다음 사람에게 신호가 갑니다.",
          gift + "에 빛이 들어옵니다. 어느 선반에 놓을지 정해 주세요.",
          "첫 봉투에 엽서 한 장이 꼭 맞아요.",
        ][a],
        ["구멍에 빛 비추기", "필름 펼치기", "장치 열기", "전시 선반 열기", "코스 확인하기"][a]
      );
    if (kind === "assemble")
      return (
        textRow("저녁 여섯 시의 첫차", "서울에서 만든 세 부품을 직접 끼워 주세요.") +
        '<div class="s-row e-fit">' +
        [146, 147, 148]
          .map((k, i) =>
            button(
              "mount:" + i,
              pic(collectible(k)) + towns[k].gift,
              s.parts & (1 << i) ? "on" : "",
              s.parts & (1 << i) ? "disabled" : ""
            )
          )
          .join("") +
        "</div>" +
        (s.parts === 7 ? main("next", "첫차에 전원 연결") : "")
      );
    if (kind === "focus") {
      const target = dialTarget(t),
        proofImage = "url(" + A(c === 146 && a === 2 ? "s147-3" : site(c, j)) + ")";
      const proof =
        a === 2
          ? `<div class="s-proof" style="background-image:${proofImage}"><i style="background-image:${proofImage};background-position:right calc(50% + ${(s.dial - target) * 8}px)"></i></div>`
          : "";
      const head =
        c === 147 && a < 2
          ? ["팝업의 봉투 소인", "가죽 손잡이 길이"][a]
          : c === 148 && a < 2
            ? ["폭포 속 신호 주파수", "유리 지붕의 빛"][a]
            : c === 149
              ? ["시계와 구멍", "초대장의 마지막 줄", "당김끈 위치", "첫차의 출발선", "두 표의 소인"][a]
              : [town.name + " 소인", two + " 도면", lights[t.group] + " 초점", gift + " 조명", "발송 시각"][a];
      return (
        `<div class="s-align"><h2>${head}</h2>${proof}<div class="s-rule" aria-hidden="true"><i style="left:${(target + 0.5) * 12.5}%">▼</i><b style="left:${(s.dial + 0.5) * 12.5}%">◆</b></div><label>기준 ${target + 1} · 현재 ${s.dial + 1}<input type="range" min="0" max="7" value="${s.dial}" aria-label="기록 위치"></label></div>` +
        main("align", "두 표시 포개기")
      );
    }
    if (M.hasTrial(t)) return challenge(t);
    if (a === 0)
      return line(
        town.title,
        "이야기의 첫 단서가 모였어요. ‘" + one + "’부터 꺼내 차례로 합쳐 봐요.",
        "작업장으로"
      );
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
  }
  function bench() {
    const t = at(),
      wanted = !s.trip && !last() && t.kind === "craft" ? M.recipe(s) : 0,
      current = slot >= 0 ? s.board[slot] : 0;
    const drawer = wanted ? Math.floor(wanted / 10) : -1;
    const steps = wanted ? Array.from({ length: wanted % 10 }, (_, i) => itemName(drawer * 10 + 1 + i)) : [];
    const mix=journey.mixLabel(4,s,wanted,itemName);
    const ready = wanted && s.board.includes(wanted);
    const order = wanted
      ? `${itemImage(wanted)}<div>${kicker("현재 의뢰")}<h2>${itemName(wanted)}</h2><small>${ready ? "완성했어요." : steps.slice(0, -1).join(" → ") + " 두 개를 합치세요."}${mix&&!ready?"<br>"+mix:""}</small></div>${ready ? button("deliver", "납품", "s-main") : ""}`
      : kicker("여행 재료를 미리 준비할 수 있어요.");
    return `<div class="s-scroll">${panel(`<div class="s-order">${order}</div>`)}
      <div class="s-board">${s.board.map((n, i) => button("slot:" + i, n ? itemImage(n) + `<small>${n % 10}</small>` : "", i === slot ? "on" : "", `data-rank="${n % 10}" aria-label="${i + 1}번 칸 ${n ? itemName(n) : "비어 있음"}"`)).join("")}</div>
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
          "<small>"+journey.sceneChoice(4,s,c,town).result+"</small>"+
          `<div class="s-chips">${town.sites.map((p, i) => button("site:" + i, p, photo === i ? "on" : "", built || i === 0 || stagePhoto(at()) >= i ? "" : "disabled")).join("")}</div>` +
          (walks[c] ? button("walkbook:" + c, walks[c].title + "　·　산책", "s-link") : "") +
          (built
            ? main("courses:" + c, "배달 다시 가기 · 엽서 " + sealCount(c) + "/3")
            : main("resume", "현재 이야기 이어가기"))
      )
    );
  }

  function groupPicker(name, selected, heading, limit = maxSection()) {
    const options = regions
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

    const index = wide || group;
    const [start, end, b, w, h] = maps[index];
    const points = towns.map(({ xy: [lon, lat] }) => [
      (((lon < 0 ? lon + 360 : lon) - b[0]) / (b[1] - b[0])) * w,
      ((b[3] - lat) / (b[3] - b[2])) * h,
    ]);
    const path = (from, to) =>
      points
        .slice(from, to)
        .map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1))
        .join(" ");
    const all = `<polyline points="${path(start, end)}"/>`;
    const trip = [];

    const air = [
      2, 3, 4, 5, 9, 11, 15, 16, 17, 18, 19, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31, 33, 34, 36, 37, 41, 44, 45,
      46, 53, 54, 55, 57, 61, 63, 64, 65, 67, 68, 73, 75, 77, 79, 80, 81, 83, 88, 89, 91, 92, 93, 94, 97, 98,
      100, 101, 102, 105, 107, 111, 116, 118, 119, 120, 133,
    ];
    const sea = [8, 25, 32, 35, 38, 39, 47, 90, 115, 125, 126, 135];
    for (let c = start + 1; c < end && c <= archiveMax(); c++) {
      const mode =
        towns[c].archive || towns[c - 1].archive
          ? "record"
          : air.includes(c + 1)
            ? "flight"
            : sea.includes(c + 1)
              ? "boat"
              : "land";
      trip.push(`<polyline class="lit ${mode}" points="${path(c - 1, c + 1)}"/>`);
    }
    let markers = "";
    const overview = index === 15;
    for (let c = start; c < end; c++) {
      const [x, y] = points[c];
      if (overview && c > archiveMax()) continue;
      // The four Seoul stops are under 2px apart on the Korea sheet.
      if (index === 16 && c >= 146) {
        if (c === 146) {
          markers += `<button class="s-pin e-seoul${city >= 146 ? " on" : ""}" data-x="${x}" data-y="${y}" data-eve="scale:17" aria-label="서울 상세 지도" ${c > archiveMax() ? "disabled" : ""}>서울</button>`;
        }
        continue;
      }
      const dot = overview && c !== city && c !== archiveMax();
      if (dot && c % 10 !== 0) {
        trip.push(`<circle cx="${x}" cy="${y}" r="2.2" fill="#ffd283"/>`);
        continue;
      }
      markers += `<button class="s-pin${c === city ? " on" : ""}" data-x="${x}" data-y="${y}" data-eve="pin:${c}" aria-label="${c + 1}장 · ${towns[c].name}" ${c > archiveMax() ? "disabled" : ""}>${dot ? "◆" : c + 1}</button>`;
    }
    const mapArt = `<img src="assets/eve/m${index}.svg" alt=""><svg class="s-track" viewBox="0 0 ${w} ${h}">${all}${trip.join("")}</svg>${markers}`;
    const stations = towns
      .slice(first, first + 10)
      .map((v, i) => {
        const c = first + i,
          locked = c > archiveMax();
        return `<option value="${c}" ${city === c ? "selected" : ""} ${locked ? "disabled" : ""}>${c + 1}장 · ${v.name}${locked ? "　미개방" : ""}</option>`;
      })
      .join("");

    const mapsMenu = [
      [0, "구간"],
      [15, "전도"],
      [16, "한국"],
      [17, "서울"],
    ]
      .filter(([k]) => maps[k][0] <= archiveMax())
      .map(([k, label]) => button("scale:" + k, label, k === Number(wide) ? "on" : ""))
      .join("");
    const header = '<div class="s-map-bar">' + mapsMenu + zoomButtons() + "</div>";
    return (
      header +
      backdrop(mapArt, { w, h, controls: false, fit: "contain" }) +
      panel(
        '<div class="s-legend"><span>육로</span><span>물길</span><span>항공</span><span>기록</span></div>' +
          groupPicker("mapGroup", group, "구간") +
          `<label class="s-select">도시<select name="station">${stations}</select></label>` +
          main(
            "archive:" + city,
            towns[city].country + " · " + towns[city].name + (towns[city].archive ? " 기록 열기" : " 방문")
          )
      )
    );
  }
  function decor() {
    const train = room === "train",
      base = exhibition * 3,
      arr = s[room].slice(base, base + 3);
    const section = regions[exhibition],
      tone = s.tones[exhibition * 2 + (train ? 0 : 1)];
    const colors = ["호박빛", "청록빛", "장밋빛"];
    const visible = towns.flatMap((t, i) => (regionOf(i) === exhibition && M.unlocked(s, i) ? [i] : []));
    const things = arr
      .map((id, i) =>
        id < 0 ? "" : `<img class="s-display d${i}" src="${A(collectible(id))}" alt="${towns[id].gift}">`
      )
      .join("");
    const complete = count() >= (exhibition + 1) * 10;

    const image = complete ? (train ? "rail" + exhibition : wingArt(exhibition)) : train ? "rail15" : "s2-3";
    const scene =
      pic(image) + '<div class="s-light tone' + tone + '"></div><div class="s-shelf"></div>' + things;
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
        note: complete ? "구간 완주　·　기념 전시" : "임시 선반 · 10장 완주 후 정식 개방",
      }) +
      panel(
        groupPicker("exhibit", exhibition, "구간") +
          controls +
          (visible.length
            ? `<div class="s-row">${places}</div><div class="s-catalog">${options}${button("install:-1", "비우기")}</div>`
            : "<p>이 구간 첫 도시의 4막에서 기념품을 완성해 선반에 올릴 수 있어요.</p>") +
          (complete ? button("journal:" + exhibition, section.title + "　·　기록 보기", "s-link") : "") +
          (count() >= 10 ? button("park", "저택 산책로 · " + Math.floor(count() / 10) + " / 15", "s-link") : "")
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
        return `<section><h3>${c + 1}　${town.name}</h3><div>${cards}</div>${walks[c] && M.completed(s, c) ? button("walkbook:" + c, walks[c].title + "　·　다시 걷기", "s-link") : ""}</section>`;
      })
      .join("");
    return `<div class="s-scroll s-album">${kicker("MOONCLOCK　/　POSTCARDS")}
        <h2>여행 엽서첩 <small>${total} / ${M.cities * 3}</small></h2>
        ${groupPicker("bookGroup", albumSection, "구간")}
        ${s.letter ? button("park", "달빛 순환극장 · 차창 엽서 " + s.reel.length + " / 3", "s-link") : ""}
        ${sections}</div>`;
  }
  function courses() {
    const town = towns[city];
    const destination = (i) => (i === 0 && walks[city] ? walks[city].course : town.sites[courseSite(city, i)]);
    return (
      backdrop(pic(site(city, 0)), {
        label: town.name + " · " + postalRoute(city),
        note: "배달 노선",
      }) +
      panel(
        kicker(`${city + 1}장 · 엽서 ${sealCount(city)} / 3`) +
          `<div class="s-course">${[0, 1, 2].map((i) => button("depart:" + i, `<b>${["전경", "일터", "회신"][i]}</b><span>${destination(i)}</span><em>${s.routes[city] & (1 << i) ? "재운행" : "출발　›"}</em>`)).join("")}</div>`
      )
    );
  }
  function ride() {
    const t = s.trip;
    if (!t) return stepPage();
    const town = towns[t.city];

    const j = t.course;
    // Keep the three original course IDs so old postcards and theatre reels never change.
    const path = walks[t.city];
    const visiting = path && j === 0 ? path.stops[t.leg] : null;
    const [verb, body] = [
      ["봉투 묶기", town.gift + " 옆에 " + town.sites[j] + " 엽서를 실어 주세요."],
      ["기록 대조", "봉투의 출발지는 " + town.name + "입니다. 같은 이름의 소인을 고르세요."],
      ["소인 찍기", town.npc + "에게 답장이 닿았어요. 오늘의 기록을 엽서첩에 넣어 볼까요?"],
    ][t.leg];
    const answer = button("rideStep", town.name),
      decoy = button("miss", towns[(t.city + 3) % 150].name);
    return (
      backdrop(pic(site(t.city, visiting?.photo ?? j)), {
        label: visiting?.label ?? town.sites[j],
        note: town.country + "　·　" + (j + 1) + "코스　·　" + (t.leg + 1) + " / 3",
      }) +
      panel(
        kicker(postalRoute(t.city)) +
          textRow(
            visiting?.title ?? verb,
            visiting
              ? t.leg === 1
                ? t.city === 147
                  ? "주황색 봉투 안에 공방 입장권이 두 장 있어요. 봉투에 찍힌 소인을 골라요."
                  : "종이를 햇빛에 비추자 강 쪽을 가리키는 화살표가 나타나요. 출발지 소인을 찍고 강변으로 가요."
                : visiting.story
              : body
          ) +
          (t.leg === 1
            ? '<div class="s-row">' + ((t.city + j) % 2 ? answer + decoy : decoy + answer) + "</div>"
            : main("rideStep", verb))
      )
    );
  }
  function card() {
    const v = towns[city],
      id = city * 3 + chosen,
      idx = s.reel.indexOf(id);
    return (
      backdrop(pic(site(city, chosen)), {
        label: v.sites[chosen],
        note: v.country + "　·　" + (chosen + 1) + "코스",
        fit: "contain",
      }) +
      panel(
        kicker(v.name + "　·　" + ["도착한 풍경", "일하는 사람들", "돌아온 편지"][chosen]) +
          textRow(v.title, [v.letter, v.ask, v.reply][chosen]) +
          (s.letter && s.show === -1
            ? button(
                "reel:" + id,
                idx < 0 ? "차창에 걸기　·　" + s.reel.length + " / 3" : idx + 1 + "번 차창에서 빼기",
                "s-link"
              )
            : "") +
          main(
            prior === "reward" ? "resume" : "album",
            prior === "reward"
              ? last() && !s.finale
                ? "서울역에서 두 사람 맞이하기"
                : "여행으로"
              : "엽서첩으로"
          )
      )
    );
  }
  function journal() {
    const group = regions[reading],
      pending = s.journal <= reading;
    const country = towns[reading * 10 + 9].country;
    const image = wingArt(reading);
    const goOn = reading === 14 ? "서울역 광장으로" : towns[(reading + 1) * 10].name + "행 우편 받기";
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
  const signals = (n) =>
    '<div class="e-signals" aria-label="인계등">' +
    regions
      .map(
        (r, i) =>
          '<i class="' + (i < n ? "lit" : "") + '" style="--order:' + i + '" title="' + r.room + '"></i>'
      )
      .join("") +
    "</div>";
  function challenge(t) {
    const g = M.trial(t, s.moves),
      swap = ["film", "swap"].includes(g.mode),
      beat = g.mode === "beat";
    const rule = {
      film: "필름을 왼쪽부터 1·2·3·4로 이어요. 아래 화살표로 이웃한 두 컷을 바꿔요.",
      swap: "표 두 장의 앞뒤가 섞였어요. 화살표로 이웃한 두 칸을 바꿔 윗줄 순서에 맞춰요.",
      beat: "윗줄을 왼쪽부터 같은 음으로 연주해요. 틀리면 첫 음부터 다시 시작해요.",
      wheel: "아래 눈금을 눌러 윗줄과 맞춰요. 6을 지나면 1로 돌아와요.",
      flip: "누른 등과 오른쪽 등이 함께 바뀌어요. 왼쪽부터 한 칸씩 위의 불빛을 맞춰요.",
      balance: "누른 칸은 하나 오르고 오른쪽은 하나 내려요. 1부터 4까지 돌려 윗줄을 맞춰요.",
      track: "누른 선로와 오른쪽 선로가 한 칸씩 함께 돌아요. 위의 화살표와 같게 이어요.",
    }[g.mode];
    const face = (v) =>
      (({ beat: ["도", "미", "솔", "라"], track: ["↖", "↑", "↗"], flip: ["○", "●"] })[g.mode] || [])[v] ??
      v + 1;
    const correct = (i) => (beat ? i < g.matched : g.value[i] === g.goal[i]);
    const pattern =
      '<div class="s-pattern">' +
      g.goal.map((v, i) => '<b class="' + (correct(i) ? "chosen" : "") + '">' + face(v) + "</b>").join("") +
      "</div>";
    const strip =
      '<div class="e-strip">' +
      g.value
        .map(
          (v) =>
            `<span style="background-image:url(${A(site(t.city, walkScene(t)?.photo ?? 0))});background-position:${(v * 100) / 3}% 50%"><b>${v + 1}</b></span>`
        )
        .join("") +
      "</div>";
    const keys =
      '<div class="s-keys">' +
      Array.from({ length: g.keys }, (_, i) =>
        button(
          "turn:" + i,
          swap ? i + 1 + "↔" + (i + 2) : face(g.value[i]),
          !beat && !swap && correct(i) ? "on" : ""
        )
      ).join("") +
      "</div>";
    return (
      textRow(
        g.mode === "film" ? "끊어진 장면" : lights[t.group],
        g.done ? "맞았어요. 다음 장면으로 빛이 이어집니다." : rule
      ) +
      (g.mode === "film" ? "" : pattern) +
      (swap ? strip : "") +
      (g.done
        ? main("solved", t.act === 1 ? "필름 연결하기" : "다음 신호 보내기")
        : keys +
          '<div class="s-row">' +
          button("backTurn", "한 수 전", "", s.moves.length ? "" : "disabled") +
          button("zero", "처음부터") +
          button("puzzleHint", "힌트") +
          "</div>")
    );
  }
  function park() {
    const opened = Math.floor(count() / 10);
    const track = regions
      .map((r, i) => {
        const angle = (i / 15) * 2 * Math.PI - Math.PI / 2;
        const x = 360 + 260 * Math.cos(angle),
          y = 360 + 253 * Math.sin(angle);
        return `<button class="s-pin${i === parkStop ? " on" : ""}" data-x="${x}" data-y="${y}" data-eve="walk:${i}" aria-label="${i + 1}구역 ${r.room}" ${i >= opened ? "disabled" : ""}>${i + 1}</button>`;
      })
      .join("");
    const art =
      pic("wings15") +
      '<svg class="e-loop" viewBox="0 0 720 720"><ellipse cx="360" cy="360" rx="260" ry="253" pathLength="15" stroke-dasharray="' +
      opened +
      ' 15"/></svg>' +
      track;
    const cards = s.reel
      .map((id, i) => button("reel:" + id, pic(site(Math.floor(id / 3), id % 3)) + (i + 1) + " · 빼기"))
      .join("");
    const theatre = s.letter
      ? s.show >= 0
        ? main("resume", "순환극장 탑승 이어가기")
        : `<div class="s-row e-fit">${cards}</div>` +
          (s.reel.length === 3
            ? main("play", "달빛 순환극장 탑승　·　15구간")
            : main("album", "엽서첩에서 차창에 걸기　·　" + s.reel.length + " / 3"))
      : "<p>열 장마다 새 불빛이 들어와요. 서울역에서 첫차가 달리면 순환극장에 탈 수 있어요.</p>";
    return (
      backdrop(art, { fit: "contain" }) +
      panel(
        kicker("호수에서 세계 우편실까지　·　" + opened + " / 15") +
          "<h3>" +
          (parkStop + 1) +
          "구역　" +
          regions[parkStop].region +
          "</h3>" +
          '<div class="s-row">' +
          button("visit:hall", regions[parkStop].room) +
          button("visit:train", parkStop + 1 + "호차 둘러보기") +
          "</div>" +
          theatre
      )
    );
  }
  function theatre() {
    const i = s.show,
      k = Math.floor(i / 5),
      id = s.reel[k],
      v = towns[Math.floor(id / 3)],
      r = regions[i];
    const art = pic(wingArt(i)) + '<div class="e-window">' + pic(site(v.n - 1, id % 3)) + "</div>";
    return (
      backdrop(art, { label: r.room, note: "달빛 순환극장　·　" + (i + 1) + " / 15" }) +
      panel(
        signals(i + 1) +
          kicker("차창 " + (k + 1) + "　·　" + v.sites[id % 3]) +
          textRow(r.title, r.scene) +
          main("rideOn", i === 14 ? "두 사람이 함께 손줄 당기기" : regions[i + 1].room + "까지 달리기")
      )
    );
  }
  const farewells = ["다음에는 내가 먼저 와 있을게.", "두 자리, 또 부탁해요.", "오늘은 천천히 돌아가요."];
  const ending = [
    [
      "duo3",
      "한 봉투, 두 사람",
      "우리가 문을 닫고 나면 늘 끝나 있던 공연이었는데. 오늘은 문 닫는 소리가 나야 시작이래.",
      "윤해진 · 윤별 앞으로 배달",
    ],
    [
      "final0",
      "나란한 두 자리",
      "같은 객차에 두 표를 끼우세요. 이번에는 두 사람 모두 승객이에요.",
      "첫 바퀴 출발",
    ],
    [
      "final1",
      "여섯 시의 두 창",
      "왼쪽 창에는 파페에테 장터의 아침, 오른쪽에는 서울역의 저녁. 필름을 돌리던 라니가 손을 흔듭니다.",
      "두 창 너머로 손 흔들기",
    ],
    ["final1", "별이 조용히 묻습니다", "“엄마, 오늘은 누가 마지막에 불을 꺼?”", "해진의 대답 듣기"],
    ["final2", "나란히 앉은 채로", "“우리가 한 바퀴 돌고 나면, 그때 같이 끄자.”", "둘이서 손줄 당기기"],
    [
      "final3",
      "통로에 남은 불빛",
      "무대는 어두워지고, 초대장의 여섯 시 구멍으로 세계 우편실의 불빛이 들어옵니다. 미나가 답합니다. “네, 제가 받았어요.”",
      "서울역 소인 찍기",
    ],
    ["s150-2", "두 사람에게 남길 한 줄", "서울역에서 보낼 마지막 엽서에 한 줄을 골라 주세요."],
    ["final3", "여섯 시, 서울역에서", ""],
  ];
  function finish() {
    const n = replay < 0 ? s.finale : replay,
      seats = replay < 0 ? s.tickets : replaySeats;
    const [photo, head, line, verb] = ending[n];
    let extra = "",
      controls = "";
    if (n === 1)
      extra =
        '<div class="s-row e-tickets">' +
        ["윤해진", "윤별"]
          .map((who, i) =>
            button(
              "seat:" + i,
              who + "　·　" + (seats & (1 << i) ? "탑승" : "표 끼우기"),
              seats & (1 << i) ? "on" : "",
              seats & (1 << i) ? "disabled" : ""
            )
          )
          .join("") +
        "</div>";
    if (n === 2)
      extra =
        '<div class="e-pair">' + pic(site(0, 0), "파페에테 시장") + pic(site(149, 0), "서울역") + "</div>";
    if (n === 5) extra = signals(15);
    if (n < 6 && (n !== 1 || seats === 3)) controls = main("scene", verb);
    if (n === 6)
      controls =
        replay < 0
          ? farewells.map((v, i) => button("write:" + (i + 1), v, "s-reply")).join("")
          : main("scene", farewells[s.letter - 1]);
    if (n === 7)
      controls =
        "<blockquote>“" +
        farewells[s.letter - 1] +
        "”</blockquote>" +
        main("park", "저택의 달빛 순환극장으로") +
        '<div class="s-row">' +
        button("again", "다시 보기") +
        button("map", "순회 지도") +
        button("leave", "저택으로") +
        "</div>";
    return (
      backdrop(pic(photo, head), {
        label: n === 7 ? "서울역 광장" : "달빛 순환극장",
        note: n === 7 ? "SEOUL　·　150 / 150" : "첫 상영　·　오후 여섯 시",
      }) +
      panel(
        kicker(n === 7 ? "달시계 우편국　·　시즌 4 끝" : "제150장　·　서울역") +
          textRow(head, line) +
          extra +
          controls
      )
    );
  }
  function options() {
    return `<div class="s-scroll">${pic("wings15", "", "s-cover")}${panel(kicker("달시계 우편국 · 시즌 4") + textRow(title, `오세아니아·아시아 순회 ${journey.counter(4,s.progress)} 목표 · 이 기기에 자동 저장`) + main("resume", "여행 이어가기") + button("account", "기기와 계정 · Google 저장", "s-link") + `<div class="s-row">${button("sound", state.sound ? "효과음 켜짐" : "효과음 꺼짐")}${button("download", "저장 파일 받기")}${button("leave", "저택으로")}</div>`)}</div>`;
  }
  function draw() {
    cam?.destroy();
    cam = null;
    const p = page,
      t = at();
    const c = displayedCity();
    const labels = {
      intro: "우수아이아에서 온 편지",
      map: "여행 지도",
      bench: "우편 작업대",
      decor: "나의 여행 전시실",
      album: "여행 수첩",
      journal: "도착한 편지",
      options: "여행 설정",
      finish: "150장 · 서울역 광장",
      park: "저택 산책로",
      theatre: "달빛 순환극장",
    };
    const label = labels[p] || c + 1 + "장 · " + (c === 149 ? "서울역" : towns[c].name);
    document.title = "달시계 우편국 · " + title + " · " + label;
    root.querySelector("header").innerHTML =
      button("options", icon("settings"), "s-orb", "aria-label='여행 설정'") +
      `<div><small>시즌 4　·　여섯 시, 서울역에서</small><b>${label}</b></div>` +
      button("resume", count() + " / " + M.cities, "s-count", "aria-label='현재 여정'");
    root.querySelector("nav").innerHTML = pages
      .map((k, i) =>
        button(
          k,
          icon(tabs[i]) + `<span>${names[i]}</span>`,
          k === p ||
            (k === "story" && ["ride", "courses", "finish", "journal"].includes(p)) ||
            (k === "decor" && ["theatre", "park"].includes(p)) ||
            (k === "album" && p === "card") ||
            (k === "map" && p === "archive")
            ? "on"
            : "",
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
      walkbook: () => walkPage(city),
      courses,
      ride,
      card,
      finish,
      options,
      journal,
      park,
      theatre,
    }[p]();
    article.scrollTop = scroll;
    const port = article.querySelector(".s-port");
    if (port) cam = surCamera(port);
    const trace = port?.querySelector(".e-trace");
    if (trace) {
      trace.style.setProperty("--rest", trace.parentNode.style.getPropertyValue("--pin-scale"));
      if (t.kind === "focus")
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (port.isConnected) cam.zoom(1.6);
          })
        );
    }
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
    journey.follow(4,s);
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
        start = Number(b.dataset.eve.split(":")[1]);
        b.setPointerCapture(e.pointerId);
      }
    };
    board.onpointercancel = () => {
      start = -1;
    };
    board.onpointerup = (e) => {
      const b = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-eve^='slot:']");
      const i = b ? Number(b.dataset.eve.split(":")[1]) : -1;
      if (start >= 0 && i >= 0 && i !== start) {
        const before = s.board.slice();
        if (journey.mix(4,s,M.recipe(s),start,i) || M.move(s, start, i)) {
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

    if (cmd === "park") {
      parkStop = Math.floor(count() / 10) - 1;
      return go("park");
    }
    if (cmd === "walk") {
      parkStop = i;
      return draw();
    }
    if (cmd === "visit") {
      exhibition = parkStop;
      room = arg;
      place = 0;
      return go("decor");
    }
    if (cmd === "reel") {
      if (!M.editReel(s, i)) return tell("엽서를 한 장 빼고 다시 골라 주세요.");
      store();
      return draw();
    }
    if (cmd === "play") {
      if (!M.beginShow(s)) return tell("진행 중인 배달을 마쳐 주세요.");
      store();
      return resume();
    }
    if (cmd === "rideOn" && M.nextShow(s)) {
      store();
      play([392, 523, 659], 0.16);
      return resume();
    }
    if (cmd === "mount" && M.fit(s, i)) {
      store();
      play([392 + i * 98]);
      return draw();
    }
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

    if (cmd === "again" && s.letter) {
      replay = 0;
      replaySeats = 0;
      return go("finish");
    }
    if (cmd === "seat") {
      if (replay === 1) replaySeats |= 1 << i;
      else if (M.seat(s, i)) store();
      play([523, 659]);
      return draw();
    }
    if (cmd === "scene" || cmd === "write") {
      if (replay >= 0) replay++;
      else if (M.endScene(s, i)) store();
      play(cmd === "write" ? [392, 494, 587, 784, 988] : [392, 494, 587], 0.35, 0.16);
      return draw();
    }
    if (cmd === "turn") {
      if (!M.challenge(s, i)) return tell("처음부터 다시 맞추거나 한 수를 취소해 보세요.");
      const game = M.trial(t, s.moves);
      if (game.mode === "beat" && !game.matched) tell("순서가 달라요. 첫 기호부터 다시 시작해요.");
      else play([[262, 330, 392, 440][i] || 523], 0.12);
      store();
      return draw();
    }
    if (cmd === "solved" && M.trial(t, s.moves).done) return advance();
    if (cmd === "puzzleHint") {
      const game = M.trial(t, s.moves);
      return tell(game.done ? "모두 맞았어요." : game.hint + 1 + "번째 버튼을 눌러 보세요.");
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
          root.querySelector('[data-eve="found"],[data-eve="rideStep"]').textContent +
          "’입니다."
      );
    if (cmd === "sendTo" && t.kind === "meet" && !t.act && !s.trip && (i===0||i===1)) {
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
      journey.follow(4,s);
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
        if (journey.mix(4,s,M.recipe(s),slot,i) || M.move(s, slot, i)) {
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
      journey.follow(4,s);
      store();
      play([392, 523], 0.13);
      return go("story");
    }

    if (cmd === "scale") {
      wide = i;
      if (i === 16 || i === 17) city = Math.max(city, maps[i][0]);
      return draw();
    }
    if (cmd === "pin" && i <= archiveMax()) {
      city = i;
      if (wide === 15) wide = false;
      return draw();
    }
    if (cmd === "walkbook" && walks[i] && i <= archiveMax()) {
      walkFrom = page;
      city = i;
      walkPos = 0;
      return go("walkbook");
    }
    if (
      cmd === "walkTo" &&
      page === "walkbook" &&
      walks[city].stops[i] &&
      (M.completed(s, city) || i <= walkIndex(t))
    ) {
      walkPos = i;
      return draw();
    }
    if (cmd === "walkBack" && page === "walkbook") return go(walkFrom);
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
    if (cmd === "depart" && s.show >= 0) return tell("먼저 순환극장에서 내려 주세요.");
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
    if (cmd === "album" && page === "card") {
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
