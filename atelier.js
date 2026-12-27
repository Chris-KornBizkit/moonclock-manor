"use strict";
document.body.innerHTML=`
<div id="wrap">
<header><div class="brand"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="15"/><path d="M22 7a9 9 0 1 0 2 14 10 10 0 0 1-11-12M16 4v3M28 16h-3M16 25v3M7 16H4M15 13l1 4 5-1M23 10v5m-2.5-2.5h5"/></svg>달시계 우편국 <button class="tag" data-act="exit">저택으로</button></div><nav></nav></header>
<main>
<section id="scene"><div><div class="overline">시즌 1　·　제12장</div><h1>강을 거슬러 온 종이학</h1></div><div id="feature"></div><div id="speech"></div></section>
<section id="paper"><div class="rail"><div id="loc"></div><div id="progress"></div></div><h2 id="title"></h2><p id="sub"></p><div id="panel"></div></section>
</main>
<footer><span id="saved">12장 · 여행 수첩</span><button data-act="exit">저택으로</button></footer>
</div>
<dialog id="modal" aria-labelledby="mt"></dialog>
`;
const assets=new Proxy({}, {get:(_,key)=>(typeof storyArt==="function"&&storyArt(key))||"assets/"+key+".webp"});
const $=id=>document.getElementById(id);
const icons={sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 4q8 8 0 16',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',journal:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',help:'M12 21a9 9 0 1 0-.01 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.3',undo:'M8 4l-5 5 5 5M3 9h10a6 6 0 1 1 0 12H8',spark:'M10 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9ZM19 2v6m-3-3h6',right:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19L19 5',redo:'M5 4v6h6M5 10a8 8 0 1 1 0 6',check:'M4 12l5 5L20 6'};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
const pic=(id,alt='')=>'<img draggable="false" src="'+assets[id]+'" alt="'+alt+'">';
const button=(act,t,cls='btn go',symbol='')=>'<button class="'+cls+'" data-act="'+act+'">'+(symbol?icon(symbol):'')+t+'</button>';
const small=(act,t,s)=>button(act,t,'small',s);
const navBtn=(act,tip,s)=>'<button data-act="'+act+'" title="'+tip+'" aria-label="'+tip+'">'+icon(s)+'</button>';
function beep(k=0,duration=.5,hz){
 if(game.mute||!window.AudioContext)return;
 try{sound??=new AudioContext();if(sound.state==='suspended')sound.resume();let at=sound.currentTime,osc=sound.createOscillator(),gain=sound.createGain();
 osc.frequency.value=hz??[392,440,523.25,659,784,988][k%6];gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.13,at+.015);gain.gain.exponentialRampToValueAtTime(.001,at+duration);osc.connect(gain).connect(sound.destination);osc.start();osc.stop(at+duration+.03)}catch{}
}
function nav(){document.querySelector('nav').innerHTML=navBtn('journal','여행 수첩','journal')+navBtn('sound',game.mute?'소리 켜기':'소리 끄기',game.mute?'mute':'sound')+navBtn('help','놀이 방법','help')}
function pop(title,body){
 const box=$('modal');box.innerHTML='<div class="row"><h2 id="mt">'+title+'</h2>'+navBtn('dismiss','닫기','close')+'</div>'+body;
 if(!box.open)box.showModal();box.scrollTop=0
}
function hint(t){if($('hint'))$('hint').textContent=t}
function popUp(msg){const x=document.createElement('div');x.className='toast';x.textContent=msg;document.body.append(x);setTimeout(()=>x.remove(),1800)}
const toolbar=(left='',mid='',right=small('hint','힌트','spark'))=>'<div id="hint" role="status" aria-live="polite"></div><div class="toolbar">'+left+mid+right+'</div>';
function header(t,u){$('title').textContent=t;$('sub').textContent=u}
let sound=null,sel=-1,historyStack=[],drag=null,suppress=false,hints=[];
const adjacent=(a,b)=>Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1;
function medalBoard(){return ateliers[setKey()]}
function fitGoal(b){return Object.entries(medalBoard().spots).every(([i,x])=>b[i]===x)}
function solution(board){
 const closed=new Set(),pins=medalBoard().spots;
 function visit(b){
  if(fitGoal(b))return true;
  const key=b.join('|');if(closed.has(key))return false;
  closed.add(key);
  for(let a=0;a<12;a++){
   if(!b[a]||pins[a])continue;
   for(const z of [a-4,a-1,a+1,a+4]){
    if(!b[z]||!adjacent(a,z))continue;
    const product=match(b[a],b[z]);if(!product)continue;
    const next=b.slice();next[a]=null;next[z]=product;
    if(visit(next))return [a,z]
   }
  }
  return false;
 }
 return visit(board);
}
function expertInfo(){
 const label=game.expert?'일반 작업대로 바꾸기':'장인 도전 시작';
 const rules='<p class="note">붙어 있는 두 재료만 합칩니다. 대각선과 빈칸 이동은 쓸 수 없어요. 먼저 누른 물건이 두 번째 칸으로 들어갑니다.</p><p class="note">붉은 테두리 안의 작은 그림은 그 자리에서 완성할 물건이에요. 이 칸의 재료는 밖으로 꺼낼 수 없어요. 성공하면 수첩에 장인 소인이 찍힙니다.</p><p class="footnote">모드를 바꾸거나 다시 놓으면 현재 작업대만 처음 상태로 돌아가요. 앞 장면과 수집한 소인은 그대로예요.</p>';
 pop('장인 도전',rules+button('expertSwap',label)+(game.expert?button('expertRestart','도전 다시 놓기','btn'):'')+button('dismiss','돌아가기','btn'));
}
function switchBoard(change){
 if(change)game.expert=!game.expert;game.board=game.expert?[...medalBoard().board]:layouts[setKey()].split(' ');
 historyStack=[];sel=-1;hints=[];record();$('modal').close();draw();
}
const parts=()=>recipes[setKey()];
function match(a,b){return parts().find(([x,y])=>x===a&&y===b||x===b&&y===a)?.[2]}
const made=k=>game.board.includes(k);
function legal(){
 if(game.expert)return solution(game.board)||[];
 for(const [a,b] of parts()){
  let x=game.board.indexOf(a),y=game.board.indexOf(b,x===-1||a!==b?0:x+1);
  if(x>=0&&y>=0)return[x,y];
 }
 return [];
}
const who=k=>catalog[k][0];
function showBench(first,pop){
 $('panel').innerHTML='<div class="targets">'+goals().map(k=>'<button class="target '+(made(k)?'ok':'')+'" data-act="recipe">'+item(k)+who(k)+(made(k)?icon('check'):' <span>0/1</span>')+'</button>').join('')+'</div><div id="board" aria-label="합성 작업대"></div>'+toolbar(small('undo','되돌리기','undo'),small('recipe','조합법','journal'));
 redraw(pop);
 $('board').addEventListener('pointerdown',e=>{
  const c=e.target.closest('[data-cell]');if(!c||!game.board[+c.dataset.cell]||e.button!==0||!e.isPrimary)return;
  drag={i:+c.dataset.cell,x:e.clientX,y:e.clientY,ptr:e.pointerId,ghost:null};
  c.setPointerCapture(e.pointerId)
 });
 if(!historyStack.length)document.querySelector('[data-act=undo]').disabled=true;
 hint(game.expert?'첫 번째 재료가 두 번째 칸으로 들어가요.':first?'두 칸을 차례로 누르거나 끌어 겹쳐요.':'조합법에서 필요한 재료를 확인할 수 있어요.');
}
function redraw(pop=-1){
 $('board').innerHTML=game.board.map((k,i)=>{
 const pin=game.expert&&medalBoard().spots[i];const cls=(pin?' pin':'')+(!k?' blank':goals().includes(k)?' high':'')+(sel===i?' chosen':sel>=0&&(!game.expert||adjacent(sel,i)&&!medalBoard().spots[sel])&&match(game.board[sel],k)?' can':'')+(hints.includes(i)?' hinted':'');
 return '<button class="cell'+cls+'" data-cell="'+i+'"'+(k&&/^[LR]/.test(k)?' data-half="'+k[0]+'"':'')+' aria-pressed="'+(sel===i)+'" aria-label="'+(k?who(k):'빈칸')+' '+(i+1)+(pin?' · 목표 '+who(pin):'')+'">'+(pin?'<span class="stampIcon">'+item(pin)+'</span>':'')+(k?'<span class="shape '+(i===pop?'bounce':'')+'">'+item(k)+'</span>':'')+'</button>'}).join('');
}
function merge(a,b){
 let bag=game.board,first=bag[a],second=bag[b],result=match(first,second);
 if(!first||a===b)return;
 if(game.expert&&(medalBoard().spots[a]||!second||!adjacent(a,b))){
  sel=second?b:-1;hints=[];redraw();
  hint(medalBoard().spots[a]?'테두리 안으로 합치세요. 밖으로 꺼낼 수 없어요.':'위아래 또는 양옆에 붙은 재료를 골라요.');return;
 }
 hints=[];sel=-1;
 if(second&&!result){beep(0);sel=b;redraw();hint('함께 쓸 수 없어요. '+who(second)+' 선택 중');return}
 historyStack.push(bag.slice());bag[b]=result||first;bag[a]=null;
 if(goals().every(made)&&(!game.expert||fitGoal(bag))){
  if(game.expert&&!game.medals.includes(setKey()))game.medals.push(setKey());return solve();
 }
 record();workshop(b);if(result){beep((bag.filter(x=>!x).length%4)+1);hint(who(first)+' + '+who(second)+' → '+who(result))}else hint(who(first)+' 이동');if(game.expert&&!solution(bag))hint('길이 막혔어요. 되돌리거나 장인 모드에서 다시 놓으세요.');
}
function chooseCell(i){
 const k=game.board[i];hints=[];
 if(i===sel){sel=-1;redraw();hint('선택을 취소했어요.');return}
 if(sel>=0)return merge(sel,i);
 if(!k)return;
 if(game.expert&&medalBoard().spots[i]){hint('목표 칸이에요. 이웃 칸을 먼저 누르고 여기로 합쳐요.');return}
 sel=i;redraw();
 const other=game.board.find((other,j)=>j!==i&&(!game.expert||adjacent(j,i))&&match(k,other));
 hint(who(k)+(other?' 선택 · 빛나는 칸과 합쳐요.':goals().includes(k)?' 완성 · 필요한 물건을 더 만들어 봐요.':' 선택 · 짝이 될 재료를 먼저 만들어야 해요.'));
}
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.ptr)return;
 if(!drag.ghost){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
  let base=document.querySelector('[data-cell="'+drag.i+'"]');
  drag.ghost=base.querySelector('.shape').cloneNode(true);
  drag.ghost.className='ghost';drag.ghost.style.width=drag.ghost.style.height=base.clientWidth*.8+'px';
  document.body.append(drag.ghost);
 }
 drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
 document.querySelector('.over')?.classList.remove('over');
 document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell')?.classList.add('over');
});
function release(e){
 if(!drag||e.pointerId!==drag.ptr)return;
 const d=drag;drag=null;
 if(!d.ghost)return;
 d.ghost.remove();suppress=true;setTimeout(()=>suppress=false,0);
 document.querySelector('.over')?.classList.remove('over');
 const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');
 if(c&&e.type==='pointerup')merge(d.i,+c.dataset.cell)
}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);
function recipe(){
 const show=k=>'<span>'+item(k)+who(k)+'</span>';
 pop('조합법','<p class="note">같은 재료를 겹치거나, 서로 다른 두 재료를 한데 모으세요. 모든 재료를 쓰면 완성됩니다.</p>'+parts().map(([a,b,c])=>'<div class="formula">'+show(a)+' + '+show(b)+' → '+show(c)+'</div>').join('')+button('dismiss','작업대로 돌아가기'));
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('modal').open)bridge.leave(window,false)
});
document.addEventListener('click',e=>{
 if(suppress)return;
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-cell'))chooseCell(+b.dataset.cell);
 else if(b.dataset.act)act(b.dataset.act)
});
for(let i=0;i<17;i++){
 let el=document.createElement('i');el.className='mote';el.style.cssText='left:'+((i*31)%97+2)+'%;top:'+((i*47)%68+17)+'%;animation-delay:-'+(i*.57)+'s';
 $('scene').appendChild(el)
}
