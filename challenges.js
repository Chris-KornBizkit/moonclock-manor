"use strict";

// State machines for the 24 story puzzles. Only the player's legal input
// sequence goes in the save, never HTML, diagrams or the solution.
const challenges=(()=>{
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
 const range=n=>Array.from({length:n},(_,i)=>i);
 const same=(s,t)=>s.length===t.length&&s.every((x,i)=>x===t[i]);
 const mod=(i,n)=>(i%n+n)%n;
 const toggle=(s,i)=>s.includes(i)?s.filter(x=>x!==i):[...s,i].sort((a,b)=>a-b);
 const row=i=>Math.floor(i/4),col=i=>i%4;
 const near=(a,b)=>Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b))===1;
 const img=id=>'<img draggable="false" alt="" src="assets/'+id+'.webp">';
 const cell=(i,inside,label,classes="",frozen=false)=>'<button data-act="move-'+i+'" class="tile '+classes+'" aria-label="'+label+'" '+(frozen?"disabled":"")+'>'+inside+'</button>';
 const grid=(cols,html,cls="")=>'<div class="tiles '+cls+'" style="--cols:'+cols+'">'+html+'</div>';
 const stat=(a,b)=>'<div class="meter"><b>'+a+'</b><span>'+b+'</span></div>';
 const tag=(word)=>'<small>'+word+'</small>';
 const strip=(arr,fn)=>grid(arr.length,arr.map(fn).join(""),"strip");
 const on=flag=>flag?"lit":"";
 const adjust=(s,i,delta,base)=>s.map((x,j)=>j===i?mod(x+delta,base):x);
 const around=(s,i)=>s.map((x,j)=>near(i,j)||i===j?1-x:x);
 const tone=(v)=>[0,2,4,5,3,1][v%6];
 // Shortest helpful move for small, reversible systems. Larger ones supply
 // a constructive hint, so even older phones avoid unbounded searches.
 function guide(g,s){
   if(g.done(s))return -1;
   if(g.hint)return g.hint(s);
   const queue=[[s,-1]],seen=new Set([s.join()]);
   for(let i=0;i<queue.length&&i<4096;i++){
     const [here,first]=queue[i];
     for(let k=0;k<g.count;k++){
       const next=g.move(here,k);
       if(!next||seen.has(next.join()))continue;
       const key=first<0?k:first;
       if(g.done(next))return key;
       seen.add(next.join());queue.push([next,key]);
     }
   }
   return -1;
 }
 function sequence(target,desc,view,keys,wrong){
   return {initial:[],count:keys,desc,wrong,view,
     move:(s,i)=>target[s.length]===i?[...s,i]:null,
     done:s=>same(s,target),hint:s=>target[s.length]};
 }
 function stencil(target,desc,view){
   return {initial:[],count:16,desc,view,move:(s,i)=>toggle(s,i),
     done:s=>same(s,target),hint:s=>s.find(i=>!target.includes(i))??target.find(i=>!s.includes(i))};
 }
 function dial(s,i,label,max,unit=""){
   return cell(i,'<b>'+s[i]+unit+'</b>'+tag(label),label+" "+s[i]+unit,"dial",false);
 }
 const specs={
  mirror(){
    const left=[0,4,5,9,12,13], target=left.map(i=>row(i)*4+3-col(i)).sort((a,b)=>a-b);
    const g=stencil(target,"가운데 금선을 거울로 삼아 왼쪽 금박을 오른쪽에 비춰요. 다시 누르면 닦을 수 있어요.",s=>
      stat("왼쪽 · 원본","오른쪽 · 금박 "+s.length+" / 6")+
      grid(4,many(16,i=>{
       const lock=col(i)<2,l=lock?left.includes(i):s.includes(i);
       return cell(i,l?img("craft131"):"◇",(row(i)+1)+"행 "+(col(i)+1)+"열 "+(l?"금박":"빈칸"),on(l)+(lock?" fixed":""),lock);
      }),"mirror"));
    g.move=(s,i)=>col(i)>1?toggle(s,i):null;
    return g;
  },
  balance(){
    const weights=[1,3,4,5,7],icons=["craft131","craft132","craft133","craft134","craft135"];
    const moment=s=>s.reduce((v,i)=>v+weights[i],0)-9;
    return {initial:[],count:5,desc:"삼색이의 짐은 9칸 무게예요. 반대편에 짐 두 개를 올려 배를 수평으로 맞춰요.",
      wrong:"올린 짐을 눌러 먼저 내려 주세요.",
      move:(s,i)=>s.length<2||s.includes(i)?toggle(s,i):null,done:s=>s.length===2&&!moment(s),
      view:s=>stat("왼쪽 9","오른쪽 "+(9+moment(s))+" · "+s.length+" / 2")+
      '<div class="sea"><div class="beam" style="--tilt:'+moment(s)*1.6+'deg">'+img("calico")+s.map(i=>img(icons[i])).join("")+'</div></div>'+
      strip(weights,(w,i)=>cell(i,img(icons[i])+tag(w+"칸"),w+"칸",on(s.includes(i))))};
  },
  waltz(b){
    const path=b?[15,14,10,6,7,3,2,1,5,9,8,4,0]:[12,8,9,13,14,10,6,5,4,0,1,2,3];
    const seq=sequence(path,"그림이 있는 칸부터 상하좌우로 한 칸씩 걸어요. 하나, 둘, 셋 박자를 반복하며 모든 칸을 한 번씩 지나 배에 닿아요.",s=>
      stat("다음 박자 · "+(s.length%3+1),"갑판 "+s.length+" / "+path.length)+
      grid(4,many(16,i=>{
        const pos=path.indexOf(i);
        if(pos<0)return '<i class="waterhole">≈</i>';
        return cell(i,s.includes(i)?"✓":!pos&&!s.length?img(b?"craft134":"calico"):i===path.at(-1)?img("ride13"):String(pos%3+1),
          (row(i)+1)+"행 "+(col(i)+1)+"열 "+(pos%3+1)+"박",on(s.includes(i))+(s.at(-1)===i?" here":""),s.includes(i));
      }),"dance"),16,"다음 박자와 칸의 방향을 함께 살펴보세요.");
    seq.move=(s,i)=>path.includes(i)&&!s.includes(i)&&(!s.length?i===path[0]:near(s.at(-1),i)&&path.indexOf(i)%3===s.length%3)&&
      (i!==path.at(-1)||s.length===path.length-1)?[...s,i]:null;
    seq.done=s=>s.length===path.length&&s.at(-1)===path.at(-1);
    seq.hint=s=>s.every((v,i)=>v===path[i])?path[s.length]:-1;
    return seq;
  },
  slide(){
    const walls=[1,3,8,15,18,22], goal=4;
    const arrows=["↑","→","↓","←"];
    return {initial:[20],count:4,desc:"시럽 위에선 벽에 닿아야 멈춰요. 화살표를 눌러 왼쪽 아래에서 설탕 냄비까지 미끄러지세요.",
      move:([pos],i)=>{
        let x=pos;
        for(;;){
          const y=x+[-5,1,5,-1][i];
          if(y<0||y>=25||walls.includes(y)||i%2&&Math.floor(y/5)!==Math.floor(x/5))break;
          x=y;
        }
        return x===pos?null:[x];
      },done:s=>s[0]===goal,
      view:([pos])=>grid(5,many(25,i=>'<span class="tile '+(walls.includes(i)?"brick":i===pos?"lit":"")+'">'+
        (walls.includes(i)?img("craft141"):i===pos?img("craft143"):i===goal?img("craft142"):"·")+'</span>'),"syrup")+
        strip(arrows,(a,i)=>cell(i,a,["위","오른쪽","아래","왼쪽"][i]))};
  },
  cake(){
    const slices=[2,4,1,5,3,1,2,4];
    const cut=s=>s.length===2?slices.slice(s[0],s[1]).reduce((x,y)=>x+y):0;
    return {initial:[],count:8,desc:"두 선을 골라 케이크를 무게 11씩 나눠요. 숫자는 한 조각의 무게예요. 고른 선을 다시 누르면 풀려요.",
      move:(s,i)=>s.length<2||s.includes(i)?toggle(s,i):[s[1],i].sort((a,b)=>a-b),
      done:s=>cut(s)===11,
      view:s=>stat("첫 상자 "+cut(s),"둘째 상자 "+(22-cut(s)))+
        '<div class="dialface cake">'+many(8,i=>orbit(i,8,31,'<b class="piece '+(i>=s[0]&&i<s[1]?"chosen":"")+'">'+slices[i]+'</b>',.5)+
          orbit(i,8,45,cell(i,"✂",(i+1)+"번째 경계",on(s.includes(i)))))+img("craft145")+'</div>'};
  },
  icing(b){
    const target=b?[5,5,5]:[1,1,1],colors=["#f6ba65","#a14530","#ed8191"];
    return {initial:[4,1,3],count:3,desc:"설탕 고리의 세 홈을 모두 금빛 화살표 아래로 옮겨요. 고리를 돌리면 바로 안쪽 고리 하나도 한 칸 따라옵니다.",
      move:(s,i)=>s.map((v,j)=>(v+Number(j===i||j===i+1))%6),done:s=>same(s,target),
      view:s=>'<div class="dialface spiral">'+s.map((v,i)=>'<div class="icing" style="inset:'+(6+12*i)+'%;--color:'+colors[i]+';transform:rotate('+(v*60)+'deg)"></div>').join("")+
        orbit(target[0],6,46,'<b class="needle" style="transform:rotate('+(target[0]*60)+'deg)">▼</b>')+img("craft144")+'</div>'+
        strip(["바깥","가운데","안쪽"],(l,i)=>cell(i,"↻ "+l,l+" 고리 돌리기",on(s[i]===target[i])))};
  },
  weave(){
    // The three rows are strips cut from a single landscape.
    const start=[1,2,1];
    return {initial:start,count:3,desc:"왼쪽의 작은 그림과 이어지도록 각 줄을 밀어요. 아래 화살표는 해당 줄과 바로 아랫줄을 한 칸씩 움직여요.",
      move:(s,i)=>s.map((x,j)=>(x+Number(j===i||j===i+1))%3),done:s=>s.every(x=>!x),
      view:s=>'<div class="quilt">'+img("course150")+grid(3,many(9,i=>{
        const y=Math.floor(i/3),x=mod(i%3-s[y],3);
        return '<i style="background-position:'+x*50+'% '+y*50+'%"></i>';
      }),"patches")+'</div>'+strip(["윗줄","가운데","아랫줄"],(t,i)=>cell(i,t+" →",t+" 밀기",on(!s[i])))};
  },
  sluice(){
    const size=[8,5,3],dirs=[[0,1],[1,0],[1,2],[2,1],[0,2],[2,0]];
    return {initial:[8,0,0],count:6,desc:"8칸의 물을 큰 수문과 중간 수문에 4칸씩 나눠요. 물은 한쪽이 비거나 꽉 찰 때까지 흘러요.",
      move:(s,i)=>{
        const [a,b]=dirs[i],v=Math.min(s[a],size[b]-s[b]),next=s.slice();
        next[a]-=v;next[b]+=v;return v?next:null;
      },done:s=>s[0]===4&&s[1]===4,
      view:s=>'<div class="tanks">'+s.map((v,i)=>'<div style="height:'+(60+size[i]*10)+'px;--level:'+v/size[i]*100+'%"><b>'+["큰","중간","작은"][i]+'</b>'+v+" / "+size[i]+'</div>').join("")+'</div>'+
        grid(3,dirs.map(([a,b],i)=>{
          const label=["큰","중간","작은"];
          return cell(i,label[a]+" → "+label[b],label[a]+" 수문에서 "+label[b]+" 수문으로","",!s[a]||s[b]===size[b]);
        }).join(""),"strip")};
  },
  cross(b){
    const time=b?[1,3,5,9]:[1,2,5,10],limit=b?19:17;
    const count=mask=>range(4).filter(i=>mask&(1<<i));
    const who=["어미","첫째","둘째","막내"];
    return {initial:[0,0,0,0],count:5,desc:"등불이 있는 쪽에서 한두 마리씩 건너요. 느린 쪽만큼 시간이 흘러요. "+limit+"분 안에 온 가족을 오른쪽으로 옮겨요.",
      wrong:"등불 쪽에서 최대 두 마리까지 골라요. 시간이 부족하면 한 수 되돌려요.",
      move:([mask,side,pick,spent],i)=>{
        if(i<4){
          if(((mask>>i)&1)!==side)return null;
          const next=pick^(1<<i);
          return count(next).length<=2?[mask,side,next,spent]:null;
        }
        if(!pick)return null;
        const duration=Math.max(...count(pick).map(j=>time[j]));
        return spent+duration>limit?null:[mask^pick,1-side,0,spent+duration];
      },
      done:s=>s[0]===15,
      view:([mask,side,pick,spent])=>stat("남은 시간 "+(limit-spent)+"분","건넌 가족 "+count(mask).length+" / 4")+
        '<div class="banks">'+[0,1].map(k=>'<div class="'+on(k===side)+'"><strong>'+(side===k?"✦ 등불":"")+[" 강둑"," 둔덕"][k]+'</strong>'+
          many(4,i=>((mask>>i)&1)!==k?"":cell(i,img("craft155")+who[i]+" "+time[i]+"분",who[i],on(pick&(1<<i)),side!==k))+'</div>').join("")+'</div>'+
        cell(4,(side?"← 돌아오기":"강 건너기 →")+(pick?" · "+time[Math.max(...count(pick))]+"분":""),"배 띄우기","depart",!pick)};
  },
  knock(){
    const bars=[1,0,0,1,0,1,0],need=[1,3,5];
    return {initial:[4,5,2],count:3,desc:"세 철로의 금빛 자국을 맨 위 기준과 맞춰요. 철로를 누르면 한 칸씩 오른쪽으로 움직여요.",
      move:(s,i)=>adjust(s,i,1,7),done:s=>same(s,need),
      view:s=>'<div class="echoes">'+[0,...s.map((v,i)=>mod(v-need[i],7))].map((d,j)=>{
       const v=many(7,i=>'<i class="'+on(bars[mod(i-d,7)])+'"></i>');
       return !j?'<div>'+v+'<b>기준</b></div>':cell(j-1,v+"→",j+"번 레일",on(!d));
      }).join("")+'</div>'};
  },
  forge(){
    const tools=["풀무","망치","찬물"],deltas=[5,-3,-4];
    return {initial:[0,0],count:3,desc:"열을 0~12 사이에 두고 10, 7, 3에서 차례로 세 번 두드려요. 망치질 한 번에 열이 3 내려갑니다.",
      wrong:"금이 갈 수 있어요. 다음 망치 온도와 열의 범위를 확인하세요.",
      move:([temp,hits],i)=>{
        const v=temp+deltas[i];
        if(v<0||v>12||(i===1&&temp!==[10,7,3][hits]))return null;
        return [v,hits+Number(i===1)];
      },done:s=>s[1]===3,
      view:([temp,hits])=>stat("현재 열 "+temp+" / 12","두드릴 때 "+[10,7,3][hits])+
       '<div class="furnace">'+img("craft166")+many(3,i=>'<i class="'+on(i<hits)+'">'+[10,7,3][i]+'</i>')+'</div>'+
       '<div class="heat">'+many(12,i=>'<i class="'+on(i<temp)+'"></i>')+'</div>'+
       strip(tools,(t,i)=>cell(i,t+tag(["+5","−3","−4"][i]),t))};
  },
  lift(b){
    const target=b?3:2;
    const rules=b?[[1,-1,0],[0,1,-1],[1,0,1]]:[[1,1,0],[0,1,1],[0,0,1]];
    return {initial:b?[1,4,0]:[0,3,4],count:3,desc:"세 발판을 모두 "+target+"층에 맞춰요. 손잡이의 화살표는 왼쪽부터 각 발판의 이동 방향이에요. 4층 위는 0층입니다.",
      move:(s,i)=>s.map((v,j)=>mod(v+rules[i][j],5)),done:s=>s.every(x=>x===target),
      view:s=>'<div class="lift"><div class="level" style="bottom:'+(14+target*18)+'%"></div>'+s.map((v,i)=>
       '<div class="shaft"><b style="bottom:'+(14+18*v)+'%">'+img(i===1?"ride16":"craft162")+v+'층</b></div>').join("")+'</div>'+
       strip(rules,(r,i)=>cell(i,r.map(x=>x===1?"↑":x?"↓":"·").join(" "),i+1+"번 손잡이"))};
  },
  echo(b){
    const song=[0,2,1,3,2,0];
    const g=sequence(song,"잎이 접히는 여섯 음을 기억해 그대로 눌러요. ‘다시 듣기’를 누르면 소리 없이도 순서가 보입니다.",s=>
      '<div class="echoLake">'+many(6,i=>'<b>'+(["도","미","솔","라"][s[i]]||"·")+'</b>')+'</div>'+
      strip(["도","미","솔","라"],(t,i)=>cell(i,img(["lily","craft172","petal4","shell"][i])+tag(t),t,"key"))+
      '<button class="small" data-act="listen">▷ 다시 듣기</button>',4,"다른 음이에요. 같은 자리에서 다시 시도해요.");
    g.song=song;
    return g;
  },
  harp(){
    const lengths=[2,4,1,3];
    return {initial:[5,2,4,1],count:4,desc:"줄의 길이를 바꿔 뒤에 비친 물결 높이와 맞춰요. 한 번 누르면 한 마디씩 길어지고, 다섯 마디 다음엔 다시 한 마디예요.",
      move:(s,i)=>adjust(s.map(x=>x-1),i,1,5).map(x=>x+1),
      done:s=>same(s,lengths),
      view:s=>grid(4,s.map((v,i)=>cell(i,'<span style="height:'+v*16+'%">'+img("craft172")+'</span><i style="top:'+lengths[i]*16+'%"></i>'+tag(v+"마디"),i+1+"번 줄 "+v+"마디",on(v===lengths[i]))).join(""),"harp")};
  },
  duet(b){
    const tune=b?[0,1,0,0,1,0,1,1,0,1]:[1,0,0,1,0,1,1,0,0,1];
    return sequence(tune,"한쪽이 소리를 낼 때 다른 쪽은 쉬어요. 위 악보가 물결이면 쉬고, 빈칸이면 줄을 뜯어 열 박자를 완성해요.",s=>
      stat("밀물과 썰물",s.length+" / 10")+
      grid(5,tune.map((x,i)=>'<div class="beat '+(i===s.length?"here":on(i<s.length))+'"><b>'+(x?"·":"≋")+'</b><span>'+(i>=s.length?i+1:s[i]?"♩":"쉼")+'</span></div>').join(""))+
      strip(["한 박자 쉬기","하프 뜯기"],(t,i)=>cell(i,img(i?"craft176":"coastShell")+tag(t),t)),2,"서로의 소리가 겹쳤어요. 위 악보를 살펴보세요.");
  },
  pages(){
    const lines=["장갑을 끼고 용은 처음으로 편지를 썼다.","성문이 닫히자 용은 혼자 남았다.","그 편지에는 딱 한마디, ‘내일도 올래?’","상처를 본 아이가 장갑을 건넸다.","혼자 불을 피우려다 손을 데었다."];
    return sequence([1,4,3,0,2],"‘성문이 닫히자’부터 시작해 이야기의 앞뒤가 이어지도록 낱장을 한 장씩 끼워요.",s=>
      '<div class="pages">'+[...s,...range(5).filter(i=>!s.includes(i))].map(i=>cell(i,'<b>'+(s.indexOf(i)+1||"✎")+'</b>'+lines[i],lines[i],on(s.includes(i)),s.includes(i))).join("")+'</div>',
      5,"앞쪽의 마지막 낱말이 다음 문장으로 이어져요.");
  },
  puppet(b){
    const target=b?[0,3,1]:[2,0,3];
    const angles=[-50,-15,18,55];
    return {initial:[1,2,0],count:3,desc:"조종줄을 당겨 용의 왼팔, 오른팔, 꼬리를 금빛 실루엣에 포개요. 한 줄이 옆 관절도 움직여요.",
      move:(s,i)=>s.map((v,j)=>mod(v+(i===j?1:i===0&&j===1?-1:i===1&&j===2?1:0),4)),
      done:s=>same(s,target),
      view:s=>{
        const limbs=arr=>arr.map((v,i)=>{
          const [x,y]=[[119,81],[183,81],[162,121]][i];
          return '<path transform="translate('+x+' '+y+') rotate('+(angles[v]*(i===0?-1:1))+')" d="'+(i===0?"M0 0 Q-30 -12 -67 0":i===1?"M0 0 Q25 -14 67 0":"M0 0 Q25 16 61 -6")+'"/>';
        }).join("");
        return '<div class="stage"><svg viewBox="0 0 300 190" fill="none" stroke-linecap="round"><defs><linearGradient id="jade" x2="0" y2="1"><stop stop-color="#8bdaa0"/><stop offset="1" stop-color="#115950"/></linearGradient></defs><g stroke="#f6deb2" stroke-width="1" opacity=".7"><path d="M122 68L108 0M175 66L192 0M147 68V0"/><path fill="#db8e43" d="M125 37L128 10 142 42M157 43L172 9 173 39"/></g><g stroke="#ffe197" stroke-width="19">'+limbs(target)+'</g><g stroke="#58b79a" stroke-width="12">'+limbs(s)+'</g>'+
        '<path fill="url(#jade)" stroke="#f1d597" stroke-width="3" d="M121 64Q102 59 102 25L141 39Q152 36 160 39L196 25Q197 54 177 62Q201 78 175 100Q194 154 150 155Q107 153 124 101Q102 89 121 64Z"/><path fill="#fdda94" d="M150 101Q177 145 149 147Q124 145 150 101"/><path stroke="#d49552" d="M141 125Q150 130 159 125M140 134Q149 139 160 134"/><path fill="#fcc674" d="M144 46L150 38 156 46 150 54Z"/><ellipse fill="#ffd4a3" cx="148" cy="86" rx="30" ry="22"/><circle fill="#172e32" cx="135" cy="61" r="5"/><circle fill="#172e32" cx="165" cy="61" r="5"/><path stroke="#823a28" stroke-width="3" d="M137 88Q149 98 160 88"/></svg></div>'+
        strip(["왼팔","오른팔","꼬리"],(t,i)=>cell(i,t,t,on(s[i]===target[i])));
      }};
  },
  popup(b){
    const presses=b?[0,3,5,8,10,14]:[1,4,6,11,13];
    const start=presses.reduce(around,Array(16).fill(0));
    return {initial:start,count:16,desc:"붉은 성벽을 모두 내려 초록 들판을 만들어요. 누른 곳과 상하좌우 네 칸이 함께 뒤집혀요.",
      move:around,done:s=>s.every(x=>!x),
      hint:s=>{
        // Each chosen first row determines all remaining rows.
        for(let first=0;first<16;first++){
          let attempt=s,chosen=[];
          for(let j=0;j<16;j++){
            if(j<4?first&(1<<j):attempt[j-4]){
              chosen.push(j);attempt=around(attempt,j);
            }
          }
          if(attempt.every(x=>!x))return chosen[0];
        }
        return -1;
      },
      view:s=>stat("책 밖으로 난 길","성벽 "+s.filter(Boolean).length+"칸")+
        grid(4,s.map((x,i)=>cell(i,x?"♜":img("sprout"),(row(i)+1)+"행 "+(col(i)+1)+"열 "+(x?"성벽":"풀밭"),x?"brick":"field")).join(""))};
  },
  sky(){
    const stars=[0,1,2,5,7,11,12,13];
    const clue=arr=>arr.map(i=>stars.includes(i)?1:0).join("").split(/0+/).filter(Boolean).map(t=>t.length).join(" ");
    return stencil(stars,"숫자만큼 별이 연이어 있어요. 숫자 사이에는 빈칸이 하나 이상 있어야 해요. 가로와 세로의 기록을 함께 맞춰요.",s=>
      '<div class="nightgrid"><i>✧</i>'+many(4,i=>'<b>'+clue(range(4).map(j=>4*j+i))+'</b>')+
      many(4,y=>'<b>'+clue(range(4).map(j=>4*y+j))+'</b>'+many(4,x=>{
        const i=y*4+x;
        return cell(i,s.includes(i)?"✦":"·",(y+1)+"행 "+(x+1)+"열 "+(s.includes(i)?"별":"빈칸"),on(s.includes(i)));
      }))+'</div>');
  },
  ray(){
    const mirrors=[0,2,3,5,8,11,14,15],stars=[13,6,1];
    function trace(s){
      let x=-1,y=3,dir=1;
      const track=[],vertices=["-1,175"],seen=new Set();
      while(true){
        x+=[0,1,0,-1][dir];y+=[-1,0,1,0][dir];
        vertices.push((x*50+25)+","+(y*50+25));
        const pos=y*4+x;
        if(x<0||x>=4||y<0||y>=4||seen.has(pos*4+dir))break;
        track.push(pos);seen.add(pos*4+dir);
        const idx=mirrors.indexOf(pos);
        if(idx!==-1)dir=dir^(s[idx]?3:1);
      }
      return {track,vertices,exit:x===4&&y===0};
    }
    const initial=mirrors.map(()=>1);
    return {initial,count:mirrors.length,desc:"거울을 눌러 기울기를 바꿔요. 왼쪽 아래에서 나온 빛이 별 세 개를 모두 지나 오른쪽 위로 나가야 해요.",
      move:(s,i)=>adjust(s,i,1,2),done:s=>{const r=trace(s);return r.exit&&stars.every(x=>r.track.includes(x))},
      view:s=>{
        const r=trace(s);
        return stat("입구 · 왼쪽 아래","출구 · 오른쪽 위")+'<div class="rayboard">'+grid(4,many(16,i=>{
          const idx=mirrors.indexOf(i);
          return idx<0?'<i class="'+on(r.track.includes(i))+'">'+(stars.includes(i)?"✦":"·")+'</i>':cell(idx,s[idx]?"╲":"╱",(row(i)+1)+"행 "+(col(i)+1)+"열 거울",on(r.track.includes(i)));
        }))+'<svg viewBox="0 0 200 200"><polyline points="'+r.vertices.join(" ")+'" fill="none" stroke="#ffdf68" stroke-width="3"/></svg></div>';
      }};
  },
  signal(b){
    const words=b?["마","중","갈","게"]:["집","에","있","어"];
    const code=b?["–·","·–","··","––"]:["··","––","·–","–·"];
    const order=b?[2,0,3,1]:[3,1,0,2];
    const sequenceBits=code.join("").split("").map(x=>Number(x==="–"));
    const g=sequence(sequenceBits,"왼쪽부터 한 글자씩 신호 두 번을 붙여 답장해요. 표에서 점은 짧은 빛, 선은 긴 빛이에요.",s=>
      strip(order,j=>'<div class="keycard">'+words[j]+'<b>'+code[j]+'</b></div>')+
      '<div class="telegram">'+words.map((v,i)=>'<b class="'+(i===rowFor(s)?"here":"")+'">'+v+
        '<span>'+[0,1].map(j=>["·","–"][s[2*i+j]]??"□").join("")+'</span></b>').join("")+'</div>'+
      strip(["· 짧게","– 길게"],(t,i)=>cell(i,img(i?"icebeam":"craft192")+tag(t),t)),2,"점과 선의 순서를 확인해요. 맞춘 신호는 그대로예요.");
    function rowFor(s){return Math.floor(s.length/2)}
    return g;
  },
  reunion(b,memories){
    const order=[4,1,5,0,2,6,3],people=["리오","보니","마일로","키라","마레","에다","이든"];
    const clues=[["방울을 단 삼색이와 춤췄어요.","춤 선생님과 다시 만났어요."],["어제 반죽 한 숟갈을 남겨요.","처음으로 제 별을 구웠어요."],["떠내려온 나무를 엮었어요.","갈대로 막내의 요람을 만들었어요."],["경사로 끝에 두 발자국을 새겼어요.","친구와 승강대를 움직였어요."],["아이들의 첫 합창을 지휘했어요.","소라로 할머니의 소리를 들었어요."],["용의 양손에 장갑을 끼웠어요.","용을 위해 연을 띄웠어요."],["집 창문에 신호 거울을 달았어요.","엄마를 마중하러 얼음 위로 나갔어요."]];
    const old=["운하에서 가면을 만들었어요.","설탕으로 팽이를 만들었어요.","수달의 이사를 도왔어요.","홍옥 광차를 고쳤어요.","바다와 하프를 연주했어요.","용이 나오는 책을 썼어요.","길잡이별을 숨겼어요."];
    const names=[2,0,4,6,3,1,5];
    return sequence(order,"돌아온 기념품과 한마디를 보고 주인을 찾아요. 먼저 모았던 결말이 회랑에 나타나요.",s=>{
      const j=order[s.length];
      return '<div class="claim">'+img("craft"+(j+13)+5)+'<b>'+(memories[j]?clues[j][Number(memories[j]==="b")]:old[j])+'</b></div>'+
        grid(4,names.map(i=>cell(i,img("guest"+(13+i))+tag(people[i]),people[i],on(s.includes(i)),s.includes(i))).join("")+'<i class="tile">'+s.length+' / 7</i>',"people");
    },7,"기념품이 처음 만들어진 마을을 떠올려 보세요.");
  },
  clock(){
    const targets=[3,7,11],gains=[[1,2,0],[0,1,-1],[1,0,1]];
    return {initial:[8,11,9],count:3,desc:"세 시, 일곱 시, 열한 시를 맞춰요. 왼쪽을 돌리면 가운데가 두 칸, 가운데는 오른쪽을 거꾸로, 오른쪽은 왼쪽을 한 칸 밀어요.",
      move:(s,i)=>s.map((x,j)=>mod(x+gains[i][j],12)),done:s=>same(s,targets),
      view:s=>stat("다온 · 키라 · 미라","3시　7시　11시")+
        strip(s,(x,i)=>cell(i,'<span class="watch"><i style="transform:rotate('+30*x+'deg)"></i></span>'+tag((x||12)+"시 ↻"),(i+1)+"번 시계 "+(x||12)+"시",on(x===targets[i])))};
  },
  parade(b){
    const jump=b?7:5;
    const order=range(12).map(i=>mod((i+1)*jump,12));
    return sequence(order,"12시에서 시계 방향으로 "+jump+"칸씩 건너뛰며 손님을 태워요. 이미 켜진 자리도 한 칸으로 세고, 마지막에 내 자리로 돌아와요.",s=>
      '<div class="dialface midnight">'+many(12,i=>orbit(i,12,41,cell(i,(i?img("guest"+(i+9)):img("moon"))+tag(i||12),(i||12)+"시",on(s.includes(i))+(i===(s.at(-1)||0)?" here":""),s.includes(i))))+
      '<div class="march">'+img("ride20")+'<b>'+s.length+' / 12</b></div></div>',12,"지금 자리 다음 칸을 하나로 세고 시계 방향으로 가요.");
  }
 };
 function orbit(i,n,r,html,offset=0){
   const a=(i+offset)*2*Math.PI/n;
   return '<div class="orbit" style="left:'+(50+r*Math.sin(a))+'%;top:'+(50-r*Math.cos(a))+'%">'+html+'</div>';
 }
 function create(id,side,memories=[]){return specs[id](side==="b",memories)}
 function replay(g,moves){
   let s=g.initial;
   for(const i of moves){
     if(i<0||i>=g.count||g.done(s))return null;
     s=g.move(s,i);
     if(!s)return null;
   }
   return s;
 }
 return {create,guide,replay,tone};
})();
