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
const assets=new Proxy({}, {get:(_,key)=>"assets/"+key+".webp"});
const $=id=>document.getElementById(id);
const icons={sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 4q8 8 0 16',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',journal:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',help:'M12 21a9 9 0 1 0-.01 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17v.3',undo:'M8 4l-5 5 5 5M3 9h10a6 6 0 1 1 0 12H8',spark:'M10 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9ZM19 2v6m-3-3h6',right:'M9 5l7 7-7 7',close:'M5 5l14 14M5 19L19 5',redo:'M5 4v6h6M5 10a8 8 0 1 1 0 6',check:'M4 12l5 5L20 6'};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
const pic=(id,alt='')=>'<img draggable="false" src="'+assets[id]+'" alt="'+alt+'">';
const button=(act,t,cls='btn go',symbol='')=>'<button class="'+cls+'" data-act="'+act+'">'+(symbol?icon(symbol):'')+t+'</button>';
const small=(act,t,s)=>button(act,t,'small',s);
const navBtn=(act,tip,s)=>'<button data-act="'+act+'" title="'+tip+'" aria-label="'+tip+'">'+icon(s)+'</button>';
const places=['대숲 길목','한지방','단풍 물레방아','연등 누각','보름달 다리'];
const n=(code)=>String(code).padStart(2,'0');
const catalog={
 leaf:['닥잎','craft121'],paper:['한지','craft122'],pattern:['꽃무늬 한지','craft123'],fold:['접은 카드','craft124'],wing:['접힌 날개','craft125'],bird:['단풍 종이학','craft126'],
 thread:['붉은 실','craft311'],bow:['붉은 매듭','craft312'],petal:['꽃잎','craft531'],flower:['누름꽃','craft532'],ink:['먹물 방울','craft181'],bottle:['먹물병','craft182'],feather:['흰 깃털','craft671'],pen:['먹을 적신 펜','craft183'],script:['덧댄 편지','craft324'],sealed:['매듭 편지','craft404'],
 bead:['밀랍 구슬','craft401'],wax:['봉랍','craft402'],stamp:['다온의 인장','craft403'],card:['초대장','craft324'],invite:['봉인한 초대장','craft404'],
 veg:['텃밭 채소','craft811'],dew:['물구슬','craft521'],water:['샘물','craft522'],broth:['채소 육수','craft812'],pot:['채소 국','craft814'],ore:['은 조각','craft651'],spoon:['은수저','craft652'],pair:['수저 두 벌','pair'],meal:['둘이 먹을 국','meal'],swatch:['수놓은 천','craft293'],wrap:['누비 보자기','craft294'],dinner:['저녁 보따리','dinner'],
 fish:['비단잉어','relic121'],star:['별','craft192'],maple:['단풍','craft571'],moon:['달시계','moon'],mask:['보랏빛 가면','craft134']
};
function item(k){
 const name=catalog[k][1];
 if(name==='pair'||name==='meal'||name==='dinner'){
  const core=name==='pair'?'craft652':name==='meal'?'craft814':'craft294';
  return '<span class="pair '+name+'">'+pic(core)+pic(name==='pair'?core:name==='meal'?'craft652':'craft312')+'</span>';
 }
 return pic(name);
}
const shared=[['leaf','leaf','paper'],['petal','petal','flower'],['thread','thread','bow']];
const recipes={
 start:[...shared,['ink','ink','bottle'],['bottle','feather','pen'],['pen','paper','script'],['script','bow','sealed'],['paper','flower','pattern'],['pattern','wing','bird']],
 invite:[...shared,['paper','paper','fold'],['bead','bead','wax'],['wax','wax','stamp'],['fold','flower','pattern'],['pattern','bow','card'],['card','stamp','invite']],
 dinner:[['dew','dew','water'],['veg','water','broth'],['broth','broth','pot'],['ore','ore','spoon'],['spoon','spoon','pair'],['pot','pair','meal'],['swatch','swatch','wrap'],['meal','wrap','dinner']]
};
const layouts={
 start:'leaf ink thread petal wing leaf petal ink feather thread leaf leaf',
 invite:'bead leaf thread petal leaf bead leaf bead petal thread bead leaf',
 dinner:'veg ore dew swatch dew veg ore dew ore swatch dew ore'
};
const strips=[['빈','flower','bow'],['속','bow','bottle'],['으','bottle','wing'],['로','wing','moon'],['다','flower','bottle'],['시','wing','bow']];
const order=[4,2,1,5,0,3];
const route=[12,13,9,8,4,5,1,2,6,10,11,7,3];
const dirs=[-4,1,4,-1], turn=(k,r)=>(k+r)%4;
const pieces=Array.from({length:16},(_,i)=>{
 let pos=route.indexOf(i);
 if(pos===-1)return i===14?[0,2]:[0,1];
 return [pos?dirs.indexOf(route[pos-1]-i):2,pos+1===route.length?0:dirs.indexOf(route[pos+1]-i)];
});
const lights=['flower','fish','maple','star'];
const tunes={invite:[0,3,2,1,0],dinner:[2,1,3,0,2]};

const drafts=()=>({stage:0,choice:'',board:layouts.start.split(' '),picked:[],rot:[2,1,0,1,3,2,0,3,1,3,1,0,0,2,3,1],steps:0,solved:false,endings:[],expert:false,medals:[],tips:0,mute:true});
const bridge=parent.paperCourse;
const game=bridge.start(window,drafts());
function record(){
 $('saved').textContent=bridge.store(window,JSON.stringify(game))?'12장 · 자동 저장됨':'저장 중단 · 저택 설정에서 기록 확인';
}
let sound=null,sel=-1,historyStack=[],drag=null,suppress=false,hints=[],demoing=false,showSong=false,token=0,answer=game.steps;
function beep(k=0){
 if(game.mute||!window.AudioContext)return;
 try{sound??=new AudioContext();if(sound.state==='suspended')sound.resume();let at=sound.currentTime,osc=sound.createOscillator(),gain=sound.createGain();
 osc.frequency.value=[392,440,523.25,659,784,988][k%6];gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.13,at+.015);gain.gain.exponentialRampToValueAtTime(.001,at+.5);osc.connect(gain).connect(sound.destination);osc.start();osc.stop(at+.53)}catch{}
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
const inviting=()=>game.choice==='invite';
function say(text){
 $('speech').innerHTML='<div class="avatar">'+pic('guest12')+'</div><div><b>다온</b>'+text+'</div>';
}
function scene(){
 nav();const i=game.stage,done=game.solved;
 document.documentElement.style.setProperty('--bg','url('+assets['wing12'+i]+')');
 document.documentElement.style.setProperty('--night','url('+assets['course12'+(i===4?2:i===3?1:0)]+')');
 $('progress').innerHTML=(!done&&(!i||i===3&&game.choice)?button('expert',game.expert?'장인 모드 ✓':'장인 도전','expert'):'')+places.map((_,j)=>'<i class="'+(j<i||j===i&&done?'done':j===i?'now':'')+'"></i>').join('');
 $('progress').setAttribute('aria-label',(i+1)+' / 5');$('loc').textContent=n(i+1)+'　'+places[i];
 const lines=[
 '세 해 전 장인 시험에 떨어진 날, 아버지는 “다시는 오지 마라”고 하셨어요. 그런데 오늘 그 종이학이 돌아왔어요.',
 '‘다시는 오지 마라’는 아버지의 편지예요. 날개에 남은 무늬를 따라 지워진 네 글자를 찾아 주세요.',
 '‘빈속으로 오지 마라’는 뜻이었다니. 수차가 멈추자 또 다른 학들이 떠올랐어요. 물길을 열어 볼까요?',
 '아버지가 밥 먹으러 오라고 해마다 학을 한 마리씩 띄우셨대요. 이번엔 제가 먼저 저녁을 청할래요.',
 inviting()?'아버지를 제 공방에 처음 모시는 거예요. 제가 만든 종이학 비행탑에 이 초대장을 실어 주세요.':'다리 끝에 불이 켜져 있어요. 국이 식기 전에 아버지께 날아가요.'
 ];
 say(done?['제 기억보다 문장이 길어요. “다시는”과 “오지 마라” 사이가 비어 있어요.','그날 밥을 안 먹고 시험을 치르다 어지러워 쓰러졌거든요. 아버지가 그걸 아셨구나.','마지막 줄은 매번 같네요. “실은 네가 와야 나도 밥을 먹는단다.”',inviting()?'문 앞에 초대장을 내려놓고, 돌아올 땐 아버지를 모시고 와 주세요.':'보자기 매듭이 서툴죠? 풀기 쉽게 한쪽 끈을 길게 남겨 두었어요.',inviting()?'아버지가 가져오신 건 숟가락 두 벌이었어요. 제가 하나밖에 없을 줄 아셨나 봐요.':'문을 열기도 전에 국 냄새를 알아채셨어요. “소금은?” 하시더니 대답도 안 듣고 두 그릇을 비우셨어요.'][i]:lines[i]);
 let symbol=[done?'craft126':'craft125',done?'craft183':'craft124',done?'craft126':null,done?inviting()?'craft404':'craft814':'relic121',done?'teapair':'ride12'][i];
 $('feature').innerHTML=symbol?pic(symbol):'';$('scene').classList.toggle('final',i===4);
}
function draw(){
 scene();if(game.solved)return outcome();
 if(game.stage===0||game.stage===3&&game.choice)return workshop();
 if(game.stage===1)return letter();
 if(game.stage===2)return stream();
 if(game.stage===3)return fork();
 return flight();
}
function solve(){
 game.solved=true;historyStack=[];hints=[];sel=-1;token++;demoing=false;
 if(game.stage===4&&!game.endings.includes(game.choice))game.endings.push(game.choice);
 record();beep(2);setTimeout(()=>beep(4),160);setTimeout(()=>beep(5),320);draw();
}
function next(i){
 ++token;sel=-1;answer=game.steps=0;historyStack=[];hints=[];showSong=demoing=false;
 game.stage=i;game.solved=false;if(i===3)game.choice='';record();draw();
 window.scrollTo(0,0);
}
function outcome(){
 const i=game.stage,inv=inviting();
 const titles=['세 번째 날개','사라졌던 네 글자','부치지 못한 저녁','답장을 실을 시간',inv?'공방의 첫 손님':'아버지의 부엌'];
 const passages=[
 '<p>종이학을 펴자 <em>날개가 하나 더</em> 나왔다. 물에 번진 자리에 손가락을 대니 손톱만 한 꽃무늬가 묻어났다.</p><p>“다시는　▢ ▢ ▢ ▢　오지 마라.”</p>',
 '<p class="clue">다시는 <em>빈속으로</em> 오지 마라.</p><p>다온은 편지를 무릎에 놓았다. 한참이 지나서야 제 손바닥에 찍힌 먹 자국을 닦았다.</p>',
 '<p>수차를 떠난 학 세 마리가 한꺼번에 날아올랐다. 날개마다 한 해씩 다른 날짜가 찍혀 있었다.</p><p><em>첫해</em>　무가 달다. 국 먹으러 와라.<br><em>이듬해</em>　네 밥그릇, 아직 그 자리에 있다.<br><em>올해</em>　오늘은 내가 건너갈까?</p>',
 inv?'<p>“아버지, 오늘 저녁 여섯 시에 제 공방으로 와 주세요. 새로 뜬 한지에 제일 먼저 아버지 이름을 썼어요.”</p>':'<p>다온은 국을 한 숟갈 떠 보더니 소금을 한 꼬집 더 넣었다. 아버지의 낡은 수저와 제 것을 나란히 포갰다.</p>',
 (inv?'<p>저녁 여섯 시. 아버지는 문지방 앞에서 신발을 가지런히 벗었다. <em>“우리 딸 이름으로 된 간판이네.”</em> 국이 다 식을 때까지 간판만 올려다봤다.</p>':'<p>다온이 세 번째 국을 뜨려 하자 아버지가 국자를 뺏어 들었다. <em>“넌 또 안 먹고 갈 셈이냐.”</em> 이번엔 다온의 그릇이 먼저 찼다.</p>')];
 header(titles[i],i===4?'12장 완주　·　결말 '+game.endings.length+' / 2':'단서 '+n(i+1)+'　·　여행 수첩에 적었습니다');
 const stamp=(i===0||i===3)&&game.expert?'<span class="medal">✦　장인 소인 획득</span>':'';const art=['craft126','craft183','course121',inv?'craft404':'craft814',''][i];
 let tail=i<4?button('next',['한지방에서 확인하기','물레방아로 가기','다온의 답장 고르기','종이학 비행탑에 오르기'][i]):'<div class="prize">'+pic('craft134')+'<span>비행탑 빈자리에 보랏빛 가면이 놓여 있다.<br><b>다음 이야기　가면을 벗는 운하</b></span></div>'+button('return','12장 완성 · 저택으로')+button('again','다른 답장으로 다시 보기','btn')+'<div class="toolbar">'+small('journal','여행 수첩','journal')+small('replay','첫 장면부터','redo')+'</div>';
 $('panel').innerHTML='<div class="outcome">'+stamp+'<div class="readout">'+(i===4?'<div class="frame">'+pic('teapair')+pic(inv?'craft404':'craft814')+'</div>':pic(art))+passages[i]+'</div>'+tail+'</div>';
}
// These boards can be solved by merging only across shared edges.
const ateliers={"start":{"spots":{"5":"sealed","6":"bird"},"board":["thread","thread","petal","petal","leaf","feather","wing","leaf","leaf","ink","ink","leaf"]},"invite":{"spots":{"5":"invite"},"board":["bead","bead","bead","bead","thread","petal","leaf","leaf","thread","petal","leaf","leaf"]},"dinner":{"spots":{"5":"dinner"},"board":["swatch","swatch","ore","ore","dew","veg","ore","ore","dew","veg","dew","dew"]}};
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
const setKey=()=>game.stage===0?'start':game.choice;
const parts=()=>recipes[setKey()];
function match(a,b){return parts().find(([x,y])=>x===a&&y===b||x===b&&y===a)?.[2]}
const goals=()=>game.stage===0?['sealed','bird']:[game.choice];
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
function workshop(pop=-1){
 const first=!game.stage;
 header(first?'젖은 종이학을 복원하세요':inviting()?'공방 초대장을 만드세요':'두 사람의 저녁을 싸세요',game.expert?'상하좌우로 맞닿은 재료만 합쳐요. 붉은 테두리 칸에서 작은 그림 속 물건을 완성하세요.':first?'닥잎 두 장을 합쳐 한지를 뜨세요. 완성한 한지는 다른 재료와도 합칠 수 있어요.':inviting()?'한지를 접고 누름꽃으로 장식한 뒤, 붉은 인장으로 봉하세요.':'샘물에 채소를 넣고 국을 끓여요. 수저 두 벌과 함께 보자기에 싸세요.');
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
 return '<button class="cell'+cls+'" data-cell="'+i+'" aria-pressed="'+(sel===i)+'" aria-label="'+(k?who(k):'빈칸')+' '+(i+1)+(pin?' · 목표 '+who(pin):'')+'">'+(pin?'<span class="stampIcon">'+item(pin)+'</span>':'')+(k?'<span class="shape '+(i===pop?'bounce':'')+'">'+item(k)+'</span>':'')+'</button>'}).join('');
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
function letter(){
 header('빈칸에 숨은 네 글자','누름꽃에서 달시계까지, 같은 무늬가 맞닿도록 종잇조각 네 장을 고르세요. 잘못 놓은 조각은 다시 눌러 빼세요.');
 const p=game.picked;
 const icons=i=>item(strips[i][1])+'<span>›</span>'+item(strips[i][2]);
 $('panel').innerHTML='<div class="clue">다시는 <span class="red">'+[0,1,2,3].map((_,i)=>p[i]!==undefined?strips[p[i]][0]:'□').join(' ')+'</span> 오지 마라.</div><div class="keyline">'+item('flower')+' 누름꽃　→　달시계 '+item('moon')+'</div><div class="slots">'+[0,1,2,3].map((_,j)=>{
 let k=p[j];return k===undefined?'<button class="chit free" disabled>'+(j+1)+'</button>':button('unpick-'+j,'<div>'+item(strips[k][1])+item(strips[k][2])+'</div>'+strips[k][0],'chit placed')
 }).join('')+'</div><div class="strips">'+order.map(j=>'<button class="chit'+(p.includes(j)?' missing':'')+'" data-act="strip-'+j+'" aria-label="'+who(strips[j][1])+'에서 '+who(strips[j][2])+'" '+(p.includes(j)?'disabled':'')+'>'+icons(j)+'</button>').join('')+'</div>'+toolbar(small('clear','다시 놓기','redo'),'');
 hint(p.length===4?'무늬가 끊긴 곳이 있어요. 잘못 놓은 조각을 빼세요.':p.length?'다음 무늬는 '+who(strips[p.at(-1)][2])+'입니다.':'종잇조각 두 장은 쓰지 않아요.');
}
function selectStrip(j){
 let p=game.picked;if(p.includes(j)||p.length>=4)return hint('위에서 바꿀 조각을 눌러 주세요.');
 p.push(j);beep(j%4);if(p.join('')==='0123')return solve();record();letter()
}
function ports(i){return pieces[i].map(k=>turn(k,game.rot[i]))}
function flowing(){
 let head=12,k=2,wet=new Set();
 while(!wet.has(head)&&ports(head).includes(k)){
  wet.add(head);const out=ports(head).find(x=>x!==k),dest=head+dirs[out];
  if(out===0&&head===3)return {wet,end:true};
  if(dest<0||dest>=16||Math.abs(head%4-dest%4)>1)break;
  head=dest;k=turn(out,2)
 }
 return {wet,end:false}
}
function stream(){
 header('수차에 물을 보내세요','돌판을 한 번 누르면 90° 돌아갑니다. 아래 샘에서 두 단풍잎을 지나 오른쪽 위 수차까지 물을 이어요.');
 const {wet}=flowing();
 $('panel').innerHTML='<div class="port" style="text-align:right">수차 ↑</div><div class="water">'+pieces.map((p,i)=>{
 const at=[[50,0],[100,50],[50,100],[0,50]],points=ports(i);
 const path='M'+at[points[0]].join(' ')+' Q50 50 '+at[points[1]].join(' ');
 const track=(width,color,cls='')=>'<path d="'+path+'" stroke-width="'+width+'" stroke="'+color+'" class="'+cls+'"/>';
 const on=wet.has(i);
 return '<button class="pipe '+(on?'flow':'')+'" data-act="pipe-'+i+'" aria-label="'+(Math.floor(i/4)+1)+'행 '+(i%4+1)+'열 '+points.map(x=>['위','오른쪽','아래','왼쪽'][x]).join('와 ')+' 연결'+(on?' 물 흐름':'')+'"><svg viewBox="0 0 100 100">'+track(41,'#775239')+track(32,on?'#59d3e1':'#c8a377')+track(5,on?'#d1faf9':'#b69368','dash')+'</svg>'+([4,10].includes(i)?item('maple'):'')+'</button>'
 }).join('')+'</div><div class="port" style="text-align:left">샘 ↑</div>'+toolbar(small('rwater','처음 배치','redo'),'');
 hint('물이 흐르는 돌 '+wet.size+'개　·　단풍잎 '+[4,10].filter(k=>wet.has(k)).length+' / 2');
}
function fork(){
 header('올해는 누가 건널까요?','답장을 고르면 작업대의 재료와 여정의 결말이 달라집니다. 완주 후에는 다른 선택도 해볼 수 있어요.');
 const pick=(act,id,label,note)=>button(act,item(id)+'<span><strong>'+label+'</strong><small>'+note+(game.endings.includes(act)?'　✓ 완주':'')+'</small></span>'+icon('right'),'pick');
 $('panel').innerHTML=pick('invite','invite','아버지를 초대하기','한지와 인장으로 공방의 첫 초대장을 만들어요.')+pick('dinner','pot','따뜻한 국을 끓여 가기','텃밭에서 난 재료로 저녁을 준비해 직접 찾아가요.')+'<p class="footnote">두 결말 모두 수첩에 간직할 수 있습니다.</p>'
}
function flight(){
 header('강바람을 타고 날아가세요','다섯 번 반짝이는 표식을 기억해 같은 순서로 누르세요. 소리 없이도 할 수 있고, 시간제한은 없어요.');
 const t=tunes[game.choice],spots=[[14,70],[27,42],[40,57],[55,38],[70,52],[86,26]],pos=spots[answer];
 $('panel').innerHTML='<div class="sky"><svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="'+spots.map(a=>a.join(',')).join(' ')+'" stroke-width=".9" stroke="#ffedac" stroke-dasharray="2 3"/></svg><div id="flight" style="left:'+pos[0]+'%;top:'+pos[1]+'%">'+pic("ride12")+'</div></div><div class="stamps">'+t.map((k,j)=>'<span class="'+(answer>j?'lit':'')+'">'+(showSong||answer>j?item(lights[k]):j+1)+'</span>').join('')+'</div><div class="notes">'+lights.map((k,i)=>button('light-'+i,item(k)+who(k),'light')).join('')+'</div>'+toolbar(small('play','신호 듣고 보기','sound'),'');
 hint(answer?'순서대로 맞췄어요. '+answer+' / 5':'‘신호 듣고 보기’를 눌러 시작하세요.');
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function play(){
 const t=tunes[game.choice];const id=++token;demoing=true;flight();
 const keys=[...document.querySelectorAll('.light')];
 keys.forEach(el=>el.disabled=true);
 for(let i=0;i<t.length;i++){
  await wait(240);if(id!==token)return;
  hint((i+1)+' / 5　'+who(lights[t[i]]));const el=keys[t[i]];el.classList.add('on');beep(t[i]);
  await wait(650);if(id!==token)return;el.classList.remove('on')
 }
 demoing=false;keys.forEach(el=>el.disabled=false);hint('이제 같은 순서로 표식을 눌러 보세요.')
}
function light(k){
 if(demoing)return;beep(k);
 if(tunes[game.choice][answer]!==k){hint('다른 신호예요. 여기서 다시 시도하세요.');return}
 answer++;
 if(answer<5){game.steps=answer;record()}
 const spots=[[14,70],[27,42],[40,57],[55,38],[70,52],[86,26]], pos=spots[answer];
 const jet=$('flight');
 jet.style.left=pos[0]+'%';jet.style.top=pos[1]+'%';
 const slot=document.querySelectorAll('.stamps span')[answer-1];slot.className='lit';slot.innerHTML=item(lights[k]);
 hint('순서대로 맞췄어요. '+answer+' / 5');
 if(answer===5){
   demoing=true;const id=++token;document.querySelectorAll('#panel button').forEach(el=>el.disabled=true);
   setTimeout(()=>{if(token===id)solve()},580)
 }
}
function helpNext(){
 game.tips++;record();
 if(game.stage===0||game.stage===3){
  let pair=legal();if(!pair.length)return hint('되돌리거나 장인 모드에서 다시 놓으세요.');sel=-1;hints=pair;redraw();const [a,b]=pair.map(i=>game.board[i]);hint(game.expert?(pair[0]+1)+'번 '+who(a)+' → '+(pair[1]+1)+'번 '+who(b):who(a)+' + '+who(b)+' → '+who(match(a,b)))
 }else if(game.stage===1){
  let j=game.picked.findIndex((k,i)=>k!==i);const bad=j>=0;if(!bad)j=game.picked.length;
  document.querySelectorAll('.chit').forEach(el=>el.classList.remove('mark'));
  document.querySelector('[data-act="'+(bad?'unpick':'strip')+'-'+j+'"]')?.classList.add('mark');
  hint((j+1)+'번째 조각을 '+(bad?'빼고 다시 놓으세요.':'놓아 보세요.'))
 }else if(game.stage===2){
  const i=route.find(j=>pieces[j].some(dir=>!ports(j).includes(dir)));
  if(i===undefined)return;
  document.querySelector('[data-act="pipe-'+i+'"]').classList.add('mark');hint('금빛 테두리의 칸을 한 번 돌리세요.')
 }else{token++;demoing=false;showSong=true;flight();hint('위의 표식을 왼쪽부터 차례로 누르세요.')}
}
function journal(){
 const entry=['물에 번진 편지','아버지의 네 글자','수차에 걸린 세 통의 편지','다온의 답장','우리의 저녁'];
 const clue=['날개가 세 장이었다.','다시는 빈속으로 오지 마라.','실은 네가 와야 나도 밥을 먹는단다.',inviting()?'공방으로 보낸 초대장':'수저 두 벌과 따뜻한 국','보랏빛 가면이 남았다.'];
 const rows=entry.map((t,i)=>{const known=i<game.stage||i===game.stage&&game.solved;
 return '<div class="logitem">'+pic('wing12'+i)+'<div><b>'+n(i+1)+'　'+places[i]+'</b><small>'+(known?clue[i]:i===game.stage?'지금 여기 · '+t:'잠긴 단서')+'</small></div></div>'}).join('');
 pop('다온의 여행 수첩',rows+'<p class="footnote">장인 소인 '+game.medals.length+' / 3　'+game.medals.map(x=>({start:'종이학',invite:'초대장',dinner:'보따리'})[x]).join(' · ')+'</p>'+'<p class="note">결말 '+game.endings.length+' / 2　·　'+(game.endings.map(k=>k==='invite'?'공방의 첫 손님':'아버지의 부엌').join(' · ')||'두 갈래의 답장')+'</p>'+button('dismiss','돌아가기'))
}
function act(v){
 const [k,a]=v.split('-'),i=Number(a);
 if(k==='dismiss')return $('modal').close();
 if(k==='journal')return journal();
 if(k==='sound'){game.mute=!game.mute;nav();record();beep(3);return popUp(game.mute?'소리 끔':'소리 켬')}
 if(k==='help')return pop('종이학 편지 놀이 방법','<p class="note">다온과 함께 다섯 장소를 지나 새 결말을 찾아보세요. 게임을 매번 다시 시작하지 않아도 됩니다.</p><p class="note">작업대에서는 두 재료를 차례로 누르거나 끌어 겹칩니다. 조합법에서 다른 물건끼리 합치는 방법도 볼 수 있어요. 장소별 힌트는 제한 없이 쓸 수 있습니다.</p><p class="note">종이학 작업대는 저택의 재료를 쓰지 않아요. 장면을 마칠 때마다 저택에 새 길이 열립니다. 맞춘 비행 신호까지 저장됩니다.</p>'+button('dismiss','계속하기'));
 if(k==='exit'||k==='return'){if(answer===5&&!game.solved)solve();return bridge.leave(window,k==='return')}
 if(k==='replay'&&game.stage===4&&game.solved){
  Object.assign(game,drafts(),{endings:game.endings,medals:game.medals,mute:game.mute});
  return next(0)
 }
 if(k==='next'&&game.solved&&game.stage<4)return next(game.stage+1);
 if(k==='again'&&game.stage===4&&game.solved)return next(3);
 if(game.solved)return;
 if(k==='expert')return expertInfo();
 if(k==='expertSwap'||k==='expertRestart')return switchBoard(k==='expertSwap');
 if(k==='recipe')return recipe();
 if(k==='undo'&&historyStack.length){game.board=historyStack.pop();sel=-1;hints=[];record();workshop();return hint('한 수 되돌렸어요.')}
 if(k==='hint')return helpNext();
 if(k==='strip')return selectStrip(i);
 if(k==='unpick'||k==='clear'){game.picked.splice(k==='clear'?0:i);record();return letter()}
 if(k==='pipe'||k==='rwater'){
  if(k==='pipe'){game.rot[i]=turn(game.rot[i],1);beep(i%4)}else game.rot=drafts().rot;
  const f=flowing();if(f.end&&f.wet.has(4)&&f.wet.has(10))return solve();
  record();stream();if(f.end)hint('두 단풍잎을 지나도록 물길을 바꾸세요.');return
 }
 if(k==='invite'||k==='dinner'){game.choice=k;game.board=game.expert?[...medalBoard().board]:layouts[k].split(' ');record();return draw()}
 if(k==='play')return play();
 if(k==='light')return light(i)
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
draw();
