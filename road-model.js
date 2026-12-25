"use strict";

// The manor and the train share one atomic save, never a board or an inventory.
const roadModel = (() => {
  const total = 650;
  const array = (n, fn) => Array.from({length:n}, (_,i) => fn(i));
  const range = (x,n) => Number.isInteger(x) && x>=0 && x<n;
  const list = (a,n,check) => Array.isArray(a) && a.length===n && a.every(check);
  const count = s => Math.floor(s.progress/65);
  const current = s => Math.min(49,Math.floor(s.progress/13));
  const fresh = () => ({
    version:1, active:true, progress:0, board:Array(25).fill(0),
    looks:Array(50).fill(-1), jobs:Array(50).fill(false), routes:Array(10).fill(0),
    furniture:array(10,i=>i), finish:Array(10).fill(0), display:[-1,-1],
    lights:[0,0], run:null, moves:[]
  });
  const cap = family => family<=10 ? 6 : family===11 ? 3 : 4;
  const unit = i => Math.floor(i/10);
  function order(s,job=-1) {
    const a=job<0?current(s):job, c=Math.floor(a/5), act=a%5;
    const base=10*(c+1), step=s.progress%13;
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
    const city=Math.floor(a/5), act=a%5, kind=act===3?city:(city+[1,3,6][act])%10;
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
  function solve(a,moves) {
    const t=trial(a);
    const value=t.seq?moves.slice():t.start.slice();
    if(!t.seq) for(const i of moves) value[i]=(value[i]+1)%t.mod;
    const next=t.goal.findIndex((v,i)=>v!==value[i]);
    return {...t,value,next,done:next<0, hint:t.seq?t.goal[next]:next};
  }
  function challenge(s,i) {
    const a=current(s),t=solve(a,s.moves);
    if(t.done || !range(i,t.size) || (t.seq&&i!==t.hint)) return false;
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
    if(first) s.progress++;
    return first;
  }

  function valid(s) {
    if(!s || s.version!==1 || typeof s.active!=="boolean" || !range(s.progress,total+1)) return false;
    const n=count(s), a=current(s), at=s.progress%13, r=s.run;
    const item=x=>x===0 || (range(x,135) && unit(x)>0 &&
      (unit(x)<=Math.min(10,n+1)||unit(x)>10) && x%10>0 && x%10<=cap(unit(x)));
    if(!list(s.board,25,item) ||
       !list(s.looks,50,(v,i)=>s.progress>=i*13+7?range(v,2):v===-1) ||
       !list(s.jobs,50,(v,i)=>v===false || (v===true&&s.progress>=(i+1)*13)) ||
       !list(s.routes,10,(v,i)=>i<n?range(v-1,7):v===0) ||
       !list(s.furniture,10,(v,i)=>i<n?range(v,n):v===i) || new Set(s.furniture).size!==10 ||
       !list(s.finish,10,(v,i)=>range(v,i<n?3:1)) || !list(s.lights,2,v=>range(v,3)) ||
       !list(s.display,2,v=>v===-1 || (range(v,50)&&s.jobs[v]))) return false;
    if(r!==null && !(r && range(r.city,10) && range(r.route,3) && range(r.leg,5) &&
      (r.city<n || s.progress===r.city*65+64))) return false;
    if(!Array.isArray(s.moves)) return false;
    if(!s.moves.length) return true;
    if(at!==12 || a%5===4) return false;
    const t=trial(a);
    return s.moves.length<=t.size*(t.seq?1:t.mod-1) &&
      s.moves.every((v,i)=>range(v,t.size) && (t.seq?v===t.goal[i]:s.moves.filter(x=>x===v).length<t.mod));
  }
  return {total,array,count,current,fresh,unit,cap,order,install,move,supply,solve,challenge,arrive,valid};
})();
