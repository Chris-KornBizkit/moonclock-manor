"use strict";

function prepareKits(n,book){
  const kits={},layouts={},ateliers={},recipes={};
  for(const [index,lines] of book.kits.entries()){
    const key=["start","a","b"][index];
    const labels=kits[key]={},pairs=recipes[key]=[],board=Array(12);
    const path=Array.from(benchPaths[n-firstBook].split(" ")[index],x=>parseInt(x,12));
    const item=(token,source)=>{
      const [image,name]=source.split(":");
      labels[token]=[name,image];
      return token;
    };
    for(const [k,side] of ["L","R"].entries()){
      const words=lines[k].split(" ");
      for(let row=0;row<3;row++){
        const [a,b]=words[2*row].split("+");
        const one=item(side+row,a);
        const two=b?item(side+(8+row),b):one;
        pairs.push([one,two,item(side+(row+3),words[row*2+1])]);
        const offset=k*6+row*2;
        board[path[offset]]=one;board[path[offset+1]]=two;
      }
      pairs.push([side+3,side+4,item(side+6,words[6])],[side+6,side+5,item(side+7,words[7])]);
    }
    if(index)pairs.push(["L7","R7",item("win",lines[2])]);
    const pin=path[(n+index)%2?5:11];
    ateliers[key]={board,spots:index?{[pin]:"win"}:{[path[5]]:"L7",[path[11]]:"R7"}};
    layouts[key]=board.map((_,j)=>board[(j*5+n+index*3)%12]).join(" ");
  }
  return {kits,layouts,ateliers,recipes};
}


// Share the board and move history code without loading other chapters.
function makePuzzles(build){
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
 const specs=build({many,range,same,mod,toggle,row,col,near,img,cell,grid,stat,tag,strip,on,adjust,around,sequence,stencil,dial,orbit});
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
}
