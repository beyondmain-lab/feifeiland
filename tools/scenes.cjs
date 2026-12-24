// 纪念相册的离线布景。坐标按 192 × 108 的像素格给出，先画远景，最后画前景。
const {draw, rect:r, line:l, path:p, oval:o, box:b, dot:d} = require('./pixels.cjs')
const [ink, plum, grape, wood, oak, honey, gold, sun, ivory, paper, rust, red, coral,
  rose, blush, lilac, navy, lake, sky, ice, teal, pine, leaf, lime] =
  '241934 472646 704363 894348 b76542 d99156 f3b546 ffe58a fff3cc fffbf0 a63449 e44a49 ff8060 e95684 ffa3ae a78ac9 23345a 316791 60bad3 afe9df 26868a 174452 419c69 b5d65c'.split(' ').map(c => parseInt(c,16))

// 小图块共用轮廓色与左上角高光。
function tile(x,y,w,h,color,light,edge=ink) {
  b(x,y,w,h,color,edge)
  r(x+1,y+1,w-2,1,light)
  r(x+1,y+1,1,h-2,light)
}
function star(x,y,c=ivory,n=2) {
  r(x-n,y,2*n+1,1,c); r(x,y-n,1,2*n+1,c); d(x,y,paper)
}
function dust(n,y0,height,colors) {
  for(let i=0;i<n;i++) {
    const x=(i*71+13*i*i+3)%193, y=y0+(i*47+Math.floor(i/4)*7)%height
    if(i%12===0) star(x,y,colors[i%colors.length],1)
    else d(x,y,colors[i%colors.length])
  }
}
function bands(colors) {
  colors.forEach((c,i)=>r(0,i*108/colors.length,192,Math.ceil(108/colors.length),c))
}
function lamp(x,y) {
  l(x,0,x,y,ink)
  o(x,y,6,7,ink); o(x,y,5,6,red); o(x-1,y,3,6,gold); r(x-2,y-4,2,8,sun)
  for(const dy of [-7,6]) r(x-3,y+dy,7,2,wood)
  r(x-1,y+8,2,5,red); d(x,y+9,sun)
}
function pot(x,y,small=false) {
  const h=small?7:17
  for(const [dx,dy] of [[-6,4],[6,3],[0,0],[-4,8],[4,8]]) {
    const a=x+(small?dx/2:dx), top=y-h-6+Math.floor(dy*h/17)
    l(x,y-5,a,top,pine,2); o(a,top,small?2:4,small?3:5,pine)
    o(a-1,top-1,small?1:3,small?2:4,leaf); l(a-2,top-2,a,top,lime)
  }
  tile(x-5,y-7,11,8,oak,honey); tile(x-6,y-8,13,3,coral,ivory)
}
function frame(x,y,w,h,color) {
  tile(x,y,w,h,wood,honey); r(x+2,y+2,w-4,h-4,ivory); r(x+3,y+3,w-6,h-6,color)
}
function floorboards(night=false) {
  const [base,lit,gap,shadow]=night?[0x55304a,0x814352,ink,plum]:[honey,0xffbe77,wood,oak]
  r(0,77,192,31,base)
  for(let i=0;i<6;i++) {
    const y=77+i*6
    r(0,y,192,1,gap); r(0,y+1,192,1,lit)
    for(let x=(i%2)*19;x<192;x+=38) {
      r(x,y,1,6,gap); r(x+4,y+4,8,1,shadow); r(x+27,y+3,5,1,lit)
    }
  }
  r(0,77,192,3,gap)
}
function carpet(x,y,w,color,edge) {
  o(x,y+2,w,10,plum); o(x,y,w,10,edge); o(x,y,w-3,9,color)
  o(x,y,w-8,7,edge); o(x,y,w-10,6,color)
  for(let a=-24;a<=24;a+=12)star(x+a,y,edge,2)
}
function room(color,stripe,night=false) {
  r(0,0,192,108,color)
  for(let x=1;x<192;x+=8) {
    r(x,0,1,60,stripe)
    for(let y=8;y<54;y+=12)star(x+4,y+((x-1)%16)/2,stripe,1)
  }
  tile(-2,54,196,24,night?plum:oak,night?wood:honey)
  for(let x=0;x<192;x+=16)tile(x,57,16,18,night?wood:honey,night?grape:gold,night?ink:wood)
  r(0,0,192,4,plum); r(0,4,192,2,honey)
  floorboards(night)
}
function windowGrid(x,y,w,h,night=false) {
  tile(x,y,w,h,plum,honey)
  r(x+3,y+3,w-6,h-6,night?navy:sky)
  r(x+3,y+h-21,w-6,18,night?lake:ice)
  if(night)o(x+13,y+12,6,6,ivory)
  else {
    o(x+13,y+12,9,3,paper); o(x+16,y+10,5,4,paper)
    l(x+13,y+5,x+5,y+13,ice,2)
  }
  for(let i=0;i<w-9;i+=4)r(x+3+i,y+h-9-i%7,4,6+i%7,night?pine:teal)
  for(let a=12;a<w-4;a+=12)r(x+a,y+2,2,h-4,plum)
  for(const a of [7,h-12])r(x+2,y+a,w-4,2,plum)
  tile(x-2,y+h-2,w+4,5,wood,honey)
}
function curtain(x,dir,color,light,shade,h=82) {
  for(let i=0;i<h;i++) {
    const w=Math.floor(7+22*Math.pow(Math.abs(i-h*.63)/(h*.63),1.65))
    const stripe=(a,n,c)=>r(dir===1?x+a:x-a-n,i,n,1,c)
    stripe(0,w+2,ink); stripe(0,w,shade); stripe(2,w*.7|0,color)
    stripe(w-3,3,light); stripe(w,1,gold); stripe(Math.floor(w*.44),2,shade)
    if(Math.abs(i-h*.63)<2)stripe(0,w+1,gold)
  }
}
function books(x,y,n,height=13) {
  for(let i=0;i<n;i++) {
    const h=height-i*7%5
    const c=[teal,rust,oak,lake,rose,pine,gold][i%7]
    r(x+4*i,y-h,4,h,ink); r(x+4*i,y-h+1,3,h-1,c)
    r(x+4*i,y-h+3,3,1,sun); r(x+4*i,y-3,3,1,honey)
  }
}
function shelf(x,y,w,n=3) {
  tile(x,y,w,n*19+7,wood,honey)
  for(let i=0;i<n;i++){
    const top=y+3+i*19
    r(x+3,top,w-6,17,plum)
    books(x+5,top+17,Math.floor((w-9)/4),15-i%2*3)
    r(x+2,top+17,w-4,1,honey)
  }
}
function desk(x,y,w,paint=oak,trim=honey) {
  o(x+w/2,y+22,w/2+3,3,wood)
  tile(x+2,y,w-4,23,paint,trim)
  r(x+23,y+4,w-45,19,plum)
  for(const dx of [4,w-22])for(let i=0;i<2;i++) {
    tile(x+dx,y+4+i*8,18,8,paint,trim,wood)
    r(x+dx+7,y+7+i*8,5,2,gold)
  }
  tile(x,y-2,w,6,paint,ivory)
}
function monitor(x,y,caseColor) {
  tile(x-6,y-5,13,6,grape,ivory); tile(x-15,y-23,31,20,caseColor,ivory)
  r(x-12,y-20,25,14,navy); r(x-11,y-19,23,12,ice)
  r(x-9,y-17,8,9,rose); r(x-8,y-16,6,5,blush)
  for(let i=0;i<4;i++)r(x+1,y-17+i*2,9-i%2*3,1,lake)
  d(x+11,y-5,gold); tile(x-11,y-1,23,4,lilac,ivory)
}
function tableLamp(x,y) {
  tile(x-6,y-3,13,4,oak,gold); r(x-1,y-18,3,16,wood); r(x,y-16,1,12,sun)
  o(x,y-10,3,3,ivory)
  for(let i=0;i<10;i++){
    const w=4+(i>>1)
    r(x-w-1,y-20+i,2*w+3,1,ink); r(x-w,y-20+i,2*w+1,1,gold); r(x-w+1,y-20+i,w,1,sun)
  }
  r(x-8,y-11,17,1,ivory)
}
function mug(x,y) {
  b(x+4,y-6,6,5,wood); tile(x,y-7,7,8,blush,ivory); r(x+1,y-6,5,1,wood)
  p([x+3,y-9,x+2,y-11,x+4,y-13],paper)
}
function sofa(x,y) {
  tile(x+3,y-1,44,21,rust,coral)
  for(let i=0;i<2;i++)tile(x+5+i*20,y+2,20,13,red,coral,wood)
  tile(x+2,y+14,46,9,rust,coral); tile(x+8,y+7,10,10,gold,sun)
  for(const a of [0,41])tile(x+a,y+10,9,14,red,coral)
}
function camera(x,y) {
  for(const dx of [-12,0,12])l(x,y-29,x+dx,y,ink,2)
  tile(x-10,y-40,20,13,grape,lilac); b(x-6,y-43,8,5,navy)
  o(x,y-34,6,6,ink); o(x,y-34,4,4,lake); o(x,y-34,3,3,navy); d(x-1,y-36,paper)
  r(x+5,y-38,3,2,ivory)
}
function office(modern) {
  room(modern?0xffd3c3:0xf5bc77,modern?blush:honey)
  windowGrid(57,9,63,45)
  carpet(96,93,61,modern?teal:rust,ivory)
  if(modern) {
    // 封面墙、红唇摆件、摄影区和带耳朵的玩偶
    for(let i=0;i<3;i++){
      const x=4+17*i
      frame(x,13,16,24,[rose,teal,gold][i])
      r(x+4,17,8,2,paper); o(x+8,25,3,4,plum); r(x+5,29,7,4,ivory)
    }
    tile(3,43,47,39,teal,ice)
    for(let i=0;i<2;i++){r(6,47+i*16,41,14,pine);books(8,61+i*16,9,13)}
    for(const dx of [-4,4])o(29+dx,40,6,3,rose)
    o(29,42,8,3,rust); r(23,41,13,1,ivory)
    tile(134,16,49,62,teal,ice); r(140,21,37,55,blush)
    o(158,43,12,12,sun); star(158,43,paper,6)
    camera(153,89); pot(181,88)
    for(const x of [54,59])o(x,46,2,6,paper)
    o(56,54,7,6,paper); d(54,53,ink); d(58,53,ink); d(56,55,rose)
  } else {
    shelf(4,10,42); sofa(6,61); pot(181,86)
    frame(139,14,27,23,teal); o(151,25,5,5,ivory); r(144,29,15,4,coral)
    tile(133,42,36,40,oak,honey)
    for(let i=0;i<3;i++){tile(136,45+i*11,30,11,wood,honey); r(147,49+i*11,8,2,gold)}
    tableLamp(150,42)
  }
  desk(54,60,80,modern?rose:oak,modern?blush:honey)
  monitor(91,57,modern?blush:0xe9af77)
  pot(119,57,true); mug(67,57)
  for(let i=0;i<3;i++)r(105+i,58-i*2,9,2,[teal,paper,sun][i])
  tile(80,71,25,16,modern?teal:rust,modern?ice:coral)
  tile(79,84,27,6,modern?pine:wood,modern?ice:coral)
  r(91,90,3,5,ink); r(83,95,19,2,ink)
  lamp(128,17)
}

function bag(x,y,c) {
  o(x,y-9,5,6,ink); o(x,y-9,3,4,blush)
  tile(x-8,y-10,17,11,c,ivory)
  r(x-7,y-6,15,1,plum); r(x-1,y-7,3,4,gold); d(x,y-6,ivory)
}
function shop() {
  room(0xffd79d,0xf3bb83)
  windowGrid(67,16,60,44)
  for(let i=0;i<12;i++) {
    const x=4+i*16,c=i%2?red:ivory
    o(x+6,13,8,6,wood); o(x+6,12,8,6,c); r(x-2,0,16,13,c)
    r(x,0,3,12,i%2?coral:paper)
  }
  for(const x of [5,131]) {
    tile(x,22,56,61,oak,honey)
    for(let j=0;j<3;j++) {
      const y=24+j*19
      r(x+3,y,50,17,blush); r(x+3,y+17,50,1,ivory)
      bag(x+15,y+16,[teal,red,gold][j]);bag(x+39,y+16,[rose,wood,sky][j])
    }
  }
  carpet(93,96,56,teal,ice)
  desk(54,66,83)
  // 缝纫机与棉线轴
  tile(67,59,34,5,pine,ice); tile(84,44,13,17,teal,ice)
  tile(68,43,29,9,teal,ice); r(70,51,3,5,pine); r(71,55,1,4,ink)
  o(96,49,5,5,ink); o(96,49,3,3,gold); star(96,49,ivory,1)
  r(79,37,5,6,red); r(78,36,7,2,wood); bag(118,63,rose)
  for(let i=0;i<4;i++)r(45+i*8,80,8,13,[red,teal,blush,sun][i])
  tile(40,88,40,12,oak,honey); r(52,92,16,4,ivory)
  pot(13,96);pot(177,96);star(128,47);star(108,54)
}
function clock(x,y) {
  tile(x-10,y-46,21,47,wood,oak); tile(x-6,y-25,13,22,plum,honey)
  r(x,y-22,1,12,honey); o(x,y-10,3,3,gold)
  o(x,y-39,12,12,ink); o(x,y-39,10,10,honey); o(x,y-39,8,8,ivory)
  l(x,y-39,x,y-45,ink); l(x,y-39,x-3,y-41,ink)
  for(const dx of [-7,7])d(x+dx,y-39,wood)
  tile(x-12,y-3,25,5,wood,honey)
}
function mansion(study) {
  room(pine,0x25605a,true)
  windowGrid(64,9,54,47,true)
  curtain(57,1,rust,red,wood,64); curtain(125,-1,rust,red,wood,64)
  carpet(94,93,62,rust,honey)
  if(study) {
    shelf(3,9,50); shelf(139,9,50)
    clock(33,86); desk(58,65,78,wood,oak); tableLamp(115,62)
    for(const dx of [0,11]) {tile(75+dx,55,12,9,ivory,paper); r(78+dx,58,6,1,oak);r(78+dx,60,5,1,oak)}
    tile(147,56,32,29,navy,grape); tile(151,60,24,21,pine,lake)
    o(163,70,6,6,ink); o(163,70,4,4,gold); star(163,70,wood)
  } else {
    tile(4,42,65,42,wood,honey); tile(9,48,55,22,rust,coral)
    tile(6,63,64,15,blush,ivory); tile(11,57,23,10,blush,ivory)
    tile(32,63,39,17,rust,red); r(35,65,3,13,gold)
    for(let i=0;i<4;i++)star(42+7*i,70,honey,1)
    for(const x of [5,65]) {r(x,16,4,70,ink);r(x,16,2,66,oak);o(x+1,15,3,3,gold)}
    curtain(0,1,rust,red,plum,80)
    tile(76,64,24,20,wood,honey); r(84,71,7,2,gold); tableLamp(88,64)
    o(150,41,18,23,ink);o(150,41,16,21,honey);o(150,41,14,19,lake)
    l(139,42,154,27,sky,2);l(140,51,161,30,sky)
    desk(121,62,60,wood,oak); tile(132,56,13,5,ivory,paper); r(135,58,6,1,wood)
    o(164,58,4,4,rose); r(163,52,3,4,gold); pot(183,93)
  }
  lamp(126,16);dust(24,31,56,[honey,sun])
}
function hills(y,base,c) {
  for(let x=0;x<192;x++){
    const h=Math.floor(base*(1+.4*Math.sin(x*.084+base)+.22*Math.sin(x*.18)+.09*Math.cos(x*.37)))
    r(x,y-h,1,h,c)
  }
}
function roof(x,y,w,c,trim) {
  for(let i=0;i<13;i++){
    const a=Math.floor(w*(.25+i*.06))
    r(x-a,y+i,2*a+1,1,c)
    for(let n=-3;n<=3;n++)d(x+Math.floor(n*a*.29),y+i,trim)
  }
  for(const s of [-1,1])p([x,y+12,x+s*(w-8),y+12,x+s*w,y+8],trim,2)
  r(x-1,y-5,3,7,c); d(x,y-6,trim)
}
function gate(x,y) {
  tile(x-25,y-43,51,45,wood,honey)
  for(let i=0;i<2;i++){
    tile(x-19+i*20,y-37,20,39,rust,red)
    for(let j=0;j<3;j++) r(x-15+i*20+j*5,y-34,1,33,wood)
    o(x-5+i*10,y-17,3,3,gold);o(x-5+i*10,y-17,1,1,wood)
  }
  roof(x,y-55,35,ink,lake); tile(x-11,y-45,23,8,pine,gold)
  for(const a of [-6,0,6])star(x+a,y-41,sun,1)
  for(let i=0;i<3;i++)tile(x-27-i*3,y+i*3,55+6*i,4,navy,lilac)
}
function tree(x,y,colors,bark=ink) {
  p([x,y,x-4,y-24,x+3,y-43,x+9,y-57],bark,6)
  for(const [dx,dy] of [[-21,-42],[14,-36],[-11,-56],[26,-52],[2,-64]]) {
    p([x,y-18,x+dx*.44,y+dy*.8,x+dx,y+dy],bark,3)
    for(let i=0;i<8;i++){
      const a=x+dx+(i*17%23)-11,top=y+dy+(i*7%13)-6
      o(a,top,10,7,colors[0]); o(a,top-3,9,6,colors[1]);o(a-2,top-6,6,3,colors[2])
      r(a-4,top-9,4,2,colors[3]);d(a+3,top-7,colors[3])
    }
  }
}
function estate(garden) {
  bands([ink,navy,navy,lake,teal,pine]); o(82,26,15,15,ice); dust(76,0,44,[ivory,sky])
  hills(72,26,0x334f73); hills(80,20,pine)
  r(0,71,192,37,pine)
  if(garden) {
    tile(-2,49,196,27,navy,lake); r(0,53,192,2,ink)
    tree(15,79,[ink,pine,teal,sky]); tree(174,76,[ink,pine,teal,sky])
    for(let i=0;i<7;i++){
      const w=21+i*4
      tile(109-w,75+i*5,2*w,6,navy,lake)
    }
    gate(109,71)
    for(const x of [74,144])lamp(x,41)
    for(const x of [9,20,153,165,181]) {
      const y=84+x%7
      o(x,y,12,9,ink);o(x-1,y-3,10,7,navy);o(x-4,y-7,6,3,teal)
    }
    // 枯井、辘轳与铜轮
    for(const x of [28,56])tile(x,50,4,40,oak,honey)
    roof(44,39,22,ink,teal); r(30,61,29,3,oak); r(43,62,1,19,honey)
    tile(26,76,35,16,navy,lake); o(43,76,18,5,lake);o(43,76,15,3,ink)
    o(154,84,9,9,gold);o(154,84,7,7,plum);star(154,84,honey,7)
    dust(84,78,30,[teal,lime,sky])
  } else {
    floorboards(true)
    for(let x=0;x<192;x+=7)tile(x,57,4,20,rust,honey)
    tile(-2,53,196,6,wood,honey)
    for(let x=5;x<192;x+=44){
      tile(x,0,10,83,wood,oak);tile(x-2,70,14,14,plum,grape)
      tile(x-2,9,14,9,rust,gold); lamp(x+22,24)
    }
    tile(-2,-2,196,13,wood,honey)
    for(let x=0;x<192;x+=10)tile(x,3,10,5,pine,teal)
    for(let i=0;i<3;i++){
      const x=9+18*i,y=25+i%2*4
      tile(x,y,19,61,wood,gold); r(x+3,y+4,13,50,honey)
      l(x+6,y+48,x+13,y+17,wood)
      for(let a=0;a<5;a++)o(x+5+a*7%9,y+15+a*4,3,2,rust)
    }
    pot(166,89);curtain(192,-1,rust,red,plum,95)
  }
}

function forest() {
  bands([0x5184ba,sky,ice,0xffeac4,0xcdb4cd,0x989cca])
  o(110,32,18,18,ivory)
  for(const [x,y] of [[56,26],[128,42],[6,57],[84,65],[169,19]]) {
    o(x,y,26,3,paper);o(x-7,y-4,9,5,paper);o(x+4,y-2,8,4,paper)
    r(x-30,y+5,16,1,ivory)
  }
  hills(85,30,0x74acb5);hills(93,22,teal)
  for(let i=0;i<3;i++) {
    const x=147,y=24+i*14
    tile(x-11-i*3,y,23+6*i,20,rust,gold)
    for(let j=-1;j<=1;j++)tile(x+j*7-2,y+3,5,9,ivory,sun)
    roof(x,y-11,18+i*5,pine,teal)
  }
  tree(12,82,[0x8c416d,rose,blush,ivory],wood)
  tree(191,104,[pine,teal,leaf,lime])
  for(const [x,y,w] of [[0,80,55],[64,69,29],[103,60,21],[131,74,61]]) {
    o(x+w/2,y+8,w/2,7,ice); o(x+w/2-4,y+11,w/3,7,ice)
    for(let a=0;a<w-4;a+=8)o(x+a+4,y+4,6,6,paper)
    tile(x,y-2,w,6,leaf,lime,pine)
    for(let a=3;a<w-4;a+=7){r(x+a,y-4,2,3,lime); d(x+a,y-5,paper)}
  }
  // 宝箱与空中羽片
  tile(138,55,20,18,oak,sun);r(138,62,20,2,ink);r(146,61,4,6,gold)
  for(const x of [141,153])r(x,56,2,16,gold)
  for(const [x,y] of [[46,58],[76,44],[108,36]]) {
    l(x-4,y+4,x+3,y-5,oak,2); l(x-3,y,x+2,y-5,gold,3)
    l(x-4,y+3,x+3,y-4,sun); star(x+6,y-6)
  }
  for(let x=0;x<192;x+=7)o(x,110+(x*3%9),14,12,paper)
  dust(88,0,94,[ivory,blush,rose])
}
function bare(x,y,s) {
  const limb=(points,w)=>p(points.map((a,i)=>i%2?y+a:x+a*s),ink,w)
  limb([0,0,4,-22,-2,-31,2,-54],5)
  limb([2,-13,17,-29,18,-39,25,-46],3)
  limb([18,-32,32,-37,37,-44],2);limb([0,-23,-12,-37,-11,-47],3)
  limb([0,-38,10,-50,11,-62],2);limb([0,-47,-5,-57,-3,-68],2)
  limb([13,-26,27,-26,32,-31],2);limb([3,-19,15,-36],1)
}
function fortress(x,y,w) {
  r(x,y,w,88-y,plum)
  for(let i=0;i<w-3;i+=7)r(x+i,y-5,4,7,plum)
  r(x,y+2,w,3,wood)
  for(let i=4;i<w-2;i+=7)r(x+i,y+8,2,5,honey)
}
function wasteland(city) {
  bands(city?[grape,0xc4584b,0xf48c55,0xf9b067,oak,wood]:[plum,0xa4424a,coral,honey,oak,wood])
  o(city?48:112,36,19,19,sun); o(city?48:112,36,16,16,ivory)
  for(let i=0;i<14;i++)r(i*83%190-18,5+i*4,i*23%48+15,1+i%2,i%2?coral:honey)
  hills(81,29,0xaf5346); hills(84,21,wood)
  if(city) {
    fortress(0,47,192);fortress(70,28,57);fortress(52,17,23);fortress(121,17,23)
    for(const x of [50,119])roof(x+13,4,15,plum,gold)
    o(98,59,15,16,oak); r(83,59,31,26,oak); o(98,60,12,14,ink); r(86,60,25,26,ink)
    for(let x=87;x<111;x+=4) r(x,46,2,12-x%5,plum)
    for(const x of [60,128]) {
      r(x,36,9,25,rust);r(x+1,37,1,22,coral);star(x+4,45,gold,3)
    }
    for(const x of [7,23,154,170]) {
      const top=x%19+24
      tile(x,top,16,89-top,wood,oak)
      for(let y=top;y<85;y+=9)r(x,y,16,1,plum)
      tile(x-2,top-3,20,7,plum,honey)
    }
  } else {
    for(const [x,y] of [[8,89],[178,86]])bare(x,y,x<90?1:-1)
    for(const x of [41,138]) {
      tile(x,59,14,25,plum,wood)
      for(let j=0;j<3;j++)r(x,65+j*6,14,1,ink)
    }
    for(let i=0;i<12;i++){
      const x=i<6?i*13:192-(i-5)*13, y=57+(i*13%4)
      tile(x,y,14,8,wood,honey);r(x+1,y-7,2,7,plum)
      if(i!==5&&i!==6)r(x,y-7,14,2,plum)
    }
    for(const x of [69,85,125])p([x,29-x%11,x+4,31-x%11,x+8,28-x%11],plum)
  }
  r(0,82,192,26,oak)
  if(city) {
    // 城门石道与被风掀起的旌旗。
    for(let i=0;i<5;i++) {
      const w=7+i*6
      for(let j=-2;j<=2;j++) tile(96-w/2+j*w,82+i*6,w+1,7,wood,oak,plum)
      r(9+i*6,84+i*4,23+i*4,1,honey)
    }
    for(const x of [25,157]) {
      r(x,9,2,44,ink)
      for(let i=0;i<24;i++){
        const y=11+Math.floor(2*Math.sin(i*.25))
        r(x-1-i,y,1,11-(i>16?(i-16):0),rust); d(x-1-i,y,red)
      }
      star(x-9,17,gold)
    }
  } else {
    for(let i=0;i<9;i++) {
      const x=i*23,y=85+(i*7%9)
      p([x,82,x+7,y,x-4,96,x+10,103,x+7,108],plum,2)
      p([x+1,97,x+16,96,x+29,89],wood)
      r(x+5,87,7,1,honey); r(x+8,99,9,1,honey)
    }
    // 断桥下的一把赤伞。
    o(69,91,17,2,wood); l(66,65,74,88,ink,2);p([75,87,75,90,71,91,70,89],gold)
    for(let i=-1;i<11;i++) {
      const w=Math.floor(1.8*(i+1))
      r(66-w,62+i,2*w+1,2,plum)
      r(66-w,62+i,2*w+1,1,i===10?gold:red)
    }
    for(const dx of [-17,-9,0,9,17])l(66,62,66+dx,72,rust)
    r(65,59,3,4,gold);star(51,70)
  }
  for(const x of [0,8,22,49,141,168,182,191]) {
    o(x,101+x%6,12,8,ink);o(x-2,99+x%6,9,5,plum);r(x-6,94+x%6,9,2,wood)
  }
  dust(110,25,80,[gold,sun,honey])
}
function flame(x,y) {
  for(let i=0;i<3;i++){
    const h=21-6*i
    for(let j=0;j<h;j++){
      const w=Math.floor((h-j)*.32)
      r(x-w+Math.round(Math.sin(j*.43)*j*.18),y-j,2*w+1,1,[0xb046eb,0xff8cea,ivory][i])
    }
  }
}
function palace() {
  bands([ink,0x3d235b,0x66296c,0x883c7b,plum,ink])
  o(96,36,31,31,0xb95187); o(96,36,29,29,0x542451)
  o(96,36,23,23,0xea738b); o(96,36,21,21,0x55224e)
  for(const x of [0,26,51,131,156,181]) {
    tile(x,-2,12,80,plum,grape);r(x+4,0,4,76,ink)
    for(const y of [5,59,70])tile(x-2,y,16,6,wood,honey)
  }
  for(let i=0;i<8;i++)tile(61-i*7,65+5*i,71+14*i,7,plum,grape)
  // 断裂的王座和两侧尖翼
  for(const s of [-1,1]) {
    for(let i=0;i<4;i++){
      const x=96+s*(13+4*i),top=20+i*8
      l(x+s*7,top,x,58,ink,5);l(x+s*7,top,x,58,gold)
    }
  }
  tile(80,27,33,37,ink,honey); tile(84,31,25,27,rust,red)
  star(96,42,gold,5);p([92,26,97,31,93,35,99,40],ink,2)
  tile(78,53,37,13,plum,oak)
  for(const x of [75,109])tile(x,49,9,18,ink,gold)
  for(const x of [19,48,144,173]){
    const y=x===19||x===173?86:67
    tile(x-5,y-2,11,27,ink,wood);tile(x-10,y-5,21,7,plum,gold);flame(x,y-6)
  }
  dust(132,0,108,[rose,coral,gold,lilac])
}
function reel(x,y) {
  o(x,y,13,13,ink);o(x,y,12,12,oak);o(x-1,y-1,11,11,sun)
  for(let i=0;i<5;i++)o(x+Math.round(7*Math.sin(1.257*i)),y-Math.round(7*Math.cos(1.257*i)),3,3,plum)
  o(x,y,2,2,red);d(x,y,paper)
}
function decade(x,y) {
  p([x-16,y-5,x-11,y-10,x-11,y+9],gold,5);r(x-16,y+9,15,4,gold)
  o(x+10,y+1,10,12,gold);o(x+10,y+1,5,8,rust)
  p([x-16,y-5,x-11,y-10,x-11,y+8],sun,2)
  p([x+2,y,x+4,y-7,x+8,y-10,x+13,y-10],sun,2)
  star(x+19,y-8,paper,3)
}
function cinema(stage) {
  room(stage?navy:rust,stage?lake:wood,true)
  if(stage) {
    for(let i=0;i<75;i++){
      const w=Math.floor(i*.32)
      for(const s of [-1,1])r(96+s*(72-i)-w,i,w*2+1,1,0x66456b)
    }
    dust(130,3,70,[ivory,gold,blush])
    o(96,36,28,28,plum);o(96,36,26,26,gold);o(96,36,24,24,rust)
    decade(95,35)
    for(let i=0;i<3;i++) {
      o(96,89-i*6,78-i*9,13,gold);o(96,86-i*6,78-i*9,13,rust)
    }
    o(96,76,57,10,honey);o(96,75,54,9,sun)
    for(let i=0;i<10;i++){
      const x=i<5?18+i*10:134+(i-5)*10
      star(x,43+(i*7%16),gold,3)
    }
  } else {
    carpet(97,98,75,rust,gold)
    for(const x of [16,142]) {
      frame(x,24,34,45,teal)
      o(x+18,40,9,9,sun);p([x+3,53,x+13,42,x+22,51,x+26,46,x+30,52],pine,2)
      r(x+5,60,23,3,gold)
    }
    tile(57,44,78,39,wood,gold)
    for(let i=0;i<4;i++) {
      const x=60+i*18
      tile(x,45,18,36,teal,honey);r(x+3,48,12,20,sky)
      l(x+3,59,x+13,49,ice,2);r(x+4,72,10,5,pine)
    }
    tile(47,10,99,39,oak,gold);tile(51,14,91,31,rust,sun)
    for(let x=51;x<144;x+=6)for(const y of [12,46])o(x,y,1,1,paper)
    decade(95,29);reel(65,29);reel(127,29)
    tile(9,72,45,22,rust,honey); tile(6,69,51,6,oak,ivory)
    for(let i=0;i<6;i++)r(13+i*7,76,3,16,red)
    tile(21,59,18,11,teal,ice);r(24,61,12,4,navy)
    pot(160,93);pot(179,87)
  }
  for(const x of [0,192])curtain(x,x===0?1:-1,rust,red,plum,stage?105:72)
  for(let x=0;x<192;x+=6) {
    const y=Math.round(4*Math.sin(x*Math.PI/48)**2)
    r(x,y,6,3,ink);o(x+2,y+3,1,1,sun)
  }
  if(stage)dust(96,64,44,[sun,rose,ice])
}
const scenes = {
  studio:()=>cinema(false), office:()=>office(false), editor:()=>office(true), forest,
  bedroom:()=>mansion(false), corridor:()=>estate(false), study:()=>mansion(true), garden:()=>estate(true),
  river:()=>wasteland(false), city:()=>wasteland(true), palace, shop, stage:()=>cinema(true)
}
module.exports = () => Object.entries(scenes).map(([name,paint])=>[name,draw(192,108,paint)])
