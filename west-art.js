"use strict";

// Enamel pins for the west mail route. Reuse the palette and SVG cache of the east wing.
const storyArt=enamel(({path,line,dot,spin,star,flower,strokes})=>{
 const wheels=()=>[23,49,75].map(x=>dot(x,74,12,"blue")+dot(x,74,6)).join("");
 const windows=()=>[14,40,66].map(x=>path("M"+x+" 33h19v20h-19Z","blue")+dot(x+9,42,4,"cream")).join("");
 return {
  west31a:()=>path("M8 25Q13 14 26 16H76Q90 15 92 29V67H8Z","cream")+windows()+path("M5 55H95V69H5Z","aqua")+wheels()+star(73,14),
  west31b:()=>strokes("M64 29C62 4 19 3 22 34",5)+path("M28 31Q5 31 9 54Q15 70 28 55Q61 84 76 48L94 26 81 22 70 35Z","pink")+path("M25 30Q45 6 67 30Z")+dot(46,18,6)+path("M8 61H90V71H8Z")+wheels()+flower(48,46),
  west32a:()=>path("M7 44L51 59 76 12 93 30 76 26 73 69 31 87Z","cream")+path("M8 44L54 15 51 60 33 81Z","aqua")+path("M14 28L65 57 33 81Z","cream")+dot(77,20,3,"blue")+path("M35 73L64 57 73 69 31 87Z","gold")+star(58,27),
  west32b:()=>strokes("M12 88L28 15H82M40 15L58 88M10 88H73")+path("M13 52Q1 39 15 19Q32 37 13 52Z","aqua")+dot(70,31,18,"pink")+dot(70,31,10)+dot(70,31,5,"blue")+strokes("M87 31V64C89 83 64 83 67 66",4)+line("M16 64L54 31",4),
  west33a:()=>spin(9,50,50,i=>dot(50,22,17,i%2?"cream":"gold")+line("M40 18Q46 12 51 13",3))+path("M24 71L65 83 70 95 39 89Z","pink")+flower(37,77),
  west33b:()=>dot(50,58,28,"gold")+star(47,63)+path("M10 43Q27 4 51 8Q74 9 91 43Q68 64 10 43Z","pink")+dot(36,28,9,"cream")+dot(66,35,6,"cream")+strokes("M23 46L38 83H62L79 46M27 88H73",4)+star(81,13),
  west34a:()=>path("M25 87Q51 63 76 87Z","blue")+strokes("M51 14V79M10 44L88 24")+line("M10 44L3 67H32L10 44M88 24L65 50H96Z",2)+path("M3 67H33Q18 94 3 67ZM65 50H96Q80 77 65 50Z")+path("M21 60Q8 30 40 9Q47 42 21 60Z","aqua")+star(50,34),
  west34b:()=>strokes("M28 46L55 88 77 31M46 79H65",4)+path("M5 65L48 8 95 45 54 41Z","cream")+path("M48 8L5 65 34 53Z","pink")+path("M48 8L54 41 95 45Z","aqua")+line("M48 8L54 41 34 53Z",3,"#9b5629")+star(56,61),
  west35a:()=>path("M53 5L84 23 90 55 62 89 41 95 27 66 19 30Z","pink")+line("M53 6L40 35 19 30M84 23L40 35 61 88M40 35L88 55",2)+strokes("M42 56C20 18 80 10 72 45C71 55 51 55 53 72",5)+star(45,75)+line("M12 37Q2 49 15 59",4),
  west35b:()=>path("M6 19L36 10 65 24 94 12 92 81 66 94 35 81 6 90Z","cream")+path("M36 10L65 24 66 94 35 81Z","aqua")+line("M11 57L22 48 30 65 50 29 59 62 74 39 89 46",5,"#8f4159")+star(48,30)+dot(75,68,9),
  west36a:()=>path("M77 7Q93 3 93 18L48 66 32 52Z","blue")+path("M33 51L51 66Q43 93 5 91Q22 81 17 68Z","aqua")+path("M33 50L44 40 60 56 49 67Z")+line("M15 86Q37 82 40 63M72 23L59 37",3)+flower(66,26),
  west36b:()=>dot(50,50,38,"blue")+spin(8,50,50,()=>path("M45 49V10L66 6 61 22 54 23V49Z","aqua")+line("M47 46V12L63 9"))+dot(50,50,16)+flower(50,50)+star(14,26),
  west37a:()=>strokes("M60 61L88 89",13)+dot(40,41,35)+dot(40,41,29,"aqua")+dot(40,41,20,"gold")+spin(8,40,41,()=>line("M40 41V22",2,"#fff6d1"))+dot(20,27,6,"cream")+dot(81,11,7,"pink")+dot(85,36,10,"aqua"),
  west37b:()=>path("M6 55H30L38 45H61L72 55H94V81H68Q49 99 32 81H6Z","aqua")+strokes("M50 55V21M18 52V85M82 52V85",8)+path("M12 12Q30 7 51 17Q76 6 88 13V33Q60 33 50 28Q30 36 12 33Z","pink")+dot(50,22,9)+dot(50,66,16,"blue")+star(50,66),
  west38a:()=>dot(31,28,21,"pink")+dot(67,27,20)+spin(4,31,28,()=>dot(31,17,5,"cream"))+spin(4,67,27,()=>dot(67,17,5,"blue"))+path("M10 45H70V84H10Z","blue")+path("M69 57L94 43V86L69 75Z")+dot(39,70,10,"cream")+[25,37,50].map((x,i)=>dot(x,i===1?52:57,4,"cream")).join("")+strokes("M18 90H63"),
  west38b:()=>path("M8 13H91V78H64L49 93 32 78H8Z","blue")+path("M14 30H85V65H14Z","cream")+line("M22 41H73M22 53H53",5,"#9f515c")+[19,34,49,64,79].map(x=>dot(x,21,4)).join("")+star(74,60),
  west39a:()=>dot(50,18,14)+dot(50,18,7,"blue")+strokes("M50 27V85M24 38H76",8)+path("M6 51L36 64 23 67Q50 89 76 66L63 64 94 51Q89 79 50 94Q12 76 6 51Z","aqua")+star(50,46)+star(80,18),
  west39b:()=>dot(50,13,10)+dot(50,55,40)+dot(50,55,34,"blue")+spin(12,50,55,()=>line("M50 26V31",2))+path("M25 79L40 45 75 29 58 63Z","cream")+path("M40 45L75 29 58 63Z","pink")+dot(50,55,6),
  west40a:()=>path("M21 6L94 32 89 47Q69 43 82 66L77 81 5 53Z","aqua")+path("M8 44L84 24 89 40Q73 55 94 59L96 74 19 94 15 78Q34 66 12 60Z","cream")+line("M63 31L77 79M28 58L50 52M32 69L54 63",4,"#a14a41")+flower(52,49)+star(80,65),
  west40b:()=>dot(50,15,10,"pink")+path("M11 73Q24 60 25 45C26 9 74 8 75 45Q76 60 90 73Z")+dot(50,78,14,"blue")+[17,32,50,68,83].map((x,i)=>dot(x,i%2?68:72,13,"cream")).join("")+path("M50 43Q16 12 21 51L50 43Q87 63 77 23Z","pink")+dot(50,42,7)
 };
});
