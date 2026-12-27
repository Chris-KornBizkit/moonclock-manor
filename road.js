"use strict";

const roadView = (() => {
  const M=roadModel, {chapters:books,towns}=roadStory;
  // Preserve the mobile cache of transparent pieces, souvenirs and decorations.
  const sprite=/^(?:engine$|(?:part|ride|mark|gift|lamp|pane|dial|stamp|shell)\d+$)/;
  const artURL=id=>"assets/road/"+id+".webp"+(sprite.test(id)?"":"?v=29");
  const art=(id,alt="")=>`<img draggable="false" src="${artURL(id)}" alt="${alt}">`;
  const B=(key,html,cl="",label="")=>`<button type="button" data-us="${key}" class="${cl}" ${label?`aria-label="${label}"`:""}>${html}</button>`;
  const gold=(key,html)=>B(key,html,"r-gold");
  const many=(n,fn)=>M.array(n,fn).join("");
  const cityOf=a=>Math.floor(a/5), name=c=>towns[c][0], stop=a=>books[cityOf(a)].stops[a%5];
  const townLabel=c=>`${c+1}장 · ${name(c)}`;
  const routeCount=mask=>[0,1,1,2,1,2,2,3][mask];
  const itemName=id=>M.common(M.unit(id))?families[M.unit(id)-11].items[id%10-1]:books[M.sourceCity(M.unit(id))].items[id%10-1];
  const itemArt=id=>M.common(M.unit(id))?img(families[M.unit(id)-11].id+id%10):art("part"+id);
  const photo=a=>"view"+cityOf(a)+a%5;
  // The album uses 5×5 contact sheets. Load the full scene only on visit.
  const thumb=j=>`<i class="r-thumb" style="background-image:url(${artURL("album"+Math.floor(j/25))});background-position:${j%5*25}% ${cityOf(j)%5*25}%"></i>`;
  const tag=i=>["호박빛","월광빛","장밋빛"][i];
  const tabs=[["scene","map","도시"],["board","box","합성"],["map","map","미국 지도"],["train","brush","밤기차"],["book","book","수첩"]];
  let root,s,page,a,c,job,slot,cabin,chair,selectedCity,undo,zoom,tipTimer,notice,peek,marks,envelope;
  const q=sel=>root.querySelector(sel);
  const count=()=>M.count(s), now=()=>M.current(s), last=()=>s.progress===M.total;
  const available=i=>i<books.length&&i<=count(), built=i=>(i+1)*13<=s.progress;
  const step=()=>s.progress%13;
  const tone=look=>look===1?"r-blue":"";
  function say(message) {
    const node=q(".r-note");
    clearTimeout(tipTimer);
    node.textContent=message;
    node.hidden=false;
    tipTimer=setTimeout(()=>node.hidden=true,2200);
  }
  function persist() {
    save();
    root.classList.toggle("r-failed",saveFailed);
  }
  // Locations are always on the atlas. Fetch each ten-city story only when
  // needed, including the earlier stories when restoring a later journey.
  books.length=M.cities;
  const legs=[
    [40,"road-south.js",()=>roadSouth],
    [50,"road-lakes.js",()=>roadLakes],
    [60,"road-glass.js",()=>roadGlass],
    [70,"road-tide.js",()=>roadTide],
    [80,"road-gears.js",()=>roadGears],
    [90,"road-midnight.js",()=>roadMidnight]
  ];
  function chaptersAt([first,file,get]) {
    return wingFile(file).then(()=>{
      const part=get();
      if(part.length!==10) throw Error("Incomplete chapter file");
      if(!books[first]) books.splice(first,10,...part);
    });
  }
  let eastStyles=false;
  function waitingForChapters() {
    const missing=legs.filter(([i])=>count()>=i&&!books[i]).map(chaptersAt);
    if(count()>=80&&!eastStyles) missing.push(wingFile("road-east.css").then(()=>{eastStyles=true}));
    if(count()>=99&&typeof roadHome==="undefined") missing.push(wingFile("road-home.js"));
    if(!missing.length) {
      if(s.progress%65===64) {
        const leg=legs.find(([i])=>count()+1===i&&!books[i]);
        if(leg) chaptersAt(leg).catch(()=>{});
      }
      return false;
    }
    const dialog=root, body=q("article");
    q("header").replaceChildren();q("nav").replaceChildren();
    body.innerHTML=area(`<p role="status">새 노선의 수첩을 펼치고 있어요.</p>${B("leave","저택으로","r-long")}`);
    Promise.all(missing).then(()=>{
      if(dialog===root&&dialog.isConnected) draw();
    },()=>{
      if(dialog===root&&dialog.isConnected) body.innerHTML=area(`<p>새 수첩을 불러오지 못했어요. 여행 기록은 그대로예요.</p>
        ${gold("retryBook","다시 시도")}${B("leave","저택으로","r-long")}`);
    });
    return true;
  }
  function open() {
    if(root?.isConnected) return;
    s=M.extend(state.road??M.fresh());
    a=now();c=cityOf(a);selectedCity=c;
    undo=null;slot=job=chair=-1;cabin=carCount()-1;
    memoryCity=nyCard=-1;
    page=s.run?"ride":!state.road?"intro":last()?(s.message?"map":"home"):"scene";
    root=document.createElement("dialog");
    root.id="road";
    root.setAttribute("aria-label","시즌 2 미국 순회");
    root.innerHTML='<div class="r-shell"><header></header><article></article><nav></nav><div class="r-note" role="status" hidden></div><button class="r-save" data-us="download">자동 저장 실패 · 파일 내려받기</button></div>';
    root.addEventListener("cancel",e=>{e.preventDefault();if(page==="options") return leave();go("options")});
    root.addEventListener("click",e=>{
      const b=e.target.closest("[data-us]");
      if(b&&root.contains(b)) handle(b.dataset.us);
    });
    document.body.appendChild(root);
    document.body.classList.add("r-away");
    try {
      root.showModal();
      draw();
      state.road=s;
      if(state.sur)state.sur.active=false;
      if(state.eve)state.eve.active=false;
      s.active=true;
      persist();
    } catch(err) {
      dispose();
      throw err;
    }
  }
  function dispose() {
    silence();
    zoom?.destroy();
    clearTimeout(tipTimer);
    root.close();
    root.remove();
    document.body.classList.remove("r-away");
  }
  function leave() {
    s.active=false;
    persist();
    dispose();
    render();
  }
  function go(target) {
    page=target;
    slot=-1;
    if(!["board","chain"].includes(target)) job=-1;
    if(target!=="trial") peek=false;
    draw();
  }
  function resume(){
    a=now();c=cityOf(a);selectedCity=c;
    go(s.run?"ride":last()?"home":"scene");
  }
  function visit(i){
    a=i;c=cityOf(a);go("scene");
  }
  function draw(){
    silence();
    zoom?.destroy(); zoom=null;
    if(waitingForChapters()) return;
    root.classList.toggle("r-still",!state.motion);
    const label=({map:"미국 순회",train:"나의 밤기차",book:"여행 수첩",options:"여행 설정",intro:"뉴욕행, 백 번째 소인",ride:"야간 운행",reward:"기념 소인",list:"백 도시 노선표",shades:"장식등 보관함",display:"객차 전시실",reel:"현상칸 사진첩",cabinet:"우편 서랍",reply:"도착한 답장",music:"밤기차 음반실",cockpit:"동력차 운전석",exhibits:"밤기차 소장품",home:"0시 1분의 첫 바퀴",opening:"0시 1분의 첫 바퀴",parlor:"0시 1분의 첫 바퀴"})[page]||townLabel(c);
    const current=page==="chain"?"board":page==="list"?"map":["display","shades","reel","cabinet","reply","music","cockpit","exhibits"].includes(page)?"train":page;
    updateMarkup(q("header"),B("options",icon("settings"),"r-orb","설정 및 저택으로")+`<div><small>시즌 2　·　뉴욕행, 백 번째 소인</small><b>${label}</b></div>`+B("resume",s.run?"이어 타기":last()?"✦ 피날레":`☾ ${count()} / ${towns.length}`,"r-count","현재 목표"));
    updateMarkup(q("nav"),tabs.map(([key,symbol,title])=>B(key,(key==="scene"?art("engine"):key==="train"?art("gift0"):icon(symbol))+title,key===current?"r-on":"")).join(""));
    const article=q("article");
    article.className="r-"+page;
    article.innerHTML=({intro,scene,map,train,book,board:bench,chain,options,trial,depart,ride,reward,list,shades,display,reel,cabinet,reply,music,cockpit,exhibits,picture,home,opening:home,parlor:home})[page]();
    article.scrollTop=0;
    if(q(".r-port")) zoom=camera(q(".r-port"));
    if(page==="board") bindDrag();
    if(page==="train") {
      q(".r-cars .r-on")?.scrollIntoView({inline:"center",block:"nearest"});
      const focus=chair>=0?chair:s.furniture[cabin*5];
      q('.r-stops [data-us="chair:'+focus+'"]')?.scrollIntoView({inline:"center",block:"nearest"});
    }
    if(page==="map") q(".r-stops .r-on")?.scrollIntoView({inline:"center",block:"nearest"});
  }
  const banner=(id,caption="")=>`<div class="r-banner">${art(id,caption)}<b>${caption}</b></div>`;
  const area=html=>`<div class="r-scroll">${html}</div>`;
  function intro(){
    return `<div class="r-poster">${art("start")}</div><div class="r-panel"><small>HONOLULU　✦　NEW YORK</small>
      <h2>백 번째 소인</h2><p>뉴욕의 미나에게서 온 사진 한 장. 세탁소 유리문 너머로 우리 집 응접실이 보인다. 사진 뒷면의 노선표가 펼쳐진다.</p>
      <p>“돌아오는 길을 찾으려면 가장 멀리 간 편지부터 찾아 주세요.”</p>
      ${gold("resume","첫 편지 열기 · 호놀룰루")}</div>`;
  }
  function options(){
    return area(banner("start","달시계 우편국 · 밤기차")+`<h2>여행 설정</h2><p>목표 ${journey.counter(2,s.progress)}　·　이 브라우저에 자동 저장</p>
    <div class="r-row">${B("sound","효과음 "+(state.sound?"켜짐":"꺼짐"))+B("motion","움직임 "+(state.motion?"켜짐":"꺼짐"))}</div>
    <p>도시와 기차, 지도에서 두 손가락으로 확대하고 끌어서 둘러보세요. 합성판에서 같은 물건을 겹쳐 다음 단계를 만드세요. 소인을 찍을 때마다 객차에 선물이 도착합니다.</p>
    ${B("account","기기와 계정 · Google 저장","r-long")+B("download","전체 저장 파일 내려받기","r-long")}
    <p>저장 파일 불러오기는 저택 설정에서 할 수 있어요. 미국 순회 기록을 간직한 채로 돌아갑니다.</p>
    ${B("leave","시즌 1 · 저택으로","r-long")+gold("resume","여행 계속하기")}`);
  }
  function port(html,w,h,mode="photo",tools="") {
    return `<div class="r-port" data-mode="${mode}" data-w="${w}" data-h="${h}">
      ${mode==="usa"&&last()?`<div class="r-certificate">${art("mark0")}<div><small>호놀룰루　→　뉴욕</small><strong>✦　100도시 완주　✦</strong></div>${art("mark99")}</div>`:""}
      ${mode==="coach"?nightWindow():""}<div class="r-world" style="width:${w}px;height:${h}px">${html}</div>
      <div class="r-zoom">${B("plus","＋","","확대")+B("minus","−","","축소")+B("fit","⛶","","전체 보기")}${tools}</div></div>`;
  }
  function view(id,look=-1,lvl=1,extra=""){
    // Match the camera to the painting so zoom preserves its aspect ratio.
    const h=id.startsWith("wide")?300:id.startsWith("ny")?600:900;
    return port(`<div class="r-shot ${tone(look)}" style="--bright:${.74+lvl*.26}">${art(id)}</div>${extra}`,600,h);
  }
  function actTitle(){
    const k=step(), here=stop(a);
    if(built(a)) return "복원 완료";
    if(!k) return books[c].title;
    if(k===6)return "자정 방송 · 사라진 7초";
    if(k===12)return a%5===4?books[c].ride:"마지막 조정";
    const part=here[k<6?2:3], verbs=["자리 표시","기초 손질","부속 연결","윤곽 잡기","고정","안쪽 보강","덮개 조립","무늬 새기기","장식 달기","설치"];
    return part+" · "+verbs[k-(k<6?1:2)];
  }

  function restoreLights(n,blue) {
    if(n<2) return "";
    const lamps=many(19,i=>{
      const x=12+32*i, y=20+42*Math.sin(Math.PI*x/600);
      const on=i<Math.round((n-1)*19/12);
      return `<path d="M${x},${y}v9" stroke="#211c17" stroke-width="2"/>
       <circle cx="${x}" cy="${y+10}" r="4" class="${on?"r-bulb":""}" fill="${on?(blue?"#c4fcff":"#fff4aa"):"#645146"}"/>`;
    });
    return `<svg viewBox="0 0 600 95" class="r-lamps" style="color:${blue?"#44f2ff":"#ffaf29"}" aria-hidden="true">
      <path d="M0 20 Q300 104 600 20" fill="none" stroke="#231c21" stroke-width="3"/>${lamps}</svg>`;
  }
  function nightWindow(){
    const loc=chair>=0?chair:Math.max(0,Math.min(count()-1,5*cabin+4));
    const first=10*Math.floor(cabin/2);
    const lights=many(10,i=>`<i class="${i+first<count()?"r-signed":""}">${first+i+1}</i>`);
    return `<div class="r-outside">${art("wide"+loc)}<div>${art("engine")}<b>${name(loc)}　·　${count()} / ${books.length}</b></div><span>${lights}</span></div>`;
  }
  function scene(){
    const b=books[c], k=step(), complete=built(a), [place,land,,,start,clue]=stop(a);
    const tracks=[
      ["파도 원음","반송음","파도가 잦아들자 아직 도착하지 않은 역의 이름이 들려요.","거꾸로 들어 보니 발신자는 열차 안에 있어요."],
      ["바퀴의 진동","공연의 박자","레일이 끊긴 자리에서 차륜 소리가 한 번 더 울렸어요.","앵콜 뒤에 숨은 일곱 박자가 다음 역을 가리켜요."],
      ["현장 연주","재방송","연주가 끝난 뒤 누군가 마이크를 옮겼어요.","관객의 기침이 두 방송에서 똑같아요."],
      ["악기 소리","안내 방송","반주를 걷어 내자 기다리라는 목소리가 남았어요.","차장이 부른 역명이 시간표와 달라요."],
      ["미나의 육성","첫 역의 파도","일곱 초의 빈자리에 미나의 숨소리가 들려요.","호놀룰루의 첫 녹음이 마지막 구간과 이어져요."]
    ][c<10?0:c<30?1:c<50?2:c<80?3:4];
    const audio=[
      ["현장 채집","열차 수신",land+" 현장음에 기차가 멎은 뒤에도 일곱 번 진동이 남아요.",place+"에 들어오기 전부터 누군가 이곳 이름을 부르고 있었어요."],
      ["첫 녹음","마지막 녹음",b.host+"의 첫마디 앞에 짧은 기적이 붙어 있어요.","끝부분을 늘려 들으니 ‘"+b.stops[2][0]+"’이라는 말이 들려요."],
      tracks,
      ["잡음 지우기","두 소리 겹치기","잡음 아래서 승차권을 끊는 가위 소리가 나요.",land+"의 소리를 겹치자 두 녹음이 정확히 7초 어긋나요."],
      ["미나에게 송신","객차로 생중계","미나가 답신을 보냈어요. ‘"+b.ride+" 출발 소리를 들었어요.’","‘"+b.ride+"’의 첫 운행을 알리는 방송에 승객들이 화답해요."]
    ][a%5];
    const signal=c===99&&a%5===4?"미나의 목소리예요. “이제 저도 타도 될까요?”":audio[2+s.looks[a]];
    let card;
    if(complete) {
      card=`<p>${signal}</p><div class="r-row">${B("look","조명 · "+tag(s.looks[a]))}${s.jobs[a]?B("frame:"+a,"객차에 전시"):B("job:"+a,"주민 의뢰")}</div>`+
        (a%5===4?gold("depart",b.ride+" 다시 타기"):gold("visit:"+(a+1),"다음 장소 · "+stop(a+1)[0]));
    } else if(k===0||k===6) {
      card=`<div class="r-speech">${art("host"+c)}<div><small>${b.host}</small><p>${k?clue:start}</p></div></div>`+
        (k?`<div class="r-row">${gold("answer:0",audio[0]+" · 호박빛")+B("answer:1",audio[1]+" · 월광")}</div>`:gold("talk",place+" 복원 시작"));
    } else if(k===12) {
      const t=a%5===4?null:M.trial(a);
      card=`<p>${place} 녹음 · ${signal}</p>`+gold(t?"trial":"depart",!t?"첫 운행 · 코스 고르기":t.film?"사진 조각 맞추기":
        t.letter?"편지의 주인 찾기":t.melody?"한 소절 연주하기":t.wires?"동력 회로 잇기":
        t.pane?"색유리 무늬 맞추기":t.beacon?"등대 신호 보내기":
        t.gear?"톱니바퀴 맞추기":t.pairs?"기억의 우표 찾기":"장치 조정하기");
    } else card=gold("work",M.order(s).map(x=>itemArt(x)+itemName(x)).join(" + ")+"　합성 ›");
    const lvl=complete?1:k/13;
    const extra=complete&&a%5===4?`<div class="r-replay ${s.looks[a]?"r-cool":""}">${art("ride"+c)}</div>`:"";
    return view(photo(a),s.looks[a],lvl,extra+restoreLights(complete?13:k,s.looks[a]===1))+
      `<div class="r-caption">${B("picture",`${land}　⌕`)}${B("panorama","도시 전경")}</div>
      <div class="r-panel"><div class="r-steps">${many(5,i=>B("visit:"+(5*c+i),built(5*c+i)?"✓":i+1,i===a%5?"r-on":built(5*c+i)?"r-done":"","제"+(i+1)+"막 "+b.stops[i][0]))}</div>
      <small>${a%5+1}막 · ${place}　${journey.section(2,c,a%5,complete?12:k)}</small><h2>${actTitle()}</h2>${card}</div>`;
  }
  function picture(){
    if(marks==="panes"||marks==="ny"){
      const ny=marks==="ny";
      return view(ny?"ny"+nyCard:"wide"+memoryCity)+`<div class="r-panel">
        <small>${ny?"뉴욕 · 달빛 순환선":"밤기차 · 100도시의 창"}</small>
        <h2>${ny?books[99].routes[nyCard]:townLabel(memoryCity)}</h2>
        ${gold("home","피날레로 돌아가기")}</div>`;
    }
    const wide=marks==="wide"||marks==="print", id=wide?"wide"+c:marks==="ride"?"view"+c+5:photo(a);
    return view(id)+`<div class="r-panel"><small>${towns[c][1]} · ${towns[c][2]}</small>
    <h2>${wide?name(c):marks==="ride"?books[c].ride:stop(a)[1]}</h2>
    <div class="r-row">${marks==="print"?B("reel","사진첩으로"):B("gallery","여행 수첩")}${gold("visit:"+a,"도시로 돌아가기")}</div></div>`;
  }

  // All three surfaces zoom around the midpoint of the actual touches.
  function camera(port) {
    const world=port.querySelector(".r-world"), {mode}=port.dataset;
    const w=+port.dataset.w,h=+port.dataset.h, touches=new Map();
    const usa=mode==="usa",coach=mode==="coach", pins=[...world.querySelectorAll(".r-pin")];
    const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
    let width,height,scale,min,max,x,y,drag=false,frame=0;
    let leg=Math.floor(selectedCity/10);
    const regions=usa?port.previousElementSibling:null;
    function region(id) {
      port.dataset.region=id;
      if(regions) for(const button of regions.children) {
        const active=button.dataset.us===id||(id==="fit"&&button.dataset.us==="country");
        button.classList.toggle("r-on",active);
        button.setAttribute("aria-pressed",String(active));
        if(active&&regions.scrollWidth>regions.clientWidth)
          regions.scrollLeft=button.offsetLeft+button.offsetWidth/2-regions.clientWidth/2;
      }
    }
    // Offset markers on screen when neighboring towns are closer
    // than a button. Reset to the geographic positions as the map zooms in.
    const pinOffsets={22:[-5,4],23:[5,-4],24:[-4,5],25:[15,0],26:[-10,-3]};
    function paint(){
      frame=0;
      world.style.transform=`translate3d(${width/2-x*scale}px,${height/2-y*scale}px,0) scale(${scale})`;
      if(!usa) return;
      world.style.setProperty("--inv",1/scale);
      const north=leg===1, trail=leg===2, east=leg===3;
      const overview=scale===min&&s.version>=9;
      if(s.version>=9) {
        port.classList.toggle("r-overview",overview);
        port.classList.toggle("r-medal",overview&&last()&&height-h*scale>=146);
        world.style.setProperty("--track",clamp(scale,.54,1.1)/scale);
      }
      const regional=scale>min&&((leg===6||leg===7)&&scale<=3.8&&x>=680&&x<=980&&y>=190&&y<=680||
        leg>=8&&scale<=5&&x+width/(2*scale)>965&&y<=450);
      world.style.setProperty("--spacing",scale>min?clamp((6-scale)/3.4,0,1):0);
      world.style.setProperty("--hudson",scale>min?clamp((12-scale)/8,.42,1):0);
      world.style.setProperty("--spread",clamp((4.2-scale)/1.7,0,1));
      for(const pin of pins) {
        const i=+pin.dataset.index, [,,,u,v]=towns[i];
        const near=Math.abs(u-x)*scale<width/2+90 && Math.abs(v-y)*scale<height/2+30;
        // Keep the short Kentucky and Gulf legs clear of neighboring labels.
        // Their tracks stay visible, and close zoom restores every nearby pin.
        if(!near||(regional&&Math.floor(i/10)!==leg)||(overview&&i!==0&&i!==99)){
          if(!pin.hidden) pin.hidden=true;
          continue;
        }
        const coast=i<10&&scale>=.42&&(leg===0||scale>1.95);
        const inland=i>=10&&i<20&&scale>=.4&&(north||scale>1.36);
        const rocky=i>=20&&i<30&&scale>=.58&&(trail||scale>1.95);
        const plains=i>=30&&i<40&&scale>=.55&&(east||scale>1.95);
        const southern=i>=40&&i<50&&scale>=.53&&(leg===4||scale>2.5);
        const lakeside=i>=50&&i<60&&scale>=.50&&(leg===5||scale>2.5);
        const eastern=i>=60&&i<100&&scale>min&&scale>=.62&&(Math.floor(i/10)===leg||scale>3.8);
        const selected=i===selectedCity&&(leg===Math.floor(i/10)||scale===min||scale>2.5);
        const endPoint=overview||selected||i===99||i===9&&leg<2||i===0&&leg===0||i===19&&(north||trail)||i===29&&trail||i===39&&east;
        pin.classList.toggle("r-transfer",north&&i===9&&scale<1.8);
        pin.classList.toggle("r-junction",trail&&i===19&&scale<1.95);
        const show=endPoint||scale>3.8||coast||inland||rocky||plains||southern||lakeside||eastern;
        if(!rocky&&!plains&&i>=20&&i<40) {
          pin.style.removeProperty("--lift");
          pin.style.removeProperty("--shift");
        }
        if(pin.hidden===show) pin.hidden=!show;
        if(pin.hidden) continue;
        pin.classList.toggle("r-label",endPoint||coast||inland||rocky||plains||southern||lakeside||eastern||scale>6);
        pin.classList.toggle("r-small",overview||i>=80?scale<2.65:southern||lakeside||eastern?scale<2:plains?scale<1.95:rocky?scale<2.7:(coast||inland)&&scale<1.65&&i!==0);
        if(i===47) {
          // Put Lafayette's label halfway between Houston and Galveston.
          const lane=(19.5*scale-1)+"px";
          pin.style.setProperty("--dy",lane);
          pin.style.setProperty("--line",lane);
        } else if(plains) {
          // The Twin Cities share just three map pixels, even at full overview.
          if(i===32||i===33) {
            const side=i===32?-1:1;
            pin.style.setProperty("--shift","translateY("+(side*18)+"px)");
          }
          const dy=[-5,-8,0,0,7,0,5,0,0,0][i-30];
          pin.style.setProperty("--lift",dy*clamp((2-scale)/1.25,0,1)+"px");
        } else if(rocky) {
          // Keep the Front Range and New Mexico pairs readable at phone scale.
          const lift=[7,5,9,-7,13,0,-3,-12,-4,-14][i-20];
          pin.style.setProperty("--lift",lift*clamp((2.5-scale)/1.7,0,1)+"px");
          if(pinOffsets[i]) {
            const [dx,dy]=pinOffsets[i], f=clamp((2.9-scale)/2.1,0,1);
            pin.style.setProperty("--shift",`translate(${dx*f}px,${dy*f}px)`);
          }
        } else if(inland) {
          const lift=[1,3,-15,0,9,0,0,0,3,11][i-10];
          pin.style.setProperty("--lift",lift*clamp((2-scale)/1.3,0,1)+"px");
        } else if(coast&&i!==0){
          // Offset nearby labels, especially along the California coast.
          const offset=[0,26,17,0,0,1,-26,14,5,0][i]*clamp((2.8-scale)/1.85,0,1);
          pin.style.setProperty("--lift",offset+"px");
          pin.style.setProperty("--gap",i===5?"48px":"30px");
        }
      }
    }
    function bound(){
      const margin=usa?32:0;
      const dx=Math.max(0,(w-width/scale)/2+margin/scale);
      const dy=Math.max(0,(h-height/scale)/2+margin/scale);
      x=clamp(x,w/2-dx,w/2+dx);y=clamp(y,h/2-dy,h/2+dy);
      if(!frame) frame=requestAnimationFrame(paint);
    }
    function focus(k,u=w/2,v=h/2) {
      x=u;y=v;scale=clamp(k,min,max);bound();
    }
    function reset() {
      if(width===port.clientWidth&&height===port.clientHeight) return;
      width=port.clientWidth;height=port.clientHeight;
      if(!width||!height) return;
      min=Math.min(width/w,height/h);
      max=usa?9:coach?Math.max(2.6,min*4):Math.max(4,4*min);
      if(usa) {
        if(selectedCity>=books.length||(last()&&selectedCity===99)) fit();
        else if(selectedCity>=90) northeast();
        else if(selectedCity>=80) capitals();
        else if(selectedCity>=70) shoreline();
        else if(selectedCity>=60) glassway();
        else if(selectedCity>=50) lakes();
        else if(selectedCity>=40) south();
        else if(selectedCity>=30) plains();
        else if(selectedCity>=20) rockies();
        else west();
      } else if(coach) room();
      else focus(page==="picture"?min:Math.max(width/w,height/h));
    }
    function room(){focus(Math.min(width/960,height/480)*1.01,480+960*cabin)}
    function fit(){if(usa) region("fit");focus(min)}
    function west(){
      region("west");
      leg=selectedCity<10?0:1;
      if(selectedCity<10) focus(Math.min(width/345,height/627),161,330);
      else focus(Math.min(width/430,height/682),210,336);
    }
    function rockies(){region("rockies");leg=2;focus(Math.min(width/408,height/385),335,348)}
    function plains(){region("plains");leg=3;focus(Math.min(width/397,height/376),558,275)}
    function south(){region("south");leg=4;focus(Math.min(width/374,height/300),602,500)}
    function lakes(){region("lakes");leg=5;focus(Math.min(width/370,height/356),711,352)}
    function glassway(){region("glassway");leg=6;focus(Math.min(3.6,width/227,height/251),775,350)}
    function shoreline(){region("shoreline");leg=7;focus(Math.min(width/360,height/225),816,543)}
    function capitals(){region("capitals");leg=8;focus(Math.min(3.6,width/235,height/259),910,299)}
    function northeast(){region("northeast");leg=9;focus(Math.min(3.6,width/200,height/164),998,184)}
    function alaska(){region("alaska");leg=1;focus(Math.min(width/214,height/160),154,591)}
    function scaleAt(f,u,v,dx=0,dy=0){
      const k=clamp(scale*f,min,max);
      x+=(u-width/2)*(1/scale-1/k)-dx/k;
      y+=(v-height/2)*(1/scale-1/k)-dy/k;
      scale=k;bound();
    }
    function point(e) {
      const box=port.getBoundingClientRect();
      return [e.clientX-box.left,e.clientY-box.top];
    }
    function center() {
      const [p,q=p]=touches.values();
      return [(p[0]+q[0])/2,(p[1]+q[1])/2,Math.hypot(p[0]-q[0],p[1]-q[1])];
    }
    port.onpointerdown=e=>{
      if(e.target.closest(".r-zoom")||touches.size>=2) return;
      if(!touches.size) drag=false;
      touches.set(e.pointerId,point(e));
      if(touches.size===2) drag=true;
      if(!e.target.closest("button")) port.setPointerCapture(e.pointerId);
    };
    port.onpointermove=e=>{
      if(!touches.has(e.pointerId)) return;
      const [u,v,d]=center(), p=point(e);
      if(!drag&&Math.hypot(p[0]-u,p[1]-v)<5) return;
      drag=true;
      port.setPointerCapture(e.pointerId);
      touches.set(e.pointerId,p);
      const [nu,nv,nd]=center();
      scaleAt(d>0?nd/d:1,u,v,nu-u,nv-v);
    };
    port.onpointerup=port.onpointercancel=e=>touches.delete(e.pointerId);
    port.addEventListener("click",e=>{
      if(drag&&!e.target.closest(".r-zoom")) e.stopPropagation();
    },true);
    port.onwheel=e=>{
      e.preventDefault();
      scaleAt(e.deltaY<0?1.23:.81,...point(e));
    };
    const observer=new ResizeObserver(reset);
    observer.observe(port);
    reset();
    return {
      plus:()=>scaleAt(1.4,width/2,height/2),
      minus:()=>scaleAt(1/1.4,width/2,height/2),
      fit,west,alaska,rockies,plains,south,lakes,glassway,shoreline,capitals,northeast,room,
      city:i=>{
        if(i>=90) region("northeast");
        focus(Math.max(2.2,scale),towns[i][3],towns[i][4]);
      },
      destroy(){observer.disconnect();cancelAnimationFrame(frame);}
    };
  }

  const needs=()=>M.order(s,job);
  const ready=()=>needs().every(x=>s.board.includes(x));
  function cells() {
    return s.board.map((v,i)=>B("cell:"+i,v?itemArt(v)+`<sup>${v%10}</sup>`:"",
      i===slot?"r-selected":needs().includes(v)?"r-have":v&&v===s.board[slot]?"r-pair":"",v?itemName(v):"빈칸")).join("");
  }
  function tools(){
    const x=s.board[slot];
    return `${B("undo",icon("undo"),"","한 수 취소")}<div>${x?itemName(x)+" · "+x%10+"단계":(job<0&&journey.mixLabel(2,s,needs()[0],itemName)||"같은 물건 두 개를 겹쳐요")}</div>`+
      B("trash","버리기")+B("chain","도감");
  }
  function materials(){
    return needs().map(x=>B("feed:"+x,itemArt(x)+`<span>${itemName(x)}<small>${s.board.includes(x)?"준비 완료":"＋ 재료 받기"}</small></span>`,s.board.includes(x)?"r-have":"")).join("")+
      B("install",job>=0?"납품":"설치",ready()?"r-gold":"");
  }
  function bench() {
    const part=job%5;
    const task=job<0?actTitle():c>=10?stop(job)[2]+" · 추가 제작":["야간 손님 안내판","수집가의 기념패","아이들의 관찰대","야근자의 휴게석","여행자 승차권"][part];
    return `<div class="r-table">
      <div class="r-task">${art("host"+c)}<div><small>${job>=0?books[c].host+"의 부탁 · 사진 액자 보상":stop(a)[0]+"　"+journey.section(2,c,a%5,step())}</small><h2>${task}</h2></div>${B("visit:"+a,"풍경")}</div>
      <div class="r-materials">${materials()}</div>
      <div class="r-grid">${cells()}</div>
      <div class="r-tools">${tools()}</div>
      <div class="r-crates">${sources()}</div>
    </div>`;
  }
  function sources(){
    return [M.family(c),11,12,13].map(f=>{
      const target=needs().find(x=>M.unit(x)===f);
      const title=!M.common(f)?"도시 공방":["바느질","태엽","목재"][f-11];
      return B("take:"+f,itemArt(f*10+1)+title,target&&!s.board.includes(target)?"r-want":"");
    }).join("");
  }
  function chain(){
    return area(`<h2>합성 도감</h2><p>같은 단계 두 개를 차례로 누르거나 겹치면 한 단계 올라가요. 아래 공방은 기본 재료 하나, 목표 칸은 필요한 재료를 두 개씩 줘요. 4단계 이상의 목표에는 한 단계 가공한 재료가 도착해요.</p>
      <p>${books[c].usage}</p><p>${job<0?journey.mixLabel(2,s,needs()[0],itemName):""}</p>`+
      [M.family(c),11,12,13].map(f=>`<div class="r-chain">${many(M.cap(f),i=>{
        const id=f*10+i+1;
        return `<div>${itemArt(id)}${i+1} · ${itemName(id)}</div>`;
      })}</div>`).join("")+gold("backboard","합성판으로"));
  }
  function refresh(write=true) {
    if(write) persist();
    updateMarkup(q(".r-grid"),cells());
    updateMarkup(q(".r-tools"),tools());
    updateMarkup(q(".r-crates"),sources());
    updateMarkup(q(".r-materials"),materials());
  }
  function putItem(x,pair) {
    if(!s.board.includes(0)) return say("가득 찼어요. 합치거나 한 칸을 비워 주세요.");
    const f=M.unit(x), tier=pair&&x%10>=4?2:1;
    undo=s.board.slice();slot=-1;
    M.supply(s,f*10+tier);
    if(pair) M.supply(s,f*10+tier);
    refresh();
    play([392],.12);
  }
  function join(from,to) {
    if(from===to || !s.board[from]) return;
    undo=s.board.slice();
    if(job>=0||!journey.mix(2,s,needs()[0],from,to)) M.move(s.board,from,to);
    slot=-1;
    refresh();
    play([523,659],.13);
    if(state.motion) q(".r-grid").children[to].animate([{scale:.8},{scale:1.1},{scale:1}],{duration:220});
  }
  function bindDrag(){
    const grid=q(".r-grid");
    let held,ghost,startX,startY;
    function release(){
      held=null;ghost?.remove();ghost=null;
    }
    grid.onpointerdown=e=>{
      const b=e.target.closest("button");
      if(!b || !e.isPrimary || !b.firstElementChild) return;
      held=b;
      startX=e.clientX;startY=e.clientY;
    };
    grid.onpointermove=e=>{
      if(!held||!e.isPrimary||!e.buttons) return;
      if(!ghost){
        if(Math.hypot(e.clientX-startX,e.clientY-startY)<8) return;
        grid.setPointerCapture(e.pointerId);
        ghost=held.firstElementChild.cloneNode();
        ghost.className="r-ghost";root.appendChild(ghost);
      }
      ghost.style.transform="translate("+(e.clientX-32)+"px,"+(e.clientY-32)+"px)";
    };
    grid.onpointerup=e=>{
      if(!held||!e.isPrimary) return;
      const b=document.elementFromPoint(e.clientX,e.clientY)?.closest(".r-grid button");
      if(ghost && b) join(+held.dataset.us.split(":")[1],+b.dataset.us.split(":")[1]);
      release();
    };
    grid.onpointercancel=release;
  }

  function map() {
    const i=selectedCity, b=books[i], opened=available(i);
    const points=towns.map(t=>t.slice(3).join(","));
    // Alaska is a separate inset. Dashed transfers avoid drawing a
    // fictitious straight rail line through the Pacific coast stations.
    const segments=many(books.length-1,j=>{
      const transfer=j===9||j===12;
      const bend=j===9?"C -14 94 -45 478 ":j===12?"C -55 449 28 4 ":"L ";
      const active=j<count();
      return `<path d="M${points[j]} ${bend}${points[j+1]}" stroke="${active?"#ffd470":"#57d4cb"}"
       stroke-width="${active?3.6:2}" stroke-dasharray="${transfer?"7 6":active?"none":"4 4"}"/>`;
    });
    const lines=`<svg viewBox="0 0 1100 705" class="r-tracks" fill="none">
      <polyline points="${points.slice(books.length-1).join(" ")}" stroke="#87b9c4" stroke-width="1.5" opacity=".45" stroke-dasharray="4 4"/>
      ${segments}
      ${towns.map(([,,,x,y],j)=>`<circle cx="${x}" cy="${y}" r="${j<books.length?5:3}" fill="${j<count()?"#ffd469":"#a0cbce"}"/>`).join("")}</svg>`;
    // Keep the route on the map coordinates. Only the callouts spread out
    // at country/region scale, with a thin leader to the original stop.
    const offsets={
      41:[9,-20],42:[-12,0],43:[-4,-6],44:[-1,12],45:[-7,-24],46:[-5,22],
      47:[0,12],48:[9,-36],49:[0,4],
      51:[-7,-12],52:[8,3],53:[5,9],54:[-13,-2],55:[-17,-10],
      56:[-2,-17],57:[-9,2],58:[6,14],59:[7,34],
      60:[0,-3],61:[16,-8],62:[-9,-12],63:[-20,1],64:[0,-1],
      65:[0,11],66:[20,-6],67:[-10,-5],68:[-10,-3],69:[12,3],
      70:[0,-8],71:[6,3],72:[-8,-4],73:[15,8],74:[18,11],
      75:[6,3],76:[14,4],77:[0,-7],78:[-9,6],79:[14,-9],
      80:[-2,0],81:[-17,-1],82:[-18,5],83:[10,35],84:[20,9],
      85:[27,-11],86:[-13,-32],87:[-10,-17],88:[-18,0],89:[22,-5],
      90:[-10,-29],91:[-16,-29],92:[2,1],93:[33,-29],94:[15,-18],
      95:[22,0],96:[0,-44],97:[-8,-21],98:[-19,-3],99:[23,-3]
    };
    const pins=towns.map(([ko,,,x,y],j)=>{
      const [dx,dy]=offsets[j]||[0,0];
      const stem=dx||dy?`--dx:${dx}px;--dy:${dy}px;--line:${Math.hypot(dx,dy)}px;--angle:${Math.atan2(dy,dx)}rad;`:"";
      return `<div class="r-pin ${j>=10?"r-inland":""} ${j>=80?"r-corridor":""} ${j===i?"r-focus":""} ${j<count()?"r-lit":""} ${stem?"r-stem":""}" style="left:${x}px;top:${y}px;${stem}" data-index="${j}" hidden>
        ${B("pin:"+j,`<i>${j===99?100:j<count()?"★":j+1}</i><b>${j<count()?art("mark"+j).replace("<img ",'<img loading="lazy" decoding="async" '):""}${ko}</b>`,"",townLabel(j))}</div>`;
    }).join("");
    const regions=B("west","서부")+B("alaska","알래스카")+(s.version>=3?B("rockies","로키"):"")+
      (s.version>=4?B("plains","평원"):"")+(s.version>=5?B("south","남부"):"")+(s.version>=6?B("lakes","오대호"):"")+
      (s.version>=7?B("glassway","유리길"):"")+(s.version>=8?B("shoreline","남동부"):"")+
      (s.version>=9?B("capitals","중대서양"):"")+(s.version>=10?B("northeast","북동부"):"")+(s.version>=9?B("country","전국"):"");
    const strip=s.version>=5?`<div class="r-regions" role="group" aria-label="노선 확대">${regions}</div>`:"";
    return strip+port('<img src="assets/road/usa.svg" alt="미국, 하와이와 알래스카는 축소 삽도">'+lines+pins,1100,705,"usa",strip?"":regions)+
      `<div class="r-panel"><div class="r-stops">${many(books.length,j=>B("pin:"+j,`${j+1} ${name(j)}`,j===i?"r-on":j<count()?"r-done":""))}</div>
      <div class="r-task">${opened?art("mark"+i):art("engine")}<div><small>${towns[i][1]} · ${towns[i][2]}　${opened?journey.chapterCount(i+1,s.progress):"예정"}</small><h2>${townLabel(i)}</h2></div>${B("list","100도시")}</div>
      ${opened?`<div class="r-row">${B("citybook:"+i,"명소 수첩")+gold("visit:"+Math.min(now(),i*5+4),i<count()?"다시 방문":b.hub+" ›")}</div>`:
        `<p>${name(i-1)}에서 첫 운행을 마치면 열립니다.</p>`}</div>`;
  }
  function list(){
    return area(`<small>하와이와 알래스카는 별도 삽도입니다. 긴 점선은 본토와 알래스카를 잇는 환승 구간입니다.</small><h2>백 번째 소인까지</h2>`+
      towns.map(([ko,en,region],i)=>B("pin:"+i,`<b>${i+1}　${ko}</b><small>${en} · ${region}</small><span>${i<count()?"★":available(i)?"여행 중":"›"}</span>`,"r-city")).join(""));
  }
  function book() {
    const b=books[c];
    return area(B("panorama",banner("wide"+c,"전경 확대　⌕"),"r-cover")+
      `<div class="r-row">${B("citybook:"+(c-1),"‹","","이전 도시")}<h2>${townLabel(c)}</h2>${B("citybook:"+(c+1),"›","","다음 도시")}</div>
      <small>${b.title}　·　소인 ${count()} / 100</small><p>${b.intro}</p>
      ${c<10?"":M.lampReady(s,c)?B("hang:"+c,"장식등을 "+coachesForTrip[cabin][2]+"에 달기","r-long"):`<small>${name(c)} 장식등 · 의뢰 ${s.jobs.slice(5*c,5*c+5).filter(Boolean).length} / 5</small>`}
      <small>주민 의뢰 ${s.jobs.filter(Boolean).length} / ${M.total/13}　·　코스 ${s.routes.reduce((n,r)=>n+routeCount(r),0)} / ${books.length*3}</small>`+
      b.stops.map(([place,land,,,talk,clue],i)=>{
        const j=c*5+i, done=built(j);
        if(j>now()) return `<div class="r-locked">${icon("lock")} ${i+1}막 · ${place}</div>`;
        return `<section>${B("photo:"+j,thumb(j)+`<span>${land}<small>${i+1}막 · ${place}</small></span>⌕`,"r-place")}
          <p>${talk} ${s.looks[j]===-1?"":clue}</p><div class="r-row">${B("visit:"+j,done?"풍경 꾸미기":"이어서 복원")}${done?(s.jobs[j]?B("frame:"+j,"액자 전시"):gold("job:"+j,"주민 의뢰")):""}</div></section>`;
      }).join("")+(s.routes[c]?`<p>${b.ending}</p>${c>=60?B("exhibit:"+c,collection(c)[2]+" · "+b[collection(c)[1]],"r-long"):c>=50?B("cockpit","동력차 · "+b.module,"r-long"):c>=40?B("music:"+(c-40),"♪ "+b.sound,"r-long"):c>=30?B("read:"+(c-30),"도착한 답장 읽기","r-long"):""}${gold("depart",b.ride+"　"+routeCount(s.routes[c])+" / 3")}`:"")+
      `<p>도시의 실제 명소와 근교를 바탕으로 그린 여행 풍경입니다. 건물의 배치와 놀이기구는 이야기 속 상상입니다.</p><a target="_blank" rel="noopener noreferrer" href="${b.guide}">${name(c)} 관광 안내 ↗</a>`);
  }
  const seatPosition=i=>16+i*17;
  const coachesForTrip=[
    ["01","우편칸","train"],["07","침대칸","sleeper"],
    ["11","관측칸","aurora"],["16","온실칸","garden"],
    ["21","현상칸","darkroom"],["26","기록칸","expedition"],
    ["31","방송칸","radio"],["36","분류칸","sorting"],
    ["41","연주칸","concert"],["46","전파칸","signal"],
    ["51","녹음칸","studio"],["56","공작칸","workshop"],
    ["61","유리공방","glazier"],["66","빛정원","sunroom"],
    ["71","등대칸","lantern"],["76","항해칸","clipper"],
    ["81","시계칸","horology"],["86","인쇄칸","pressroom"],
    ["91","수집칸","collector"],["96","영사칸","projection"]
  ].map((room,i)=>[M.coachStops[i],...room]);
  const carCount=()=>M.coachStops.filter(min=>count()>=min).length;
  const seatRoom=seat=>Math.min(Math.floor(seat/5),carCount()-1);
  function train() {
    const n=count(), pos=chair<0?0:s.furniture.indexOf(chair);
    const coaches=many(carCount(),j=>{
      const [,number,label,background]=coachesForTrip[j];
      const d=s.display[j], light=s.lights[j], letter=s.version>=4?s.letters[j]:-1;
      const track=s.version>=5?s.tracks[j]:-1;
      const pane=s.version>=7?s.panes[j]:-1, shell=s.version>=8?s.shells[j]:-1;
      const dial=s.version>=9?s.dials[j]:-1, stamp=s.version>=10?s.stamps[j]:-1;
      const prizes=many(5,i=>{
        const city=5*j+i;
        return s.routes[city]===7?`<div class="r-trophy" style="left:${seatPosition(i)}%">${art("mark"+city)}</div>`:"";
      });
      const seats=many(n===6?6:5,i=>{
        const item=s.furniture[5*j+i];
        if(item>=n) return "";
        return `<div class="r-seat r-gift${item} r-style${s.finish[item]} ${chair===item?"r-chosen":""}" style="left:${n===6?12.5+i*15:seatPosition(i)}%">
          ${B("chair:"+item,art("gift"+item),"",books[item].gift)}</div>`;
      });
      const coach=`<div class="r-coach r-light${light} r-trim${s.version>=6?s.engine.trim:0}" style="left:${j*960}px">${art(background)}
       ${pane<0?"":`<div class="r-window">${art("pane"+(60+pane))}</div>`}
       ${seats}${prizes}
       ${dial<0?"":`<div class="r-coachclock">${art("dial"+(80+dial))}</div>`}
       ${stamp<0?"":`<div class="r-coachstamp">${art("stamp"+(90+stamp))}</div>`}
       ${shell<0?"":`<div class="r-miniature ${s.beacon?"r-lit":""}">${art("shell"+(70+shell))}</div>`}
       ${s.version>=2&&s.lamps[j]>=0?`<div class="r-pendants">${art("lamp"+s.lamps[j]).repeat(2)}</div>`:""}
       ${letter<0?"":B("wall:"+j,art("mark"+(letter+30)),"r-letter",name(30+letter)+" 답장 읽기")}
       ${d<0?"":`<div class="r-frame">${art(photo(d))}</div>`}<b>${number}　${label}${track<0?"":"　♫"}</b></div>`;
      return j===cabin?coach:coach.replaceAll("<img ",'<img loading="lazy" decoding="async" ');
    });
    return port(coaches,carCount()*960,480,"coach")+
      `<div class="r-panel ${n>=60?"r-express r-night":n>=40?"r-express":""}"><div class="r-row r-cars">${coachesForTrip.slice(0,Math.max(4,s.lights.length)).map(([min,,label],j)=>
        B("room:"+j,(min>n?min+"장 ":"")+label,cabin===j?"r-on":min>n?"r-locked-car":"")).join("")}</div>
       <div class="r-row r-details">${B("lights",(n>=41?"":"조명 · ")+tag(s.lights[cabin]))}${s.version>=2?B("shades","장식등"):""}${B("display",n>=41?"액자":s.display[cabin]<0?"사진 걸기":"액자 교체")}${n>=21?B("reel","사진첩"):""}${n>=31?B("cabinet","우편함","r-mail-btn","우편 서랍"):""}
       ${n>=41?B("music",s.tracks[cabin]===-1?"음반실":"♫ 선곡"):""}${n>=51?B("cockpit","운전석"):""}${n>=61?B(n>=91?"stamps":n>=81?"clocks":n>=71?"tide":"glass","소장품","r-show-btn"):""}</div>
       ${n?`<div class="r-stops">${many(n,i=>B("chair:"+i,art("gift"+i).replace("<img ",'<img loading="lazy" ')+books[i].gift,chair===i?"r-on":""))}</div>`:""}
       ${chair>=0?`<div class="r-row">${B("finish",["황동","비취","자단"][s.finish[chair]]+" · 색 바꾸기")}${B("shift:-1","‹ 왼쪽")}${B("shift:1","오른쪽 ›")}</div><p>${books[chair].gift} · ${pos+1}번 자리　다른 가구를 누르면 서로 바뀌어요.</p>`:
       `<p>${n?"가구를 골라 위치와 색을 바꿔요. 한 도시의 세 코스를 모두 돌면 선반에 모형이 놓여요.":"호놀룰루에서 첫 운행을 마치면 우편 책상이 도착해요. 주민 의뢰로 사진도 걸어 보세요."}</p>`}</div>`;
  }
  function shades() {
    const lamps=many(books.length-10,k=>{
      const i=k+10, ready=M.lampReady(s,i), done=s.jobs.slice(i*5,i*5+5).filter(Boolean).length;
      const action=ready?"hang:"+i:"citybook:"+i;
      if(i>count()) return "";
      return B(action,art("lamp"+i).replace("<img ",'<img loading="lazy" decoding="async" ')+`<span>${name(i)}<small>${ready?"장식등":("주민 의뢰 "+done+" / 5")}</small></span>${s.lamps[cabin]===i?"사용 중":ready?"달기":"수첩 ›"}`,"r-place");
    });
    return area(`<h2>${coachesForTrip[cabin][2]} 장식등</h2><p>11장부터 한 도시의 주민 의뢰 다섯 건을 마치면 두 개 한 쌍의 장식등을 받아요. 각 칸에 자유롭게 달 수 있어요.</p>
      <div class="r-row">${B("train","기차로")}${B("hang:-1","장식등 내리기")}</div>${lamps}`);
  }
  function display() {
    const photos=s.jobs.map((ok,j)=>ok?B("frame:"+j,thumb(j)+`<span>${stop(j)[1]}<small>${name(cityOf(j))}</small></span>`,"r-place"):"").join("");
    return area(`<h2>${coachesForTrip[cabin][2]} 액자</h2><p>주민 의뢰를 완료한 장소의 풍경을 전시할 수 있어요.</p>
      <div class="r-row">${B("train","기차로")}${B("book","의뢰 찾기")}${B("frame:-1","액자 내리기")}</div>${photos}`);
  }

  const devices=[
    ["반달 소인","각 반달을 돌려 위쪽 봉투에 찍힌 방향과 맞춰요.",["◒","◐","◓","◑"]],
    ["항구 신호","위에서 깜빡이는 세 신호를 왼쪽부터 따라 켜요.",["1 ●","2 ◆","3 ▲"]],
    ["필름 복원","열차의 그림자가 짧을 때부터 길어질 때까지 순서대로 이어요.",["▰","▰▰","▰▰▰"]],
    ["노래하는 기와","각 음의 높이를 위 악보에 맞춰요.",["낮음","중간","높음"]],
    ["조수와 별","수면을 바꿔 다섯 별이 모두 가운데 줄에 오게 해요.",["•","✦","✧"]],
    ["대피선","양쪽 바깥은 직선, 가운데 두 곳은 대피선으로 바꿔요.",["━━","╱╲"]],
    ["객차 연결","두 고리는 중간 높이로, 왼쪽은 오른편으로, 오른쪽은 왼편으로 맞춰요.",["아래","중간","위"]],
    ["페달 발전기","세 바퀴에 같은 기어를 달아 전구 여섯 개를 켜요.",["×1","×2","×3"]],
    ["장미 잎맥","펼친 책에 빠진 무늬를 왼쪽부터 하나씩 짝지어요.",["❀","❧","✤","❦"]],
    ["노선 시계","여행한 순서대로 소인을 눌러요. 마지막은 빛의 분침이에요.",[]]
  ];
  function film(t) {
    const solved=t.value.filter(v=>!v).length;
    const strips=t.value.map((v,i)=>{
      const pos=(i+v)%5*25;
      return B("dial:"+i,`<span style="background-position:${pos}% center"></span><b>${v?"↻ "+(i+1):"✓"}</b>`,
        !v?"r-fixed":peek&&i===t.hint?"r-want":"",(i+1)+"번 조각 "+(v?"돌리기":"완성"));
    });
    return area(`<small>제${a%5+1}막　·　밤기차 현상칸　${solved} / 5</small><h2>${name(c)}의 잃어버린 사진</h2>
      <p>${t.done?"한 장의 풍경이 돌아왔어요. 첫 운행을 마치면 현상칸에 걸립니다.":"조각을 누르면 그 자리에 다음 풍경이 나타나요. 경계가 이어지면 아래에 ✓ 표시가 떠요."}</p>
      <div class="r-film" style="--film:url(${artURL("wide"+c)})">${strips.join("")}</div>`+
      (t.done?gold("solved","사진 인화하기"):
        `<div class="r-row">${B("hint","힌트")}${B("restart","처음부터")}${B("scene","나중에")}</div>`));
  }
  // A stamp and one reply per first ride. The cabinet is derived from
  // completed cities, only the chosen postcard on each wall needs saving.
  function correspondence(t) {
    const note=books[c].letter, n=t.value.length;
    const prompts=["누구에게 갈까요?","어디로 배달할까요?","무엇을 전할까요?"];
    const choices=t.done?"":many(3,i=>{
      const offset=(i-t.hint+3)%3;
      const other=books[30+(c-30+offset*(n+2))%10].letter;
      return B("dial:"+i,other[n+1],peek&&i===t.hint?"r-want":"");
    });
    return area(`<small>제3막　·　평원의 배달부들　${n} / 3</small>
      <h2>${t.done?"배달 준비 완료":prompts[n]}</h2>
      <div class="r-paper"><strong>${townLabel(c)}</strong>${art("mark"+c)}
        <p>${note[0]}</p><div>${many(3,i=>`<b>${i<n?note[i+1]:["수취인","장소","물건"][i]}</b>`)}</div>
      </div>`+(t.done?gold("solved","소인 찍기"):
        `<div class="r-row r-choices">${choices}</div><div class="r-row">${B("hint","힌트")}${B("restart","처음부터")}${B("scene","나중에")}</div>`));
  }
  function cabinet() {
    const n=Math.min(10,count()-30);
    const drawers=many(10,i=>{
      const j=i+30;
      const label=`<small>${j+1}</small><b>${name(j)}</b>`;
      if(i>=n) return `<div>${label}</div>`;
      return B("read:"+i,art("mark"+j)+label,s.letters[cabin]===i?"r-posted":"");
    });
    return area(`<small>평원의 배달부들　·　답장 ${n} / 10</small><h2>열 칸 우편 서랍</h2>
      <p>첫 운행을 마치면 답장이 도착해요. 서랍을 열어 ${coachesForTrip[cabin][2]} 벽에 걸 편지를 골라 보세요.</p>
      <div class="r-drawers">${drawers}</div>
      <div class="r-row">${B("train","객차로")}${s.letters[cabin]>=0?B("post:-1","답장 내리기"):""}</div>`);
  }
  function reply() {
    const city=30+envelope, [message,who,,,answer]=books[city].letter;
    return area(`<small>우편 서랍 ${envelope+1}　·　${townLabel(city)}</small>
      <div class="r-paper r-reply">${art("mark"+city)}<strong>${who}의 답장</strong>
      <p>${answer}</p><em>${towns[city][1]}　✦　${towns[city][2]}</em></div>
      ${gold("post:"+envelope,coachesForTrip[cabin][2]+"에 걸기")}
      <div class="r-row">${B("cabinet","우편 서랍")}${B("train","객차로")}</div>
      <small>처음 보낸 편지</small><p>${message}</p>`);
  }
  function reel() {
    const prints=(start,title,sheet)=>{
      const n=Math.min(10,count()-start);
      if(n<=0) return "";
      return `<small>${start+1} – ${start+10}　·　${n} / 10</small><h2>${title}</h2>
        <div class="r-negatives" style="--sheet:url(${artURL(sheet)})">${many(n,i=>B("print:"+(i+start),
          `<i style="background-position:${i%2*100}% ${Math.floor(i/2)*25}%"></i>${townLabel(i+start)}`))}</div>`;
    };
    return area(`<p>첫 운행을 마친 도시의 사진이에요. 한 장씩 펼쳐 두 손가락으로 확대해 보세요.</p>
      ${B("room:4","현상칸으로","r-long")}
      ${prints(90,"돌아오는 편지","prints9")}${prints(80,"시계에 남은 1분","prints8")}
      ${prints(70,"등대지기의 첫 휴일","prints7")}${prints(60,"유리길의 두 번째 종","prints6")}
      ${prints(50,"강물에서 오대호로","prints5")}${prints(40,"남쪽 밤의 합주","prints4")}
      ${prints(30,"평원의 배달부들","prints3")}${prints(20,"밤기차를 따라오는 발자국","prints")}`);
  }
  const noteNames=["도","레","미","솔","라"], notes=[261.63,293.66,329.63,392,440];
  let musicTimer, record, ignition;
  function silence() {
    if(!musicTimer) return;
    clearTimeout(musicTimer);musicTimer=0;
    q(".r-sounding")?.classList.remove("r-sounding");
    q(".r-playing")?.classList.remove("r-playing");
  }
  // Only explicit taps play audio. Mute keeps exactly the same visual beat.
  function listen(all=false) {
    silence();
    let song=page==="trial"?c-40:all?0:record, beat=0;
    function pulse(){
      if(!root?.isConnected) return;
      const key=q(".r-score i.r-sounding");
      key?.classList.remove("r-sounding");
      if(beat===5){
        if(!all) return silence();
        if(song===9) return silence();
        song++;beat=0;
        q(".r-playing")?.classList.remove("r-playing");
      }
      if(all&&beat===0&&record!==song){
        record=song;
        q(".r-now").textContent=name(song+40)+" · "+books[song+40].sound;
        q(".r-score").innerHTML=scoreNotes(song);
        q(".r-memory").textContent=books[song+40].memory;
        q(".r-pin-track").outerHTML=pinTrack();
        q(".r-trackshelf .r-on")?.classList.remove("r-on");
        q('[data-us="track:'+song+'"]').classList.add("r-on");
      }
      q('[data-us="track:'+song+'"]')?.classList.add("r-playing");
      q(".r-score").children[beat].classList.add("r-sounding");
      play([notes[M.scores[song][beat]]],.39);
      beat++;
      musicTimer=setTimeout(pulse,all?340:510);
    }
    pulse();
  }
  const scoreNotes=(song,played=0)=>M.scores[song].map((n,j)=>
    `<i class="${j<played?"r-hit":""}" style="--line:${4-n}">${noteNames[n]}</i>`).join("");
  function musicTrial(t){
    return area(`<small>제3막　·　남쪽 밤의 합주　${t.value.length} / 5</small><h2>${books[c].sound}</h2>
      <p>악보를 왼쪽부터 다섯 음씩 연주해요. 소리가 꺼져 있어도 박자에 맞춰 악보가 빛나요.</p>
      <div class="r-score">${scoreNotes(c-40,t.value.length)}</div>
      <div class="r-keys">${many(5,i=>B("dial:"+i,noteNames[i],peek&&i===t.hint?"r-want":""))}</div>
      ${t.done?gold("solved","한 소절 녹음하기"):B("listen",state.sound?"♪　먼저 듣기":"♪　박자 보기","r-long")}
      <div class="r-row">${B("hint","힌트")}${B("restart","처음부터")}${B("scene","나중에")}</div>`);
  }
  function pinTrack(){
    const pinned=s.tracks[cabin]===record;
    return B("setTrack:"+(pinned?-1:record),coachesForTrip[cabin][2]+(pinned?" 선곡 해제":"에 이 곡 지정"),"r-long r-pin-track");
  }
  function music(){
    const n=Math.min(10,count()-40),b=books[40+record];
    return area(`<div class="r-banner r-music-cover">${art("gramophone")}<b>남쪽 밤의 합주　·　${n} / 10</b></div>
      <h2 class="r-now">${name(40+record)} · ${b.sound}</h2>
      <div class="r-score">${scoreNotes(record)}</div>
      <div class="r-row">${gold("listen",state.sound?"♪ 한 소절":"박자 보기")}${n===10?B("concert","전곡 연주"):""}${B("quiet","정지")}</div>
      <p class="r-memory">${b.memory}</p>
      ${pinTrack()}
      <div class="r-trackshelf">${many(n,i=>B("track:"+i,(i+41)+"　"+name(40+i)+(s.tracks[cabin]===i?"　♪":""),i===record?"r-on":""))}</div>
      ${B("train","객차로","r-long")}`);
  }
  function wiring(t) {
    let live=0;
    while(live<9&&!t.value[t.path[live]]) live++;
    const ends=["100 50","50 100","0 50","50 0"];
    const tiles=many(9,i=>{
      const [p,q]=t.wires[i].map(d=>(d+t.value[i])%4);
      const mark=i===t.path[0]?"＋":i===t.path[8]?"M":"";
      const lit=t.path.indexOf(i)<live;
      return B("dial:"+i,`<svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M${ends[p]} L50 50 L${ends[q]}"/><circle cx="50" cy="50" r="11"/>
        </svg>${mark?`<em>${mark}</em>`:""}${!t.value[i]?"<b>✓</b>":""}`,
        peek&&i===t.hint?"r-want":lit?"r-live":!t.value[i]?"r-aligned":"",
        (i+1)+"번 전선 "+(t.value[i]?"돌리기":"연결 완료"));
    });
    return area(`<small>제3막　·　동력차 회로　${live} / 9</small><h2>${books[c].module}</h2>
      <p>전선을 눌러 ＋ 전원부터 M 모터까지 이어 주세요. 방향이 맞으면 ✓, 전류가 흐르면 금빛이 나타나요.</p>
      <div class="r-wires">${tiles}</div>
      ${t.done?gold("solved","부품 시험 마치기"):`<div class="r-row">${B("hint","힌트")}${B("restart","처음부터")}${B("scene","나중에")}</div>`}`);
  }
  const trims=["황동","청록","자단"], whistles=["새벽","강바람","저녁별"];
  const whistle=()=>play([[392,523,659],[330,440,554,659],[523,494,440,392]][s.engine.whistle],.52,.15);
  function cockpit(){
    const n=Math.min(10,count()-50),e=s.engine;
    return area(`<div class="r-banner r-dash r-metal${e.trim}">${art("cockpit")}
        <b>달태엽 동력차　·　${e.started?"운행 중":n+" / 10"}</b></div>
      <div class="r-sockets">${many(10,i=>`<i class="${i<n?"r-powered":""}">${i+51}</i>`)}</div>
      <div class="r-row">${B("trim","장식 · "+trims[e.trim])}${B("whistle","기적 · "+whistles[e.whistle])}</div>
      ${e.started?gold("signal","출발 신호 다시 보내기"):n===10?gold("ignite",["① 주전원 연결","② 제동 풀기","③ 기적 울리기","④ 디트로이트 출발"][ignition]):
        `<p>도시마다 첫 운행을 마치면 부품을 설치합니다. 다음 정비역은 ${name(50+n)}입니다.</p>`}
      ${e.started?"<p>열 개의 불이 켜졌어요. 털리도에서 온 유리 방울이 출발 신호에 맞춰 흔들립니다.</p>":""}
      <div class="r-row">${B("train","객차로")}${B("map","노선 보기")}</div>
      ${many(n,j=>{const i=49+n-j,b=books[i];return `<section>
        ${B("citybook:"+i,thumb(5*i+4)+`<span>${b.module}<small>${townLabel(i)}　·　설치 완료</small></span>›`,"r-place")}
        <p>${b.memory}</p></section>`})}`);
  }
  function lightTrial(t){
    const panes=t.pane;
    const title=panes?books[c].pane:books[c].shell;
    const matches=t.value.filter((v,i)=>v===t.goal[i]).length;
    const gesture=panes?
      "가로줄을 누르면 유리가 오른쪽으로 밀려요. 그림을 이어 세 줄에 ✓를 모으세요.":
      "누른 등과 상하좌우가 함께 바뀌어요. 금빛 테두리 안에만 불을 켜세요.";
    const board=panes?
      `<div class="r-bands" style="--pane:url(${artURL("pane"+c)})">${many(3,i=>
        B("dial:"+i,`<i style="background-position:${25*t.value[i]}% ${i*50}%"></i><b>${t.value[i]?"›":"✓"}</b>`,
          peek&&t.hint===i?"r-want":!t.value[i]?"r-fixed":"",(i+1)+"번째 줄 "+(t.value[i]?"오른쪽으로":"완성")))}</div>`:
      `<div class="r-beacons">${many(9,i=>
        B("dial:"+i,`<i>${t.value[i]?"✦":""}</i>${t.goal[i]===t.value[i]?"<b>✓</b>":""}`,
          [t.value[i]?"r-lit":"",t.goal[i]?"r-target":"",peek&&t.hint===i?"r-want":""].join(" "),
          (i+1)+"번 "+(t.value[i]?"켜짐":"꺼짐")+" · 목표 "+(t.goal[i]?"켜기":"끄기")))}</div>`;
    return area(`<small>제3막　·　${panes?"색유리 공방":"등대 신호"}　${matches} / ${t.size}</small>
      <h2>${title}</h2><p>${gesture}</p>${board}
      ${t.done?gold("solved",panes?"유리창에 빛 비추기":"등대에 신호 보내기"):
        `<div class="r-row">${B("hint","힌트")}${B("restart","처음부터")}${B("scene","나중에")}</div>`}`);
  }

  // Each coach has its own glass window and its own independent sea keepsake.
  let exhibit;
  const collections=[
    ["glass","pane","색유리","glassbell","야간 시간표","0시 20분　·　두 번째 출발","열 장의 무늬를 겹치니 야간 근무자 열차의 출발 시각이 보여요. 자정에서 스무 분 뒤예요."],
    ["tide","shell","바다","coastlight","찰스턴 등대","마지막 등대","열 가지 기념품을 모았어요. 등대지기에게 마지막 신호를 보내 보세요."],
    ["clocks","dial","시계","timepiece","귀환 시계","시계에 남은 1분","승객을 모두 배웅한 사람도 기차를 탈 수 있게 남겨 둔 시간이에요. 환승표에 미나의 자리가 있어요."],
    ["stamps","stamp","우표","philately","귀환 우표첩","백 번째 소인","호놀룰루에서 떠난 첫 편지의 주인에게 마지막 우표를 건네주세요."]
  ];
  const collection=i=>collections[Math.floor(i/10)-6];
  function exhibits(){
    const base=exhibit-exhibit%10, [tab,key,,cover,title,caption,line]=collection(exhibit);
    const b=books[exhibit], n=Math.min(10,count()-base);
    const installed=s[key+"s"][cabin], selected=installed===exhibit-base;
    const options=many(10,i=>{
      const id=base+i;
      if(i>=n) return `<i>${id+1}</i>`;
      return B("exhibit:"+id,art(key+id)+(i===installed?"<b>✓</b>":""),
        id===exhibit?"r-on":"",townLabel(id)+" · "+books[id][key]);
    });
    const lit=tab==="tide"&&s.beacon;
    const tabs=collections.map(([cmd,,label],i)=>count()>=61+i*10?
      B(cmd,label,cmd===tab?"r-on":""):"").join("");
    return area(`<div class="r-row r-exhibit-nav">${tabs}${B("train","객차로")}</div>
      <div class="r-banner r-exhibit-cover ${tab!=="tide"?"":lit?"r-shine":"r-dim"}">${art(cover)}
        <b>${title}　·　${n} / 10</b></div>
      <div class="r-collection">${options}</div>
      <div class="r-showpiece">${art(key+exhibit)}
        <div><small>${townLabel(exhibit)}</small><h2>${b[key]}</h2></div></div>
      ${gold("mount:"+exhibit,coachesForTrip[cabin][2]+(selected?"에서 내리기":key==="pane"?" 창문에 달기":"에 전시하기"))}
      <p>${b.memory}</p>
      ${n===10?`<section><small>${caption}</small><p>${lit?"등대 불빛에 금빛 톱니바퀴가 반짝여요. 상자에 찍힌 소인을 따라 샬럿으로 가요.":line}</p>
        ${tab==="tide"?gold("light",lit?"다시 신호 보내기":"등대 불 밝히기"):tab==="stamps"?gold("home","0시 1분의 첫 바퀴"):""}</section>`:""}
      ${B("citybook:"+exhibit,name(exhibit)+" 수첩 보기","r-long")}`);
  }
  function eastTrial(t){
    const heading=t.gear?"귀환 시계":"기억의 우표";
    let board,tip;
    if(t.gear){
      tip="바늘 셋을 모두 12시에 맞춰요. 누른 톱니는 시계 방향으로, 바로 오른쪽 톱니는 반대로 돌아요.";
      board=`<div class="r-gearbench">${many(3,i=>{
        const v=t.value[i];
        return B("dial:"+i,`<i style="--rotation:${v*90}deg"></i><b>${v?v*3+"시":"✓ 12시"}</b>`,
          peek&&i===t.hint?"r-want":!v?"r-have":"",(i+1)+"번 톱니 "+(v*3||12)+"시");
      })}</div>`;
    } else {
      const origin=k=>c===99?[0,9,49,79][k]:((c-90)*7+k*19)%90;
      tip=t.face.length===2?"서로 다른 소인이에요. 다음 우표를 누르면 두 장이 다시 뒤집혀요.":
        "같은 도시의 우표를 두 장씩 찾아요. 한 쌍을 찾으면 그 도시의 소인이 찍혀요.";
      board=`<div class="r-pairdesk">${many(8,i=>{
        const j=origin(t.deck[i]), match=t.value.includes(i), visible=match||t.face.includes(i);
        return B("dial:"+i,visible?art("mark"+j)+`<small>${name(j)}</small>`:`<i>☾</i><span>${i+1}</span>`,
          peek&&i===t.hint?"r-want":match?"r-paired":visible?"r-face":"",(i+1)+"번 "+(visible?name(j):"우표"));
      })}</div>`;
    }
    return area(`<small>제3막　·　${heading}　${t.gear?t.value.filter(v=>!v).length+" / 3":t.value.length/2+" / 4"}</small>
      <h2>${t.gear?books[c].dial:books[c].stamp}</h2><p>${tip}</p>${board}
      ${t.done?gold("solved",t.gear?"시계에 태엽 감기":"우표첩에 붙이기"):
        `<div class="r-row">${B("hint","힌트")}${B("restart","처음부터")}${B("scene","나중에")}</div>`}`);
  }
  let memoryCity=-1,nyCard=-1;
  function home(){
    return roadHome({reread:page==="parlor",s:page==="opening"?{...s,midnight:0}:s,B,art,area,gold,many,name,city:memoryCity,thumb});
  }
  function showHome(){
    c=99;a=499;selectedCity=99;
    go("home");
  }
  function trial() {
    const t=M.solve(a,s.moves), {kind:k,size:n,goal,value,seq}=t;
    if(t.film) return film(t);
    if(t.letter) return correspondence(t);
    if(t.melody) return musicTrial(t);
    if(t.wires) return wiring(t);
    if(t.pane||t.beacon) return lightTrial(t);
    if(t.gear||t.pairs) return eastTrial(t);
    const [title,instruction,options]=k<10?devices[k]:books[k].device;
    const label=(v,i)=>k===9?(v===n-1?"분침":name(v)):k===6&&i%2?["←","↑","→"][v]:options[v];
    const pattern=k===16||k===35?[...goal].reverse():goal;
    const boxes=k%10===9?`<p>${value.map((v,i)=>label(v,i)).join(" → ")||(k>=29?"첫 번째 도시를 골라 주세요.":k===19?"첫 번째 꽃을 골라 주세요.":"첫 번째 소인을 골라 주세요.")}</p>`:
      k===7?`<h2>${"●".repeat(value.reduce((x,y)=>x+y+1,0))} / 6</h2>`:
      `<div class="r-dials">${pattern.map((v,i)=>`<b class="${k===1?"r-flash":""}" style="animation-delay:${i*.65}s">${label(v,i)}</b>`).join("")}</div>`;
    const controls=many(n,i=>{
      const j=seq?(i*(n-1)+1)%n:i;
      const v=seq?j:value[j], correct=seq?value.includes(j):v===goal[j];
      const txt=k===4?`<span style="transform:translateY(${(1-v)*17}px)">★</span>`:label(v,j);
      return B("dial:"+j,txt,peek&&j===t.hint?"r-want":correct?"r-have":"");
    });
    return area(banner(photo(a),stop(a)[0])+`<small>제${a%5+1}막 · 복원 장치</small><h2>${title}</h2>
      <p>${instruction}</p>${boxes}<div class="r-dials r-device${k}">${controls}</div>`+
      (t.done?gold("solved",k===0?"반달 도장 찍기":"복원 마치기"):
        `<div class="r-row">${B("hint","힌트")}${B("restart","처음부터")}${B("scene","나중에")}</div>`));
  }
  function depart(){
    const b=books[c];
    return area(B("ridePhoto",banner("view"+c+5,b.ride+"　⌕"),"r-cover")+`<small>${townLabel(c)}　·　${routeCount(s.routes[c])} / 3</small><h2>운행 코스</h2>
    <p>한 코스를 완주하면 소인이 찍힙니다. 세 코스를 모두 완주하면 객차에 기념 모형이 생겨요.</p>`+
      b.routes.map((title,r)=>B("start:"+r,`${title}　${s.routes[c]&(1<<r)?"★":"출발 ›"}`,"r-long")).join("")+
      (s.run?gold("ride","진행 중인 운행으로"):""));
  }
  function signal(run){
    const path=[[0,1,1,0,2],[0,1,2,1,2],[0,0,1,1,2]][run.route];
    return path[run.leg];
  }
  function ride(){
    const r=s.run,b=books[r.city],idx=[0,2,4][r.route], order=(idx+r.leg)%5;
    const sign=signal(r);
    const backdrop=r.city===99&&r.leg===2?"ny"+r.route:"view"+r.city+(r.leg===4?5:order);
    return view(backdrop,s.looks[5*r.city+4],1,
      `<div class="r-vehicle ${s.looks[r.city*5+4]?"r-cool":""}" style="left:${19+r.leg*15}%">${art("ride"+r.city)}</div>`)+
      `<div class="r-caption"><b>${b.ride}</b></div><div class="r-panel"><small>${b.routes[r.route]}　·　${r.leg+1} / 5</small>
      <h2>${r.leg===4?"도착 지점":b.stops[order][1]}</h2>
      <p>${r.leg===2?b.signals[r.route]+"<br>":""}운행 신호　${["▲","◆","●"][sign]}　${b.drive[sign]}</p>
      <div class="r-row">${many(3,i=>B("steer:"+i,["▲","◆","●"][i]+" "+b.drive[i]))}</div>
      <div class="r-row">${B("map","잠시 정차")}${B("abort","운행 취소")}</div></div>`;
  }
  function reward(){
    const b=books[c];
    return area(banner("wide"+c,name(c)+"　✦　"+b.routes[notice.route])+`<div class="r-prize">${art("mark"+c)}<div><small>${towns[c][1]}　·　${routeCount(s.routes[c])} / 3</small>
      <h2>${notice.first?`${c+1}번째 소인`:"코스 완주"}</h2></div></div>
      <p>${notice.first?b.ending:s.routes[c]===7?"세 코스를 모두 달렸어요. 기념 모형을 밤기차 선반에 올려 두었어요.":"다른 길도 달려 볼까요? 남은 코스에 별을 채워 보세요."}</p>
      ${notice.first?B("gift:"+c,art("gift"+c)+b.gift+"　·　배치하기 ›","r-place"):""}
      ${c===5?`<div class="r-row">${B("paint:0","황동 차체")}${B("paint:1","청록 차체")}</div>`:""}
      ${c===99?`<p>✦　${b.routes[notice.route]} 엽서　·　${routeCount(s.routes[c])} / 3</p>`:""}
      ${gold("next",c===books.length-1?(s.midnight?"피날레 · 뉴욕 엽서 보기":"백 번째 소인 · 순환 시계 열기"):"다음 도시 · "+name(c+1))}<div class="r-row">${B("depart","다른 코스")}${B("train","밤기차")}${c>=60?B("exhibit:"+c,collection(c)[2]):c>=50?B("cockpit","운전석"):c>=40?B("music:"+(c-40),"음반실"):c>=30?B("read:"+(c-30),"답장 읽기"):c>=20?B("reel","사진첩"):""}</div>`);
  }

  function handle(key){
    const [cmd,arg]=key.split(":"),i=Number(arg);
    switch(cmd){
      case "plus":case "minus":case "fit":case "west":case "alaska":case "rockies":case "plains":case "south":case "lakes":case "glassway":case "shoreline":case "capitals":case "northeast": return zoom[cmd]();
      case "country":return zoom.fit();
      case "retryBook":return draw();
      case "home":return showHome();
      case "again":return go("opening");
      case "wind":{
        const clock=q(".r-wind");
        if(clock.classList.contains("r-ticking")) return;
        s.midnight=1;memoryCity=0;persist();play([392,523,659,784,1046],.7,.24);
        if(!state.motion||matchMedia("(prefers-reduced-motion: reduce)").matches) return showHome();
        clock.classList.add("r-ticking");
        clock.querySelector("b").textContent="00:01";
        setTimeout(()=>{if(clock.isConnected) showHome()},580);
        return;
      }
      case "decade":
        s.midnight=i;memoryCity=-1;
        persist();play([392+i*22,523+i*22]);
        if(i===11&&s.message) return go("parlor");
        return showHome();
      case "memory":memoryCity=i;return draw();
      case "windowPhoto":marks="panes";memoryCity=i;return go("picture");
      case "writeHome":
        s.message=i;persist();play([523,659,784,1046],.48,.18);return showHome();
      case "nyTrip":a=499;c=99;return go("depart");
      case "nyPhoto":nyCard=i;marks="ny";return go("picture");
      case "glass":case "tide":case "clocks":case "stamps":{
        const at=collections.findIndex(row=>row[0]===cmd), base=60+at*10;
        const chosen=s[collections[at][1]+"s"][cabin];
        exhibit=chosen<0?Math.min(base+9,count()-1):base+chosen;
        return go("exhibits");
      }
      case "exhibit":exhibit=i;return go("exhibits");
      case "mount":{
        const slots=s[collection(i)[1]+"s"];
        slots[cabin]=slots[cabin]===i%10?-1:i%10;
        persist();play([523,784]);return go("train");
      }
      case "light":
        if(count()<80) return;
        s.beacon=true;persist();draw();play([523,659,784,1046],.56,.21);
        return say("등대지기에게 답장이 왔어요. 다음 역은 샬럿입니다.");
      case "music":
        record=i>=0?i:s.tracks[cabin]>=0?s.tracks[cabin]:Math.min(9,count()-41);
        return go("music");
      case "track":record=i;draw();return listen();
      case "setTrack":s.tracks[cabin]=i;persist();return go("train");
      case "listen":case "concert":return listen(cmd==="concert");
      case "quiet":return draw();
      case "cockpit":ignition=0;return go("cockpit");
      case "trim":s.engine.trim=(s.engine.trim+1)%3;persist();return draw();
      case "whistle":s.engine.whistle=(s.engine.whistle+1)%3;persist();whistle();return draw();
      case "signal":
        whistle();return say(last()?"달빛 순환선 · 뉴욕에서 출발합니다.":"달태엽 동력차 출발 · 다음 역은 "+name(count())+"입니다.");
      case "ignite":
        if(count()<60||s.engine.started) return;
        if(ignition===2) whistle();else play([330,440+ignition*55]);
        if(++ignition===4) {
          ignition=0;s.engine.started=true;persist();play([392,494,587,659,784],.48,.18);
          say(last()?"달빛 순환선 · 뉴욕에서 출발합니다.":"달태엽 동력차 출발 · 다음 역은 "+name(count())+"입니다.");
        }
        return draw();
      case "resume":return resume();
      case "options":case "list":case "shades":case "display":case "book":case "chain":case "trial":return go(cmd);
      case "mexicoMail":return openSur(leave,say);
      case "leave":return leave();
      case "sound":case "motion":
        state[cmd]=!state[cmd];persist();draw();return play([523,659]);
      case "account":return openSaveCenter();
      case "download":return transferCommands.writeSave();
      case "scene":return visit(a);
      case "visit":return i<=now()?visit(i):say("앞 장소부터 복원해 주세요.");
      case "picture":case "panorama":case "photo":
        if(cmd==="photo") a=i;
        marks=cmd==="panorama"?"wide":"place";return go("picture");
      case "reel":case "cabinet":return go(cmd);
      case "read":envelope=i;return go("reply");
      case "wall":cabin=i;chair=-1;envelope=s.letters[i];return go("reply");
      case "post":s.letters[cabin]=i;persist();return go("train");
      case "print":c=i;a=5*i+4;marks="print";return go("picture");
      case "gallery":return go("book");
      case "ridePhoto":marks="ride";return go("picture");
      case "citybook":
        if(i<0||!available(i)) return say("방문한 도시만 펼칠 수 있어요.");
        c=i;a=Math.min(now(),i*5+4);return go("book");
      case "map":selectedCity=c;return go("map");
      case "pin":selectedCity=i;go("map");return zoom.city(i);
      case "talk":
        if(!built(a)&&!step()){s.progress++;journey.follow(2,s);persist();play([330,494]);go(M.order(s).length?"board":"scene")}
        return;
      case "answer":
        if(built(a)||step()!==6) return;
        s.looks[a]=i;s.progress++;journey.follow(2,s);persist();play([523,659]);return go(M.order(s).length?"board":"scene");
      case "look":s.looks[a]=1-s.looks[a];persist();return draw();
      case "board":
        a=now();c=cityOf(a);job=-1;
        if(!M.order(s).length){go("scene");return say(last()?"수첩에서 남은 의뢰를 찾아보세요.":"지금은 대화나 도전 차례예요.")}
        return go("board");
      case "job":job=a=i;c=cityOf(a);return go("board");
      case "work":case "backboard":return go("board");
      case "feed":return putItem(i,true);
      case "take":return putItem(i*10+1,false);
      case "cell":
        if(slot<0||i===slot){slot=slot===i||!s.board[i]?-1:i;return refresh(false)}
        return join(slot,i);
      case "trash":
        if(slot===-1) return say("비울 칸을 먼저 골라요.");
        undo=s.board.slice();s.board[slot]=0;slot=-1;return refresh();
      case "undo":
        if(!undo) return say("되돌릴 합성이 없어요.");
        s.board=undo;undo=null;slot=-1;return refresh();
      case "install":
        if(!M.install(s,job)) return say("위쪽 목표 칸을 눌러 재료를 받고 같은 단계끼리 합쳐요.");
        if(job<0)journey.follow(2,s);
        slot=-1;undo=null;persist();play([494,659,784]);
        if(job>=0){
          go("book");return say(M.lampReady(s,c)?name(c)+" 장식등과 액자를 받았어요!":"사진 액자를 받았어요. 밤기차에 걸어 보세요.");
        }
        return go(M.order(s).length?"board":"scene");
      case "restart":s.moves=[];peek=false;persist();return draw();
      case "hint":peek=true;return draw();
      case "dial":
        if(!M.challenge(s,i)) return say(M.trial(a).pairs?"아직 뒤집지 않은 우표를 골라 주세요.":M.trial(a).letter?"편지 속 단서를 다시 읽어 보세요.":"신호의 순서를 확인해 보세요.");
        peek=false;persist();draw();return play([M.trial(a).melody?notes[i]:330+i*44]);
      case "solved":
        if(!M.solve(a,s.moves).done) return;
        s.moves=[];s.progress++;persist();play([330,494,659,784]);visit(a+1);
        return say("복원 완료 · 수첩에 새 주민 의뢰가 생겼어요.");
      case "depart":return go("depart");
      case "ride":return go("ride");
      case "start":
        if(s.run){go("ride");return say("정차해 둔 운행을 먼저 마쳐 주세요.")}
        s.run={city:c,route:i,leg:0};persist();return go("ride");
      case "abort":
        c=s.run.city;a=5*c+4;s.run=null;persist();return go("depart");
      case "steer":{
        const r=s.run;
        if(i!==signal(r)) return say("운행 신호와 같은 표시를 눌러요.");
        play([392+r.leg*55,523+r.leg*55]);
        if(++r.leg<5){persist();return draw()}
        c=r.city;a=c*5+4;
        notice={route:r.route,first:M.arrive(s)};
        if(notice.first) {cabin=carCount()-1;chair=-1}
        persist();play([392,494,587,784,988]);return go("reward");
      }
      case "paint":s.looks[5*c+4]=i;persist();return say("다시 방문하면 새 차체를 볼 수 있어요.");
      case "next":
        if(c===books.length-1) return showHome();
        return visit(5*(c+1));
      case "train":chair=-1;return go("train");
      case "room":
        if(i>=carCount()) return say(name(coachesForTrip[i][0]-1)+" 첫 운행 후 연결됩니다.");
        cabin=i;chair=-1;return go("train");
      case "lights":s.lights[cabin]=(s.lights[cabin]+1)%3;persist();return draw();
      case "hang":s.lamps[cabin]=i;persist();return go("train");
      case "frame":s.display[cabin]=i;persist();return go("train");
      case "gift":chair=i;cabin=seatRoom(s.furniture.indexOf(i));return go("train");
      case "finish":s.finish[chair]=(s.finish[chair]+1)%3;persist();return draw();
      case "chair":case "shift":{
        const idx=s.furniture.indexOf(chair);
        if(cmd==="chair"&&(chair===i||chair<0))chair=chair===i?-1:i;
        else{
          const j=cmd==="chair"?s.furniture.indexOf(i):(idx+i+count())%count();
          if(idx===j)return say("다음 도시에서 가구를 하나 더 모아 보세요.");
          [s.furniture[j],s.furniture[idx]]=[chair,s.furniture[j]];
          persist();play([494,587]);
        }
        if(chair>=0) cabin=seatRoom(s.furniture.indexOf(chair));
        draw();
        q(".r-stops .r-on")?.scrollIntoView({inline:"center",block:"nearest"});
        return;
      }
    }
  }
  return {open};
})();
