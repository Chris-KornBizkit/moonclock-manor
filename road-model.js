"use strict";

// The manor and the train share one atomic save, never a board or an inventory.
const roadModel = (() => {
  const cities=100, total=cities*65;
  const coachStops=[0,7,11,16,21,26,31,36,41,46,51,56,61,66,71,76,81,86,91,96];
  // Family numbers 11–13 are the original shared cloth, gear and wood bins.
  const common=f=>f>=11 && f<=13;
  const family=city=>city<10?city+1:city+4;
  const sourceCity=f=>f>13?f-4:f-1;
  const array = (n, fn) => Array.from({length:n}, (_,i) => fn(i));
  const range = (x,n) => Number.isInteger(x) && x>=0 && x<n;
  const list = (a,n,check) => Array.isArray(a) && a.length===n && a.every(check);
  const count = s => Math.floor(s.progress/65);
  const current = s => Math.min(cities*5-1,Math.floor(s.progress/13));
  const fresh = () => ({
    version:1, active:true, progress:0, board:Array(25).fill(0),
    looks:Array(50).fill(-1), jobs:Array(50).fill(false), routes:Array(10).fill(0),
    furniture:array(10,i=>i), finish:Array(10).fill(0), display:[-1,-1],
    lights:[0,0], run:null, moves:[]
  });
  // A save expands by one ten-city leg only after its last first ride.
  // Existing folders, supply bins, coach choices and replays keep their IDs.
  function extend(s) {
    const first=s.version*10;
    if(first<cities && s.progress===first*65) {
      for(let i=first;i<first+10;i++) {
        s.routes.push(0);
        s.finish.push(0);
        s.furniture.push(i);
        for(let j=0;j<5;j++){s.jobs.push(false);s.looks.push(-1)}
      }
      if(s.version===1) s.lamps=[-1,-1];
      s.lamps.push(-1,-1);
      s.lights.push(0,0);
      s.display.push(-1,-1);
      s.version++;
      if(first===30) s.letters=Array(s.lights.length).fill(-1);
      if(first>=40) s.letters.push(-1,-1);
      if(first===40) s.tracks=Array(s.lights.length).fill(-1);
      if(first>=50) s.tracks.push(-1,-1);
      if(first===50) s.engine={trim:0,whistle:0,started:false};
      if(first===60) s.panes=Array(s.lights.length).fill(-1);
      if(first>=70) s.panes.push(-1,-1);
      if(first===70) {
        s.shells=Array(s.lights.length).fill(-1);
        s.beacon=false;
      }
      if(first>=80) s.shells.push(-1,-1);
      if(first===80) s.dials=Array(s.lights.length).fill(-1);
      if(first===90) {
        s.dials.push(-1,-1);
        s.stamps=Array(s.lights.length).fill(-1);
        s.midnight=0;
        s.message=0;
      }
    }
    return s;
  }
  const cap = f => common(f) ? (f===11 ? 3 : 4) : 6;
  const unit = i => Math.floor(i/10);
  function order(s,job=-1) {
    const a=job<0?current(s):job, c=Math.floor(a/5), act=a%5;
    const base=10*family(c), step=s.progress%13;
    const supply=110+(a+c)%3*10;
    if(job>=0) return [base+4+act%2,supply+3];
    if(!step || step===6 || step===12 || s.progress===total) return [];
    const k=step<6?step-1:step-2;
    const levels=[2,1,2,3,3,2,3,4,3,4+Math.floor(act/2)];
    const aux=110+10*((k+a+c)%3);
    if(k===1 || k===5) return [aux+2+(act>=2?1:0)];
    const needs=[base+levels[k]];
    if(k===4||k===8||k===9) needs.push(aux+(k===9?cap(unit(aux)):2));
    return needs;
  }
  function move(board,from,to) {
    const v=board[from];
    if(!v||from===to) return false;
    if(v===board[to] && v%10<cap(unit(v))) {
      board[from]=0;
      board[to]++;
    } else [board[to],board[from]]=[v,board[to]];
    return true;
  }
  function supply(s,item) {
    const slot=s.board.indexOf(0);
    if(slot<0) return false;
    s.board[slot]=item;
    return true;
  }
  function install(s,job=-1) {
    const needs=order(s,job);
    if(!needs.length || !needs.every(x=>s.board.includes(x))) return false;
    if(job>=0 && (s.jobs[job] || s.progress<(job+1)*13)) return false;
    needs.forEach(x=>s.board[s.board.indexOf(x)]=0);
    if(job<0) s.progress++;
    else s.jobs[job]=true;
    return true;
  }

  // The fourth challenge uses the signature mechanism of the destination.
  // Earlier stops introduce other devices from the mail train.
  function trial(a) {
    const city=Math.floor(a/5), act=a%5;
    if(city>=40) return easternTrial(city,act);
    if(city>=30) return plainsTrial(city,act);
    if(city>=20) return trailTrial(city,act);
    if(city>=10) return northernTrial(city,act);
    const kind=act===3?city:(city+[1,3,6][act])%10;
    const size=[4,3,3,4,5,4,4,3,4,act===3?10:4][kind];
    const seq=[1,2,8,9].includes(kind), mod=[4,3,3,3,3,2,3,3,4,10][kind];
    const start=array(size,i=>(a+i*2+1+Math.floor(i/2))%mod);
    let goal=array(size,i=>(i*7+city+act+2)%mod);
    if(kind===0) goal=[1,2,0,3];
    if(kind===1) goal=[a%3,(a+2)%3,(a+1)%3];
    if(kind===2) goal=[0,1,2];
    if(kind===4) goal.fill(1);
    if(kind===5) goal=[0,1,1,0];
    if(kind===6) goal=[1,2,1,0];
    if(kind===7) goal=[1,1,1];
    if(kind===8) goal=[2,0,3,1];
    if(kind===9) goal=array(size,i=>i);
    if(!seq&&goal.every((x,i)=>x===start[i])) start[0]=(goal[0]+1)%mod;
    return {kind,size,seq,mod,start,goal};
  }
  function northernTrial(city,act) {
    // Linked dials only drive their right neighbor. Restoring from left
    // to right always works and an entire revolution cancels both effects.
    const kind=act===3?city:10+(city-10+[1,3,5][act])%9;
    const mod=[2,3,4,3,5,4,3,5,4,10][kind-10];
    const seq=[12,14,17,19].includes(kind);
    const size=seq?mod:4+(city+act)%2;
    const linked=[10,13,15,18].includes(kind);
    const start=array(size,i=>(city+2*act+i+Math.floor(i/2))%mod);
    let goal=array(size,i=>(city+act+i*2+Math.floor(i/3))%mod);
    if(seq) goal=array(size,i=>kind===19?i:(city+act+size-i)%size);
    if(kind===10) goal.fill(1);
    if(kind===15) goal.fill(0);
    if(kind===16&&goal.every((x,i)=>x===goal[size-i-1])) goal[0]=(goal[0]+1)%mod;
    if(!seq&&goal.every((x,i)=>x===start[i])) start[0]=(start[0]+1)%mod;
    return {kind,mod,seq,size,linked,start,goal};
  }
  // Five film strips rotate independently. A zero offset is in register.
  function filmTrial(city) {
    return {
      kind:30, film:true, size:5, mod:5, seq:false,
      start:array(5,i=>(city*3+i*2+1)%5), goal:Array(5).fill(0)
    };
  }
  function trailTrial(city,act) {
    if(act===2) return filmTrial(city);
    const kind=act===3?city:20+(city-20+[2,5][act])%9;
    const mod=[3,4,4,4,5,4,3,3,4,10][kind-20];
    const seq=[21,24,25,28,29].includes(kind),linked=[20,23,26].includes(kind);
    const size=seq?mod:4+(city+act)%2;
    const start=array(size,i=>(city+i*3+act)%mod);
    const goal=seq?array(size,i=>kind===29?i:(city+act+mod-i)%mod)
      :array(size,i=>(city+2*i+act*2+1)%mod);
    if(!seq&&goal.every((v,i)=>v===start[i])) start[0]=(start[0]+1)%mod;
    return {kind,mod,seq,size,linked,start,goal};
  }
  function plainsTrial(city,act) {
    if(act===1) return filmTrial(city);
    // Each pick identifies one part of a letter. Save only the successful
    // choices, like a sequence lock, so hints and resume work identically.
    if(act===2) return {
      kind:40, letter:true, mod:3, size:3, seq:true, start:[],
      goal:array(3,i=>(city+2*i)%3)
    };
    const kind=act===3?city:30+(city-30+4)%9;
    const mod=[4,4,3,5,3,4,3,4,3,10][kind-30];
    const seq=[31,33,35,37,39].includes(kind), linked=[30,34,38].includes(kind);
    const size=seq?mod:4+(city+act)%2;
    const start=array(size,i=>(city+act+2*i)%mod);
    const goal=array(size,i=>seq?(kind===39?i:(city+act+mod-i)%mod)
      :(city+act+1+i+Math.floor(i/2))%mod);
    return {kind,mod,seq,size,linked,start,goal};
  }
  // The melody is both a visual score and a playable souvenir. Note codes
  // are indices into the same five keys on the puzzle and in the carriage.
  const scores=[
    [0,2,3,2,0],[2,1,2,4,3],[0,0,3,2,1],[1,3,4,3,1],[4,3,2,0,2],
    [2,4,2,1,0],[0,3,4,3,0],[1,2,1,3,4],[4,2,3,1,2],[0,2,3,4,0]
  ];
  // Every junction lies on the single path between the two exterior ports.
  // The two directions on a straight tile are equivalent under a half-turn.
  function wireTrial(city) {
    const path=[..."012543678 036785412 674301258 014367852 630125478 678543012 036741258 630147852 012543678 674301258".split(" ")[city-50]].map(Number);
    const wires=array(9,i=>{
      const p=path.indexOf(i), dir=d=>({1:0,3:1,"-1":2,"-3":3})[d];
      return [p===0?2:dir(path[p-1]-i),p===8?0:dir(path[p+1]-i)];
    });
    return {kind:61, wires, path, mod:4, size:9, seq:false, goal:Array(9).fill(0),
      start:array(9,i=>(city*3+i*(city%3+1)+Math.floor(i/3))%4)};
  }
  // Rotating a band four times restores its original horizontal offset.
  function paneTrial(city) {
    const n=city-60;
    return {kind:80,pane:true,mod:4,size:3,seq:false,goal:[0,0,0],
      start:[n===9?3:1+n%3,1+Math.floor(n/3)%3,1+(n+Math.floor(n/3)+1)%3]};
  }
  // A lamp switches together with its orthogonal neighbors. Each press is
  // reversible, so any intermediate board retains a path back to the signal.
  function flash(grid,i) {
    for(const k of [i,i-3,i+3,i-1,i+1])
      if(k>=0 && k<9 && Math.abs(k%3-i%3)<=1) grid[k]^=1;
  }
  function beaconTrial(city) {
    const n=city-70;
    const goal=[186,341,365,273,170,325,495,238,381,511][n];
    const presses=[5,130,84,276,195,85,302,397,119,471][n];
    const bits=v=>array(9,i=>(v>>i)&1);
    const start=bits(goal);
    const plan=bits(presses);
    plan.forEach((lit,i)=>{if(lit) flash(start,i)});
    return {kind:81,beacon:true,mod:2,size:9,seq:false,goal:bits(goal),start,plan};
  }
  // A turn advances the selected cog and drives the one on its right back.
  function gearTrial(city){
    const start=["121","231","313","212","112","132","321","332","113","223"][city-80];
    return {kind:100,gear:true,mod:4,size:3,seq:false,start:[...start].map(Number),goal:[0,0,0]};
  }
  // Stable layouts keep the cards in place across reloads. The save contains
  // matched pairs followed by at most one turn still face up.
  function stampTrial(city){
    const layouts=["01202313","10323201","01322310","32013012","21203103",
      "12300321","20311032","31020213","32102310","03121302"];
    return {kind:101,pairs:true,mod:2,size:8,seq:false,deck:[...layouts[city-90]].map(Number)};
  }
  function readPairs(t,moves) {
    let matched=0;
    while(matched+1<moves.length&&t.deck[moves[matched]]===t.deck[moves[matched+1]]) matched+=2;
    const value=moves.slice(0,matched), face=moves.slice(matched);
    const hint=t.deck.findIndex((v,i)=>!value.includes(i)&&
      (face.length!==1||i!==face[0]&&v===t.deck[face[0]]));
    return {...t,face,value,done:matched===8,hint};
  }
  function easternTrial(city,act) {
    if(act===1) return filmTrial(city);
    if(act===2) {
      if(city>=90) return stampTrial(city);
      if(city>=80) return gearTrial(city);
      if(city>=70) return beaconTrial(city);
      if(city>=60) return paneTrial(city);
      if(city>=50) return wireTrial(city);
      return {kind:60, melody:true, size:5, mod:5, seq:true, start:[], goal:scores[city-40]};
    }
    const base=Math.floor(city/10)*10;
    const kind=act===3?city:base+(city-base+3+Math.floor(city/10))%9;
    const j=kind-base, mod=[4,4,3,5,3,4,3,4,3,10][j];
    const seq=[1,3,5,7,9].includes(j), linked=[0,4,8].includes(j);
    const size=seq?mod:4+(city+act)%2;
    const start=array(size,i=>(2*city+act+i+Math.floor(i/2))%mod);
    const goal=array(size,i=>seq?(j===9?i:(city+act+mod-i)%mod)
      :(city+act+3*i+Math.floor(i/3))%mod);
    if(!seq && goal.every((v,i)=>v===start[i])) start[0]=(goal[0]+1)%mod;
    return {kind,mod,seq,size,linked,start,goal};
  }
  function solve(a,moves) {
    const t=trial(a);
    if(t.pairs) return readPairs(t,moves);
    const value=t.seq?moves.slice():t.start.slice();
    if(t.beacon) {
      for(const i of moves){flash(value,i);t.plan[i]^=1}
      const next=t.goal.findIndex((v,i)=>v!==value[i]);
      return {...t,value,next,done:next<0,hint:t.plan.indexOf(1)};
    }
    if(!t.seq) for(const i of moves) {
      value[i]=(value[i]+1)%t.mod;
      if(t.gear&&i+1<t.size) value[i+1]=(value[i+1]+t.mod-1)%t.mod;
      if(t.linked&&i+1<t.size) value[i+1]=(value[i+1]+1)%t.mod;
    }
    if(t.wires) t.wires.forEach(([p,q],i)=>{if(Math.abs(p-q)===2) value[i]%=2});
    const next=t.goal.findIndex((v,i)=>v!==value[i]);
    return {...t,value,next,done:next<0, hint:t.seq?t.goal[next]:next};
  }
  function challenge(s,i) {
    const a=current(s),t=solve(a,s.moves);
    if(t.done || !range(i,t.size) || (t.seq&&i!==t.hint)) return false;
    if(t.pairs){
      if(t.value.includes(i)||t.face.length===1&&t.face[0]===i) return false;
      if(t.face.length===2) s.moves=t.value;
    }
    s.moves.push(i);
    // A complete revolution returns a dial to its starting position.
    if(!t.seq && s.moves.filter(x=>x===i).length===t.mod)
      s.moves=s.moves.filter(x=>x!==i);
    return true;
  }
  function arrive(s) {
    const {city,route}=s.run;
    const first=s.routes[city]===0;
    s.routes[city]|=1<<route;
    s.run=null;
    if(first) {s.progress++;extend(s)}
    return first;
  }

  const lampReady=(s,i)=>i>=10 && i<cities && s.jobs.length>=5*(i+1) &&
    s.jobs.slice(5*i,5*i+5).every(Boolean);
  function valid(s) {
    if(!s || !Number.isInteger(s.version)||!range(s.version-1,cities/10) || typeof s.active!=="boolean") return false;
    const legacy=s.version===1, limit=s.version*10, stops=limit*5, rooms=s.version*2;
    if(!range(s.progress,limit*65+1)||s.progress<(limit-10)*65) return false;
    const n=count(s), a=current(s), at=s.progress%13, r=s.run;
    const item=x=>x===0 || (range(x,(cities+4)*10) && unit(x)>0 &&
      (common(unit(x))||sourceCity(unit(x))<Math.min(limit,n+1)) && x%10>0 && x%10<=cap(unit(x)));
    if(!list(s.board,25,item) ||
       !list(s.looks,stops,(v,i)=>s.progress>=i*13+7?range(v,2):v===-1) ||
       !list(s.jobs,stops,(v,i)=>v===false || (v===true&&s.progress>=(i+1)*13)) ||
       !list(s.routes,limit,(v,i)=>i<n?range(v-1,7):v===0) ||
       !list(s.furniture,limit,(v,i)=>i<n?range(v,n):v===i) || new Set(s.furniture).size!==limit ||
       !list(s.finish,limit,(v,i)=>range(v,i<n?3:1)) || !list(s.lights,rooms,v=>range(v,3)) ||
       !list(s.display,rooms,v=>v===-1 || (range(v,stops)&&s.jobs[v]))) return false;
    if(!legacy && !list(s.lamps,rooms,(v,j)=>v===-1 ||
      (range(v,limit)&&lampReady(s,v)&&n>=coachStops[j]))) return false;
    if(s.version>=4 && !list(s.letters,rooms,(v,j)=>v===-1 ||
      (range(v,10)&&v+31<=n&&n>=coachStops[j]))) return false;
    if(s.version>=5 && !list(s.tracks,rooms,(v,j)=>v===-1 ||
      (range(v,10)&&v+41<=n&&n>=coachStops[j]))) return false;
    if(s.version>=6) {
      const e=s.engine;
      if(!e||!range(e.trim,3)||!range(e.whistle,3)||typeof e.started!=="boolean"||
        (n<51&&(e.trim||e.whistle))||(n<60&&e.started)) return false;
    }
    const decoration=(slots,first)=>list(slots,rooms,(id,j)=>id===-1||
      (range(id,10)&&first+id<=n&&n>=coachStops[j]));
    if(s.version>=7&&!decoration(s.panes,61)) return false;
    if(s.version>=8&&(!decoration(s.shells,71)||typeof s.beacon!=="boolean"||
      (s.beacon&&n<80))) return false;
    if(s.version>=9&&!decoration(s.dials,81)) return false;
    if(s.version>=10&&(!decoration(s.stamps,91)||!range(s.midnight,12)||!range(s.message,4)||
       (s.midnight&&s.progress!==total)||(s.message&&!s.midnight))) return false;
    if(r!==null && !(r && range(r.city,limit) && range(r.route,3) && range(r.leg,5) &&
      (r.city<n || s.progress===r.city*65+64))) return false;
    if(!Array.isArray(s.moves)) return false;
    if(!s.moves.length) return true;
    if(at!==12 || a%5===4) return false;
    const t=trial(a);
    if(t.pairs) return s.moves.length<=t.size&&new Set(s.moves).size===s.moves.length&&
      s.moves.every(i=>range(i,t.size))&&readPairs(t,s.moves).face.length<=2;
    return s.moves.length<=t.size*(t.seq?1:t.mod-1) &&
      s.moves.every((v,i)=>range(v,t.size) && (t.seq?v===t.goal[i]:s.moves.filter(x=>x===v).length<t.mod));
  }
  return {scores,coachStops,lampReady,cities,total,extend,common,family,sourceCity,array,count,current,fresh,unit,cap,order,install,move,supply,trial,solve,challenge,arrive,valid};
})();
