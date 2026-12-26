"use strict";

// Loaded at the New York stop only. Each pane reuses the trip's panoramas
// and its contact sheets so the epilogue never downloads 100 full scenes.
function roadHome({reread,s,B,art,area,gold,many,name,city,thumb}) {
  const lines=[
    "반달 모양 손잡이가 달린 우체통이야. 첫 편지를 꺼낼 때 네 손에도 모래가 묻었을까?",
    "창문에 김이 서리자 솔이 코끝으로 동그라미를 그렸어. 나는 이쪽 유리에서 그걸 따라 그렸고.",
    "나는 발자국이 점점 작아진다고 생각했어. 옆에서 걷는 가족이 한 명씩 늘어난 거였지.",
    "어느 날부터 세탁소에도 내 이름이 적힌 답장이 왔어. 전부 앞치마 주머니에 넣어 뒀어.",
    "자장가 끝에 남겨 둔 한 박자. 아빠는 매일 내 대답을 기다려 줬어.",
    "‘다 탔어요?’ 열 번째 손전등까지 꺼지고 나서도 내 자리는 그대로 있었네.",
    "가게 문을 닫고도 탈 수 있는 열차가 있었어. 시간표를 세탁소 유리에 붙여 놓으려고.",
    "해티와 루스가 백조 보트에서 찍은 사진이야. 둘 다 카메라 대신 서로를 보고 웃네.",
    "시계 열 개가 한꺼번에 같은 자리를 비워 뒀어. 내 이름을 적을 만큼의 시간.",
    "오늘은 남의 이름을 지워 주던 연필을 돌려 쥐었어. 내 표에 내 이름을 쓰려고."
  ];
  const replies=["미나, 네 자리는 늘 여기 있었어.","내일은 내가 첫차를 기다릴게.","같이 호놀룰루에 답장을 보내자."];
  const cards=["자유의 여신상","센트럴 파크 보 브리지","엠파이어 스테이트 빌딩"];
  const souvenirs=()=>`<section class="r-met-cards"><small>뉴욕의 밤　·　운행 엽서 ${cards.filter((_,i)=>s.routes[99]&(1<<i)).length} / 3</small>
    <div>${cards.map((label,i)=>s.routes[99]&(1<<i)?
        B("nyPhoto:"+i,art("ny"+i)+`<b>${label}</b>`):
        B("nyTrip",`<b>${i+1}코스<br>운행하기</b>`,"",label+" 코스 운행")).join("")}</div></section>`;
  const turn=s.midnight;
  if(!turn) return area(`<div class="r-last-clock">
      ${art("celebration")}<div><small>한밤의 시포트역　·　NEW YORK</small><h2>0시 1분의 첫 바퀴</h2></div>
      ${B("wind",`<span class="r-midface">${art("part1036")}
        <svg aria-hidden="true" viewBox="0 0 100 100" fill="#ffe3a4">
          <defs><radialGradient id="r-enamel" cx=".6" cy=".7" r=".75"><stop stop-color="#35487f"/><stop offset="1" stop-color="#060c29"/></radialGradient></defs>
          <circle cx="50" cy="50" r="49" stroke="#f9ce78" stroke-width="1.5" fill="url(#r-enamel)"/>
          ${many(60,i=>`<path transform="rotate(${i*6} 50 50)" d="M50 3v${i%5?2:5}" stroke="#efbe76" stroke-width="${i%5?0.55:1.5}"/>`)}
          <g text-anchor="middle" font-family="Georgia,serif" font-size="10"><text x="50" y="18">XII</text><text x="85" y="53">III</text><text x="50" y="89">VI</text><text x="15" y="53">IX</text></g>
          <path d="M72 21a8 8 0 1 0 7 11 7.3 7.3 0 0 1-7-11M26 26l1 4 4 1-4 1-1 4-1-4-4-1 4-1zM66 63l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>
          <path d="M50 52L47 30 50 22 53 30Z" fill="#e69843"/>
          <path class="r-minute" d="M50 58V9" stroke="#fff1bf" stroke-width="1.6"/>
          <circle cx="50" cy="50" r="3.2" stroke="#a16424"/>
        </svg></span><b>00:00</b>`,"r-wind","순환 시계 한 칸 돌리기")}</div>
    <div class="r-ticket"><small>호놀룰루　→　뉴욕</small><strong>100 / 100</strong></div>
    <p>승차권에 마지막 소인이 찍혔어요. 미나가 빈칸에 이름을 씁니다. 모퉁이가 다 닳은 그 표를, 이제야 차장에게 내밀어요.</p>
    ${gold("wind","순환 시계를 한 칸 돌리기　›")}${souvenirs()}`);
  if(turn<=10){
    const start=(turn-1)*10, n=city>=start&&city<start+10?city:start+9;
    return area(`<div class="r-clockline"><small>창문 ${turn} / 10　·　${start+1} – ${start+10}장</small><strong>00:01</strong></div>
      ${B("windowPhoto:"+n,art("wide"+n)+`<b>${n+1}　${name(n)}　⌕</b>`,"r-trip-view")}
      <div class="r-window-cities">${many(10,i=>B("memory:"+(start+i),thumb(5*(start+i)+4),
        n===start+i?"r-on":"",name(start+i)))}</div>
      <p class="r-letterline">${lines[turn-1]}</p>
      <div class="r-chimes">${many(10,i=>B("decade:"+(i+1),i+1,turn===i+1?"r-on":"","창문 "+(i+1)))}</div>
      ${gold("decade:"+(turn+1),turn===10?"마지막 창에 비친 방으로":"다음 창 열기　›")}
      ${turn<10?B("decade:11","응접실로 바로 가기","r-long"):""}`);
  }
  if(!s.message||reread) return area(`<div class="r-arrival">${art("armchair")}
      <div><small>미나의 휴대전화　·　00:01</small><h2>집에 도착했습니다.</h2></div></div>
      <p>처음 고친 의자 위에 접어 둔 카디건 한 벌. 떨어졌던 단추 자리에 붉은 실로 반달이 수놓였어요. 주머니에는 쪽지가 있어요.</p>
      <h2>“미나, 오늘은 내가 문 열어 둘게.”</h2>
      ${reread?gold("home","내가 보낸 답장 보기"):'<p>미나에게 답장을 남겨 주세요.</p>'+
        replies.map((line,i)=>B("writeHome:"+(i+1),line,"r-long")).join("")}${B("decade:1","열 개의 창 다시 보기","r-long")}`);
  return area(`<div class="r-banner">${art("homeward")}<b>달빛 순환선　·　100개 도시 완주</b></div>
    <div class="r-clockline"><small>시즌 2　·　백 번째 소인</small><strong>00:01</strong></div>
    <h2>“${replies[s.message-1]}”</h2>
    <p>미나가 첫 편지에 답장을 포개어 붉은 우체통에 넣었어요. 건너편 응접실에서 두 잔의 차가 식어 갑니다. 오늘은 둘 다 늦지 않았어요.</p>
    ${gold("mexicoMail",state.sur?"시즌 3 · 두 개의 열쇠 이어가기":"시즌 3 · 멕시코행 봉투 열기")}
    ${B("leave","달태엽 저택으로 돌아가기","r-long")}
    <div class="r-row">${B("map","미국 지도")}${B("room:19","마지막 객차")}${B("decade:1","열 개의 창")}</div>
    ${souvenirs()}
    <div class="r-row">${B("nyTrip","달빛 순환선 다시 타기")}${B("again","피날레 다시 보기")}</div>`);
}
