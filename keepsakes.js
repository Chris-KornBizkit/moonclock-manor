"use strict";
// Small enamel keepsakes. Each one is drawn only when it appears in the letter.
function enamel(build){
  const cache=new Map();
  const path=(d,c="gold",w=2,stroke="#692f1d")=>'<path d="'+d+'" fill="'+(c==="none"?c:'url(#'+c+')')+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const line=(d,w=2,c="#ffeaa6")=>path(d,"none",w,c);
  const dot=(x,y,r,c="gold")=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+c+')" stroke="#7a3e27" stroke-width="1.6"/>';
  const spin=(n,x,y,f)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+' '+x+' '+y+')">'+f(i)+'</g>').join("");
  const star=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path("M0-11 3-3 10 0 3 3 0 11-3 3-10 0-3-3Z","gold",1)+'</g>';
  const flower=(x,y)=>spin(5,x,y,()=>dot(x,y-8,6,"pink"))+dot(x,y,6);
  const strokes=(d,w=6)=>line(d,w+3,"#69381c")+line(d,w,"#f7b34f")+line(d,1.5);
  const cards=build({path,line,dot,spin,star,flower,strokes});
  const colors={gold:["fff7ad","f6b432","8d410e"],pink:["ffd2bb","de4268","751541"],blue:["98e8ff","2a629c","241d55"],aqua:["deffde","23b9a8","06505b"],cream:["fffdf0","ffe8c0","ce9564"]};
  const defs=Object.entries(colors).map(([name,[a,b,c]])=>'<linearGradient id="'+name+'" x2=".45" y2="1"><stop stop-color="#'+a+'"/><stop offset=".52" stop-color="#'+b+'"/><stop offset="1" stop-color="#'+c+'"/></linearGradient>').join("");
  return id=>{
    if(!Object.hasOwn(cards,id))return null;
    if(!cache.has(id))cache.set(id,"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+cards[id]()+'</svg>'));
    return cache.get(id);
  };
}


// Shared recipe parts. Only loaded for chapters with a keepsake shelf.
const pieces={
  ivy:"craft211:담쟁이잎+vine2:새순 craft212:담쟁이가지",wing:"craft214:날개비늘 craft215:푸른날개",
  bud:"craft532:꽃잎 craft241:귤꽃",leaf:"vine2:새잎 vine3:덩굴",blossom:"craft531:꽃잎 craft532:누름꽃",
  lavender:"craft221:라벤더 craft222:향기다발",oil:"craft223:향유+craft261:빗방울 craft224:비누",
  water:"craft261:물방울 craft262:물병",foam:"craft224:비누+craft262:물병 craft225:거품송이",
  crystal:"optic1:수정알 optic2:볼록렌즈",glass:"glass1:유리조각 glass2:유리판",
  copper:"steam1:구리판 steam2:구리관",gear:"gear1:용수철 gear2:겹용수철",brass:"brass1:황동못 brass2:짝못",
  rail:"steel1:철편 steel2:강철띠",axle:"craft281:바퀴 craft282:빨간차축",wind:"craft283:감기열쇠+gear1:용수철 craft284:태엽모터",
  wood:"wood1:통나무 wood2:판자",carve:"carve1:나무토막 carve2:목마",cedar:"cedar1:삼나무 cedar2:휜살대",
  paper:"craft121:닥잎 craft122:한지",ink:"craft181:먹방울 craft182:잉크",parcel:"parcel1:포장지 parcel2:봉투",
  cloth:"cloth1:천조각 cloth2:덧댄천",sail:"sail1:돛실 sail2:돛천",silk:"silk1:명주실 silk2:비단",
  rope:"rope1:삼실 rope2:밧줄",ribbon:"craft251:분홍끈 craft252:나비매듭",thread:"craft291:구름솜 craft292:흰실",
  music:"score1:음표 score2:마디",pipe:"craft263:깔때기+steam1:구리판 craft264:울림관",
  sugar:"craft141:각설탕 craft142:시럽",citrus:"craft241:귤꽃+craft261:물방울 craft242:귤",jam:"craft243:반달귤+craft141:각설탕 craft244:귤잼",
  lens:"craft273:별거울+optic1:수정알 craft274:접안렌즈",star:"astro1:별가루 astro2:별조각",
  comet:"craft271:별똥별 craft272:운석",sun:"craft301:햇살 craft302:황금깃털",quilt:"craft293:자수조각 craft294:조각보",
  feather:"craft231:새깃+craft232:각목 craft233:새피리",pearl:"craft171:자개 craft172:분홍진주",
  shellfish:"craft171:조가비 coastShell:소라",
  seal:"seal1:고무띠 seal2:고무링",petal:"petal1:유리편 petal2:유리꽃잎",stamp:"type1:활자 type2:글자판"
};
const keepsake=(n,side)=>tales[n].kits[side==="a"?1:2][2].split(":")[0];
function component(line){
  const [a,b,c,part,goal]=line.split(" ");
  if(!pieces[a]||!pieces[b]||!pieces[c]||!goal)throw Error("Missing material "+line);
  return [pieces[a],pieces[b],pieces[c],part,goal].join(" ");
}
function makeKits(...rows){return rows.map(([a,b,end])=>[component(a),component(b),end])}
