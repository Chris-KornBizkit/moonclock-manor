"use strict";

const families = [
  { id: "cloth", source: "반짇고리", items: ["천 조각", "재단한 천", "누빔 방석"], icon: "basket" },
  { id: "gear", source: "부품 서랍", items: ["작은 태엽", "짝태엽", "탁상 구동기", "대형 구동기"], icon: "parts" },
  { id: "wood", source: "목공 상자", items: ["짧은 판재", "맞댄 널판", "조립 패널", "바닥 모듈"], icon: "toolbox", needs: "seat" },
  { id: "type", source: "활자 서랍", items: ["낱개 활자", "역명 활자줄", "행선 소인틀"], icon: "mailbox", needs: "shelf" },
  { id: "glass", source: "유리 공예함", items: ["색유리 조각", "색유리 원판", "장미창"], icon: "glassbox", needs: "shutter" },
  { id: "cedar", source: "조선용 나무틀", items: ["삼나무 쪽판", "휜 뱃전", "반쪽 선체", "오리배 선체"], icon: "jig", needs: "pier" },
  { id: "score", source: "악보 천공기", items: ["악보 조각", "두 마디 악보", "천공 악보", "고리 악보"], icon: "punch", needs: "music" },
  { id: "brass", source: "황동 성형대", items: ["황동 막대", "바퀴살", "부채꼴 골조", "반원 골조"], icon: "former", needs: "pavilion" },
  { id: "vine", source: "유리 육묘함", items: ["꽃등 씨앗", "새싹 화분", "꽃등 덩굴", "꽃등 아치"], icon: "nursery", needs: "study" },
  { id: "steel", source: "선로 조립대", items: ["강철 띠", "짧은 레일", "긴 레일", "갈림 선로"], icon: "railbox", needs: "skylight" },
  { id: "carve", source: "조각칼 상자", items: ["피나무 토막","목마 머리","목마 흉상","목마 원형"], icon: "chisels", needs: "atelier" },
  { id: "silk", source: "의상 바구니", items: ["비단실","금실 끈","술 장식","자수 안장"], icon: "costume", needs: "lounge" },
  { id: "rope", source: "밧줄 감개", items: ["삼 섬유","꼰 노끈","정박 밧줄","선박 도르래"], icon: "reel6", needs: "market" },
  { id: "optic", source: "렌즈 연마함", items: ["수정 조각","볼록 렌즈","삼각 프리즘","등대 렌즈"], icon: "lenskit", needs: "lamprotor" },
  { id: "seal", source: "잠수 공구통", items: ["고무 띠","밀폐 고리","황동 이음관","잠수 밸브","압력계","잠항 압력통"], icon: "tool7", needs: "deep6" },
  { id: "astro", source: "별세공함", items: ["별가루","별 조각","별 지도","별 나침반","회전 천구의","천문 시계"], icon: "starbox7", needs: "deep29" },
  { id: "petal", source: "유리꽃 가마", items: ["유리 조각","유리 꽃잎","꽃봉오리","유리 백합","꽃은종","꽃등 샹들리에"], icon: "kiln8", needs: "bloom6" },
  { id: "sail", source: "비행 재봉대", items: ["금빛 실","바람 비단","삼각 천","주름 날개","기구 천","열기구 외피"], icon: "spool8", needs: "bloom34" },
  { id: "parcel", source: "밤우편 인쇄기", items: ["편지용 원지","편지지","눈꽃 봉투","봉인한 편지","가죽 행낭","밤우편함"], icon: "letterpress9", needs: "frost17" },
  { id: "steam", source: "기관 제작대", items: ["구리판","구리 이음관","피스톤","쌍실린더","증기 보일러","설원 기관부"], icon: "forge9", needs: "frost29" },
  ...atlasFamilies
];

const familyById = new Map(families.map(f=>[f.id,f]));
const items = {...atlasItems};
function registerFamily(family) {
  family.items.forEach((name, i) => {
    const level = i + 1;
    items[family.id + level] = {
      family, name, level,
      next: level < family.items.length ? family.id + (level + 1) : null
    };
  });
}
for (const family of families) registerFamily(family);
items.letter = { name: "공방 봉투" };
items.bearing = { name: "중심 베어링" };
items.print = { name: "항해 엽서" };
items.axle = { name: "관람차 주축" };
items.barrel = { name: "오르골 원통" };
items.musicbox = { name: "일곱 쌍의 추억" };
items.admission = { name: "첫 승차권" };
items.tracing = { name: "바퀴 탁본" };
items.trolley = { name: "걸이바퀴 한 벌" };
items.minitree = { name: "책장 위 모형" };
items.acorn00 = { name: "반딧불 공중열차" };
items.scriptroll = { name:"첫 공연 대본" };
items.crank = { name:"목마 캠축" };
items.organ = { name:"손풍금" };
items.stubs = { name:"첫 공연표" };
items.chart6 = { name:"옛 항구 해도" };
items.wheel6 = { name:"태엽 조타륜" };
items.beam6 = { name:"등대 불빛" };
items.seaglass6 = { name:"바다 보석" };
items.letter7 = { name:"주민의 이야기" };
for (const [id,name] of deepTrials) items[id]={name};
items.lilybell8={name:"은종의 이야기"};
for (const [id,name] of skyEvents) items[id]={name};
items.watch9={name:"설원역의 기억"};
for (const [id,name] of snowEvents) items[id]={name};

const rooms = {
  ...Object.fromEntries(Object.entries(atlasRoom).map(([k,v])=>[k,v.place])),
  ...Object.fromEntries(snowRooms.map(id=>[id,snowPlaces[id][0]])),
  ...Object.fromEntries(skyRooms.map(id=>[id,skyPlaces[id][0]])),
  ...Object.fromEntries(deepRooms.map(id=>[id,deepPlaces[id][0]])),
  parlor: "응접실",
  hall: "유리 회랑",
  post: "우편 분류소",
  garden: "장미원",
  tea: "호수 다실",
  dock: "선착장",
  saloon: "달빛 음악실",
  terrace: "장미 테라스",
  summit: "별빛 언덕",
  library: "북쪽 서재",
  dome: "달맞이 대온실",
  oak: "나무집역",
  villa: "극장 별채",
  studio: "인형 공방",
  theatre: "인형 대극장",
  harbor: "별물결 항구",
  lightroom: "등대 등실",
  wavepier: "고래 부두"
};

const mansionTasks = {
  seat: {
    title: "내 자리 만들기", room: "parlor", needs: ["cloth3"], verb: "의자 꾸미기",
    story: "해진 의자에 폭신한 방석을 놓아 보세요. 오늘부터 이 자리가 나만의 창가입니다.",
    unlocks: [], finish: "의자를 옮긴 자리에서 목공 상자를 찾았어요!"
  },
  duck: {
    title: "황동 오리 고치기", room: "parlor", needs: ["gear3"], verb: "태엽 감기",
    story: "벽난로 위 오리가 꼼짝도 하지 않아요. 받침에 작은 구동기가 쏙 들어갈 자리가 있어요.",
    unlocks: ["seat"]
  },
  door: {
    title: "유리 회랑 열기", room: "parlor", needs: ["wood3", "gear2"], verb: "문 열기",
    story: "썩은 문턱을 새 패널로 바꾸고 덧문을 감아 올리면 사진 속 정원으로 갈 수 있어요.",
    unlocks: ["duck"]
  },
  shelf: {
    title: "분류 선반 세우기", room: "post", needs: ["wood3"], verb: "선반 세우기",
    story: "무너진 선반 뒤에 낡은 정비 기록이 끼어 있어요. 새 선반을 조립해 발송 창구를 열어 보세요.",
    unlocks: ["door"]
  },
  deck: {
    title: "원형 데크 놓기", room: "garden", needs: ["wood4"], verb: "데크 꾸미기",
    story: "오래된 찻잔 세 개가 풀숲에 잠들어 있어요. 단단한 원형 무대를 만들고 찻잔을 바로 세워 주세요.",
    unlocks: ["door"]
  },
  mail: {
    title: "첫 밤우편 보내기", room: "post", needs: ["type3", "letter"], verb: "소인 찍기",
    story: "활자를 맞춰 공방 역 이름을 완성하고, 중심 베어링 주문서가 든 봉투에 소인을 찍어 주세요.",
    unlocks: ["shelf"]
  },
  ride: {
    title: "회전 찻잔 개장하기", room: "garden", needs: ["gear4", "cloth3", "bearing"], verb: "찻잔 꾸미기",
    story: "축에 베어링을 끼우고 큰 구동기를 달아요. 첫 시승석에는 내 창가 의자처럼 폭신한 방석을 놓을까요?",
    unlocks: ["mail", "deck"]
  }
};

const lakeTasks = {
  shutter: {
    title: "동쪽 창 열기", room: "tea", needs: ["gear2", "cloth2"], verb: "덧문 올리기",
    story: "동쪽 날개에서 물소리가 들려요. 짝태엽으로 감개를 고치고 끊어진 끈을 새 천으로 이어 주세요.",
    unlocks: ["ride"]
  },
  salon: {
    title: "호수 다실 꾸미기", room: "tea", needs: ["cloth3", "glass3"], verb: "다실 꾸미기",
    story: "긴 의자에 폭신한 방석을 깔고 아치 한가운데 장미창을 달아요. 차탁에 앉아 어떤 풍경을 보고 싶나요?",
    unlocks: ["shutter"]
  },
  pier: {
    title: "선착장 잇기", room: "dock", needs: ["wood4"], verb: "부두 잇기",
    story: "수국 산책길 끝의 끊긴 부두를 이으면 저쪽 보트 창고 문을 열 수 있어요.",
    unlocks: ["salon"]
  },
  hull: {
    title: "오리배 몸통 만들기", room: "dock", needs: ["cedar4", "wood3"], verb: "선체 칠하기",
    story: "나무틀에서 휜 두 뱃전을 맞춰 반쪽 선체를 만드세요. 양쪽을 잇고 발판을 깔면 오리 머리를 끼울 수 있어요.",
    unlocks: ["pier"]
  },
  paddle: {
    title: "오리의 첫 물장구", room: "dock", needs: ["gear4", "cloth2"], verb: "태엽 감기",
    story: "양쪽 물레방아에 구동기를 물리고 오리 목에 리본을 매 주세요. 태엽을 감으면 첫 물결이 일어날 거예요.",
    unlocks: ["hull"]
  },
  lakeMail: {
    title: "호수역 우편 복원", room: "post", needs: ["type2"], verb: "소인 찍기",
    story: "지난번 공방에 편지를 보낸 소인틀이 그대로 있어요. 새 활자줄로 ‘호수역’을 찍어 옛 엽서를 보내세요.",
    unlocks: ["salon"]
  },
  light: {
    title: "다실 환등기 켜기", room: "tea", needs: ["glass2", "gear3"], verb: "불 켜기",
    story: "철도 우편국이 돌려준 그림 원판을 환등기에 끼워요. 색유리 렌즈와 회전축을 달면 그림이 호수 건너로 비칠 거예요.",
    unlocks: ["lakeMail"]
  },
  launch: {
    title: "첫 출항 준비하기", room: "dock", needs: ["cloth3", "glass2"], verb: "천막 고르기",
    story: "승객석에 방석을 놓고 뱃머리 등불에 색유리를 끼워요. 천막까지 고르면 부두의 밧줄을 풀 수 있어요.",
    unlocks: ["paddle", "light"]
  },
  album: {
    title: "물 위에 소인 찍기", room: "dock", needs: ["print"], verb: "출항하기",
    story: "뱃머리의 고리 안에서 그림과 반사광이 이어지는 자리를 찾아보세요.",
    unlocks: ["launch"]
  }
};
const hillTasks = {
  stairs: {
    title:"접힌 계단 펴기", room:"hall", needs:["wood3","gear2"], verb:"손잡이 당기기", unlocks:["album"],
    story:"회랑 끝에 접힌 나선 계단이 있어요. 발판을 대고 감개를 고치면 다실 위층으로 올라갈 수 있어요."
  },
  music: {
    title:"달빛 음악실 꾸미기", room:"saloon", needs:["cloth3","glass3"], verb:"피아노 놓기", unlocks:["stairs"],
    story:"의자에 방석을 깔고 둥근 창에 꽃빛을 들여요. 이 방의 첫 연주를 위해 피아노와 커튼을 골라 보세요."
  },
  bridge: {
    title:"장미 아치교 잇기", room:"terrace", needs:["wood4","cloth2"], verb:"테라스 꾸미기", unlocks:["music"],
    story:"석조 아치 위에 보행로를 깔고 장미 덩굴을 묶어요. 벤치에 앉으면 언덕까지 내다보여요."
  },
  pavilion: {
    title:"언덕 대합실 열기", room:"summit", needs:["wood3","glass2"], verb:"등불 켜기", unlocks:["bridge"],
    story:"유리문을 고치고 등불에 렌즈를 끼워요. 대합실 창고에 관람차 부품이 남아 있을까요?"
  },
  bellMail: {
    title:"종소리역 밤우편", room:"post", needs:["type2","score3"], verb:"소인 찍기", unlocks:["music"],
    story:"천공 악보를 보내면 옛 제작소에서 구멍 간격에 맞는 원통과 관람차 주축을 찾아 줄 거예요."
  },
  tune: {
    title:"첫 곡 고르기", room:"saloon", needs:["score4","gear3","barrel"], verb:"곡 고르기", unlocks:["bellMail"],
    story:"원통에 고리 악보를 감고 작은 구동기를 이어요. 관람차의 불빛이 연주에 맞춰 깨어날 거예요."
  },
  spindle: {
    title:"관람차 주축 세우기", room:"summit", needs:["gear4","axle"], verb:"주축 걸기", unlocks:["pavilion","bellMail"],
    story:"남아 있던 두 받침대를 일으켜 세우고, 제작소에서 보낸 주축에 큰 구동기를 연결해요."
  },
  lower: {
    title:"아래쪽 바퀴 잇기", room:"summit", needs:["brass4"], verb:"반원 걸기", unlocks:["spindle"],
    story:"황동 막대 8개로 첫 반원을 만들어요. 아래쪽 바퀴가 물에 비치면 커다란 원이 보일 거예요."
  },
  cabin: {
    title:"14호 꾸미기", room:"summit", needs:["cloth3","glass2"], verb:"마감 고르기", unlocks:["lower"],
    story:"내 방석과 같은 무늬로 첫 좌석을 만들어요. 14호의 지붕과 유리 빛을 나머지 열세 칸에도 입힙니다."
  },
  upper: {
    title:"관람차 완성하기", room:"summit", needs:["brass4"], verb:"권양기 돌리기", unlocks:["cabin"],
    story:"두 번째 반원을 올리면 바퀴가 둥글게 닫혀요. 복원한 열네 칸을 마주 보게 매달아 주세요."
  },
  lights: {
    title:"일곱 쌍의 불 켜기", room:"summit", needs:["musicbox"], verb:"불 켜기", unlocks:["upper","tune"],
    story:"저택에서 만난 물건의 짝을 찾아보세요."
  },
  flight: {
    title:"14호 첫 손님 되기", room:"summit", needs:["admission"], verb:"탑승하기", unlocks:["lights"],
    story:"승차권에 소인을 찍고 내 자리로 올라가요."
  }
};
const forestTasks = {
  passage: {
    title:"음악실 비밀문 열기", room:"saloon", needs:["wood3","gear2"], verb:"악보장 밀기", unlocks:["flight"],
    story:"악보장 아래에 바퀴 자국이 있어요. 낡은 밑판을 갈고 태엽을 끼우면 옆방으로 갈 수 있겠어요."
  },
  study: {
    title:"북쪽 서재 꾸미기", room:"library", needs:["cloth3","glass2"], verb:"독서 자리 고르기", unlocks:["passage"],
    story:"창가에 푹신한 자리를 만들고 돋보기로 책장 위 작은 역의 이름을 읽어 볼까요?"
  },
  skylight: {
    title:"대온실 천창 열기", room:"dome", needs:["glass3","brass2"], verb:"분수 고르기", unlocks:["study"],
    story:"천창에 꽃유리를 끼우고 손잡이의 빠진 살을 고쳐요. 달빛이 연못에 닿으면 분수가 깨어날 거예요."
  },
  nest: {
    title:"나무집 첫 불 켜기", room:"oak", needs:["wood4","vine3"], verb:"다락 꾸미기", unlocks:["skylight"],
    story:"구름다리에 발판을 깔고 난간에 빛나는 덩굴을 감아요. 참나무 위에 작은 별장을 꾸며 보세요."
  },
  pineMail: {
    title:"솔방울역 밤우편", room:"post", needs:["type3","tracing"], verb:"소인 찍기", unlocks:["study"],
    story:"서재에서 찾은 바퀴 탁본에 솔방울역 소인을 찍어요. 공작소에서 우리 선로에 꼭 맞는 부품을 찾아 줄 거예요."
  },
  miniature: {
    title:"책장 위 철도 고치기", room:"library", needs:["wood2","gear3"], verb:"손잡이 끼우기", unlocks:["pineMail"],
    story:"작은 선로에 받침과 구동기를 달고 소포에 든 전환 손잡이를 끼워요. 모형으로 실제 선로를 움직일 수 있대요."
  },
  arch: {
    title:"꽃등 터널 달기", room:"dome", needs:["vine4","gear2"], verb:"꽃등 켜기", unlocks:["skylight"],
    story:"덩굴 둘을 아치로 엮고 입구에 감개를 달아 주세요. 열차가 지나갈 때마다 꽃이 피어나요."
  },
  canopy: {
    title:"숲 갈림길 잇기", room:"oak", needs:["steel4"], verb:"선로 잇기", unlocks:["nest"],
    story:"나무집 아래에 갈림 선로를 놓아요. 한쪽은 관람차 옆으로, 한쪽은 반딧불이 많은 숲으로 이어져요."
  },
  coach: {
    title:"도토리 객차 꾸미기", room:"oak", needs:["wood3","cloth3"], verb:"객차 꾸미기", unlocks:["nest"],
    story:"황동 뼈대에 바닥을 놓고 독서 자리와 어울리는 방석을 깔아요. 도토리 갓과 창문을 골라 보세요."
  },
  junction: {
    title:"온실 갈림길 잇기", room:"dome", needs:["steel4"], verb:"선로 잇기", unlocks:["arch"],
    story:"꽃등 아치에 두 번째 갈림길을 달아요. 수련 연못과 등꽃 터널을 지나 서재 창가에서 만나요."
  },
  hoist: {
    title:"객차 매달기", room:"oak", needs:["gear4","trolley"], verb:"태엽 감기", unlocks:["pineMail","canopy","coach","junction"],
    story:"나무집 아래에서 걸이바퀴에 객차를 매달아요. 구동기를 감으면 발밑의 반딧불 등이 켜질 거예요."
  },
  trial: {
    title:"모형 열차 시운전", room:"library", needs:["minitree"], verb:"길 고르기", unlocks:["miniature","hoist"],
    story:"책장 위에서 내 열차가 지나갈 두 길을 고르세요."
  },
  homecoming: {
    title:"첫 열차로 집에 가기", room:"oak", needs:["acorn00"], verb:"탑승하기", unlocks:["trial"],
    story:"나무집역에서 서재로 가는 첫 열차에 타세요."
  }
};
const theatreTasks = {
  footbridge: {
    title:"철교 보행로 잇기", room:"library", needs:["wood3","steel3"], verb:"다리 건너기", unlocks:["homecoming"],
    story:"서재 책장 밑에서 극장까지 이어지는 옛 철교 도면을 찾았어요. 기찻길 옆으로 전용 보행로를 이어요."
  },
  lounge: {
    title:"극장 별채 꾸미기", room:"villa", needs:["cloth3","glass2"], verb:"가구 고르기", unlocks:["footbridge"],
    story:"저택 문장이 새겨진 귀빈실에 조명과 독서 자리를 놓아요. 소파 밑에서 낡은 첫 공연 대본이 나왔어요."
  },
  curtain: {
    title:"무대 막 올리기", room:"theatre", needs:["gear3","silk3"], verb:"술 장식 달기", unlocks:["lounge"],
    story:"늘어진 막에 금실 술을 달고 감개를 돌려요. 붉은 막 너머에 옛 회전 무대가 잠들어 있어요."
  },
  atelier: {
    title:"인형 공방 열기", room:"studio", needs:["wood3","gear2"], verb:"작업대 펴기", unlocks:["lounge"],
    story:"작업대 다리를 고쳐 빗장을 돌려요. 서랍 속에 목각 인형을 깎던 조각칼이 남아 있어요."
  },
  director: {
    title:"첫 단원 깨우기", room:"studio", needs:["carve2","silk2"], verb:"단원 고르기", unlocks:["atelier"],
    story:"단원의 작은 막대 목마에 갈기를 묶으면 배우가 눈을 떠요. 오늘의 무대 감독을 골라 주세요."
  },
  stageMail: {
    title:"가면역에 대본 보내기", room:"post", needs:["type2","score3","scriptroll"], verb:"소인 찍기", unlocks:["lounge"],
    story:"낡은 대본과 말발굽 박자가 찍힌 악보를 보내요. 가면역 공작소에 딱 맞는 캠축이 있대요."
  },
  turntable: {
    title:"회전 무대 깔기", room:"theatre", needs:["wood4","brass3"], verb:"무대 잇기", unlocks:["curtain"],
    story:"남아 있는 무대의 빈 곳에 바닥을 대고 부채꼴 골조로 받쳐요."
  },
  mould: {
    title:"목마 원형 깎기", room:"studio", needs:["carve4"], verb:"원형 세우기", unlocks:["director"],
    story:"피나무로 첫 목마를 완성해요. 이 원형을 본떠 잠들어 있던 흑마와 사슴도 다리를 되찾아요."
  },
  saddles: {
    title:"안장 수놓기", room:"studio", needs:["silk4","cloth2"], verb:"안장 달기", unlocks:["mould"],
    story:"안장 아래에 천을 대고 세 배우의 옷을 마무리해요. 술 끝에 별채 소파 색 리본을 매달아요."
  },
  camshaft: {
    title:"중심축 세우기", room:"theatre", needs:["gear4","crank"], verb:"축 돌리기", unlocks:["turntable","stageMail"],
    story:"받은 캠축에 구동기를 물려요. 축이 한 바퀴 돌 때마다 목마 세 자리가 차례로 오르내려요."
  },
  canopyTop: {
    title:"별빛 지붕 얹기", room:"theatre", needs:["brass4","glass2"], verb:"지붕 고르기", unlocks:["camshaft","saddles"],
    story:"두른 골조에 색유리 등을 달고 세 목마를 걸어요. 마지막으로 천막의 색을 고르세요."
  },
  pipe: {
    title:"손풍금 조율하기", room:"villa", needs:["score3","gear2"], verb:"곡 고르기", unlocks:["stageMail","director"],
    story:"가면역에서 돌아온 손풍금에 새 악보를 걸어요. 첫 공연의 반주를 골라 보세요."
  },
  cue: {
    title:"무대 리허설", room:"theatre", needs:["organ"], verb:"리허설 시작", unlocks:["canopyTop","pipe"],
    story:"감독의 그림자 신호에 맞춰 무대에 필요한 소품 세 개를 찾아요."
  },
  premiere: {
    title:"동화 회전목마 개장", room:"theatre", needs:["stubs"], verb:"첫 공연 보기", unlocks:["cue"],
    story:"타고 싶은 목마를 고르세요. 오늘의 이야기는 내 자리에서 시작해요."
  }
};
const tideTasks = {
  chartway: {
    title:"항구 산책로 잇기", room:"villa", needs:["wood3","type2"], verb:"길 열기", unlocks:["premiere"],
    story:"첫 공연표에 바닷물을 한 방울 떨어뜨리니 별채에서 항구로 이어지는 길이 보여요. 판재를 깔고 이정표에 이름을 새겨요."
  },
  market: {
    title:"항구 야시장 꾸미기", room:"harbor", needs:["cloth3","glass2"], verb:"꾸미기", unlocks:["chartway"],
    story:"좌판의 차양을 펴고 색유리 등을 걸어요. 밤바다를 보며 배를 기다릴 벤치도 골라 주세요."
  },
  crossing: {
    title:"등대섬 나룻배 수리", room:"harbor", needs:["rope3","cedar3"], verb:"섬 건너기", unlocks:["market"],
    story:"낡은 나룻배의 옆구리를 덧대고 굵은 밧줄을 묶어요. 등대지기가 쓰던 배를 타고 섬에 가요."
  },
  lamprotor: {
    title:"등대 회전대 복원", room:"lightroom", needs:["gear3","brass3"], verb:"받침 세우기", unlocks:["crossing"],
    story:"창을 닦고 회전대에 새 구동기를 넣어요. 받침 아래에서 등대지기의 렌즈 연마함을 찾았어요."
  },
  lanternroom: {
    title:"등대 렌즈 조립", room:"lightroom", needs:["optic4","glass3"], verb:"등불 고르기", unlocks:["lamprotor"],
    story:"둥근 창 안쪽에 층층이 빛을 모으는 렌즈를 끼워요. 저택에서 보일 불빛을 골라 주세요."
  },
  relight: {
    title:"등대 빛길 잇기", room:"lightroom", needs:["beam6"], verb:"빛길 잇기", unlocks:["lanternroom"],
    story:"빛이 세 별을 거쳐 바다로 나가도록 유리 조각을 돌려요. 세 번 깜박이면 옛 부두가 드러날 거예요."
  },
  tideMail: {
    title:"밀물역에 해도 보내기", room:"post", needs:["type3","score2","chart6"], verb:"소인 찍기", unlocks:["market"],
    story:"배에 남은 해도에 파도 소리를 옮겨 적었어요. 밀물역에 보내면 옛 놀이기구의 조타륜을 찾아 준대요."
  },
  quayBase: {
    title:"고래 부두 다시 놓기", room:"wavepier", needs:["wood4","steel3"], verb:"널판 깔기", unlocks:["relight"],
    story:"불빛이 닿는 자리에 잠긴 부두가 있어요. 레일 두 줄을 받치고 튼튼한 바닥을 올려요."
  },
  whaleHull: {
    title:"고래 선체 만들기", room:"wavepier", needs:["cedar4","carve3"], verb:"고래 고르기", unlocks:["quayBase"],
    story:"오리배 선체에 목각 기술로 지느러미를 붙여요. 바다 위를 날아오를 달고래를 골라 주세요."
  },
  whaleSeat: {
    title:"좌석과 깃발 달기", room:"wavepier", needs:["silk3","cloth3"], verb:"깃발 고르기", unlocks:["whaleHull"],
    story:"물보라를 맞아도 편안하도록 좌석을 누비고 뱃머리에 술 장식이 달린 깃발을 세워요."
  },
  arch6: {
    title:"황동 지지탑 세우기", room:"wavepier", needs:["brass4","gear3"], verb:"지지탑 세우기", unlocks:["quayBase"],
    story:"두 다리가 파도를 견디도록 황동 골조를 포개고 맨 위에 시계 축을 달아요."
  },
  rig6: {
    title:"달고래 매달기", room:"wavepier", needs:["rope4"], verb:"도르래 달기", unlocks:["arch6","whaleSeat"],
    story:"도르래에 두 가닥 줄을 걸고 객석을 들어 올려요. 고래의 꼬리가 바다에 닿을 듯해요."
  },
  winch6: {
    title:"태엽 조타륜 연결", room:"wavepier", needs:["gear4","wheel6"], verb:"태엽 감기", unlocks:["rig6","tideMail"],
    story:"밀물역에서 받은 조타륜에 구동기를 연결해요. 밧줄을 당길 때마다 한 단씩 더 높이 올라요."
  },
  buoys: {
    title:"세 물빛 부표 띄우기", room:"harbor", needs:["optic3","rope2"], verb:"부표 띄우기", unlocks:["relight"],
    story:"삼각 프리즘으로 등대 불빛을 나눠 세 부표에 담아요. 파도와 바람과 구름에 하나씩 빛이 걸렸어요."
  },
  waveRide: {
    title:"달고래 바이킹 개장", room:"wavepier", needs:["seaglass6"], verb:"첫 탑승", unlocks:["winch6","buoys"],
    story:"밧줄을 당겨 높이를 정하고 원하는 빛을 건져요. 첫 바다 보석을 항구로 가져오면 개장입니다."
  }
};
// The order here drives the journal, save validation and workbench. Only
// chapters explicitly started in this save expose their goals and drawers.
const chapters = [
  { title:"창밖의 첫 회전", tasks:mansionTasks, drawer:"house", label:"저택", sources:["cloth","gear","wood","type"] },
  { title:"물 위에 찍는 소인", tasks:lakeTasks, drawer:"lake", label:"호숫가", sources:["glass","cedar","wood","gear"], store:"lake" },
  { title:"열네 번째 불빛", tasks:hillTasks, drawer:"hill", label:"언덕", sources:["brass","score","wood","gear"], store:"hill" },
  { title:"책장 끝의 종착역", tasks:forestTasks, drawer:"forest", label:"숲", sources:["vine","steel","wood","gear"], store:"forest" },
  { title:"목마가 달리는 밤", tasks:theatreTasks, drawer:"playhouse", label:"극장", sources:["carve","silk","wood","gear"], store:"playhouse" },
  { title:"세 번 깜박인 등대", tasks:tideTasks, drawer:"tide", label:"항구", sources:["rope","optic","wood","gear"], store:"tide" },
  { title:"바다 아래 잠든 별", tasks:abyssTasks, drawer:"abyss", label:"심해", sources:["seal","astro","wood","gear"], store:"abyss" },
  { title:"꽃이 피는 시각", tasks:skyTasks, drawer:"sky", label:"하늘", sources:["petal","sail","wood","gear"], store:"sky" },
  { title:"집으로 오는 밤기차", tasks:snowTasks, drawer:"snow", label:"설원", sources:["parcel","steam","wood","gear"], store:"snow" },
  ...atlasChapters
];
const tasks = {};
const chapterOf = {};
function registerChapter(entry,index) {
  entry.goals = Object.keys(entry.tasks);
  for (const key of entry.goals) {
    tasks[key] = entry.tasks[key];
    chapterOf[key] = index;
  }
}
chapters.forEach(registerChapter);
function drawerFor(id) {
  return chapters.find(c=>c.sources.includes(id))?.drawer ?? "house";
}
const choices = {
  ...snowChoices,
  ...skyChoices,
  ...deepChoices,
  chair: { label: "창가 의자 위치", values: ["왼쪽 창가", "오른쪽 창가"], need: "seat" },
  pattern: { label: "방석 무늬", values: ["줄무늬", "들꽃무늬"], need: "seat" },
  deck: { label: "데크 테두리", values: ["모래색", "벽돌색"], need: "deck" },
  cups: { label: "찻잔 도안", values: ["딸기 무늬", "별 무늬"], need: "ride" },
  card: { label: "공방 엽서 전시", values: ["벽난로 선반", "분류소 게시판"], need: "mail" },
  table: { label: "차탁 위치", values: ["장미원 쪽", "철교 쪽"], need: "salon" },
  window: { label: "장미창", values: ["살구빛 동백", "청록빛 수련"], need: "salon" },
  duck: { label: "오리배 도색", values: ["흰 오리", "청둥오리"], need: "hull" },
  awning: { label: "천막", values: ["줄무늬", "레이스"], need: "launch" },
  piano: { label:"피아노", values:["월넛","상아색"], need:"music" },
  drape: { label:"커튼", values:["벨벳","레이스"], need:"music" },
  roses: { label:"장미", values:["진분홍","흰 장미"], need:"bridge" },
  gardenSeat: { label:"가구", values:["긴 의자","찻상"], need:"bridge" },
  melody: { label:"연주곡", values:["장미 왈츠","철교의 자장가"], need:"tune" },
  roof: { label:"지붕", values:["왕관","초승달"], need:"cabin" },
  pane: { label:"색유리", values:["호박색","청록색"], need:"cabin" },
  books: { label:"책장", values:["호두나무","백색"], need:"study" },
  reading: { label:"독서 자리", values:["창가 소파","둥근 의자"], need:"study" },
  fountain: { label:"분수", values:["조개","황동 왜가리"], need:"skylight" },
  loft: { label:"다락", values:["해먹","다락 침대"], need:"nest" },
  vane: { label:"풍향계", values:["별","새"], need:"nest" },
  cap: { label:"도토리 갓", values:["진밤색","크림색"], need:"coach" },
  port: { label:"창문", values:["둥근 창","잎사귀 창"], need:"coach" },
  sofa: { label:"소파", values:["루비","청록"], need:"lounge" },
  lamp: { label:"조명", values:["촛대","진주등"], need:"lounge" },
  puppet: { label:"무대 감독", values:["여우","토끼"], need:"director" },
  tent: { label:"목마 지붕", values:["루비","청록"], need:"canopyTop" },
  march: { label:"반주", values:["은빛 왈츠","행진곡"], need:"pipe" },
  stall6: { label:"야시장", values:["산호 상점","유리 상점"], need:"market" },
  bench6: { label:"벤치", values:["바다색","산호색"], need:"market" },
  glow6: { label:"등대 불빛", values:["꿀빛","얼음빛"], need:"lanternroom" },
  hull6: { label:"달고래", values:["남빛 고래","노을 고래"], need:"whaleHull" },
  flag6: { label:"깃발", values:["진홍색","청록색"], need:"whaleSeat" }
};

function newChapter() {
  const board = Array(25).fill(null);
  board[11] = board[12] = "cloth1";
  return {
    board, room: "parlor", task: "seat", complete: [], installed: {},
    design: { chair: 0, pattern: 0, deck: 0, cups: 0, card: 0 },
    shipment: "waiting", sound: true, motion: true
  };
}

const saveKey = "moonClockManor.chapter1.v1";
let saveFailed = false;
let state = newChapter();
let unreadableSave = null;
async function loadChapter() {
  let raw;
  try {
    raw = deviceSaves.read();
  } catch {
    saveFailed = true;
    return false;
  }
  if (raw === null) return false;
  try {
    const stored = JSON.parse(raw);
    if (!(await loadSaveParts(stored))) {
      unreadableSave = raw;
      return null;
    }
    if (isManorSave(stored)) {
      state = stored;
      return true;
    }
  } catch {
    // Preserve even truncated JSON for download and recovery.
  }
  unreadableSave = raw;
  return false;
}
function startLake() {
  if (state.lake) return;
  if (!state.complete.includes("ride")) {
    // Direct chapter starts use a furnished mansion and an empty workbench.
    state = newChapter();
    state.board.fill(null);
    state.complete = [...chapters[0].goals];
    state.shipment = "collected";
  }
  Object.assign(state.design, { table: 0, window: 0, duck: 0, awning: 0 });
  state.lake = { mail: "waiting", voyage: null, cards: {}, drawer: "house" };
  state.room = "tea";
  state.task = "shutter";
  save();
}
function chapterIndex(s = state) {
  for (let i=chapters.length-1;i>0;i--) if (s[chapters[i].store]) return i;
  return 0;
}
function progress(index = chapterIndex()) {
  const {goals,total}=journey.mansion(state,index+1);
  return goals + " / " + total;
}
function canVisit(room) {
  if (atlasRoom[room]) return wingOpen(room);
  if (snowRooms.includes(room)) return !!state.snow && done(snowKey(snowPlaces[room][1]));
  if (skyRooms.includes(room)) return !!state.sky && (!skyPlaces[room][1]||done(skyKey(skyPlaces[room][1])));
  if (deepRooms.includes(room)) return !!state.abyss && done(deepKey(deepPlaces[room][1]));
  if (tideRooms.includes(room)) return done(tideGate[room]);
  if (room === "villa") return done("footbridge");
  if (room === "studio" || room === "theatre") return done("lounge");
  if (room === "library") return done("passage");
  if (room === "dome") return done("study");
  if (room === "oak") return done("skylight");
  if (room === "saloon") return done("stairs");
  if (room === "terrace") return done("music");
  if (room === "summit") return done("bridge");
  if (room === "tea") return !!state.lake;
  if (room === "dock") return done("salon");
  return room === "parlor" || done("door");
}
// Keep one atomic write and the original save format. Past installations
// dominate long saves but change only on installation or task completion.
let savedHistory;
function serializeGame() {
  if (state.complete.length < 250) return JSON.stringify(state);
  const {complete, installed, ...active} = state;
  if (savedHistory?.complete !== complete || savedHistory.installed !== installed ||
      savedHistory.length !== complete.length) {
    savedHistory = {complete, installed, length:complete.length,
      tail:JSON.stringify({complete, installed}).slice(1)};
  }
  return JSON.stringify(active).slice(0,-1) + "," + savedHistory.tail;
}

function save() {
  if (unreadableSave !== null) return;
  try {
    deviceSaves.write(serializeGame());
    saveFailed = false;
  } catch (error) {
    if (!saveFailed) toast(error.message === "stale"
      ? "다른 탭의 기록을 보호하기 위해 저장을 멈췄어요. 설정에서 파일을 받고 새로고침해 주세요."
      : "자동 저장에 실패했어요. 설정에서 저장 파일을 내려받아 주세요.");
    saveFailed = true;
  }
}

// Completion is append-only. Starting over or skipping to the lake
// replaces the array, so the index cannot leak into a different game.
let indexedGoals, completedGoals;
function done(id) {
  if (indexedGoals !== state.complete) {
    indexedGoals = state.complete;
    completedGoals = new Set(indexedGoals);
  }
  return completedGoals.has(id);
}
const unlocked = task => chapterOf[task] <= chapterIndex() && tasks[task].unlocks.every(done);
const available = task => unlocked(task) && !done(task);
const installed = item => state.installed[state.task]?.includes(journey.slot(item));
const count = item => state.board.filter(id => id === item).length;
function owns(item) {
  if (atlasEvent() && tasks[state.task].needs.includes(item)) return atlasReady();
  if (onSnowEvent() && tasks[state.task].needs.includes(item)) return snowReady();
  if (onSkyEvent() && tasks[state.task].needs.includes(item)) return skyReady();
  if (state.abyss && onDeepEvent() && tasks[state.task].needs.includes(item)) return deepEventReady();
  if (item === "chart6") return done("market");
  if (item === "wheel6") return done("tideMail");
  if (item === "beam6") return !!state.tide && lightPath(state.tide.tiles).solved;
  if (item === "seaglass6") return !!state.tide?.relics.length;
  if (item === "scriptroll") return done("lounge");
  if (item === "crank") return done("stageMail");
  if (item === "organ") return state.playhouse?.cues===3;
  if (item === "stubs") return !!state.playhouse?.tickets.length;
  if (item === "tracing") return done("study");
  if (item === "trolley") return done("pineMail");
  if (item === "minitree") return !!state.forest?.tested;
  if (item === "acorn00") return !!state.forest?.flowers.length;
  if (item === "axle" || item === "barrel") return done("bellMail");
  if (item === "musicbox") return state.hill?.lit === 7;
  if (item === "admission") return !!state.hill?.picture;
  if (item === "print") return !!state.lake?.voyage?.photo;
  if (item === "letter") return done("duck") && !done("mail");
  if (item === "bearing") return done("mail") && !done("ride");
  return count(item) > 0;
}

function ready() {
  return journey.task().needs.every(item => installed(item) || owns(item));
}

function install(item) {
  if (installed(item) || !owns(item) || !journey.task().needs.includes(item)) return;
  const index = state.board.indexOf(item);
  if (index !== -1) state.board[index] = null;
  state.installed[state.task] ??= [];
  state.installed[state.task].push(journey.slot(item));
  savedHistory = null;
}

function visit(room, goal) {
  if (!canVisit(room)) return;
  state.room = room;
  if (goal && available(goal) && tasks[goal].room === room) {
    state.task = goal;
    return;
  }
  const local = chapters[chapterIndex()].goals.find(key => tasks[key].room === room && available(key));
  if (local) state.task = local;
}

function finishTask() {
  const key = state.task;
  if (!available(key) || !ready()) return;
  for (const item of journey.task().needs) install(item);
  state.complete.push(key);
  completedGoals.add(key);
  journey.joinNext(key);
  if (key === "mail") state.shipment = "collected";
  if (key === "lakeMail") state.lake.mail = "collected";
  if (key === "bellMail") state.hill.mail = "collected";
  if (key === "pineMail") state.forest.mail = "collected";
  if (key === "stageMail") state.playhouse.mail = "collected";
  if (key === "tideMail") state.tide.mail = "collected";
  if (key === "chartway") state.room = "harbor";
  if (key === "crossing") state.room = "lightroom";
  if (key === "relight") state.room = "wavepier";
  if (key === "footbridge") state.room = "villa";
  if (key === "passage" || key === "homecoming") state.room = "library";
  if (key === "stairs") state.room = "saloon";
  if (key === "album") {
    const { route, photo } = state.lake.voyage;
    state.lake.cards[route] = photo;
    state.lake.voyage = null;
    state.room = "tea";
  }
  const remaining = chapters[chapterIndex()].goals.filter(available);
  if (key === "door") state.room = "hall";
  state.task = key === "lakeMail" ? "light" : remaining.find(id => tasks[id].room === state.room) ?? remaining[0] ?? key;
  if (key === "bellMail") state.task = "tune";
  if (key === "pineMail") state.task = "miniature";
  if (key === "stageMail" && available("pipe")) state.task = "pipe";
  if (abyssTasks[key] || skyTasks[key] || snowTasks[key] || atlasTasks[key]) state.room=tasks[state.task].room;
  save();
}

function combine(from, to) {
  const id = state.board[from];
  if (from === to || !id) return false;
  if (state.board[to] === id && items[id].next) {
    state.board[to] = items[id].next;
    state.board[from] = null;
    return true;
  }
  state.board[from] = state.board[to];
  state.board[to] = id;
  return false;
}
