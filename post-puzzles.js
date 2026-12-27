"use strict";

// Puzzles for the return journey. Only the ordered button presses travel
// with a save. Each view is reconstructed without timers or network calls.
const challenges=makePuzzles(({many,range,same,mod,toggle,row,col,near,img,cell,grid,stat,tag,strip,on,sequence})=>{
 const list=(xs,fn)=>xs.map(fn).join("");
 const sum=xs=>xs.reduce((v,x)=>v+x,0);
 const put=(xs,i,x)=>xs.map((v,j)=>j===i?x:v);
 const label=i=>(row(i)+1)+"행 "+(col(i)+1)+"열";
 const badge=(name,text)=>img(name)+tag(text);
 const lit=(s,i)=>on(s.includes(i));
 const controls=words=>strip(words,(t,i)=>cell(i,t,t));
 const pane=(t,cls="")=>'<div class="wp '+cls+'">'+t+'</div>';
 const backdrop=(t,cls="")=>'<div class="west-view '+cls+'">'+t+'</div>';
 const square=fn=>grid(4,many(16,fn),"west-square");
 const field=(n,fn)=>grid(n,many(n*n,fn),"west-square");
 const check=(xs,i)=>xs.includes(i)?"✓":i+1;
 const choice=(count,limit,done,desc,view)=>({initial:[],count,desc,view,done,
   move:(s,i)=>s.length<limit||s.includes(i)?toggle(s,i):null,
   wrong:"이미 다 골랐어요. 선택한 칸을 다시 눌러 바꿔 보세요."});
 const svg=(w,h,inside)=>'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+inside+'</svg>';
 const line=(x,y,a,b,c,w=4)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
 const specs={
  knots(){
    // Each interval is one physical loop. Any topmost loose end can be pulled.
    const cords=[[1,7],[3,10],[0,4],[6,11],[2,5],[8,9]];
    const colors=["#ff928e","#83cfff","#ef90d0","#70e3bf","#ffc95d","#dfafff"];
    const above=(s,i)=>cords.some(([l,r],j)=>j>i&&!s.includes(j)&&l<=cords[i][1]&&r>=cords[i][0]);
    return {initial:[],count:6,desc:"두 끈이 같은 세로줄을 지나면 아래쪽 끈부터 풀어요. 풀고 싶은 끈의 번호를 누르세요.",
      move:(s,i)=>s.includes(i)||above(s,i)?null:toggle(s,i),done:s=>s.length===6,
      wrong:"다른 끈이 위에서 누르고 있어요. 더 위에 있는 번호를 찾아보세요.",
      view:s=>stat("소포 포장끈","풀린 매듭 "+s.length+" / 6")+
        '<div class="parcel-face">'+img("mailparcel")+list(cords,([a,b],i)=>s.includes(i)?"":'<span style="left:'+(2+a*7.9)+'%;width:'+(9+(b-a)*7.9)+'%;top:'+(8+i*11)+'%;--r:'+colors[i]+'"><b>'+(i+1)+'</b></span>')+'</div>'+
        grid(3,many(6,i=>cell(i,'<i style="background:'+colors[i]+'"></i>'+check(s,i),i+1+"번 끈",lit(s,i),s.includes(i))),"loop-ends")};
  },
  spoon(){
    const words="퇴근열차";
    return {initial:[3,3,2,1],count:4,desc:"숟가락에 비친 네 글자를 바로 세워요. 누른 수저는 좌우가 뒤집히고 오른쪽 이웃은 위아래로 뒤집혀요. 마지막 수저 옆은 첫째예요.",
      move:(s,i)=>s.map((v,j)=>v^(i===j?1:(i+1)%4===j?2:0)),done:s=>s.every(v=>!v),
      view:s=>stat("은수저 뒷면","바로 선 글자 "+s.filter(v=>!v).length+" / 4")+grid(4,list(s,(v,i)=>cell(i,'<span class="spoon"><b style="transform:scale('+(v&1?-1:1)+','+(v&2?-1:1)+')">'+words[i]+'</b></span>'+tag(i+1+"번"),i+1+"번 수저",on(!v))),"silver")};
  },
  tracks(b){
    const target=b?[1,0,2,1,2,0,1]:[2,0,1,2,1,0,2],shape=["━","╱","╲"];
    return {initial:[0,2,2,1],count:3,desc:"앞으로 나올 선로를 왼쪽부터 이어요. 열차가 한 칸 갈 때마다 방금 지난 조각이 돌아와요. 남은 수량도 살펴보세요.",
      move:([p,...bag],i)=>{
        if(i!==target[p]||!bag[i])return null;
        bag[i]--;bag[p?target[p-1]:b?0:2]++;return [p+1,...bag];
      },done:s=>s[0]===target.length,
      view:([p,...bag])=>backdrop(img("ride31")+tag(p+" / 7 구간"),"train-view")+
        grid(7,list(target,(t,i)=>pane(shape[t],i===p?"here":i<p?"faded":"")),"rails")+
        strip(bag,(v,i)=>cell(i,shape[i]+tag(v+"개"),["수평","오르막","내리막"][i],v?"":"faded",!v))};
  },
  levee(){
    const paths=[[0,1,3],[1,4],[2,5],[0,2,4],[3,4,5]];
    const flood=(s,p)=>!p.some(j=>s.includes(j));
    return choice(6,3,s=>s.length===3&&paths.every((p,i)=>flood(s,p)===(i===4)),
      "세 수문을 닫아 네 집으로 가는 물을 막고 물레방아만 흐르게 해요. 줄마다 물길에 놓인 수문 번호가 보여요.",
      s=>grid(1,list(paths,(p,i)=>pane(img(i===4?"relic320":"craft335")+'<b>'+p.map(j=>s.includes(j)?"×":j+1).join(" ─ ")+'</b>'+tag(flood(s,p)?"흐름":"멈춤"),flood(s,p)?"wet":"")),"rivers")+
        grid(3,many(6,i=>cell(i,i+1+"번 "+(s.includes(i)?"닫힘":"열림"),i+1+"번 수문",lit(s,i))),"strip"));
  },
  fold(){
    // A square sheet, folded over a horizontal, vertical or diagonal crease.
    const fold=(p,i)=>{
      let x=col(p),y=row(p);
      if(i===0&&x<2)x=3-x;
      if(i===1&&y>1)y=3-y;
      if(i===2&&x>y)[x,y]=[y,x];
      if(i===3&&x+y<3)[x,y]=[3-y,3-x];
      return 4*y+x;
    };
    return {initial:[0,3,15],count:4,desc:"종이에 찍힌 ●와 ◆를 겹치고 별까지 포개요. 가로세로는 한쪽 절반을, 대각선은 한쪽 삼각형을 접어 잉크만 반대편으로 옮겨요.",
      move:(s,i)=>{const v=s.map(p=>fold(p,i));return same(v,s)?null:v},done:s=>new Set(s).size===1,
      view:s=>square(i=>pane(["●","◆","★"].filter((v,j)=>s[j]===i).join(" ")||"·",s.includes(i)?"printed":"paper-tile"))+
        grid(2,["왼쪽 → 오른쪽","아래 ↑ 위","오른쪽 위 ↙","왼쪽 위 ↘"].map((v,i)=>cell(i,v,v)).join(""),"strip")};
  },
  current(b){
    const flows=b?[1,0,-1,-1,1,-1,0]:[-1,1,0,-1,1,1,-1];
    const gates=b?[3,2,2,0,2,2,2]:[1,3,3,1,1,3,2];
    return {initial:[0,2],count:3,desc:"매 구간 금빛 부표를 통과해요. 물살이 먼저 배를 한 칸 밀고, 이어서 노를 저으면 위나 아래로 한 칸 더 가요.",
      move:([p,y],i)=>{const next=y+flows[p]+i-1;return next===gates[p]?[p+1,next]:null},done:s=>s[0]===7,
      view:([p,y])=>stat("다음 물살 "+["↑ 위","− 잔잔","↓ 아래"][flows[p]+1],p+" / 7")+
        grid(8,many(40,i=>{const x=i%8,r=Math.floor(i/8);return pane(x===p&&r===y?img("ride32"):x&&gates[x-1]===r?"◆":"≈",x<p?"faded":x===p+1?"stream":"")}),"rapids")+
        controls(["위로 ↑","노 접기","아래로 ↓"])};
  },
  prints(){
    const trail=[1,5,6,10,9,13,14],dust=[2,4,11,15];
    return sequence(trail,"붉은 실에서 출발해 점이 하나씩 늘어나는 흔적을 따라가요. 위아래나 양옆으로만 이동해요. 마지막은 달팽이예요.",s=>
      square(i=>{const j=trail.indexOf(i),v=j<0?[4,5,3,6][dust.indexOf(i)]:j+1;
        return cell(i,j===0?img("craft311"):j===6?img("ride33"):v?'<b class="crumbs">'+"•".repeat(v)+'</b>':"·",label(i),lit(s,i),!v||s.includes(i))}),
      16,"발자국의 점을 세어 보세요. 두 번째 흔적에는 점이 두 개예요.");
  },
  proof(){
    const minutes=[3,7,2];
    return {initial:[0,0,0,0],count:4,desc:"오븐 문을 8분에 열어요. 각 반죽을 누르면 발효가 시작돼요. 모두 정확히 8분에 끝나도록 ‘1분 보내기’를 눌러 시간을 조절해요.",
      move:(s,i)=>{
        if(i===3)return s[3]<8&&minutes.every((m,j)=>s[j]||s[3]+m<8)?put(s,3,s[3]+1):null;
        return s[3]+minutes[i]===8&&!s[i]?put(s,i,1):null;
      },done:s=>s[3]===8,wrong:"현재 시각과 발효 시간을 더해 봐요. 지금 넣어야 할 반죽이 있으면 시간을 보낼 수 없어요.",
      view:s=>stat("빵집 시계 "+s[3]+"분","꺼낼 시각 8분")+grid(3,list(minutes,(m,i)=>cell(i,badge(["craft341","craft342","craft331"][i],s[i]?"발효 중":m+"분 필요"),m+"분 반죽",on(s[i]),!!s[i])))+cell(3,"1분 보내기","1분 보내기","wide")};
  },
  dew(b){
    const dew=b?[1,2,5,6,10,12]:[0,2,4,6,9,11];
    const dry=s=>dew.filter(i=>s.every(j=>Math.abs(i-j)>1));
    return choice(13,3,s=>!dry(s).length,"버섯 세 개를 놓아 이슬이 맺힌 길에 그늘을 만들어요. 버섯은 자기 칸과 앞뒤 한 번호씩 덮어요.",
      s=>stat("남은 이슬 "+dry(s).length+"방울","버섯 "+s.length+" / 3")+
        grid(5,many(13,i=>cell(i,(s.includes(i)?img("craft334"):dew.includes(i)?img("craft261"):"·")+tag(i+1),i+1+"번 길",s.includes(i)?"lit":s.some(j=>Math.abs(i-j)<=1)?"safe":""))+pane(img("ride33"),"span-two"),"dew"));
  },
  ledger(){
    const moves=[[0,1,2],[1,2,3],[0,3,1],[2,3,2],[3,1,1]];
    const names=["동","서","남","북"];
    return {initial:[6,0,1,1],count:5,desc:"모든 풍차에 바람 두 칸씩을 남겨요. 장부의 화살표를 누르면 적힌 만큼 바람이 한꺼번에 옮겨 가요.",
      move:(s,i)=>{const [a,b,n]=moves[i];return s[a]<n?null:s.map((v,j)=>v+(j===b?n:j===a?-n:0))},
      done:s=>s.every(v=>v===2),
      view:s=>grid(4,list(s,(v,i)=>pane(img("relic341")+tag(names[i]+"풍 "+v),on(v===2))),"mills")+
        grid(2,list(moves,([a,b,n],i)=>cell(i,names[a]+" → "+names[b]+"　"+n,names[a]+"에서 "+names[b]+"으로 "+n,"",s[a]<n)),"strip")};
  },
  whistle(b){
    const notes=b?[3,6,5,2]:[5,3,4,7];
    return {initial:[0,0],count:4,desc:"막은 구멍의 숫자를 더하면 음이 돼요. 악보의 음을 왼쪽부터 맞추고 ‘불기’를 눌러요. 손가락은 그대로 남아요.",
      move:([p,v],i)=>i===3?(notes[p]===v?[p+1,v]:null):[p,v^(1<<i)],done:s=>s[0]===notes.length,
      view:([p,v])=>grid(4,list(notes,(t,i)=>pane("♪ "+t,i===p?"here":i<p?"faded":"")))+
        grid(3,many(3,i=>cell(i,(v&(1<<i)?"●":"○")+tag(1<<i),(1<<i)+"번 구멍",on(v&(1<<i)))),"strip holes")+
        cell(3,"불기　♪ "+v,"불기","wide")};
  },
  soar(b){
    const air=b?[1,2,-1,0,-2,0]:[-1,2,2,-1,0,-2];
    const target=b?[2,3,3,2,1,0]:[2,3,4,2,3,0];
    return {initial:[0,2],count:2,desc:"편지가 매달린 높이에 닿아 마지막에 착륙해요. 바람에 실린 뒤 날개를 펴면 한 칸 더 오르고 접으면 한 칸 내려가요.",
      move:([p,y],i)=>y+air[p]+(i?1:-1)===target[p]?[p+1,target[p]]:null,done:s=>s[0]===air.length,
      view:([p,y])=>stat("고도 "+y,"바람 "+(air[p]>0?"+":"")+air[p])+backdrop(svg(300,128,
        list(target,(h,j)=>line(50+j*46,115-h*23,70+j*46,115-h*23,j<p?"#72acd4":"#ffdf7a",6))+
        '<g transform="translate('+(14+p*46)+' '+(115-y*23)+')"><path fill="#fff4cc" d="M-13-8L16 0 -13 9 -5 0Z"/></g>'),"skyline")+
        stat("다음 높이 "+target[p],p+" / 6")+controls(["날개 접기 −1","날개 펴기 +1"])};
  },
  sonar(){
    const origins=[0,3,12],sites=[9,6,14];
    const dist=(x,y)=>Math.abs(row(x)-row(y))+Math.abs(col(x)-col(y));
    return sequence(sites,"숫자가 적힌 세 갱도에서 소리까지의 거리예요. 대각선 없이 칸을 세어 세 조건을 모두 만족하는 발신지를 찾아요.",s=>
      stat("갱도 메아리",s.length+" / 3")+square(i=>cell(i,origins.includes(i)?'<b>'+dist(i,sites[s.length])+'</b>':s.includes(i)?img("craft352"):"·",label(i),origins.includes(i)?"beacon":lit(s,i),origins.includes(i)||s.includes(i))),16,"세 갱도와의 거리를 모두 확인하세요.");
  },
  cleave(){
    const sizes=[4,3,5,6,9,1,2,4];
    const weight=s=>sum(s.map(i=>sizes[i]));
    const linked=s=>{const group=[s[0]];for(const i of group)for(const j of s)if(!group.includes(j)&&near(i,j))group.push(j);return group.length===s.length};
    const other=s=>range(8).filter(i=>!s.includes(i));
    return choice(8,4,s=>s.length===4&&weight(s)===17&&linked(s)&&linked(other(s)),
      "수정 네 칸을 골라 양쪽 무게를 17씩 맞춰요. 각 조각은 상하좌우로 이어져야 해요.",
      s=>stat("선택 "+weight(s),"나머지 "+(34-weight(s)))+
        grid(4,list(sizes,(v,i)=>cell(i,img("craft35"+(2+i%4))+v,v+"그램",lit(s,i))),"crystals")+
        stat("선택 "+s.length+" / 4",s.length&&linked(s)&&linked(other(s))?"두 조각 연결됨":"결이 끊김"));
  },
  mine(b){
    const bad=b?[0,1,4,6,7,9,11,13,14]:[1,3,4,5,6,8,10,12,15];
    const safe=(s,i)=>!bad.includes(i)&&!s.some(j=>col(j)===col(i)||row(j)===row(i));
    const g=choice(16,4,s=>s.length===4,"가로와 세로에 기둥을 하나씩 세워요. 균열 위에는 놓을 수 없어요. 다시 누르면 기둥을 거둬요.",
      s=>stat("광산 버팀돌",s.length+" / 4")+square(i=>cell(i,s.includes(i)?img("craft353"):bad.includes(i)?"╳":safe(s,i)?"＋":"·",label(i),lit(s,i),!s.includes(i)&&!safe(s,i))));
    g.move=(s,i)=>s.includes(i)||safe(s,i)?toggle(s,i):null;
    return g;
  },
  glaze(){
    const forms=[[0,1,3,4],[1,2,4,5],[3,4,6,7],[4,5,7,8],[0,2,6,8]];
    const goal=[2,1,1,1,2,1,1,1,2];
    return {initial:Array(9).fill(0),count:5,desc:"네모 붓은 해당 모서리의 네 칸, 끝붓은 가장 바깥 꼭짓점 네 곳을 칠해요. 오른쪽 숫자만큼 겹쳐 칠해요. 세 번째 칠은 유약을 지워요.",
      move:(s,i)=>s.map((v,j)=>forms[i].includes(j)?(v+1)%3:v),done:s=>same(s,goal),
      view:s=>grid(3,list(s,(v,i)=>pane(v+" / "+goal[i],"coat-"+v+(goal[i]===v?" here":""))),"scales")+
        grid(3,list(["↖ 네모","끝붓","↗ 네모","↙ 네모","↘ 네모"],(v,i)=>cell([0,4,1,2,3][i],v,v)),"strip")};
  },
  roof(){
    const blocked=[0,2,5,6,8,11,13,14,16,19,22,23];
    return {initial:[1],count:25,desc:"잉어 바로 아래나 대각선 아래의 기와를 골라 물동이에 도착해요. 구멍으로 물을 흘리지 마세요. 길이 막히면 한 수 물릴 수 있어요.",
      move:(s,i)=>{const p=s[s.length-1];return !blocked.includes(i)&&Math.floor(i/5)===s.length&&Math.abs(i%5-p%5)<=1&&(i<20||i===21)?[...s,i]:null},
      done:s=>s.includes(21),
      view:s=>field(5,i=>cell(i,i===s[s.length-1]?img("craft364"):i===21?img("craft362"):blocked.includes(i)?"◉":i>=20?"─":"≋",
        Math.floor(i/5)+1+"줄 "+(i%5+1)+"칸",lit(s,i),blocked.includes(i)||i>=20&&i!==21||Math.floor(i/5)!==s.length))};
  },
  shadow(b){
    const target=b?5:2;
    return {initial:[0,4],count:2,desc:"두 그림자를 금색 다리에 모아요. 푸른 바퀴는 잉어를 두 칸, 구름을 한 칸 오른쪽으로 보내요. 흰 바퀴는 구름만 두 칸 뒤로 보내요. 끝은 서로 이어져요.",
      move:([a,c],i)=>i?[a,mod(c-2,7)]:[(a+2)%7,(c+1)%7],done:s=>s.every(x=>x===target),
      view:s=>stat("기와 그림자","다리 "+(target+1)+"번")+
        grid(7,many(14,i=>pane(i%7===s[+(i>6)]?img(i>6?"ride36":"craft364"):i%7+1,i%7===target?"bridge":"")),"bridge-path")+
        controls(["푸른 바퀴","흰 바퀴"])};
  },
  fizz(){
    const caps=[9,4,7],periods=[2,3,4];
    const bubble=(m,i)=>m>caps[i]&&(m-caps[i])%periods[i]===0;
    return {initial:[0,0],count:4,desc:"각 병의 첫 거품은 뚜껑을 열고 한 주기 뒤에 생겨요. 첫 거품 시각에서 한 주기를 빼서 시계를 맞추고 기록해요.",
      move:([p,t],i)=>i===3?(t===caps[p]?[p+1,t]:null):[p,mod(t+[1,3,-1][i],12)],done:s=>s[0]===3,
      view:([p,t])=>stat((p+1)+"번 병 · "+periods[p]+"분 간격","시계 "+t+"분")+
        grid(6,many(18,i=>pane((bubble(i,p)?"◉":"·")+tag(i),i===t?"here":"")),"foam-line")+
        controls(["＋1","＋3","−1","기록"])};
  },
  valves(){
    const pipes=[[0,1],[2,3],[1,2],[3,0]];
    return {initial:[5,1,2,0],count:4,desc:"화살표 밸브를 열어 모든 병을 두 칸으로 맞춰요. 한 번에 한 칸의 공기만 움직여요.",
      move:(s,i)=>{const [a,b]=pipes[i];return !s[a]||s[b]===5?null:s.map((v,j)=>v+(j===a?-1:j===b?1:0))},done:s=>s.every(x=>x===2),
      view:s=>grid(4,list(s,(n,i)=>pane('<div class="bottle"><i style="height:'+n*20+'%"></i></div>'+tag((i+1)+"번 · "+n),on(n===2))))+
        grid(2,list(pipes,([a,b],i)=>cell(i,(a+1)+" → "+(b+1),a+1+"번에서 "+(b+1)+"번","",!s[a]||s[b]===5)),"strip")};
  },
  bumper(b){
    const pink=b?10:5;
    // Push from the lower or left edge. Only the far bottle in that lane exits.
    const end=(s,i)=>s.filter(x=>i<4?row(x)===i:col(x)===i-4).sort((a,b)=>i<4?b-a:a-b)[0];
    return {initial:b?[1,2,4,7,8,9,10,13]:[1,3,4,5,7,9,10,14],count:8,
      desc:"왼쪽과 아래에서 병을 밀어요. 한 줄에서 가장 먼 병 하나가 떨어져요. 분홍 병만 남기세요.",
      move:(s,i)=>{const j=end(s,i);return j===undefined||j===pink?null:toggle(s,j)},done:s=>s.length===1,
      wrong:"분홍 병이 먼저 떨어져요. 가로와 세로 중 다른 쪽을 밀어 봐요.",
      view:s=>grid(5,many(25,k=>{const y=Math.floor(k/5),x=k%5-1;
        if(y===4&&x<0)return pane("◆","pink");
        if(y===4||x<0){const j=y===4?4+x:y;return cell(j,y===4?"↑":"→",y===4?x+1+"열":y+1+"행","",end(s,j)===undefined)}
        const i=y*4+x;
        return pane(s.includes(i)?img("craft262"):"·",i===pink?"pink":"");
      }),"bump")};
  },
  angle(){
    // Two sliding mounts define a sight line. Its exact midpoint must also clear the hatch.
    const y=v=>118-18*v;
    return {initial:[5,2],count:4,desc:"좌우 받침 높이를 바꿔 빛줄기를 두 금고리 중심에 통과시켜요. 왼쪽 고리는 고양이 눈높이예요.",
      move:(s,i)=>{const j=i>>1,v=s[j]+(i%2?1:-1);return v<0||v>6?null:put(s,j,v)},
      done:s=>s[0]===1&&s[1]===5,
      view:([l,r])=>backdrop(svg(300,130,many(7,i=>line(20,y(i),280,y(i),"#eee5c536",1))+
        line(20,117,20,y(l),"#bf8866",12)+line(280,117,280,y(r),"#bf8866",12)+
        line(20,y(l),280,y(r),"#8debe8",3)+
        '<g fill="none" stroke="#ffdf74" stroke-width="5"><circle cx="20" cy="100" r="9"/><circle cx="150" cy="64" r="9"/></g>'),"sight")+
        stat("왼쪽 "+l,"오른쪽 "+r)+controls(["왼쪽 ↓","왼쪽 ↑","오른쪽 ↓","오른쪽 ↑"])};
  },
  blind(){
    const seen=[[0,1,2,5,7,8,10,11,14,15],[0,2,3,4,5,8,9,12,14]];
    const safe=i=>seen.every(cam=>!cam.includes(i));
    return {initial:[0],count:18,desc:"두 카메라를 번갈아 보며 어디에서도 불빛이 닿지 않는 두 칸에 발자국을 찍어요. 찍은 칸을 다시 눌러 지워요.",
      move:([cam,...t],i)=>i>=16?[i-16,...t]:t.length<2||t.includes(i)?[cam,...toggle(t,i)]:null,done:([cam,...t])=>t.length===2&&t.every(safe),
      view:([cam,...t])=>square(i=>cell(i,t.includes(i)?"✦":seen[cam].includes(i)?"◉":"·",label(i),t.includes(i)?"lit":seen[cam].includes(i)?"beacon":""))+
        grid(2,many(2,i=>cell(i+16,"카메라 "+(i+1),"카메라 "+(i+1),on(i===cam))),"strip")};
  },
  cut(b){
    const reels=b?[["빵을","반으로","우리"],["가져와","나눠요","둘이서"]]:[["발","턱","등"],["끈","구름","꼬리"]];
    const counts=b?[1,2,3,4,5,6]:[2,1,4,3,6,5];
    const dots=(k,i)=>counts[2*k+i];
    return {initial:[],count:6,desc:"점 하나에서 여섯까지 순서대로 이어 붙여요. 왼쪽 필름은 위에서 아래로, 오른쪽은 아래에서 위로 풀려요. 다음 프레임을 직접 눌러요.",
      move:(s,i)=>dots(i>>1,i%2)===s.length+1?[...s,i]:null,
      done:s=>s.length===6,
      view:s=>stat("↓ 앞쪽 필름","뒤쪽 필름 ↑")+
        grid(2,many(6,k=>{const i=k%2,j=i?2-(k>>1):k>>1,id=2*j+i;
          return cell(id,reels[i][j]+tag("•".repeat(dots(j,i))),reels[i][j],"film "+lit(s,id),s.includes(id))}),"strip")+
        stat(s.map(id=>reels[id%2][id>>1]).join(" ")||"편집대",s.length+" / 6")};
  },
  tether(){
    const weights=[2,4,3,3,1,5];
    const pull=(s,side)=>sum(weights.map((v,i)=>s.includes(i)||i%2!==side?0:v));
    const tension=s=>Math.abs(pull(s,0)-pull(s,1));
    return {initial:[],count:6,desc:"고래가 뒤집히지 않게 양쪽 무게 차이를 3 이내로 유지하며 가방을 모두 풀어요. 가방은 다시 묶을 수 있어요.",
      move:(s,i)=>tension(toggle(s,i))<=3?toggle(s,i):null,done:s=>s.length===6,
      wrong:"고래가 기울어요. 무거운 쪽을 먼저 덜거나 가방을 다시 매달아요.",
      view:s=>stat("왼쪽 "+pull(s,0),"오른쪽 "+pull(s,1))+backdrop('<div style="transform:rotate('+((pull(s,1)-pull(s,0))*6)+'deg)">'+img("ride39")+'</div>')+
        grid(2,list(weights,(w,i)=>cell(i,img("mailparcel")+tag(s.includes(i)?"풀림":w+"근"),i+1+"번 가방",lit(s,i))),"sacks")};
  },
  chart(){
    const stars=[0,6,9,15],goal=[2,7,10,13];
    const x=(s,i)=>mod(col(stars[i])+s[i],4);
    return {initial:[0,0,0,0],count:4,desc:"한 줄을 누르면 그 줄의 별이 오른쪽으로 한 칸, 바로 아래 줄의 별은 왼쪽으로 한 칸 움직여요. 네 별을 금빛 홈에 넣으세요.",
      move:(s,i)=>s.map((v,j)=>mod(v+(j===i?1:j===i+1?-1:0),4)),done:s=>goal.every((p,i)=>col(p)===x(s,i)),
      view:s=>grid(1,many(4,i=>cell(i,many(4,j=>pane(x(s,i)===j?"★":"·",col(goal[i])===j?"here":"")),i+1+"행","star-row")),"sky-map")};
  },
  ballast(b){
    const target=b?6:2;
    const downdraft=[2,1,3,1,2];
    const loads=b?[2,1,4,3,1]:[1,2,1,2,1];
    return {initial:[],count:5,desc:"가방을 하나 내릴 때마다 그 무게만큼 뜨고 그날의 바람만큼 가라앉아요. 고도 1~6 사이에서 가방을 전부 내려요.",
      move:(s,i)=>{if(s.includes(i))return null;const h=4+sum([...s,i].map(j=>loads[j]))-sum(downdraft.slice(0,s.length+1));return h>=1&&h<=6?toggle(s,i):null},
      done:s=>s.length===5,
      view:s=>{const h=4+sum(s.map(i=>loads[i]))-sum(downdraft.slice(0,s.length));
        return stat("고도 "+h+" → 목적지 "+target,"하강 −"+downdraft[s.length])+
          grid(6,many(6,i=>pane(i+1===h?img("ride39"):i+1,i+1===target?"here":"")))+
          grid(3,list(loads,(w,i)=>cell(i,s.includes(i)?"내림":badge("mailparcel","＋"+w),i+1+"번 짐",lit(s,i),s.includes(i))),"strip")}};
  },
  receipts(b,memories){
    // The same itinerary works for unconverted saves and for either set of keepsakes.
    const order=[4,0,6,7,2,8,1,5,3];
    const sources=["퇴근 열차","잉크 수로","달팽이 빵집","바람 언덕","수정 광산","잉어 지붕","탄산 골목","고양이 극장","고래 부두"];
    const hints=["열차에 태워 주세요","물에 젖지 않도록","허기를 달래 주세요","하늘을 빌려 주세요","땅속 소리를 듣고","날아오른 물고기와","거품 속을 들여다봐요","마지막 장면을 찾아","하늘고래를 따라와요"];
    const fragments=["받","는 ","분이 ","근","무 ","중이라 ","집에 ","못 ","가요."];
    return sequence(range(9).map(i=>order.indexOf(i)),
      "반송장에 적힌 단서와 맞는 발송지를 찾아요. 첫 결말의 기념품이 없는 곳은 그 지역 물건으로 대신해요.",s=>
        stat((s.length+1)+"번 · "+hints[s.length],s.length+" / 9")+
        grid(3,list(order,(k,i)=>cell(i,westMemory(k,memories[k])+tag(s.includes(i)?fragments[k]:sources[k]),sources[k],lit(s,i),s.includes(i))),"stubs")+
        pane(fragments.slice(0,s.length).join("")||"반송 사유를 모으세요","reason"),9,"다른 곳에서 부친 소포예요. 단서와 장소를 맞춰 봐요.");
  },
  roster(){
    const shifts=[[0,1],[1,4],[0,3],[2,5],[2,3],[1,5]];
    const names=["비비","마고","유안","누리","로만","보리"];
    const cover=(s,x)=>s.filter(j=>shifts[j].includes(x)).length;
    return choice(6,3,s=>range(6).every(x=>cover(s,x)===1),
      "연주가 자리를 비울 여섯 시간 동안 한 시간에 한 사람씩 일해요. 시간이 겹치지 않게 세 사람을 부탁해요.",
      s=>grid(6,many(6,i=>pane((i+1)+"시"+tag(["빈칸","✓","겹침","겹침"][cover(s,i)]),cover(s,i)===1?"lit":cover(s,i)?"pink":"")))+
        grid(3,list(shifts,([x,y],i)=>cell(i,names[i]+tag((x+1)+"시 · "+(y+1)+"시"),names[i]+"에게 부탁",lit(s,i))),"strip shifts"));
  },
  homebound(b){
    const stops=b?[2,6,9]:[3,5,9];
    const names=["보리","연주","집"];
    return {initial:[0,0,0],count:4,desc:"속도를 먼저 바꾼 뒤 그만큼 전진해요. 보리와 연주가 기다리는 곳과 집에서 속도를 0으로 낮추고 문을 열어요.",
      move:([x,v,p],i)=>{
        if(i===3)return stops[p]===x&&!v?[x,v,p+1]:null;
        const u=v+i-1;
        return u<0||u>2||x+u>stops[p]||!v&&!u||x+u+Number(u===2)>stops[p]?null:[x+u,u,p];
      },done:s=>s[2]===3,wrong:"도착하기 전에 속도를 줄여요. 완전히 멈춰야 문이 열려요.",
      view:([x,v,p])=>stat("다음 정류장 · "+names[p],"속도 "+v)+
        backdrop(img("ride40")+tag(["빈 전차","보리 탑승","둘이 나란히"][p]),"train-view")+
        grid(5,many(10,i=>pane((i===x?"▼":i)+tag(names[stops.indexOf(i)]||"─"),i===x?"here":i===stops[p]?"lit":"")),"platforms")+
        controls(["감속","유지","가속","문 열기"])};
  }
 };
 return specs;
});

function westMemory(i,side){
  return pic(side?"west"+(31+i)+side:"craft"+(31+i)+"5");
}
