"use strict";

// All coordinates are small integers. Replaying taps reconstructs the board,
// including intermediate selections, without putting assets in a save.
const challenges=makePuzzles(({many,range,same,mod,toggle,row,col,near,img,cell,grid,stat,tag,strip,on,adjust,sequence,orbit})=>{
 const lines=(a,fn)=>a.map(fn).join("");
 const sum=a=>a.reduce((x,y)=>x+y,0);
 const location=i=>(row(i)+1)+"행 "+(col(i)+1)+"열";
 const arrow=["↑","→","↓","←"],step=[-4,1,4,-1];
 const controls=labels=>strip(labels,(t,i)=>cell(i,t,t));
 const icon=(id,caption)=>img(id)+tag(caption);
 const space=(html,cls="")=>'<div class="place '+cls+'">'+html+'</div>';
 const scene=html=>'<div class="vista">'+html+'</div>';
 const matrix=(n,fn)=>grid(n,many(n*n,fn),"matrix");
 const light=(a,j)=>a.includes(j)?"lit":"";
 const bit=(m,i)=>(m>>i)&1;
 const insert=(a,i,v)=>a.map((x,j)=>i===j?v:x);
 const valid=(p,q)=>q>=0&&q<16&&near(p,q);
 const cutout=m=>'<span class="cut">'+many(9,j=>'<i class="'+on(bit(m,j))+'"></i>')+'</span>';
 const puzzles={
  panes(){
    const pieces=[69,17,168,322,260,10],target=17|168|322;
    const mask=s=>s.reduce((m,i)=>m|pieces[i],0);
    return {initial:[],count:6,desc:"열쇠 세 장의 금빛 구멍을 겹쳐 왼쪽 무늬를 만들어요. 같은 곳을 두 번 뚫을 순 없어요. 다시 누르면 빼요.",
      move:(s,i)=>s.includes(i)||s.length<3&&!(mask(s)&pieces[i])?toggle(s,i):null,
      wrong:"겹친 구멍이 있거나 세 장이 찼어요. 다른 열쇠를 빼 보세요.",
      done:s=>s.length===3&&mask(s)===target,
      view:s=>scene(cutout(target)+" ← "+cutout(mask(s)))+grid(3,lines(pieces,(m,i)=>cell(i,cutout(m)+tag((i+1)+"번"),(i+1)+"번 열쇠",light(s,i))))};
  },
  nectar(){
    const jumps=[2,1,2,3,1,2,1,1,1,1,1,2,1,3,1,0],blooms=[2,9];
    const ok=(s,i)=>{
      const p=s.at(-1);
      return !s.includes(i)&&(row(i)===row(p)||col(i)===col(p))&&Math.abs(row(i)-row(p))+Math.abs(col(i)-col(p))===jumps[p]&&
        (i!==15||blooms.every(j=>s.includes(j)));
    };
    return {initial:[0],count:16,desc:"나비가 있는 칸의 숫자만큼 직선으로 날아요. 두 꽃을 들렀다가 오른쪽 아래 액자로 가요. 지나온 잎에는 앉을 수 없어요.",
      move:(s,i)=>ok(s,i)?[...s,i]:null,done:s=>s.at(-1)===15,
      view:s=>stat("꿀 "+blooms.filter(j=>s.includes(j)).length+" / 2","이번 비행 "+jumps[s.at(-1)]+"칸")+
        matrix(4,i=>cell(i,(i===s.at(-1)?img("craft216"):i===15?img("relic180"):blooms.includes(i)?img("craft241"):"")+tag(jumps[i]||"도착"),location(i),light(s,i)+(ok(s,i)?" possible":""),s.includes(i)))};
  },
  pedal(b){
    const gates=b?[5,8,14]:[4,9,14];
    return {initial:[0,0,0],count:3,desc:"일곱 번 안에 금빛 꽃 세 곳에 차례로 멈춰요. 같은 기어를 연달아 쓰면 날개가 접혀요.",
      move:([x,last,t],i)=>{
        const y=x+i+1;
        return t<7&&last!==i+1&&y<=gates.find(k=>k>x)?[y,i+1,t+1]:null;
      },done:s=>s[0]===14,wrong:"꽃을 지나쳤거나 같은 기어예요. 막히면 한 수 되돌려요.",
      view:([x,last,t])=>stat("페달 "+t+" / 7","직전 기어 "+(last||"–"))+
        grid(5,many(15,j=>{const i=j>=5&&j<10?14-j:j;return space((i===x?img("ride21"):gates.includes(i)?img("craft241"):"")+tag(i),i===x?"here":gates.includes(i)?"gold":i<x?"past":"")}),"trail")+
        controls(["1칸","2칸","3칸"])};
  },
  wash(){
    const walls=[7,8,11],open=(a,b)=>valid(a,b)&&!walls.includes(b);
    return {initial:[14,9],count:4,desc:"화살표로 모니를 움직여 빨래 바구니를 오른쪽 위 물방울까지 밀어요. 바구니를 당길 순 없어요.",
      move:([p,c],i)=>{
        const d=step[i],next=p+d;
        if(!open(p,next)||next===c&&!open(c,c+d))return null;
        return [next,c===next?c+d:c];
      },done:s=>s[1]===3,
      view:([p,c])=>matrix(4,i=>space(i===p?img("guest22"):i===c?img("inncart"):i===3?img("craft261"):walls.includes(i)?img("craft222"):"·",i===3?"gold":walls.includes(i)?"stone":""))+controls(arrow)};
  },
  dye(){
    const inks=["빨강","노랑","파랑"],names=["흰색",...["빨강","노랑","주황","파랑","보라","초록","검정"]];
    const stains=[5,3,6,7];
    return {initial:[0,0],count:4,desc:"원색을 섞어 수건의 얼룩과 같은 색을 만든 뒤 찍어요. 빨강과 파랑은 보라, 세 색을 다 쓰면 검정이에요.",
      move:([j,m],i)=>i<3?[j,m^(1<<i)]:m===stains[j]?[j+1,0]:null,done:s=>s[0]===4,
      wrong:"지금 물감과 얼룩의 색이 달라요. 물감을 다시 누르면 뺄 수 있어요.",
      view:([j,m])=>stat("수건에 쓴 주소","도착하면".slice(0,j))+
        grid(4,lines(stains,(v,k)=>space(k<j?"도착하면"[k]:names[v],k===j?"here hue"+v:"hue"+v)))+
        scene(img("craft223")+'<b class="paint hue'+m+'">'+names[m]+'</b>')+
        strip([...inks,"찍기"],(l,i)=>cell(i,l,l,on(bit(m,i))))};
  },
  bubbles(b){
    return {initial:b?[4,2,1,1,2,2,4]:[2,1,1,2,2,4,2,2],count:8,
      desc:"숫자가 같은 이웃한 거품 두 개를 합쳐 16을 만들어요. 왼쪽 거품을 누르세요. 줄 끝은 다음 줄 첫 칸으로 이어져요.",
      move:(s,i)=>s[i]&&s[i]===s[i+1]?[...s.slice(0,i),2*s[i],...s.slice(i+2)]:null,done:s=>s.length===1,
      view:s=>scene(img("ride22")+tag("배 크기 "+Math.max(...s)+" / 16"))+grid(4,lines(s,(x,i)=>
        cell(i,'<b class="orb" style="--d:'+(30+Math.log2(x)*6)+'px">'+x+'</b>'+tag((i+1)+"번"),(i+1)+"번 거품","foam",x!==s[i+1])))};
  },
  trill(){
    const song=[2,0,3,1,1,2],labels=["도","미","솔","라"];
    const g=sequence([...song].reverse(),"‘새소리 듣기’를 누르고 맨 마지막 음부터 거꾸로 불어요. 소리가 꺼져 있어도 깃털이 빛나요.",s=>
      scene(img("craft235")+'<b>'+range(6).map(i=>labels[s[i]]||"·").join(" ")+'</b>')+
      strip(labels,(t,i)=>cell(i,icon("craft23"+(i+1),t),t))+
      '<button class="small listen" data-act="listen">▷ 새소리 듣기</button>',4,"끝에서부터 한 음씩 거슬러 가요.");
    g.song=song;g.afterSong="맨 마지막 음부터 거꾸로 눌러요.";return g;
  },
  perch(){
    return {initial:[1,1,0,2,2],count:5,desc:"두 새 가족의 자리를 맞바꿔요. 화살표 방향으로 한 칸 가거나 다른 색 새 한 마리를 뛰어넘을 수 있어요.",
      move:(s,i)=>{
        const d=s.indexOf(0)-i,v=s[i];
        if(!v||Math.sign(d)!==(v===1?1:-1)||Math.abs(d)>2||Math.abs(d)===2&&s[i+d/2]===v)return null;
        return insert(insert(s,i,0),i+d,v);
      },done:s=>same(s,[2,2,0,1,1]),
      view:s=>scene(img("relic231"))+stat("← 파랑 둥지","노랑 둥지 →")+grid(5,lines(s,(v,i)=>cell(i,v?icon(v===1?"canary":"craft235",v===1?"→":"←"):"·",(i+1)+"번째 새",on(v===1),!v)))};
  },
  glide(b){
    const walls=b?[[0,1],[2,4],[3,4],[0,1,2],[1,4],[0,2],[0,1,3,4]]:[[3,4],[1,2],[0,2],[0,1,3],[1,2],[0,4],[0,1,3,4]];
    return {initial:[0,2],count:3,desc:"한 층씩 내려가요. 종을 건드리지 말고 마지막 층 가운데 둥지에 닿으세요.",
      move:([y,x],i)=>{const j=x+i-1;return j>=0&&j<5&&!walls[y].includes(j)?[y+1,j]:null},
      done:s=>s[0]===7,
      view:([y,x])=>grid(5,many(40,i=>{const r=Math.floor(i/5),j=i%5;
        return space(y===r&&x===j?img("ride23"):walls[r-1]?.includes(j)?img("bell7"):r===7?"◎":"·",r===y?"lane":r<y?"past":"")}),"fall")+
        controls(["↙ 왼쪽","↓ 그대로","↘ 오른쪽"])};
  },
  orchard(){
    const goal=[1,2,3,4,3,4,1,2,2,1,4,3,4,3,2,1],gaps=[0,3,5,6,9,11,12,14];
    return {initial:goal.map((v,i)=>gaps.includes(i)?0:v),count:16,desc:"빈 가지를 누르면 1~4월이 바뀌어요. 가로줄과 세로줄에 각 달이 한 번씩만 오도록 열매를 달아요.",
      move:(s,i)=>gaps.includes(i)?insert(s,i,s[i]%4+1):null,
      done:s=>range(4).every(j=>[s.slice(4*j,4*j+4),range(4).map(i=>s[i*4+j])].every(a=>!a.includes(0)&&new Set(a).size===4)),
      hint:s=>gaps.find(i=>s[i]!==goal[i]),
      view:s=>matrix(4,i=>cell(i,s[i]?icon("craft24"+s[i],s[i]+"월"):"+",location(i),on(!gaps.includes(i)),!gaps.includes(i)))};
  },
  kettle(){
    const fruit=[2,5,1,6,4,3];
    const totals=s=>range(3).map(j=>sum(s.map((v,i)=>v===j?fruit[i]:0)));
    return {initial:Array(6).fill(-1),count:6,desc:"과일을 누를 때마다 바구니에서 1, 2, 3번 병으로 옮겨요. 세 병의 단맛을 모두 7로 맞춰요.",
      move:(s,i)=>insert(s,i,s[i]===2?-1:s[i]+1),
      done:s=>totals(s).every(x=>x===7),
      hint:s=>s.findIndex((v,i)=>v!==Math.floor(i/2)),
      view:s=>grid(3,lines(totals(s),(v,i)=>space(icon("craft244",(i+1)+"번 · "+v+"/7"),v===7?"gold":"")))+
        grid(3,lines(fruit,(v,i)=>cell(i,'<b>+'+v+'</b>'+tag(s[i]<0?"바구니":(s[i]+1)+"번 병"),"단맛 "+v,s[i]<0?"":"jar"+s[i])),"strip")};
  },
  local(b){
    const names=["과수원","꽃길","바다","옛 역","등대","터널","항구"];
    const tracks=[[1,3],[2,4],[3,5,6],[1,5],[2,5],[4,6],[]];
    const stop=b?4:3;
    return {initial:[0],count:7,desc:"화살표를 따라 "+names[stop]+"을 포함한 일곱 역을 한 번씩 거쳐 항구로 가요. 위에 표시된 두 역의 순서를 지켜요.",
      move:(s,i)=>tracks[s.at(-1)].includes(i)&&!s.includes(i)&&(i||!s.length)&&
        (i!==6||s.length===6)&&(b?i!==3||s.includes(2):i!==2||s.includes(3))?[...s,i]:null,
      done:s=>s.at(-1)===6,
      view:s=>stat("승차권 "+s.length+" / 7",b?"바다 → 옛 역 순서":"옛 역 → 바다 순서")+
        grid(2,lines(names,(t,i)=>cell(i,"<b>"+t+"</b>"+tag(tracks[i].map(j=>"→"+names[j]).join(" ")||"종점"),t,
          light(s,i)+(tracks[s.at(-1)].includes(i)?" possible":""),s.includes(i)))+space(img("ride24"),"train"),"stations")};
  },
  trim(){
    const cords=["♥◆","✧●","♣♥","●♣","◆✧","✧☾"];
    return {initial:[],count:6,desc:"왼쪽 ✧에서 오른쪽 ☾까지 끈을 이어요. 조각을 뒤집지 않고 오른쪽 무늬와 다음 왼쪽 무늬가 같도록 모두 사용해요.",
      move:(s,i)=>!s.includes(i)&&cords[i][0]===(cords[s.at(-1)]?.[1]||"✧")?[...s,i]:null,done:s=>s.length===6,
      view:s=>scene("<b>✧"+s.map(i=>" ─ "+cords[i][1]).join("")+"</b>")+grid(2,lines(cords,(t,i)=>cell(i,t[0]+" 〰 "+t[1],t,light(s,i),s.includes(i))),"lacework")};
  },
  pocket(){
    const sizes=[3,2,4,1,2],limit=[5,4,3],tools=["chisels","spool8","craft254","brass2","craft251"];
    const used=s=>limit.map((_,i)=>sum(s.map((k,j)=>k===i?sizes[j]:0)));
    return {initial:[],count:3,desc:"위에 보이는 도구를 하나씩 넣을 주머니를 눌러요. 빈칸 없이 다섯 개가 모두 들어가야 해요.",
      move:(s,i)=>used(s)[i]+sizes[s.length]<=limit[i]?[...s,i]:null,done:s=>s.length===5,
      view:s=>stat("다음 도구 · "+sizes[s.length]+"칸","남은 도구 "+(5-s.length))+
        grid(5,lines(tools,(id,i)=>space(icon(id,sizes[i]),i<s.length?"past":i===s.length?"here":"")))+
        strip(limit,(n,i)=>cell(i,'<div class="pouch">'+many(n,j=>'<i class="'+on(j<used(s)[i])+'"></i>')+'</div>'+tag(used(s)[i]+" / "+n),"주머니 "+(i+1)))};
  },
  trapeze(b){
    const target=b?[1,6]:[1,5],moves=b?[[1,1],[-1,1],[1,-2]]:[[1,-1],[2,1],[-1,2]];
    return {initial:[2,1],count:3,desc:"두 그네가 함께 움직여요. 줄을 당겨 두 무용화를 각자 금빛 고리에 넣어요. 막대 끝을 넘을 수 없어요.",
      move:(s,i)=>{const t=s.map((v,j)=>v+moves[i][j]);return t.every(v=>v>=0&&v<=6)?t:null},done:s=>same(s,target),
      view:s=>lines(s,(v,j)=>grid(7,many(7,k=>space(v===k?img(j?"craft254":"craft252"):"·",k===target[j]?"gold":"")),"swings"))+
        strip(moves,(m,i)=>{const label=m.map(v=>(v<0?"←":"→")+Math.abs(v)).join(" / ");return cell(i,label,"위아래 "+label)})};
  },
  pipes(){
    const turns=[1,2,1,2,2,3,0,2,3],free=[0,1,3,5,7];
    const links=s=>{
      let p=0,entry=3;const wet=[];
      while(!wet.includes(p)){
        const elbows=p===8?[1,3]:[s[p],(s[p]+1)%4];
        if(!elbows.includes(entry))break;
        wet.push(p);
        const dir=elbows.find(d=>d!==entry);
        if(p===8&&dir===1)return [...wet,9];
        if(dir===1&&p%3===2||dir===3&&p%3===0)break;
        p+=[-3,1,3,-1][dir];
        if(p<0||p>8)break;
        entry=(dir+2)%4;
      }
      return wet;
    };
    return {initial:turns,count:9,desc:"왼쪽 위로 들어온 빗물이 오른쪽 아래로 나가게 구리관을 돌려요. 못이 박힌 관은 움직이지 않아요.",
      move:(s,i)=>free.includes(i)?adjust(s,i,1,4):null,done:s=>links(s).includes(9),
      view:s=>stat("입구 ↘","출구 ↘")+grid(3,lines(s,(v,i)=>cell(i,'<svg viewBox="0 0 60 60" style="transform:rotate('+v*90+'deg)"><path d="'+(i===8?"M30 0V60":"M30 0V14Q30 30 46 30H60")+'" stroke="'+(links(s).includes(i)?"#8ffaff":"#eca861")+'" fill="none" stroke-width="11"/></svg>',(i+1)+"번 관",free.includes(i)?"":"bolt",!free.includes(i))),"plumbing")};
  },
  waves(b){
    const notes=[[1,0,2,1,0],[0,2,1,0,1],[2,1,0,2,0],[1,0,1,0,2],[0,1,2,1,1]];
    const tune=s=>range(5).map(j=>sum(s.map(i=>notes[i][j])));
    const target=tune(b?[0,3,4]:[1,2,3]);
    const bars=a=>'<span class="wavebar">'+lines(a,v=>'<i style="--v:'+v+'"></i>')+'</span>';
    return {initial:[],count:5,desc:"관 세 개를 골라 아래 파도의 높이를 위 악보와 똑같이 만들어요. 같은 자리의 높이가 더해져요.",
      move:(s,i)=>s.length<3||s.includes(i)?toggle(s,i):null,done:s=>same(tune(s),target)&&s.length===3,
      view:s=>stat("악보",target.join("　"))+bars(target)+stat("합주",tune(s).join("　"))+bars(tune(s))+
        strip(notes,(a,i)=>cell(i,bars(a)+tag((i+1)+"번"),(i+1)+"번 관 "+a.join(" "),light(s,i)))};
  },
  leap(b){
    const start=b?[3,4,5,7,8]:[0,1,3,4,5],goal=b?6:2;
    return {initial:[...start,-1],count:9,desc:"개구리와 착지할 빈 잎을 차례로 눌러 상하좌우로 한 마리를 뛰어넘어요. 건너뛴 친구는 퇴장해요. 마지막은 금빛 잎에 남겨요.",
      move:(s,i)=>{
        const frogs=s.slice(0,-1),from=s.at(-1),mid=(i+from)/2;
        if(frogs.includes(i))return [...frogs,i===from?-1:i];
        if(from<0||!frogs.includes(mid)||!(Math.abs(i-from)===6||Math.abs(i-from)===2&&Math.floor(i/3)===Math.floor(from/3)))return null;
        return [...frogs.filter(k=>k!==from&&k!==mid),i,-1];
      },done:s=>s.length===2&&s[0]===goal,
      view:s=>grid(3,many(9,i=>cell(i,s.slice(0,-1).includes(i)?img("ride26"):img("lily"),(i+1)+"번 연잎",on(i===goal)+(s.at(-1)===i?" here":""))),"pond")};
  },
  drift(){
    const sky=[1,3,4,6,7,8,11,13,14],now=[0,1,3,5,6,7,8,10,14];
    const moved=now.filter(i=>!sky.includes(i));
    return {initial:[],count:16,desc:"각 칸의 위쪽은 어제, 아래쪽은 오늘 밤이에요. 어제는 없던 빛이 오늘 생긴 세 칸만 골라요.",
      move:(s,i)=>toggle(s,i),done:s=>same(s,moved),
      hint:s=>s.find(i=>!moved.includes(i))??moved.find(i=>!s.includes(i)),
      view:s=>stat("어제 ↑　오늘 ↓","새 별 "+s.length+" / 3")+matrix(4,i=>cell(i,
        '<span class="dualsky">'+(sky.includes(i)?"✦":"·")+'</span>'+(now.includes(i)?"✧":"·"),location(i),light(s,i)))};
  },
  film(){
    const art=["craft271","craft272","craft273","craft274","craft275"];
    return {initial:[3,1,4,0,2],count:3,desc:"필름을 1번부터 5번까지 이어요. 화살표를 누르면 그 번호부터 세 컷이 한 자리씩 왼쪽으로 돌아요.",
      move:(s,i)=>[...s.slice(0,i),s[i+1],s[i+2],s[i],...s.slice(i+3)],done:s=>s.every((v,i)=>v===i),
      view:s=>scene(img("relic270"))+grid(5,lines(s,(v,i)=>space(icon(art[v],v+1),v===i?"gold":"")),"filmstrip")+
        controls(["↺ 1~3","↺ 2~4","↺ 3~5"])};
  },
  burn(b){
    const end=b?16:13;
    return {initial:[0,0,0],count:3,desc:"먼저 속도를 바꾸고 그만큼 날아요. 속도는 0~4 사이, 여덟 번 안에 별에 도착한 뒤 속도를 0으로 낮춰요.",
      move:([p,v,t],i)=>{const speed=v+i-1;return speed>=0&&speed<=4&&p+speed<=end&&t<8?[p+speed,speed,t+1]:null},
      done:([p,v])=>p===end&&!v,wrong:"속도나 남은 거리를 확인해요. 목표에 닿을 때 속도 1이면 한 번 더 감속할 수 있어요.",
      view:([p,v,t])=>stat("추진 "+t+" / 8","속도 "+v+"　남은 거리 "+(end-p))+
        '<div class="galaxy">'+many(end+1,i=>orbit(i,end+2,40,i===p?img("ride27"):i===end?"✦":'<i>'+i+'</i>'))+'<b>'+p+' / '+end+'</b></div>'+
        controls(["감속 −1","그대로","가속 +1"])};
  },
  gears(){
    const periods=[3,4,5],target=[2,1,3];
    return {initial:[0,0,0],count:3,desc:"세 톱니가 3, 4, 5칸마다 한 바퀴 돌아요. 한 번에 모두 같은 칸 수만큼 감아 세 개의 화살표를 별에 맞춰요.",
      move:(s,i)=>s.map((x,k)=>(x+[1,4,7][i])%periods[k]),done:s=>same(s,target),
      view:s=>grid(3,lines(s,(x,k)=>'<div class="cog">'+img("hub6")+orbit(x,periods[k],29,"▲")+orbit(target[k],periods[k],47,"★")+'</div>'))+
        grid(3,lines(s,(v,i)=>space(v+" → "+target[i],v===target[i]?"gold":"")))+controls(["1칸","4칸","7칸"])};
  },
  tower(){
    const pairs=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]];
    return {initial:[0,0,0],count:6,desc:"세 층을 오른쪽 빈터로 옮겨요. 맨 위층만 옮길 수 있고 작은 층 위에 더 큰 층은 얹을 수 없어요.",
      move:(s,i)=>{
        const [from,to]=pairs[i],k=s.indexOf(from),j=s.indexOf(to);
        return k>=0&&(j<0||j>k)?insert(s,k,to):null;
      },done:s=>s.every(x=>x===2),
      view:s=>grid(3,many(3,i=>'<div class="blockhouse">'+lines(s,(x,j)=>x===i?'<i style="width:'+(50+23*j)+'%">'+(3-j)+'층</i>':"")+'<b>'+(i+1)+'</b></div>'))+
        grid(3,lines(pairs,([a,b],i)=>cell(i,(a+1)+" → "+(b+1),(a+1)+"에서 "+(b+1)+"로")),"strip")};
  },
  finish(b){
    const speed=b?[[1,2,0],[0,1,2],[2,0,1]]:[[2,1,0],[0,2,1],[1,0,2]],end=9;
    speed.push([1,1,1]);
    return {initial:b?[1,5,3]:[4,3,2],count:4,desc:"세 경주차의 속도를 맞춰요. 버튼의 숫자는 위에서부터 전진할 거리예요. 9칸을 넘지 말고 세 차 모두 마지막 수에 함께 도착해요.",
      move:(s,i)=>{
        const next=s.map((v,j)=>v+speed[i][j]);
        return next.every(v=>v<end)||next.every(v=>v===end)?next:null;
      },done:s=>s.every(v=>v===end),
      view:s=>stat("동시 결승선","목표 9칸")+lines(s,(v,i)=>'<div class="racelane"><b>'+v+'</b><span style="left:'+v*10+'%">'+img(["craft285","craft286","ride28"][i])+'</span></div>')+
        grid(2,lines(speed,(a,i)=>cell(i,a.join(" · "),a.join("칸, ")+"칸")),"strip")};
  },
  dreams(){
    const pairs=[2,0,3,5,1,4,0,1,4,2,5,3],art=["craft295","craft291","craft216","craft285","craft271","craft242"];
    const active=s=>s[1]>=0&&s[2]===-1;
    return {initial:[0,-1,-1],count:12,desc:"이불 조각을 둘씩 뒤집어 같은 꿈을 찾아요. 다른 그림은 다음 조각을 열 때 다시 덮여요.",
      move:(s,i)=>{
        if(bit(s[0],i))return null;
        if(!active(s))return [s[0],i,-1];
        if(s[1]===i)return null;
        return pairs[i]===pairs[s[1]]?[s[0]|(1<<i)|(1<<s[1]),-1,-1]:[s[0],s[1],i];
      },done:s=>s[0]===4095,
      hint:s=>pairs.findIndex((v,i)=>!bit(s[0],i)&&(!active(s)||i!==s[1]&&v===pairs[s[1]])),
      view:s=>grid(4,lines(pairs,(v,i)=>cell(i,bit(s[0],i)||s.slice(1).includes(i)?img(art[v]):"☾",(i+1)+"번 꿈",on(bit(s[0],i)),bit(s[0],i)||active(s)&&i===s[1])),"pillows")};
  },
  hush(b){
    const names=["문 닫기","불 끄기","그릇 채우기","장난감 치우기","이불 덮기"],art=["innkey","candle","cup","craft285","craft296"];
    const order=b?[2,0,3,4,1]:[3,2,0,1,4];
    const clue=b?"밥을 먼저 주고 바로 문을 닫아요. 장난감은 이불보다 먼저, 불은 맨 마지막에 꺼요.":"장난감을 치운 뒤 바로 밥을 줘요. 문은 세 번째, 불은 이불보다 먼저예요.";
    return sequence(order,clue,s=>stat("고양이의 시간표",s.length+" / 5")+
      grid(2,lines(names,(t,i)=>cell(i,icon(art[i],(s.includes(i)?(s.indexOf(i)+1)+". ":"")+t),t,light(s,i),s.includes(i)))+space(img("marmalade"),"companion")),5,"마멀레이드가 고개를 저어요. 앞뒤 순서를 살펴봐요.");
  },
  cloud(b){
    const glyph=["✳","☾","✦","♡"];
    const initial=b?[1,2,1,0,3,3,0,2,1,0,3,1,0,2,2,0]:[3,0,2,2,1,1,3,1,2,0,3,0,1,1,2,0];
    return {initial,count:4,desc:"왼쪽 위에서 시작해 상하좌우로 붙은 같은 무늬를 한꺼번에 바꿔요. 이웃 조각을 흡수해 한 가지 무늬만 남겨요.",
      move:(s,i)=>{
        if(i===s[0])return null;
        const zone=[0],next=s.slice();
        for(const j of zone){
          next[j]=i;
          for(const d of step)if(valid(j,j+d)&&s[j+d]===s[0]&&!zone.includes(j+d))zone.push(j+d);
        }
        return next;
      },done:s=>s.every(v=>v===s[0]),
      view:s=>matrix(4,i=>space(glyph[s[i]],"quilt"+s[i]+(!i?" here":"")))+strip(glyph,(v,i)=>cell(i,v,v,"quilt"+i))};
  },
  feast(b,memories){
    const friends=["이브","모니","준","토마","리나","루벤","소월","후고","안나"];
    const orders=[["꽃향","바람"],["햇볕","바다"],["피리","햇살"],["첫차","과일"],["인사","날개"],["낮은 음","빗소리"],["하늘","별길"],["수레","박수"],["장갑","해먹"]];
    const guests=[5,0,8,3,1,6,2,7,4];
    const shifts=range(9).map(j=>Number(memories[j]==="b"));
    const plan=[0,3,6].flatMap(start=>{
      const group=guests.slice(start,start+3),turn=sum(group.map(i=>shifts[i]))%3;
      return [...group.slice(turn),...group.slice(0,turn)];
    });
    const seats=range(9).map(i=>plan.indexOf(i));
    return sequence(seats,"1호부터 9호까지 순서대로 앉혀요. 각 줄은 왼쪽에서 오른쪽으로 읽어요. 첫 결말에 따라 가져온 물건과 자리가 달라져요.",s=>{
      const j=s.length,which=shifts[j];
      const gift=memories[j]?pic("east"+(21+j)+memories[j]):img("craft"+(21+j)+5);
      return stat((j+1)+"호 · "+friends[j],memories[j]?orders[j][which]+" 당번":"아침 당번")+
        '<div class="place seating">'+gift+lines([0,3,6],k=>'<b>'+lines(plan.slice(k,k+3),i=>friends[i]+" ")+'</b>')+'</div>'+
        grid(3,lines(plan,(p,i)=>cell(i,s.includes(i)?icon("guest"+(21+p),friends[p]):"✧",(i+1)+"번 자리",light(s,i),s.includes(i))),"seats");
    },9,"세 줄의 배치표에서 손님 이름을 찾아보세요.");
  },
  embers(){
    // A square hearth with a diagonal. Every wick must be used once.
    const edges=[[0,1],[1,2],[2,5],[5,8],[8,7],[7,6],[6,3],[3,0],[0,4],[4,8]];
    const from=(p,q)=>edges.findIndex(([x,y])=>p===x&&q===y||q===x&&p===y);
    return {initial:[0,0],count:9,desc:"왼쪽 위 불씨에서 시작해 모든 심지를 한 번씩만 지나 오른쪽 아래로 가요. 한 자리를 여러 번 들러도 돼요.",
      move:([p,m],i)=>{const k=from(p,i);return k<0||bit(m,k)?null:[i,m|(1<<k)]},
      done:([p,m])=>p===8&&m===1023,
      view:([p,m])=>{
        const x=i=>i%3*100+50,y=i=>Math.floor(i/3)*100+50;
        return '<div class="hearth"><svg viewBox="0 0 300 300">'+lines(edges,([a,b],i)=>'<path d="M'+x(a)+' '+y(a)+'L'+x(b)+' '+y(b)+'" stroke="'+(bit(m,i)?"#fcc55c":"#a88f81")+'" stroke-width="6" stroke-dasharray="'+(bit(m,i)?"0":"5 5")+'"/>')+'</svg>'+
          grid(3,many(9,i=>cell(i,i===p?img("craft301"):i===8?"끝":"✦",(i+1)+"번 심지",on(i===p))))+'</div>';
      }};
  },
  dawn(b){
    const hours=[7,2,8,5,1,10,3,9,4,6];
    const names=["이브","모니","준","토마","리나","루벤","소월","후고","안나","해나"];
    const fits=(i,j)=>b?Math.abs(hours[i]-hours[j])===5:hours[i]+hours[j]===11;
    return {initial:[-1],count:10,desc:"열 명이 둘씩 짝을 지어 새벽을 맡아요. 깃털에 적힌 "+(b?"시각이 정확히 다섯 시간 차이 나는":"시간을 더해 열한 시간이 되는")+" 두 사람을 고르세요.",
      move:(s,i)=>{
        const [first,...awake]=s;
        if(awake.includes(i))return null;
        if(first===-1)return [i,...awake];
        if(first===i)return [-1,...awake];
        return fits(first,i)?[-1,...awake,first,i]:null;
      },done:s=>s.length===11,
      hint:s=>hours.findIndex((_,i)=>!s.includes(i)&&(s[0]<0||fits(s[0],i))),
      wrong:"다른 조가 좋아요. 고른 사람을 한 번 더 누르면 선택을 풀 수 있어요.",
      view:s=>stat("새벽 당번 "+(s.length-1)/2+" / 5",s[0]===-1?"첫 사람을 골라요":names[s[0]]+" · "+hours[s[0]]+(b?"시":"시간"))+
        '<div class="sunrise" style="--rise:'+(s.length-1)*10+'%">'+img("ride30")+'</div>'+
        grid(5,lines(hours,(v,i)=>cell(i,icon("guest"+(21+i),v+(b?"시":"시간")),names[i]+" "+v,light(s.slice(1),i)+(s[0]===i?" here":""),s.slice(1).includes(i))),"duty")};
  }
 };
 return puzzles;
});
