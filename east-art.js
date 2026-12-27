"use strict";
// Small enamel keepsakes. Each one is drawn only when it appears in the letter.
const eastArt=(()=>{
  const cache=new Map();
  const path=(d,c="gold",w=2,stroke="#692f1d")=>'<path d="'+d+'" fill="'+(c==="none"?c:'url(#'+c+')')+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const line=(d,w=2,c="#ffeaa6")=>path(d,"none",w,c);
  const dot=(x,y,r,c="gold")=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+c+')" stroke="#7a3e27" stroke-width="1.6"/>';
  const spin=(n,x,y,f)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+' '+x+' '+y+')">'+f(i)+'</g>').join("");
  const star=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path("M0-11 3-3 10 0 3 3 0 11-3 3-10 0-3-3Z","gold",1)+'</g>';
  const flower=(x,y)=>spin(5,x,y,()=>dot(x,y-8,6,"pink"))+dot(x,y,6);
  const strokes=(d,w=6)=>line(d,w+3,"#69381c")+line(d,w,"#f7b34f")+line(d,1.5);
  const wing="M49 55C18 48 6 21 8 9Q40 11 49 55Z";
  const body=()=>path("M34 32 23 10Q36 4 47 12Q56 4 76 9L65 32Q108 76 73 87Q45 96 22 84Q-2 72 34 32Z","aqua")+
    line("M34 40Q16 68 33 78M65 41Q85 71 65 79M35 15L40 27M64 16L58 26",3)+strokes("M29 30Q45 36 70 29");
  const rail=()=>path("M9 74Q48 75 74 13L91 24Q63 93 12 94Z","blue")+strokes("M9 74Q48 75 74 13M12 94Q63 93 91 24",4)+
    line("M17 77L19 91M31 73L37 87M45 64L55 76M58 49L70 60M68 33L80 43",4);
  const cards={
    east21a:()=>body()+flower(49,61)+flower(65,34)+line("M30 32Q2 21 20 52T5 75",3,"#9c4262"),
    east21b:()=>strokes("M48 43L61 91")+spin(4,48,44,i=>path("M48 44Q15 32 30 6L58 13Q40 14 48 44",i%2?"blue":"aqua")+line("M43 39Q27 26 31 11"))+dot(48,44,10)+dot(48,44,5,"pink"),
    east22a:()=>spin(10,50,36,()=>path("M44 26L50 3 56 27Z"))+dot(50,36,22)+path("M9 34H91V86H9Z","cream")+path("M9 34L50 68 91 34Z","gold")+line("M10 85L38 59M90 85L62 59",2,"#af723a")+flower(50,62),
    east22b:()=>path("M35 21V36C-5 61 16 93 48 92S105 59 65 36V21Z","aqua")+path("M16 60Q29 44 43 61T84 55Q87 92 48 92Q17 90 16 60","blue")+path("M32 30L29 11 70 11 67 30Z")+strokes("M32 31H68")+line("M27 55Q28 49 37 43M22 62Q33 53 44 64T78 64",3)+star(54,71),
    east23a:()=>path("M9 57Q49 45 69 61L91 67 90 77 65 76Q43 100 12 78Z","pink")+dot(47,67,9)+dot(47,67,5,"blue")+path("M33 59Q27 17 79 6Q75 45 54 50L44 47 44 55Z","aqua")+strokes("M26 67L70 17",3)+line("M42 47L41 31M53 35L68 34"),
    east23b:()=>dot(50,51,41)+dot(50,51,35,"blue")+spin(12,50,51,()=>line("M50 19V25",3))+path("M13 51Q50 8 87 51Q50 94 13 51Z","cream")+dot(50,51,18,"aqua")+dot(50,51,11,"blue")+dot(44,45,4,"cream")+strokes("M50 51L65 13",3),
    east24a:()=>path("M7 72H93V85H7Z")+strokes("M19 74V32M80 74V32",7)+path("M6 35L18 12H81L94 35Q85 51 72 36Q61 50 50 36Q40 50 28 36Q17 49 6 35Z","pink")+line("M30 15L22 35M49 15V35M68 15L78 35",6)+dot(47,56,13)+path("M47 44Q52 31 67 42Q60 50 47 44Z","aqua"),
    east24b:()=>strokes("M18 58C17 1 81 3 83 58")+dot(29,45,17)+dot(50,35,16)+dot(69,44,15)+path("M47 26Q26 5 17 23Q36 32 47 26Z","aqua")+path("M8 45Q50 54 92 45L80 85Q51 96 20 85Z")+line("M26 54L32 83M42 55L46 86M73 54L67 83M58 55L54 86M17 65Q49 71 85 65",3,"#985025")+flower(51,59),
    east25a:()=>path("M18 12Q59 1 72 25Q53 65 81 82L44 96Q7 66 18 12Z","pink")+path("M34 74Q51 77 74 60L87 79Q67 96 44 96Z","cream")+line("M24 25Q24 55 38 68M36 24Q34 47 45 59",3)+flower(54,77)+path("M54 71Q101 39 74 16Q91 63 49 57Z"),
    east25b:()=>[1,-1].map(d=>'<g transform="translate(50 7) scale('+d+' 1) translate(-50 0)">'+path(wing,"blue")+path("M50 55Q3 33 10 48Q16 84 50 61Z","aqua")+line("M45 59Q21 61 12 48M45 51Q19 30 13 14",2)+dot(24,24,5)+'</g>').join("")+path("M24 83L47 56 75 82 52 75 48 90 40 73Z","pink")+flower(50,60),
    east26a:()=>[0,1,2,3].map(i=>'<g transform="translate('+(9+21*i)+' '+i*10+')">'+path("M2 12H17V54Q17 64 10 72Q2 64 2 54Z","aqua")+path("M0 9H19V22H0Z")+dot(9,36,4,"blue")+'</g>').join("")+strokes("M9 50L92 68",6),
    east26b:()=>path("M13 35H87L80 79Q50 99 20 79Z","pink")+path("M13 35C14 11 86 11 87 34C85 61 11 60 13 35Z","cream")+line("M17 45L29 81 40 55 51 85 63 55 74 81 84 45",4)+strokes("M8 12L54 35M43 39L91 12",4)+dot(54,35,7)+dot(43,38,6),
    east27a:()=>path("M24 94L31 72H69L76 94Z")+dot(50,45,39)+dot(50,45,34,"blue")+line("M23 46L37 28 58 54 73 38M37 28L57 17")+star(37,28)+star(58,54)+star(74,38)+line("M16 53Q31 88 88 46",4),
    east27b:()=>rail()+path("M6 53Q17 21 57 18Q27 27 6 53Z","aqua")+star(58,17)+star(43,36),
    east28a:()=>path("M6 56H50L55 27H81L94 55V74H6Z","pink")+path("M60 33H77L85 51H58Z","aqua")+strokes("M15 61L22 28 49 12M47 13V32Q34 30 40 23",4)+[25,75].map(x=>dot(x,75,15,"blue")+dot(x,75,9)+dot(x,75,4,"pink")).join(""),
    east28b:()=>path("M8 71Q36 59 59 12Q85 35 90 60Q42 58 17 86Z")+path("M59 12Q99 17 90 60Q62 54 59 12Z","pink")+line("M14 76Q40 57 60 32",4)+star(84,13)+star(59,76),
    east29a:()=>path("M29 87L21 66C0 49 9 31 27 45Q21 9 49 9C84 8 85 50 72 77L72 90Z","pink")+path("M22 75L76 70 78 90 23 94Z","cream")+dot(52,49,11,"cream")+[40,51,63].map((v,i)=>dot(v,i===1?29:33,5,"cream")).join(""),
    east29b:()=>strokes("M18 88L9 13M82 89L91 12M9 88H91",5)+path("M9 26Q51 69 91 26Q50 130 9 26Z","aqua")+path("M8 26Q26 8 46 45L33 48Z","pink")+star(50,60),
    east30a:()=>path("M50 13Q26 15 23 46Q21 62 9 72H91Q78 57 77 43Q73 13 50 13Z")+path("M8 72Q50 58 92 72Q51 89 8 72Z","pink")+dot(50,79,11)+dot(50,13,8,"aqua")+star(50,45)+line("M18 18Q4 25 6 45M82 18Q97 25 94 45",3),
    east30b:()=>path("M9 21Q25 14 50 25Q72 14 91 22V88Q73 81 50 93Q31 82 9 89Z","pink")+path("M14 15Q27 10 50 20Q66 11 86 16V80Q65 75 50 86Q35 76 14 81Z","cream")+line("M50 21V85M20 32H39M20 44H39M20 56H39M20 68H39",2,"#97532a")+path("M51 63Q54 16 94 4Q98 51 68 56L57 53Z")+strokes("M43 77L86 17",3)
  };
  const colors={gold:["fff7ad","f6b432","8d410e"],pink:["ffd2bb","de4268","751541"],blue:["98e8ff","2a629c","241d55"],aqua:["deffde","23b9a8","06505b"],cream:["fffdf0","ffe8c0","ce9564"]};
  const defs=Object.entries(colors).map(([name,[a,b,c]])=>'<linearGradient id="'+name+'" x2=".45" y2="1"><stop stop-color="#'+a+'"/><stop offset=".52" stop-color="#'+b+'"/><stop offset="1" stop-color="#'+c+'"/></linearGradient>').join("");
  return id=>{
    if(!Object.hasOwn(cards,id))return null;
    if(!cache.has(id))cache.set(id,"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+cards[id]()+'</svg>'));
    return cache.get(id);
  };
})();
