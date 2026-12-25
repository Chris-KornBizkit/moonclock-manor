"use strict";

// Positions are the feet of buildings relative to the original 1024 × 1536 valley.
// The last number is the junction that connects a new wing to the estate.
const manorView = (() => {
  const sites = [null,
    [512,814,247,0], [285,1009,161,1], [737,999,171,1],
    [313,676,155,1], [707,677,158,1], [381,1111,129,2],
    [649,1111,127,3], [624,554,118,5], [400,558,129,4],
    [313,451,114,9], [213,358,114,10], [343,325,115,10],
    [430,435,105,10], [549,397,109,13], [672,430,121,8],
    [783,367,116,15], [833,483,119,16], [743,543,107,17],
    [199,494,111,10], [512,574,145,9],
    [808,759,121,5], [937,815,120,21], [853,898,111,22],
    [944,967,114,23], [827,1083,126,3], [738,1200,122,7],
    [934,1125,114,25], [934,678,115,22], [829,612,109,28], [938,546,119,29],
    [198,758,126,4], [90,832,122,31], [174,921,118,32], [85,1000,116,33],
    [202,1091,121,2], [96,1151,116,35], [90,690,108,32], [192,620,111,37],
    [76,544,121,37], [89,401,126,39],
    [287,1192,125,6], [172,1254,117,41], [307,1324,125,42],
    [415,1238,115,41], [447,1373,123,43], [586,1385,119,45],
    [723,1338,123,46], [868,1260,127,26], [597,1231,117,26], [512,1160,153,6],
    [218,241,118,11], [353,202,110,51], [479,282,117,12],
    [589,294,107,53], [758,230,117,16], [892,318,119,16],
    [651,191,93,55], [123,279,94,51], [938,423,95,56], [510,181,140,52],
    // Mirror annex, eastern shipyard, midnight workshops and the southern gate.
    [-99,423,145,40], [-248,494,145,61], [-342,634,140,62],
    [-160,643,147,62], [-82,786,133,64], [-297,814,154,63],
    [-360,997,143,66], [-110,994,144,65], [-198,1135,154,68], [-217,358,161,61],
    [1135,801,148,21], [1312,852,153,71], [1376,1018,154,72],
    [1172,1018,145,71], [1267,1151,161,74], [1383,652,149,72],
    [1178,637,144,71], [1105,495,134,77], [1327,487,147,76], [1219,348,159,78],
    [224,26,134,51], [71,-110,144,81], [254,-170,147,82],
    [397,-43,139,81], [455,-228,153,83], [599,-50,136,84],
    [675,-195,151,85], [889,-151,147,87], [831,30,148,88], [525,74,144,60],
    [301,1519,151,43], [109,1553,147,91], [154,1723,155,92],
    [315,1787,158,93], [410,1630,135,91], [622,1630,135,46],
    [729,1519,151,47], [917,1553,147,97], [869,1723,155,98], [512,1816,215,95]
  ];
  const wings=[
    [61,-164,728,356,592],[71,1188,728,356,592],
    [81,512,-90,625,370],[91,512,1617,625,365]
  ];
  const firstRooms = [null,["parlor","hall","post","garden"],["tea","dock"],
    ["saloon","terrace","summit"],forestRooms,theatreRooms,tideRooms,deepRooms,skyRooms,snowRooms];
  const names = ["","시계 본관","호수 다실","별빛 언덕","달맞이 대온실","인형 대극장","별물결 항구","해저 관측소","하늘 정원","설원역"];
  const label = n => names[n] || atlasBook(n).label;
  const places = n => firstRooms[n] || atlasBook(n).stops.map((_,i)=>wingId(n,i));
  const clamp = (x,min,max) => Math.min(max, Math.max(min,x));

  // Build a read-only snapshot. Looking back never rewinds the actual save.
  function snapshot() {
    const end = Math.min(chapterIndex()+1,sites.length-1);
    const report = [null];
    const visited = new Set(state.complete);
    for(let n=1;n<=end;n++) {
      const {goals} = chapters[n-1];
      const count = goals.filter(k=>visited.has(k)).length;
      const finish=n>=10?atlasSave(n).decor[19]:0;
      report.push({count,total:goals.length,ratio:count/goals.length,finish});
    }
    const here = sites.findIndex((s,n)=>s&&n<=end&&places(n).includes(state.room));
    return {end,report,visited,here:here>0?here:end};
  }

  // A landscape is rebuilt only when its chapter changes. Panning only
  // projects this display list onto a screen-sized canvas.
  function landscape(book,year) {
    const objects=[],roads=[],beds=[],lots=[];
    const made = id => year>0 && book.visited.has(id);
    const plant = (id,x,y,w,n=0,flip=false) => objects.push({id,x,y,w,n,flip});
    const path = (x,y,u,v,width=13,bend=0) => roads.push([x,y,u,v,width,bend]);
    const wood = (x,y,w,s) => plant(s%6===1?71:69+s%2,x,y,w,0,s%3===0);
    const mature = n => year>=n && book.report[n].ratio===1;
    const built = n => year>=n && book.report[n].count>0;
    const door = made("door"), mail = made("shelf"), cups = made("ride");

    // A sheltered ring of trees, and orchards in the still-unclaimed plots.
    for(let i=0;i<33;i++){
      const y=161+36*i;
      wood(6+12*Math.sin(i),y,62+14*(i%3),i+2);
      wood(1016-13*Math.cos(i),y+5,64+12*(i%3),i+4);
    }
    // A curved tree line carries the valley across each new courtyard.
    for(const [start,mx,my,rx,ry] of wings){
      if(year<start)break;
      for(let i=0;i<44;i++){
        const t=Math.PI*i/22;
        const x=mx+(rx+13*Math.cos(i*7))*Math.cos(t);
        const y=my+(ry+10*Math.sin(i*5))*Math.sin(t);
        if(x>0&&x<1024&&y>0&&y<1480)continue;
        wood(x,y+20,84+10*(i%4),i+start);
      }
    }
    for(let n=2;n<sites.length;n++) {
      const [x,y,w,parent]=sites[n];
      if(n>60&&n>Math.ceil(year/10)*10)break;
      if(n>year) {
        const r=w*(.82+.05*(n%5));
        if(n%4!==2)wood(x+w*.36,y-w*.43,r*.85,n+4);
        wood(x-w*.22,y-w*.22,r,n*11);
        wood(x+w*.25,y-w*.08,r*.9,n*3);
        if(n%3!==1)wood(x-w*.21,y+4,r*.71,n+3);
        continue;
      }
      const {ratio}=book.report[n];
      const [u,v]=sites[parent];
      const j=parent===1;
      const tx=j?(x<512?389:635):u,ty=j?(y>814?923:773):v;
      path(x,y-4,tx,ty-4,n<=9?20:14,(n%2?1:-1)*(n<=9?18:10));
      lots.push([x,y,w,ratio]);
      const scale=.71+.29*ratio;
      if(ratio>.12) {
        plant(x<512?63:64,x+(x<512?1:-1)*w*.31,y-9,w*(.44+.19*ratio),n);
      }
      if(ratio>.37) wood(x-w*.42,y-6,w*.43,n+2);
      if(ratio>.58) wood(x+w*.43,y-5,w*.39,book.report[n].finish?1:4);
      // Each new sheet has ten buildings. The last two cells are scenery.
      const sprite=n<=60?n:73+12*Math.floor((n-61)/10)+(n-61)%10;
      if(ratio>0)plant(sprite,x,y,w*scale,n);
      if(!mature(n)) plant(72,x+(ratio>0?w*.28:0),y+5,w*(ratio>0?.48:.79),n);
      if(mature(n)) {
        beds.push([x,y,w,n]);
        if(n%5===0) plant(67,x+w*.37,y+9,w*.36,n);
      }
    }
    // Additional crossings close circuits instead of leaving disconnected rows.
    for(const [a,b] of [[8,9],[5,4],[6,7],[12,11],[14,15],[18,8],[19,4],[20,8],
      [23,3],[24,25],[26,25],[27,26],[29,17],[30,28],[33,2],[34,35],[38,31],[40,11],
      [44,45],[47,48],[48,27],[49,46],[50,7],[50,44],[50,49],[53,52],[54,55],[57,54],[60,57],
      [64,39],[65,32],[66,65],[68,67],[69,67],[69,36],[70,62],[72,76],[74,27],[74,73],
      [75,73],[77,76],[78,30],[79,78],[80,79],[80,59],[84,83],[86,87],[89,55],[90,84],
      [90,86],[95,94],[96,95],[97,96],[99,96],[100,96],[100,94],[100,99]]) {
      if(!built(a))continue;
      const [x,y]=sites[a],[u,v]=sites[b];
      path(x,y-5,u,v-5,12,12);
    }
    // The main house grows from the actual first chapter choices, even
    // when the player restored the mail room and rose garden in reverse order.
    if(!door){
      path(512,806,469,950,15,-28);
      path(469,950,530,1126,15,49);
      wood(521,662,126,2);
      wood(567,1011,133,1);
      wood(440,1020,90,0);
      wood(417,925,86,2);
    }else path(512,797,512,1063,34);
    // Galleries attach the towers to a common courtyard as each wing grows.
    for(const [n,id,x,y,w] of [[4,63,409,695,172],[5,64,615,695,172],
      [6,63,348,1059,144],[7,64,677,1059,144],[20,63,455,544,113],
      [20,64,570,544,113],[21,64,752,821,167],[31,63,272,821,167],
      [41,64,334,1166,122],[50,63,453,1131,120],[50,64,573,1131,120],
      [60,64,418,219,132],[60,63,610,219,132]]){
      if(mature(n)) plant(id,x,y,w,n);
    }
    if(door){
      for(const side of [-1,1]) {
        path(512,813,512+side*162,866,23,-9);
        path(512+side*162,866,512,1021,22,side*34);
        plant(side===-1?63:64,512+side*148,800,180,1);
        wood(512+side*205,811,97,1);
      }
      plant(68,512,1060,128,1);
      if(made("mail"))plant(67,512,942,110,1);
    }else{
      wood(383,826,130,2);wood(635,803,147,8);
      wood(323,727,126,3);wood(704,730,145,1);
      wood(452,731,129,7);wood(595,684,152,2);
    }
    plant(!made("seat")?61:door?1:62,512,814,door?247:made("seat")?188:158,1);
    if(made("duck"))wood(433,824,63,1);
    if(mail)plant(65,367,905,made("mail")?119:89,1);
    else wood(350,916,134,2);
    if(made("deck"))plant(cups?66:72,657,907,cups?128:86,1);
    else wood(667,902,130,1);
    if(cups){
      for(const s of [-1,1]){
        wood(512+s*96,1006,71,1);
        wood(512+s*76,866,53,1);
      }
    }
    if(year>=20)path(512,565,512,664,21);
    if(year>=50)path(512,1049,512,1162,29);
    if(year>=61)plant(64,-5,436,146);
    if(year>=71)plant(63,1038,812,144);
    if(year>=81)plant(63,225,150,120);
    if(year>=91)plant(119,308,1444,121);
    if(year>=100){
      plant(120,389,1805,117);plant(120,636,1805,117,0,true);
    }
    return {year,objects:objects.sort((a,b)=>a.y-b.y), roads,beds,lots,door};
  }

  function drawLand(ctx,land,art,box) {
    const {left,top,right,bottom}=box;
    const dot=(x,y,rx,ry,color)=>{
      ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    };
    const visible=(x,y,w)=>x+w>=left&&x-w<=right&&y+w>=top&&y-w<=bottom;
    for(const [start,x,y,rx,ry] of wings){
      if(land.year<start)break;
      if(!visible(x,y,Math.max(rx,ry)))continue;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      ctx.clip();
      ctx.drawImage(art.valley,x-rx-24,y-ry-24,rx*2+48,ry*2+48);
      ctx.restore();
    }
    ctx.drawImage(art.valley,0,0,1024,1536);
    ctx.lineCap="round";
    for(const [x,y,w,r] of land.lots) {
      if(!visible(x,y,w))continue;
      dot(x,y-w*.16,w*.54,w*.29,r===1?"#689030a3":"#ad824fad");
    }
    const paths=land.roads.filter(([x,y,u,v])=>Math.min(x,u)<right+60&&Math.max(x,u)>left-60&&Math.min(y,v)<bottom+60&&Math.max(y,v)>top-60);
    for(const [delta,color] of [[7,"#7e8e3b"],[4,"#f3df97"],[0,"#c38e55"],[-2,"#e9bf7b"]]) {
      ctx.strokeStyle=color;
      for(const [x,y,u,v,w,bend] of paths){
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.quadraticCurveTo((x+u)/2+bend,(y+v)/2-bend,u,v);
        ctx.lineWidth=w+delta;ctx.stroke();
      }
    }
    ctx.strokeStyle="#fff4bf66";
    ctx.setLineDash([2,7]);ctx.lineWidth=1.5;
    for(const [x,y,u,v,w,bend] of paths){
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2+bend,(y+v)/2-bend,u,v);ctx.stroke();
    }
    ctx.setLineDash([]);
    const rose=(x,y,r)=>{
      dot(x,y+2,r*1.12,r*.88,"#3e4b2088");
      dot(x,y,r,r*.91,"#427e38");dot(x-1,y-2,r*.88,r*.68,"#79ad2f");
      dot(x-2,y-4,r*.59,r*.28,"#c6da42");
      for(let i=0;i<3;i++){
        const dx=x+r*(i-1)*.53,dy=y+(i%2?-.5:.24)*r;
        dot(dx,dy,2.6,2.6,"#e63b64");dot(dx-.6,dy-1,1.7,1.5,"#ffc5a8");
      }
    };
    for(const [x,y,w,n] of land.beds){
      if(!visible(x,y,w))continue;
      for(const s of [-1,1])for(let j=0;j<4;j++)rose(x+s*(.34+.054*j)*w,y+(.035-.046*j)*w,7);
    }
    if(land.door){
      dot(512,816,48,20,"#c49355");
      dot(512,815,45,19,"#f0ca8f");
    }
    if(land.door)for(const s of [-1,1]){
      for(let i=0;i<12;i++){
        const a=Math.PI*(i+.8)/13;
        rose(512+s*(38+Math.sin(a)*59),935+Math.cos(a)*57,10);
      }
      for(let i=0;i<8;i++)rose(512+s*(66+i*11),1044-i*5,9);
    }
    for(const {id,x,y,w,flip} of land.objects){
      if(!visible(x,y,w))continue;
      const sheet=art["wing"+Math.floor((id-1)/12)];
      if(!sheet)continue;
      const cell=sheet.naturalWidth/4,k=(id-1)%12;
      if(id!==63&&id!==64){
        dot(x+w*.035,y-w*.085,w*.49,w*.121,"#25330d39");
        dot(x,y-w*.075,w*.42,w*.092,"#33200552");
      }
      ctx.save();
      ctx.translate(x,y);if(flip)ctx.scale(-1,1);
      ctx.drawImage(sheet,(k%4)*cell,Math.floor(k/4)*cell,cell,cell,-w/2,-w,w,w);
      ctx.restore();
    }
  }

  const symbols = {
    fit:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/><path d="m8 12 4-3 4 3v4H8z"/>',
    locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
    time:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7m8-10v5l3 2"/>',
    list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1"/>',
    out:'<path d="M5 12h14"/>',in:'<path d="M5 12h14M12 5v14"/>',
    back:'<path d="m14 5-7 7 7 7"/>',next:'<path d="m10 5 7 7-7 7"/>'
  };
  const glyph = key => symbols[key]?
    `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${symbols[key]}</svg>`:icon(key);
  const control = (key,name,label=false) => `<button data-v="${key}" aria-label="${name}" title="${name}">${glyph(key)}${label?name:""}</button>`;

  function open() {
    if(document.getElementById("panorama")) return;
    const book=snapshot(),view=document.createElement("dialog");
    view.id="panorama";
    view.setAttribute("aria-labelledby","vistaTitle");
    view.innerHTML=`<canvas tabindex="0" aria-label="저택 전경. 두 손가락으로 확대하거나 축소하고, 한 손가락으로 움직이세요. 방 목록에서도 이동할 수 있어요."></canvas>
      <div class="vista-vignette"></div>
      <div class="vista-heading"><img src="assets/ui/moon.webp" alt=""><div><b id="vistaTitle">${state.voy100?.welcome>=0?"시즌 1 완결":"달태엽 저택"}</b>
        <small>${book.report.slice(1).filter(r=>r.ratio===1).length} / ${sites.length-1}장 복원</small></div></div>
      ${control("close","전경 닫기")}
      <div class="vista-zoom">${control("in","확대")}${control("out","축소")}</div>
      <button class="vista-mark" data-v="select" hidden></button>
      <div class="vista-foot">
        <div class="vista-card" hidden></div>
        <div class="vista-past" hidden>
          <div><b></b><button data-v="today">현재로 돌아가기</button></div>
          <div class="vista-slider"><button data-v="play" aria-label="복원 과정 재생">▶</button><input aria-label="복원 기록" type="range" min="0" max="${book.end}" step="1" value="${book.end}"></div>
        </div>
        <p class="vista-tip" role="status">전경을 펼치고 있어요…</p>
        <div class="vista-menu">
          ${control("fit","전체",true)}${control("locate","내 위치",true)}
          ${control("time","복원 기록",true)}${control("list","방 목록",true)}
        </div>
      </div>`;
    const $v=sel=>view.querySelector(sel);
    const canvas=$v("canvas"),ctx=canvas.getContext("2d",{alpha:false});
    const card=$v(".vista-card"),tip=$v(".vista-tip"),pin=$v(".vista-mark");
    const history=$v(".vista-past"),slider=$v("input");
    let year=book.end,land=landscape(book,year),selected=0,art=null;
    let width,height,pixel,scale,min,max,cx=512,cy=747,frame=0,start,drag;
    const points=new Map();
    const wide=()=>width>=530&&height<=550;
    const centerHeight=()=>card.hidden||wide()?0:card.offsetHeight*.43;
    const detailZoom=n=>clamp(Math.max(scale,Math.min(height*.51,width*.47)/sites[n][2]),min,max);
    const extended=book.end>60;
    const left=extended?-462:7,right=book.end>70?1486:1017;
    const top=book.end>80?-411:45,bottom=book.end>90?1885:1415;
    const midX=(left+right)/2,midY=(top+bottom)/2;
    const fitScale=h=>Math.min(width/(right-left),h/(bottom-top));
    // Cap the drag raster at the original memory budget, including all four wings.
    const cacheRect=extended?[-600,-600,2224,2640]:[-64,-64,1152,1664];
    const preview=document.createElement("canvas");
    let cached=null;
    function draw() {
      frame=0;
      if(!art)return;
      const x0=width/2-cx*scale,y0=height/2-cy*scale;
      const h=1.05*(extended?Math.max(height+Math.abs(768-cy)*.028,(width+Math.abs(512-cx)*.07)/1.5):Math.max(height,width/1.5));
      ctx.setTransform(pixel,0,0,pixel,0,0);
      ctx.drawImage(art.horizon,(width-h*1.5)/2+(512-cx)*.035,(height-h)/2+(768-cy)*.014,1.5*h,h);
      ctx.setTransform(pixel*scale,0,0,pixel*scale,x0*pixel,y0*pixel);
      // Reuse one small raster during a drag. At rest draw the actual sprites
      // at device resolution, including the final frame of a pinch.
      if(points.size&&drag){
        if(cached!==land){
          const [x,y,w,h]=cacheRect,density=extended ? .57 : 1;
          preview.width=Math.ceil(w*density);preview.height=Math.ceil(h*density);
          const buffer=preview.getContext("2d");
          buffer.scale(preview.width/w,preview.height/h);
          buffer.translate(-x,-y);
          drawLand(buffer,land,art,{left:x,top:y,right:x+w,bottom:y+h});
          cached=land;
        }
        ctx.drawImage(preview,...cacheRect);
      }else{
        drawLand(ctx,land,art,{left:-x0/scale,top:-y0/scale,right:(width-x0)/scale,bottom:(height-y0)/scale});
      }
      const n=selected||book.here,[x,y,w]=sites[n];
      const px=x0+x*scale,py=y0+(y-w*.79)*scale;
      pin.hidden=(extended&&!selected&&scale<.48)||!history.hidden||px<43||px>width-43||py<97||py>height-$v(".vista-foot").offsetHeight;
      if(!pin.hidden){
        pin.style.left=px+"px";pin.style.top=py+"px";
        const name=(selected?"": "● ")+label(n);
        if(pin.textContent!==name)pin.textContent=name;
      }
      $v('[data-v="out"]').disabled=scale<=min+.001;
      $v('[data-v="in"]').disabled=scale>=max-.001;
    }
    function paint(){
      if(!frame)frame=requestAnimationFrame(draw);
    }
    function position(x,y,z){
      scale=clamp(z,min,max);
      const padX=Math.max(0,(right-left)/2+7-width*.34/scale)+(wide()&&!card.hidden?width*.24/scale:0);
      const padY=Math.max(0,(bottom-top)/2+83-(height*.30-(card.hidden?0:card.offsetHeight*.4))/scale);
      cx=clamp(x,midX-padX,midX+padX);
      const center=extended?midY:768;
      cy=clamp(y,center-padY,center+padY);
      paint();
    }
    function focus(n,z) {
      const [x,y,w]=sites[n];
      position(x+(wide()&&!card.hidden?width*.235/z:0),y-w*.43+centerHeight()/z,z);
    }
    function fit(){
      const extra=history.hidden?0:history.offsetHeight+6;
      const space=Math.max(150,height-160-extra);
      min=fitScale(space);
      position(midX,midY+(13+extra*.5)/min,min);
    }
    function measure(){
      const bounds=canvas.getBoundingClientRect();
      width=bounds.width;height=bounds.height;
      if(!width||!height)return;
      const relative=scale/min;
      pixel=Math.min(devicePixelRatio||1,2,Math.sqrt(1700000/(width*height)));
      canvas.width=Math.round(width*pixel);canvas.height=Math.round(height*pixel);
      ctx.imageSmoothingEnabled=true;
      min=fitScale(Math.max(150,height-160));
      max=Math.max(min*4,Math.min(3.2,width/175));
      if(!relative){
        if(book.end<=9)focus(book.here,min*(book.end===1?2.35:1.54));
        else if(width>height*1.2&&!extended)position(512,750,min*1.62);
        else fit();
      }else if(selected)focus(selected,detailZoom(selected));
      else if(relative<=1.001)fit();
      else position(cx,cy,min*relative);
    }
    function hideCard() {
      card.hidden=true;selected=0;
      tip.hidden=!history.hidden;
      paint();
    }
    function details(n){
      if(!history.hidden||n>book.end||n<1)return;
      const {count,total}=book.report[n],title=chapters[n-1].title;
      const options=places(n).map(id=>`<button data-room="${id}" ${canVisit(id)?"":"disabled"}>${!canVisit(id)?icon("lock"):id===state.room?"● ":""}${rooms[id]}</button>`).join("");
      selected=n;
      card.innerHTML=`<div class="vista-row">${control("back","이전 구역")}
        <b>${n}장 · ${title}</b>${control("next","다음 구역")}</div>
        <div class="vista-meter"><i><em style="width:${100*count/total}%"></em></i>${count} / ${total}${count===total?" 복원 완료":""}</div>
        <div class="vista-rooms">${options}</div>`;
      $v('[data-v="back"]').disabled=n===1;
      $v('[data-v="next"]').disabled=n===book.end;
      card.hidden=false;tip.hidden=true;
      focus(n,detailZoom(n));
    }
    function rewind(value){
      year=value;land=landscape(book,year);
      slider.value=year;
      const when=year===0?"처음 도착한 날":year===book.end?"현재 · "+year+"장":year+"장 · "+label(year);
      $v(".vista-past b").textContent=when;
      slider.setAttribute("aria-valuetext",when);
      paint();
    }

    function leaveHistory() {
      pause();
      const wasFit=!history.hidden&&scale<=min+.001;
      history.hidden=true;
      min=fitScale(Math.max(150,height-160));
      if(wasFit||scale<min)fit();
      if(year!==book.end)rewind(book.end);
      $v('[data-v="time"]').setAttribute("aria-pressed","false");
      tip.hidden=!card.hidden;
      paint();
    }
    function tap(x,y){
      if(!history.hidden)return;
      const X=cx+(x-width/2)/scale,Y=cy+(y-height/2)/scale;
      let match=0,best=1;
      for(const {x,y,w,n} of land.objects) {
        if(!n)continue;
        const d=Math.hypot((X-x)/Math.max(w*.52,20/scale),(Y-y+w*.42)/Math.max(w*.5,20/scale));
        if(d<best){match=n;best=d}
      }
      if(match)details(match);else hideCard();
    }
    function point(){
      const [a,b=a]=points.values();
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.hypot(b.x-a.x,b.y-a.y)||1};
    }
    const anchor=p=>({...p,cx,cy,scale});
    function transform(base,p,z){
      z=clamp(z,min,max);
      position(base.cx+(base.x-width/2)/base.scale-(p.x-width/2)/z,
        base.cy+(base.y-height/2)/base.scale-(p.y-height/2)/z,z);
    }
    canvas.onpointerdown=e=>{
      if(!art||e.button!==0||points.size>=2)return;
      if(!points.size)drag=false;
      else drag=true;
      points.set(e.pointerId,{x:e.clientX,y:e.clientY});
      canvas.setPointerCapture(e.pointerId);
      start=anchor(point());
    };
    canvas.onpointermove=e=>{
      if(!points.has(e.pointerId))return;
      points.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const p=point();
      if(!drag&&Math.hypot(p.x-start.x,p.y-start.y)<6)return;
      drag=true;
      transform(start,p,start.scale*p.gap/start.gap);
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
      if(!points.delete(e.pointerId))return;
      if(points.size)start=anchor(point());
      else paint();
    };
    // Let the browser finish the tap before inserting the room buttons.
    // Otherwise a mobile compatibility click can land on a just-opened room.
    canvas.onclick=e=>{
      if(art&&!drag&&!points.size)tap(e.clientX,e.clientY);
    };
    canvas.onwheel=e=>{
      e.preventDefault();
      const p={x:e.clientX,y:e.clientY};
      transform(anchor(p),p,scale*Math.exp(-clamp(e.deltaY*(e.deltaMode?32:1),-120,120)*(e.ctrlKey ? .008 : .002)));
    };
    canvas.onkeydown=e=>{
      const [x,y]=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[e.key]||[];
      if(x!=null){e.preventDefault();position(cx+x*70/scale,cy+y*70/scale,scale)}
      if(["+","=","-"].includes(e.key))position(cx,cy,scale*(e.key==="-" ? .75 : 1.333));
      if(e.key==="Enter")tap(width/2,height/2);
    };
    const replay=$v('[data-v="play"]');
    let timer;
    function pause(){
      clearInterval(timer);timer=null;
      replay.textContent="▶";
      replay.setAttribute("aria-label","복원 과정 재생");
    }
    function playHistory(){
      if(timer)return pause();
      if(year===book.end)rewind(0);
      replay.textContent="Ⅱ";
      replay.setAttribute("aria-label","재생 일시 정지");
      timer=setInterval(()=>{
        rewind(year+1);
        if(year===book.end)pause();
      },book.end<=10?920:460);
    }
    slider.oninput=()=>{pause();rewind(+slider.value)};

    function close(){
      pause();cancelAnimationFrame(frame);
      observer.disconnect();
      view.close();view.remove();
      canvas.width=canvas.height=preview.width=preview.height=1;
      art=null;
    }
    view.oncancel=e=>{e.preventDefault();close()};
    view.onclick=e=>{
      e.stopPropagation();
      const button=e.target.closest("button");
      if(!button||button.disabled)return;
      const {v,room}=button.dataset;
      if(room&&canVisit(room)&&places(selected).includes(room)){
        close();run("go-"+room);return;
      }
      switch(v){
        case "close":return close();
        case "list":close();return mapDialog();
        case "fit":hideCard();return fit();
        case "locate":leaveHistory();return details(book.here);
        case "select":return details(selected||book.here);
        case "back":return details(selected-1);
        case "next":return details(selected+1);
        case "out":case "in":return position(cx,cy,scale*(v==="in"?1.4:1/1.4));
        case "play":return playHistory();
        case "time":
          if(!history.hidden)return leaveHistory();
          hideCard();tip.hidden=true;history.hidden=false;
          button.setAttribute("aria-pressed","true");
          rewind(book.end);fit();return;
        case "today":return leaveHistory();
        case "retry":return load();
      }
    };

    async function load(){
      const sheets=["horizon","valley","wing5"];
      for(let i=0;i<Math.ceil(Math.min(60,book.end)/12);i++)sheets.push("wing"+i);
      for(let i=0;i<Math.ceil((book.end-60)/10);i++)sheets.push("wing"+(6+i));
      tip.textContent="전경을 펼치고 있어요…";
      try{
        const images=await Promise.all(sheets.map(async key=>{
          const image=new Image();
          image.src="assets/vista/"+key+".webp";
          await image.decode();
          return [key,image];
        }));
        if(!view.open)return;
        art=Object.fromEntries(images);
        tip.textContent="두 손가락으로 확대하고 건물을 눌러 보세요";
        tip.classList.add("vista-fade");
        paint();
      }catch{
        if(view.open){
          leaveHistory();hideCard();
          tip.innerHTML='그림을 불러오지 못했어요. <button data-v="retry">다시 시도</button>';
        }
      }
    }
    document.body.append(view);
    view.showModal();
    const observer=new ResizeObserver(()=>{points.clear();measure()});
    measure();observer.observe(canvas);
    load();
  }
  return {open};
})();
