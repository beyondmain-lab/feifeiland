// 地图、海面与茶话会使用同一套格点笔刷。路面和主线地标只从路网取坐标。
const fs=require('node:fs'), files=require('node:path')
const {draw,rect:r,dot:d,line:l,path,oval:o,box:b,put,png}=require('./pixels.cjs')
const {size,roads,stops,main,footlights,at}=require('../src/core/trails.js')
const cast=require('../art-source/pixel/characters.json')
const {floor:F,round:R,abs:A,sin,min,max}=Math
let seed=823,rand=n=>F((seed=(seed*16807)%2147483647)/2147483647*n)
const col=s=>s.split(' ').map(c=>parseInt(c,16))
const [ink,milk,wood,chest,honey,red,pink,white,cyan]=col('26304b fff4cf 905039 c57b4c ffc354 d7434b ef71a9 fffef0 86f1e0')
let night,grass,water,leaf,road,wall,pane,woodSet,light
function theme(n){
night=n
grass=col(n?'256067 286a69 36927c 213f55 35927f 48a98c':'96d46c a3dc70 d6ee80 50975e 67b562 b4e876')
water=col(n?'203568 23508b 22739c 34a2bc 84e1de':'2891c0 37b4d0 5ad6da 97ebe1 e8fff4')
leaf=col(n?'162541 183653 24566b 277475 4a9a86 97c498':'234d4b 217054 35935b 65b650 97d553 d7e87c')
road=col(n?'344467 536086 657095 8089a9 414f76':'bc8345 f6c675 ffd98a ffe7a7 eaaa5e')
woodSet=col(n?'283054 573e59 96605c c78262':'55353b 925433 d18a4c f7bd6c')
wall=col(n?'3f3658 985463 e59770 ffd092':'8d5340 e8a25c ffda93 fff2c5')
pane=col(n?'d76044 ffad46 fff298':'38638a 5ab4c7 c4f9ec')
light=n?0xffe580:milk
}
const masks={
 tree:['.......aaa.......','.....aafffaa.....','....affeeefea....','...aefeeeedeaa...','...aeedeedddca...','..affeddeedccca..','.afeedeeedeedcca.','.aedddeeedddecca.','affdceddcedddcbba','aeeeddccccecccbba','aeddedccdcccccbaa','acdddcccccbbcbbaa','.acccbccbcbbbbba.','..aabbbbabbabaa..','....aaaa.aaaa....','......aghga......','......aghga......','.....aagghaa.....','.....aaaaaaa.....'],
 pine:['......a......','.....afa.....','.....aeea....','....afeda....','...afeedca...','..afeddccca..','..aeddcccba..','...aeedcca...','..afedddcca..','.aefeedcccba.','afedddddccbba','acccccbcccbba','.abbbbbbbaaa.','..aeedddcca..','.afeddddccba.','aeedddccccbba','acccccbbbbbaa','.aabbbbbbbaa.','...aagghaa...','....aggha....','....aaaaa....'],
 heart:['.rr.rr.','rwwrrrr','rwrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],
 boat:['.......a.......','......wa.......','.....wwaw......','....wwwaww.....','...wwwwawww....','..wwwwwawwww...','.wwwwwwarrrrr..','.......a.......','aaaaaaaaaaaaaaa','.awwwwwwwwwwa..','..arrrrrrrra...','...aaaaaaaa....'],
 note:['.....aa','....aaa','...aa.a','...a...','...a...','.aaa...','aaaa...','.aa....']
}
function sprite(arr,x,y,colors){
 arr.forEach((s,j)=>[...s].forEach((c,i)=>{if(c!=='.' && c!==' ')d(x+i,y+j,colors[c])}))
}
const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717','11244']
function num(s,x,y,color,scale=1){
 for(let c of s){if(c!==' ')digits[c==='/'?10:+c].split('').forEach((row,j)=>{for(let i=0;i<3;i++)if(+row&(4>>i))r(x+i*scale,y+j*scale,scale,scale,color)});x+=4*scale}
}
function tree(x,y,type=0){
 const t=type===2?col(night?'28203f 593354 923c69 c15980 ec7e9d ffc7ab':'73405a b84a63 de5a89 f390bf ffbdd1 ffe7bc'):leaf
 o(x,y-1,8,2,grass[3])
 const [a,b,c,d,e,f]=t
 sprite(type===1?masks.pine:masks.tree,x-(type===1?6:8),y-(type===1?20:18),{a,b,c,d,e,f,g:wood,h:chest})
}
function fence(x,y,count){
 const [a,q,p,t]=woodSet
 r(x,y-5,count*8,4,a);r(x,y-4,count*8,2,p);r(x,y-4,count*8,1,t)
 for(let i=0;i<=count;i++){const X=x+i*8;b(X-2,y-8,5,10,q,a);r(X-1,y-7,3,2,t);r(X-1,y-5,1,5,p)}
}
function waterBase(w,h){
 r(0,0,w,h,water[1])
 for(let j=0;j<h;j+=8)for(let i=-8;i<w;i+=16){
 const x=i+(j%16?8:0),y=j+rand(5)
 r(x,y,6+rand(6),1,water[rand(2)?0:2])
 if(!rand(3)){r(x+2,y+1,4,1,water[3]);r(x+7,y,2,1,water[3])}
 if(!rand(7)){r(x+8,y,1,3,water[4]);r(x+7,y+1,3,1,water[4])}
 }
}
function flower(x,y,c){
 r(x,y-1,1,3,grass[3]);r(x+1,y,2,1,grass[3])
 r(x-1,y-2,3,1,c);r(x,y-3,1,3,c);d(x,y-2,honey)
}
function dock(x,y){
 const [a,q,p,t]=woodSet
 b(x-10,y,21,38,q,a)
 for(let j=1;j<35;j+=4){r(x-9,y+j,19,3,p);r(x-9,y+j,19,1,t);r(x-7+rand(8),y+j+1,4,1,q)}
 for(let xx of [x-10,x+10])for(let yy=y;yy<=y+36;yy+=12){b(xx-2,yy-5,5,9,q,a);r(xx-1,yy-4,3,3,t)}
}
function bulb(x,y){
 r(x-1,y-15,3,16,ink);r(x,y-13,1,13,woodSet[2]);r(x-3,y-1,7,2,ink)
 b(x-3,y-19,7,8,honey,ink);r(x-1,y-18,3,5,0xfff3a2);r(x-4,y-19,9,1,ink);r(x-2,y-21,5,2,ink);d(x,y-22,honey)
}
function lantern(x,y){
 r(x,y,1,12,ink);b(x-3,y+2,7,8,red,ink);r(x-1,y+3,3,5,0xff783e);r(x,y+3,1,4,light);r(x,y+10,1,3,honey)
}
function windowAt(x,y){
 b(x-4,y-9,9,10,pane[0],ink);r(x-3,y-8,7,6,pane[1]);r(x-3,y-8,2,4,pane[2]);r(x,y-8,1,8,ink);r(x-3,y-5,7,1,ink);r(x-5,y+1,11,1,wood)
}
function house(x,y,id){
 const [sh,mid,hi]=col(id==='cover'?'c7483c f47b4d ffb264':id==='neon'?'b64467 eb6687 ffadb2':'38485b 637580 91a3a4'), W=id==='escape'?15:20
 r(x-W+2,y-2,W*2,5,grass[3]);b(x-W+2,y-20,2*W-3,21,wall[2],ink)
 r(x-W+3,y-18,2*W-5,5,wall[0]);r(x-W+3,y-13,2*W-5,2,wall[1])
 for(let a of [-1,1]){r(x+a*(W-4)-1,y-14,3,14,wall[0]);r(x+a*(W-4)-1,y-13,1,13,wall[1])}
 r(x-W+3,y-2,2*W-5,2,wall[0])
 b(x-5,y-12,11,13,wood,ink);r(x-3,y-10,7,9,ink);r(x-2,y-9,5,5,pane[1]);r(x,y-9,1,5,ink);d(x+2,y-3,milk)
 if(id!=='escape')for(let a of [-1,1])windowAt(x+a*(W-10),y-4)
 r(x-7,y,15,2,ink);r(x-6,y,13,1,wall[3]);r(x-8,y+2,17,1,woodSet[1])
 for(let i=0;i<15;i++){const h=W-F((14-i)/2)
 r(x-h-1,y-29+i,h*2+3,1,ink);r(x-h,y-29+i,2*h+1,1,i%4===3?sh:mid)
 for(let j=-h+1;j<h;j+=5)r(x+j,y-29+i,1,1,i%4===3?ink:hi)}
 r(x-W-1,y-14,W*2+3,2,ink);r(x-W,y-14,W*2+1,1,sh)
 r(x-W+5,y-31,W*2-9,3,ink);r(x-W+6,y-30,W*2-11,1,hi)
 if(id==='cover'||id==='neon'){
 r(x-18,y-16,37,6,ink)
 for(let i=-17;i<18;i++){const z=F((i+17)/5)%2;r(x+i,y-15,1,4,z?milk:hi);if((i+17)%5!==4)r(x+i,y-11,1,2,z?wall[1]:mid)}
 if(id==='cover'){b(x-8,y-26,17,10,milk,ink);r(x,y-25,1,8,chest);for(const a of [-6,2])for(let j=0;j<3;j++)r(x+a,y-24+j*2,5,1,wood)}
 else{for(let a of [-1,1]){b(x+(a<0?-9:1),y-28,9,9,hi,ink);r(x+a*5-1,y-26,3,4,sh)}b(x-2,y-26,5,6,pink,ink)}
 }
 if(id==='cover'){r(x-14,y-40,2,13,ink);r(x-13,y-39,8,5,red);r(x-13,y-38,5,1,milk)}
 if(id==='neon'){for(let i=0;i<2;i++){r(x-19+36*i,y-6,4,5,wood);o(x-17+i*36,y-8,3,3,leaf[2]);flower(x-17+i*36,y-8,0xffb43e)}}
 if(id==='escape'){b(x-10,y-36,21,23,wall[1],ink);o(x,y-25,8,8,ink);o(x,y-25,7,7,milk);l(x,y-25,x,y-30,ink);l(x,y-25,x+4,y-24,ink)
 for(let j=0;j<9;j++){let w=2+j;r(x-w-1,y-45+j,w*2+3,1,ink);r(x-w,y-45+j,w*2+1,1,j%3===2?sh:mid)}
 r(x,y-49,1,4,ink);r(x+1,y-49,6,3,red)
 }
}
// 路标取行进方向，随道路改线。亮边朝上，阴影落在沙面。
function chevron(s){
 const p=at(main,s),a=at(main,s-3),b=at(main,s+3)
 const horizontal=A(b.x-a.x)>A(b.y-a.y)
 const dx=horizontal?Math.sign(b.x-a.x):0,dy=horizontal?0:Math.sign(b.y-a.y)
 for(const [offset,color] of [[1,0xd5934c],[0,0xfff4ce],[-1,0xb96836]])
  for(let i=-3;i<=3;i++){
   const tip=1-A(i)+offset
   d(p.x+tip*dx-i*dy,p.y+tip*dy+i*dx,color)
  }
}
function boat(x,y){
 r(x-10,y+1,19,1,water[3]);r(x-6,y+3,14,1,water[2]);sprite(masks.boat,x-7,y-10,{a:ink,w:milk,r:red})
}
function school(x,y,dance){
 let shade=dance?0x995064:0x455376,mid=dance?0xd88c54:0x5693a9,trim=dance?0xffc797:0xabcbd1
 o(x,y,37,4,grass[3]);b(x-31,y-26,63,26,0xe7a970,ink)
 for(let i=-3;i<=3;i++){
  let q=x+i*9;b(q-3,y-23,7,20,ink,wood)
  for(let j=0;j<2;j++){
   r(q-2,y-22+j*10,5,8,mid);r(q-2,y-22+j*10,2,7,0xc9f8f2);r(q-2,y-19+j*10,5,1,ink)
  }
 }
 b(x-33,y-28,67,5,shade,ink);r(x-32,y-27,65,1,trim)
 if(dance){
  for(let a of [-1,1]){
   for(let i=0;i<8;i++)r(x-32+i,y-27-i,65-i*2,1,i==7?ink:i%3?mid:shade)
   b(x+a*28-2,y-25,5,26,milk,ink)
  }
  for(let i=0;i<13;i++){let q=i+4;r(x-q,y-40+i,2*q+1,1,ink);r(x-q+2,y-40+i,2*q-3,1,0xffe1b7)}
  for(let i=-1;i<=1;i++)b(x+7*i-2,y-32,5,5,shade,ink)
  for(let a of [-1,1]){b(x+a*12-2,y-24,5,25,milk,ink)}
  b(x-10,y-23,21,22,shade,ink);shoes(x,y-8)
 }else{
  b(x-14,y-35,29,36,shade,ink);b(x-16,y-37,33,4,trim,ink)
  for(let j=0;j<3;j++)r(x-13,y-30+j*4,27,2,0x63829d)
  b(x-21,y-24,43,7,0x9e393b,ink)
  for(let j=-18;j<20;j+=4)r(x+j,y-22,2,2,milk)
  for(let a of [-1,1]){b(x+a*17-2,y-17,5,18,trim,ink)}
  slate(x,y-23)
  for(let i=-1;i<=1;i++)b(x+i*8-3,y-15,7,16,0x264261,ink);for(let i=-1;i<=1;i++){r(x+i*8-2,y-14,4,9,mid);r(x+i*8-2,y-14,1,8,trim)}
 }
 for(let j=0;j<3;j++)r(x-15-j,y+j,31+2*j,1,j%2?wood:milk)
 for(let a of [-1,1]){o(x+a*29,y-2,6,4,leaf[1]);o(x+a*29,y-4,5,3,leaf[3]);flower(x+a*29,y-4,honey)}
}
function cloud(x,y){
 for(let [q,c] of [[2,0x305375],[1,0x72c5e0],[0,0xdffaff]]){
  for(let [u,v,s] of [[-15,-5,7],[-7,-9,9],[4,-10,11],[15,-6,7]])o(x+u,y+v,s+q,s-2+q,c)
  r(x-15,y-7,31,8+q,c)
 }
 o(x-8,y-9,6,4,white);o(x+3,y-14,7,4,white);r(x-12,y-4,24,2,0xa0dcf1)
}
// 北岸舞台以星冠、扇形灯幕和十盏脚灯区别于湖边的红幕剧场。
function starStage(x,y){
 const [deep,blue,sky,gold,orange]=col('292454 42488d 719ce7 ffe490 f97d1c')
 o(x,y+1,28,5,grass[3])
 for(const a of [-1,1]){
  for(let i=0;i<3;i++){
   const u=x+a*(22-i*6),h=20+i*5
   b(u-4,y-h,9,h,blue,ink)
   r(u-3,y-h+1,7,2,honey);r(u-3,y-h+1,7,1,milk)
   r(u-2,y-h+4,2,h-5,sky)
   for(let j=0;j<3;j++)r(u+1,y-h+5+j*4,2,2,cyan)
  }
  const u=x+a*23
  r(u-2,y-26,5,1,milk);r(u,y-28,1,5,milk);d(u,y-26,honey)
 }
 o(x,y-20,15,15,ink);o(x,y-20,14,14,honey);o(x,y-20,13,13,deep)
 r(x-12,y-20,25,17,deep)
 for(const a of [-1,1]){
  r(x+a*13,y-20,1,15,gold)
  for(let i=0;i<3;i++)r(x+a*10,y-19+i*4,1,2,cyan)
 }
 sprite([
  '........a........','.......aga.......','.......awa.......','......awgga......',
  '......awgga......','aaaaaawggggaaaaaa','awwwwwgggggggggga','.aggggggggggggoa.',
  '..aggggggggggoa..','...aggggggggoa...','....aggggggoa....','....aggggggoa....',
  '...aggggaggooa...','...aggoa.aoooa...','...aoaa...aaoa...','..aaa.......aaa..'
 ],x-8,y-40,{a:ink,w:white,g:gold,o:orange})
 num('10',x-7,y-21,honey,2)
 o(x,y-3,28,7,ink);o(x,y-5,27,6,blue);o(x,y-6,25,4,sky);o(x,y-6,16,3,cyan)
 for(const lamp of footlights)r(lamp.x,lamp.y,2,2,gold)
 for(let i=0;i<3;i++){
  const w=8+2*i
  b(x-w,y+1+2*i,2*w+1,3,gold,ink);r(x-w+3,y+2+2*i,2*w-5,1,orange)
 }
}
function landmark(x,y,id){
 if(id==='finale'){starStage(x,y);return}
 if(id==='cover'||id==='neon'||id==='escape'){house(x,y,id);return}
 o(x,y,23,4,grass[3])
 if(id==='cloud'){
  cloud(x,y);cloud(x-10,y-7)
  for(let i=0;i<23;i++){let w=min(6,i+1,24-i);r(x+12-i-w,y-36+i,2*w+1,1,0x905329);r(x+13-i-w,y-36+i,2*w-1,1,i%4?white:0xffdd90)}
  l(x-13,y-11,x+10,y-34,chest,2);l(x-13,y-11,x+10,y-34,honey)
  for(let [u,v] of [[-17,-34],[19,-18],[24,-29]]){r(x+u-2,y+v,5,1,milk);r(x+u,y+v-2,1,5,milk)}
 }
 if(id==='lantern'){
  o(x,y-5,22,8,0x724255);o(x,y-7,21,7,0xe9b37b)
  for(let a of [-1,1]){b(x+a*19-2,y-31,5,32,0xb24238,ink);b(x+a*19-3,y-5,7,6,0x415067,ink)}
  for(let i=-24;i<=24;i++){let h=R(i*i*.01);r(x+i,y-28-h,1,5,ink);r(x+i,y-27-h,1,2,0x59698a)}
  for(let i=-2;i<=2;i++)lantern(x+i*8,y-24-i*i)
  for(let i=-1;i<=1;i++){let q=x+i*11,v=y-8+A(i)*3;o(q,v,5,3,0xc84c60);o(q,v-1,4,2,0xff9c43);o(q,v-2,2,2,honey);d(q,v-3,milk)}
 }
 if(id==='curtain'){
  b(x-26,y-3,53,7,wood,ink);r(x-25,y-2,51,3,0xf3af54)
  b(x-24,y-34,49,32,0x412545,ink)
  for(let a of [-1,1])for(let i=0;i<10;i++){
   let u=x+a*(22-i);r(u,y-29,1,27,i%3?0xc33849:0x852142)
   if(i>4)r(u,y-25+i,1,19-i,0x412545)
   if(i<6)r(u,y-11,1,2,honey)
  }
  for(let i=-23;i<=23;i++){let q=R(3*Math.cos(i*.24));r(x+i,y-33,1,7+q,ink);r(x+i,y-32,1,5+q,red);d(x+i,y-27+q,honey)}
  r(x-24,y-34,49,1,ink);for(let j=-20;j<=20;j+=4)r(x+j,y-32,2,2,milk)
  for(let j=-21;j<=21;j+=6)r(x+j,y,2,2,milk)
  l(x-6,y-22,x-1,y-22,honey,2);sprite(masks.note,x-4,y-20,{a:honey})
  for(let j=0;j<3;j++)r(x-9-j,y+3+j*2,19+j*2,2,j%2?0xb93c39:red)
 }
 if(id==='hongluan'){
  // 桃树夹着蒸笼，中央的五瓣糕点是这处食铺的招牌。
  tree(x-19,y-1,2);tree(x+19,y-1,2)
  b(x-15,y-15,31,16,wall[1],ink)
  for(let j=-12;j<=12;j+=4)r(x+j,y-13,2,12,wall[2])
  for(let j of [-13,-5])r(x-14,y+j,29,2,wood)
  o(x,y-16,17,6,ink);o(x,y-16,16,5,wood);o(x,y-16,14,4,milk)
  for(let j=0;j<5;j++){
   const px=x+R(7*sin(j*1.257)),py=y-24-R(7*Math.cos(j*1.257))
   o(px,py,6,6,0x973e5d);o(px,py,5,5,pink);o(px,py-1,4,3,0xffdddc)
  }
  o(x,y-24,4,4,red);o(x,y-24,3,3,honey)
  for(const a of [-1,1])path([x+a*18,y-19,x+a*16,y-23,x+a*19,y-27,x+a*17,y-30],milk,2)
 }
 if(id==='duel'){
  for(let i=0;i<3;i++){o(x,y-i*3,22-i*4,6-i,ink);o(x,y-i*3-1,21-i*4,5-i,0x706286)}
  l(x-10,y-5,x+6,y-28,ink,3);l(x-9,y-5,x+7,y-28,milk)
  for(let j=0;j<13;j++){
   let w=F(20*Math.sqrt(1-((j-12)/13)**2))
   r(x+6-w,y-37+j,w*2+1,1,ink);r(x+8-w,y-37+j,w*2-3,1,j%4===3?0xbd2746:0xf34c43)
   for(let a of [-1,0,1])d(x+6+R(w*.54*a),y-37+j,0xffaa85)
  }
  r(x-14,y-24,41,2,ink);r(x-13,y-24,39,1,honey);b(x+5,y-39,3,4,honey,ink)
  for(let i=0;i<5;i++)flower(x-21+i*9,y-1,pink)
 }
 if(id==='qin'){
  for(let a of [-1,1]){b(x+a*14-2,y-11,5,12,wood,ink)}
  b(x-21,y-19,43,12,wood,ink);r(x-19,y-17,39,9,chest)
  for(let i=0;i<4;i++)r(x-17,y-16+i*2,35,1,milk)
  for(let i=0;i<6;i++)r(x+11-i*4,y-16+i,1,3,ink)
  sprite(masks.note,x-12,y-31,{a:ink});sprite(masks.note,x+4,y-36,{a:ink});sprite(masks.note,x+12,y-29,{a:wood})
 }
}


// 岛岸、湖泊、路面、植被、地标依次叠放。外海透明，避免平移接缝。
function bay(){
const [W,H]=size
return draw(W,H,()=>{
  // 透明外海交给重复平铺的海水。
  const ell=(x,y,a,q,w,h)=>(Math.hypot((x-a)/w,(y-q)/h)-1)*min(w,h)
  const shapes=[[445,102,32,32],[163,275,70,46],[269,273,79,49],[221,286,36,53],[240,155,168,121],[142,194,101,70],[92,172,50,49],[222,265,54,28],[135,109,66,49],[83,97,43,34],[66,111,35,23],[237,70,83,48],[330,104,102,70],[389,93,64,50],[387,192,73,43],[409,164,54,44],[245,82,60,36],[156,227,59,34],[96,164,48,43],[296,71,55,37],[325,211,70,56],[364,132,48,78],[54,58,16,12],[476,255,13,10],[44,290,22,13]]
  const coast=(x,y)=>max(min(...shapes.map(v=>ell(x,y,...v))),-ell(x,y,65,124,27,19),-ell(x,y,478,127,50,17),-ell(x,y,377,40,21,20),-ell(x,y,140,47,25,25))
  const lake=(x,y)=>min(ell(x,y,223,119,48,29),ell(x,y,251,131,29,23),ell(x,y,205,137,24,20))
  function shore(x,y){const u=F(x/2)*2,v=F(y/2)*2;return coast(u,v)+1.6*sin(.18*u+.07*v)+2*sin(.16*v-.12*u)+.8*sin(.33*u-.24*v)}
  const land=new Uint8Array(W*H)
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
   const z=shore(x,y),k=lake(x,y)+sin(.23*y+.07*x)*1.7+sin(x*.23)*1.2
   if(z>12)continue
   const sandy=y>210||x<101||x>403
   let c=z>8?water[2]:z>4?water[3]:z>2?water[4]:z>-1?0xffe4a2:z>-(sandy?8:3)?0xffd481:z>-(sandy?10:5)?0xe49455:z>-(sandy?11:6)?0xa96341:z>-(sandy?12:7)?grass[3]:z>-(sandy?14:9)?grass[2]:null
   if(c===null){
   c=k<-8?water[1]:k<-4?water[2]:k<0?water[3]:k<2?0xffe8ab:k<4?grass[3]:null
   }
   if(c===null){
    c=(sin(F(x/6)*.9)+sin(F(y/5)*.7)+sin(.11*F((x+y)/2)))>1?grass[1]:grass[0]
    for(let a=0;a<2;a++)for(let j=0;j<2;j++)land[(y+a)*W+x+j]=1
   }
   r(x,y,2,2,c)
   if(z>4 && !rand(22))r(x,y,rand(5)+2,1,water[4])
   if(z<0 && z>-5 &&!rand(12))d(x,y,0xeea359)
  }
  const site=id=>stops.find(v=>v.id===id)
  // 植被留白和沙粒密度按控制点计算，不随弯道采样密度变化。
  const gate=site('escape'),stage=site('finale')
  const nodes=stops.filter(v=>v.road===main && v.id!=='dock' && v!==stage)
  // 沙滩延长段单独铺碎贝壳，不改变原路沿线砂砾与植物的随机序列。
  const tea=site('light'),stall=site('fireworks')
  const lines=roads.map(line=>line===tea.road?line.points.slice(0,line.vertices.indexOf(tea)+1):line.points)
  const split=main.points.findIndex(p=>p[2]===gate.id)
  const approach=lines[0].slice(split)
  lines[0]=lines[0].slice(0,split+1)
  const near=(x,y,ps,range)=>ps.some(([u,v],i)=>{
   if(!i)return false
   const [a,q]=ps[i-1];return x>=min(u,a)-range&&x<=max(u,a)+range&&y>=min(q,v)-range&&y<=max(q,v)+range})
  for(let j=0;j<1900;j++){
   const x=rand(W),y=rand(H)
   if(!land[y*W+x])continue
   if(rand(9)){r(x,y,3,1,grass[rand(2)?4:5]);d(x+2,y-1,grass[5])}
   else flower(x,y,[milk,0xf97d1c,0xffdc31][rand(3)])
  }
  // 层层内收，避免在岔口、转角和地标前场留下一圈接缝。
  function paving(line,layers,length=line.length){
   const spine=[]
   for(let s=0;s<=length;s+=.5)spine.push(at(line,s))
   for(const [inset,color] of layers){
    const w=line.radius-inset
    for(const p of spine)o(R(p.x),R(p.y),w,w,color)
    if(line===main)for(const p of [...nodes,stage]){
     if(p.name)o(p.x,p.y,w+4,w+1,color)
    }
   }
  }
  // 支路的浅石板夹着草缝，栈桥上另铺木板。
  for(const line of roads.slice(1)){
   const length=line===tea.road?tea.s:line.length
   paving(line,[[0,0x95c268],[1,0xc4db82]],length)
   const count=R(length/6)
   for(let i=1;i<=count;i++){
    const p=at(line,length*i/count),x=R(p.x),y=R(p.y)
    const w=i%3===0?2:3
    o(x,y+1,w,2,0x999057);o(x,y,w,2,i%2?0xffe8b2:0xffdfa1)
    r(x-w+1,y-1,w+1,1,0xfff9d9)
   }
  }
  paving(main,[[-1,0xc28b4f],[0,0xf4b964],[1,0xffe5a2],[2,road[2]]])
  // 沿里程均匀分配砂砾。偏移取法线方向，避免碎石溢出斜坡。
  const grains=lines.reduce((sum,ps)=>sum+(ps.length-1)*14,0)
  for(let j=0;j<grains;j++){
   const s=(j+rand(100)/100)*main.length/grains
   const p=at(main,s),a=at(main,s-1),b=at(main,s+1)
   const shift=(rand(11)-5)/Math.hypot(b.x-a.x,b.y-a.y)
   const x=R(p.x-(b.y-a.y)*shift),y=R(p.y+(b.x-a.x)*shift)
   const w=rand(3),shade=rand(8)
   if(shade>4)continue
   if(!shade && w===2){
    r(x-2,y,5,1,road[1]);r(x-1,y-1,3,2,road[3]);r(x-1,y-1,2,1,milk)
   }else r(x-1,y,w+1,1,shade<3?road[3]:road[1])
  }
  dock(site('dock').x,site('dock').y-5)

  for(let i=0;i<140;i++){
   const x=176+rand(100),y=95+rand(58)
   if(lake(x,y)<-7)r(x,y,rand(5)+2,1,water[2])
  }
  for(let i=0;i<8;i++){let x=189+rand(72),y=112+rand(24);o(x,y,3,2,leaf[2]);r(x-2,y-1,4,1,leaf[4]);if(i%3===0)flower(x,y,0xf97d1c)}
  const jetty=site('lake')
  dock(jetty.x,jetty.y-12)
  b(189,130,11,8,0x45516a,ink);r(190,131,9,2,milk);r(192,128,5,2,ink);o(194,134,3,3,ink);o(194,134,1,1,cyan);d(198,131,red)
  b(187,143,15,8,0xa33a38,ink);r(188,142,6,7,white);r(195,142,6,7,milk);r(194,143,1,7,0xd68849)
  for(let j=0;j<3;j++){r(189,143+j*2,4,1,0xb49874);r(196,143+j*2,4,1,0xb49874)}
  const trees=[]
  for(let k=0;k<1300;k++){
   const x=rand(W),y=rand(H)
   if(!land[y*W+x]||!land[(y-5)*W+x-6]||!land[(y-6)*W+x+6])continue
   if(nodes.some(({x:a,y:q})=>A(a-x)<26&&y<q+16&&y>q-37))continue
   if(lines.some(ps=>near(x,y-6,ps,13)))continue
   if(near(x,y-16,lines[0],8))continue
   if(x>410 && y<126)continue
   if(A(x-99)<19&&A(y-91)<23 || A(x-327)<23&&A(y-158)<24)continue
   if(trees.some(([u,v])=>Math.hypot(u-x,v-y)<13))continue
   if(x>176&&x<277&&y>195&&y<=245||x<142&&y<226&&y>=205)continue
   trees.push([x,y,((x>258&&x<337&&y<126)||(x<160&&y<122))?rand(2)*2:rand(2)])
  }
  trees.sort((a,c)=>a[1]-c[1]).forEach(([x,y,type])=>{
   if(y>=248 || (A(x-stage.x)<34 && y<stage.y+10) || near(x,y-8,approach,15))return
   tree(x,y,type)
  })
  for(const [x,y] of [[218,78],[198,84],[187,76],[178,74]]){
   r(x-1,y,3,1,milk);r(x,y-1,1,3,milk);d(x,y,honey)
  }
  function lighthouse(x,y){
   b(x-10,y,21,4,0x637384,ink)
   for(let j=0;j<22;j++){let w=4+F(j/6);r(x-w-1,y-21+j,2*w+3,1,ink);r(x-w,y-21+j,2*w+1,1,j>6 && j<13?red:milk)}
   b(x-7,y-31,15,11,honey,ink);r(x-8,y-22,17,2,ink);r(x-2,y-30,5,8,milk)
   for(let i=1;i<7;i++)r(x-i,y-37+i,2*i+1,1,ink)
   r(x-2,y-6,5,7,ink)
  }
  for(const [x,y,n] of [[51,55,1],[45,290,0],[475,257,1],[111,199,2],[129,197,2],[145,199,0],[182,203,0],[197,211,0],[254,230,2],[265,242,2],[293,183,1],[278,189,1],[370,227,0],[386,228,0],[420,217,2],[237,55,1],[66,149,0],[148,87,2],[161,92,2],[322,99,2],[336,90,2],[356,92,0]])tree(x,y,n)
  function fireworkStall(){
    for(let i=1;i<14;i++){
      const p=at(tea.road,tea.s+(stall.s-tea.s)*i/14),x=R(p.x)+(i%2?1:-1),y=R(p.y)
      o(x,y,2,1,0xdf9257);r(x-1,y-1,3,1,milk)
      d(x+2,y-2,honey)
    }
    // 海风小摊的烟花箱、彩筒和一串暖灯。
    const sx=stall.x+12,sy=stall.y-3
    for(let i=0;i<3;i++){
      const x=sx-4+i*4,y=sy-6-(i===1?3:0)
      b(x-2,y,5,9,[red,honey,cyan][i],ink)
      r(x-1,y+2,3,1,milk);d(x,y-1,ink);d(x+1,y-2,milk)
    }
    b(sx-7,sy-1,15,6,chest,ink);r(sx-6,sy,13,1,honey)
    r(sx-1,sy,3,4,honey);d(sx,sy+1,milk)
    for(let i=0;i<=24;i++)d(sx+7+i,sy+2+R(i*.48+2*Math.sin(i/8)),ink)
    for(let i=0;i<4;i++){
      const x=sx+9+i*6,y=sy+6+i*3+R(Math.sin(i))
      r(x,y-3,1,3,ink);o(x,y,1,2,red);r(x,y-1,1,2,milk)
    }
  }
  fireworkStall()
  lighthouse(tea.x+31,tea.y-6)
  const tx=tea.x-2,ty=tea.y-9
  o(tx,ty+3,14,3,grass[3])
  r(tx-1,ty-20,3,24,ink)
  parasol(tx,ty-14,4)
  b(tx-12,ty-3,25,5,pink,ink)
  for(let i=-10;i<=10;i+=5)r(tx+i,ty-2,3,2,milk)
  b(tx-7,ty-9,6,7,white,ink);b(tx-9,ty-8,3,4,milk,ink)
  o(tx+6,ty-5,4,2,ink);o(tx+6,ty-6,3,2,honey)
  sprite(masks.heart,tx-18,ty-26,{r:red,w:white})

  for(let j=0;j<3;j++)for(let i=0;i<6;i++)flower(183+i*7,218+j*7,[0xffe451,milk,honey][rand(3)])
  fence(181,239,5);fence(239,239,3);for(let [x,y] of [[115,280],[122,294],[106,292],[315,282],[325,277],[320,300],[203,283],[244,277]])tree(x,y,x%3);school(site('academy').x,site('academy').y-12,false);school(site('dance').x,site('dance').y-12,true)
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)flower(112+i*8,206+j*8,pink)
  for(const [x,y] of [[122,218],[173,232],[248,231],[235,314],[209,314],[345,189],[378,198],[132,153],[279,237],[203,69],[278,71],[70,210]])bulb(x,y)
  // 赤伞以东的双人长椅，椅背上方是两颗心。
  const {x:bx,y:by}=site('detour')
  o(bx,by-9,19,4,grass[3])
  for(const a of [-1,1]){
   b(bx+a*12-2,by-24,5,17,wood,ink)
   sprite(masks.heart,bx+a*5-3,by-35+(a===1?3:0),{r:a===1?pink:red,w:white})
   flower(bx+a*17,by-11,pink)
  }
  for(const j of [23,18,13]){
   b(bx-15,by-j,31,5,chest,ink)
   r(bx-14,by-j+1,29,1,wall[2])
  }
  for(const {id,x,y} of [...nodes,stage]){
   landmark(x,y-13,id)
   if(id!=='curtain' && id!=='finale'){r(x-4,y-10,9,6,road[2]);r(x-3,y-9,6,1,road[1])}

  }
  const {x:sx,y:sy}=site('shop')
  b(sx-14,sy-18,29,14,wall[2],ink)
  b(sx-18,sy-22,37,8,milk,ink)
  for(let i=0;i<7;i+=2)r(sx-17+i*5,sy-21,5,7,0x3c9999)
  r(sx-16,sy-9,33,3,chest)
  r(sx-9,sy-12,4,3,red)
  r(sx,sy-12,5,3,0x599469)
  require('./treasures.cjs').landmarks(site('dock'),jetty,site('shop'))
  for(const [x,y] of [[35,180],[443,232],[475,109],[467,99],[18,119],[279,19]]){
   o(x,y,8,3,water[3]);o(x,y-1,6,4,ink);o(x,y-2,5,3,0x527995);r(x-3,y-5,5,2,0x86adc1);o(x+5,y,3,2,0x476680);r(x-8,y+2,13,1,milk)
  }
  for(let [x,y] of [[35,267],[476,196],[107,40],[265,345],[477,135]])boat(x,y)
  for(const [x,y] of [[126,51],[137,33],[390,269],[407,264],[30,104]]){
   path([x-5,y-2,x-2,y-2,x,y,x+2,y-2,x+5,y-2],milk,2)
  }
  for(const [id,offset] of [['dock',42],['cover',-32],['cloud',-18],['lantern',-18],
   ['pier',11],['curtain',39],['hongluan',56],['duel',-18],['duel',44],
   ['qin',68],['escape',-31],['escape',19]])chevron(main.vertices.find(v=>v.id===id).s+offset)


})
}


function parasol(x,y,n){
 const w=n*4
 for(let i=-w;i<=w;i++){
  const h=R(n*(1.45-1.1*(i/w)**2)), fringe=R(n*.32)
  const orange=R(i/n)%2===0
  r(x+i,y-h,1,h+fringe,ink)
  if(A(i)!==w){
   r(x+i,y-h+1,1,h-1,orange?0xff9047:milk)
   r(x+i,y,1,fringe,orange?0xd55435:0xf0c17b)
  }
 }
 for(let i=-w+n/2;i<w;i+=n){
  const orange=R(i/n)%2!==0
  o(i+x,y+R(.25*n),n/2,R(.3*n),ink)
  o(i+x,y+R(.25*n)-1,n/2-1,R(.3*n),orange?0xfc743d:milk)
 }
}
function shoes(x,y){
 for(let a of [-1,1]){
  path([x,y-16,x+6*a,y-13,x+4*a,y-7],ink,2)
  path([x,y-16,x+6*a,y-13,x+4*a,y-7],milk)
  b(x+4*a-3,y-10,7,12,pink,ink)
  r(x+4*a-1,y-9,3,6,0xb44a66);r(x+4*a-2,y-2,5,2,milk)
  l(x+4*a-2,y-5,x+4*a+2,y-8,milk);l(x+4*a+2,y-5,x+4*a-2,y-8,milk)
 }
}
function slate(x,y){
 b(x-9,y-12,19,14,ink,0x182033)
 for(let i=0;i<18;i++){let h=F(i/4);r(x-9+i,y-14-h,1,4,F(i/3)%2?ink:milk);r(x-9+i,y-11,1,2,F(i/3)%2?milk:ink)}
 num('2013',x-7,y-6,milk)
}
// 茶桌上的银灰虎斑德文卷毛猫。48 × 35，镜像半脸，双眼高光统一朝左上。
function devonRex(x,y,colors){
 const half=[
  '...####.................',
  '..#mttt##...............',
  '.#ttppptt#..............',
  '.#tppppppt#.............',
  '.#tprrppppt##...........',
  '.#tprrrpppptm#....######',
  '.#tprrrpppptmm####tttbbm',
  '..#tprrrpppmmmtttbbttb#b',
  '..#tprrrpptmttttbbmttb#b',
  '..#mtprrptmmtttttbbttmbb',
  '...#bmtrtmttfttttmbbmtmt',
  '...#bbmtmttfffftttmbbttt',
  '....#mbmmttffffftttttttt',
  '....#mbmmttffffftttttttt',
  '.....#bmtffc#####ffttttt',
  '.....#mmtff#######fttttt',
  '.....#bmtt#gqqqqqq#ttttt',
  '.....#bbm#gqqqqqqqg#tttt',
  '.....#bmt#gqqqqqqqg#tttt',
  '.....#mmt#gqqqqqqqg#tttf',
  '.....#bbm#ggqqqqqgg#ttff',
  '.....#mbmt#hgqqqgh#fttff',
  '......#mmmt#ghhhg#ccff#r',
  '......#mttpp#####cccccc#',
  '.......#mttpppffccc#cc#c',
  '........#mtttffccccc##cc',
  '.........#mmttffcccccccc',
  '..........##mmttffcccccc',
  '..........#######ttfffff',
  '.........#ttfffmt#mmmttt',
  '........#tffccccft#bbbbb',
  '........#tcccccccf#ttttm',
  '........#tcfccfccf#mmmmm',
  '.........#fffffff#######',
  '..........#######.......'
 ]
 const fur={'#':0x262332,b:0x424050,m:0x777580,t:0xa6a5ac,f:0xd6c9ba,c:0xfff0db,
  p:0xe4a499,r:0xa9676d,q:0x17141b,g:0x91ac7e,h:0xd4df96,w:0xfffefa}
 if(colors)Object.assign(fur,colors)
 sprite(half.map(row=>row+[...row].reverse().join('')),x-24,y,fur)
 for(const side of [-1,1]){
  const eye=x+(side===1?7:-12)
  // 虹膜亮边也随光源朝左，两眼使用相同的像素顺序。
  d(eye-1,y+16,fur.g)
  d(eye+5,y+16,fur.q)
  r(eye,y+16,2,2,fur.w)
  d(eye+4,y+20,fur.w)
  const cheek=x+(side===1?12:-13)
  l(cheek,y+25,cheek+side*7,y+24,fur.c)
  l(cheek-side,y+26,cheek+side*5,y+28,fur.c)
 }
}

// 小屋三景使用相同的 208 × 120 坐标和原版恐龙帽像素。
function guest(x,y,pose){
 const rows=cast.characters.find(a=>a.name==='王一菲').rows
 // 只取原画的帽子和脸。站姿自带的手脚从第 24 行开始，不能透到坐姿两侧。
 rows.slice(0,23).forEach((s,j)=>[...s].forEach((c,i)=>{
  if(c!=='.')r(x-33+i*2,y+j*2,2,2,parseInt(cast.palette[c].slice(1),16))
 }))
 // 从肩膀向内收，沙发上露出膝盖和鞋，桌边的袖口搭过桌沿。
 const half=pose==='lap'?[
  '...##hhhhsss',
  '..#llhhsssss',
  '.#lllls##sss',
  '.#slllsss###',
  '.#ssss##fff#',
  '..#ss##ffff#',
  '...###b#ppp#',
  '....#bb#####',
  '....##bbbb##',
  '.....kkkkkk.',
  '.....kkkkkk.'
 ]:[
  '.##hhhhhssss',
  '#lllhhssssss',
  '#lllls##bbbb',
  '#sllllss#bbb',
  '#ss####ss#bb',
  '.##ffff###bb',
  '..#fffff#...',
  '..#pfffp#...',
  '...#####....'
 ]
 sprite(half.map(row=>row+[...row].reverse().join('')),x-12,y+44,
  {'#':0x211d30,h:0xd9d4d0,l:0xbeb9c2,s:0x908996,b:0x484350,f:0xfcefe7,p:0xe8bda9,k:0x160f1b})
}
const cocoa=0x58313a
function strawberry(x,y){
 o(x,y+1,16,4,cocoa);o(x,y,15,3,milk)
 b(x-12,y-12,25,13,honey,cocoa);r(x-11,y-9,23,6,white)
 for(const u of [-7,0,7])o(x+u,y-6,2,2,pink)
 o(x,y-12,12,4,cocoa);o(x,y-12,11,3,white)
 o(x,y-16,5,5,red);o(x-1,y-17,3,3,0xff629d)
 for(const u of [-2,1])r(x+u,y-17,1,2,milk)
 l(x-3,y-21,x,y-20,leaf[3],2);l(x,y-20,x+2,y-22,leaf[2],2)
}
function sundae(x,y){
 o(x,y,8,2,cocoa);o(x,y,6,1,white);b(x-2,y-7,5,8,milk,cocoa)
 o(x,y-10,10,6,cocoa);o(x,y-10,9,5,white)
 for(const u of [-4,4]){
  o(x+u,y-14,6,5,0x512934);o(x+u,y-14,5,4,0x985345)
  r(x+u-3,y-16,3,1,0xe39c72);r(x+u+2,y-15,2,2,cocoa)
 }
 l(x+6,y-15,x+10,y-24,cocoa,4);l(x+7,y-14,x+11,y-23,honey,2)
 r(x-9,y-11,19,2,milk)
}
function cameraBox(x,y){
 b(x-4,y-11,10,5,milk,cocoa);b(x-10,y-10,5,4,honey,cocoa)
 b(x-12,y-7,25,16,0xf97d1c,cocoa);r(x-11,y-6,23,4,milk)
 o(x+1,y+1,7,7,cocoa);o(x+1,y+1,6,6,white);o(x+1,y+1,5,5,ink)
 r(x-2,y-2,3,2,0x8baed0);r(x+7,y-5,3,2,red)
}
function windowSea(dark){
 r(0,0,208,43,dark?0x25355f:0x8ddbf6);r(0,34,208,7,dark?0x414d7b:0xffd4ab)
 for(let i=0;i<4;i++){
  const x=i*39+9,y=16+i%3*7,c=dark?0x506297:milk
  o(x,y,13,2,c);o(x+3,y-3,6,4,c)
 }
 o(77,14,7,7,light)
 if(dark)o(74,11,6,6,0x25355f)
 if(dark)for(let i=0;i<26;i++)d((17*i)%180,(i*13)%29,milk)
 r(0,41,208,25,water[1])
 for(let i=0;i<32;i++)r(i*29%180,42+i*3%14,8,1,water[3])
 o(87,43,12,2,leaf[1]);b(84,30,7,13,milk,ink);r(85,34,5,3,red)
 b(83,25,9,6,light,ink);r(82,24,11,2,ink);r(85,22,5,2,ink)
 for(let i=0;i<4;i++)r(82+i,46+i*2,10-i*2,1,light)
}
// 左扶手上的「菲常困」。枕套按列倾斜，字形单独排格，避免挤断细笔画。
function sleepyPillow(x,y){
 const trim=0xffb777,cloth=0xffebce,thread=0x571f27,orange=0xf9671a
 for(let j=0;j<28;j++){
  const start=F(j/6),inset=j<2||j>25?0:1
  for(let i=inset;i<41-inset;i++){
   const edge=min(i-inset,40-i-inset,j,27-j)
   const u=start+i
   d(x+u,y+j-F(u/5),edge===0?cocoa:edge===1?trim:cloth)
  }
 }
 const type={a:thread}
 sprite([
  '..a...a..','aaaaaaaaa','..a...a..','...a.a...','aaaa.aaaa',
  '...a.a...','.aaa.aaa.','...a.a...','aaaa.aaaa','...a.a...','..aa.a...'
 ],x+7,y+6,type)
 sprite([
  '.a..a..a.','..a.a.a..','...aaaaaa','aaaa....a','a.......a',
  '..aaaaa..','..a...a..','..aaaaa..','....a....','.aaaaa...','.a..aaaa.','.a..a..a.','....a.aa.'
 ],x+18,y+1,type)
 sprite([
  '...aaaaa.','.aaa...aa','aa..a...a','a...a...a','a.aaaaa.a',
  'a..aaa..a','a.a.a.a.a','a...a...a','aa......a','.aaaaaaaa'
 ],x+29,y+1,type)
 sprite(['..aa...aa...','..apa.aapa..','..agggggga..','.agggwgggga.',
         'aaawawwwawaa','awwawwpwawwa','.aa.aaaa.aa.'],x+7,y-7,
        {a:ink,g:0x96929c,p:pink,w:white})
 sprite(['........aaa','.........a.','....aaa.aaa','.....a.....','aaa.aaa....','.a.........','aaa........'],x+26,y-5,{a:orange})
 path([x+8,y+20,x+12,y+18,x+17,y+19,x+22,y+16,x+25,y+16],orange)
 sprite(['.aaa.......','a...a..aaa.','a.a.a.a...a','a...a.a.a.a','.aaa..a...a','...a.a.aaa.','....a......'],x+28,y+12,{a:orange})
}
function lounge(dark,empty=false){
 theme(dark)
 return draw(208,120,()=>{
  windowSea(dark)
  const wall=dark?0x28335b:0xe6af7a,fold=dark?0x455a8a:0x548179
  r(0,0,57,58,wall);r(172,0,36,58,wall);r(0,54,208,44,wall)
  for(const x of [57,99,150,171])b(x,0,4,55,chest,cocoa)
  b(49,51,130,5,chest,cocoa)
  for(const side of [-1,1])for(let y=0;y<57;y++){
   const w=8+F(A(35-y)/2),x=114+side*61
   r(x-(side>0?w:0),y,w,1,y>30&&y<35?light:fold)
   d(x+side*(side>0?-w:w),y,ink)
  }
  b(12,5,30,20,milk,cocoa);r(15,8,24,14,water[2]);boat(27,19)
  r(0,94,208,26,woodSet[1]);o(115,119,99,18,fold)
  for(const x of [84,178])b(x,91,7,12,chest,cocoa)
  b(89,48,99,41,0xb7454d,cocoa);r(92,49,92,3,0xde4964)
  b(81,75,109,22,0xc8524c,cocoa);r(85,76,98,3,0xe97c46)
  for(const x of [73,179]){b(x,66,19,33,0x9c3848,cocoa);r(x+2,67,15,3,0xe97c46)}
  l(83,87,120,80,0x862e40,2)
  sleepyPillow(76,60)
  b(168,67,15,22,honey,cocoa);for(let i=0;i<4;i++)r(170+i*3,68,1,22,milk)
  if(!empty){guest(143,29,'lap');devonRex(143,1)}
  b(0,79,69,25,wood,cocoa);r(2,80,65,3,chest)
  for(let i=0;i<6;i++)b(6+i*5,86+i%2*2,6,15-i%2*2,[honey,cyan,pink][i%3],cocoa)
  b(42,87,19,12,milk,cocoa);r(48,90,7,2,wood)
  path([13,30,27,43,39,32],honey,2)
 const walnut=0x46291b
 b(3,42,60,39,0xb8682c,walnut);r(6,43,54,3,0xeaa14d);b(8,46,46,34,0x182731,walnut)
 for(const y of [53,63]){o(58,y,3,3,walnut);o(58,y,2,2,0xfff7de)}
 for(let i=0;i<3;i++)r(55,70+i*3,6,1,walnut)
  o(193,101,11,3,cocoa);r(191,34,4,68,honey)
  for(let j=0;j<20;j++)r(186-F(j/3),17+j,14+F(j/3)*2,1,j===19?wood:light)
  l(202,37,202,51,honey);o(202,52,1,2,honey)
  o(106,106,54,14,cocoa);o(106,104,53,13,0xf5b461)
  b(64,97,13,14,ink,cocoa);r(66,99,4,2,red);r(66,104,9,3,0x8194ac)
  sundae(89,110);strawberry(118,108)
  b(137,92,14,14,milk,cocoa);r(139,93,10,2,wood);sprite(masks.heart,141,97,{r:red,w:white})
 })
}
function studio(dark,empty=false){
 theme(dark)
 return draw(208,120,()=>{
  windowSea(dark)
  const wall=dark?0x645168:0xffdda9,green=dark?0x35616a:0x73ae85
  r(0,0,17,61,wall);r(106,0,102,61,wall);r(0,59,208,21,green)
  for(let i=0;i<208;i+=6)r(i,59,1,20,leaf[1])
  b(0,55,208,6,wall,leaf[1])
  for(const x of [15,39,100])b(x,0,5,56,green,leaf[0])
  for(let j=0;j<3;j++)r(18,6+j*17,22,3,milk)
  path([16,53,25,17,66,0],wood,5)
  for(let i=0;i<26;i++){
   const x=18+i*27%66,y=F(21-x/4)+i%7
   o(x,y,7,5,leaf[1]);o(x-2,y-2,5,3,leaf[3+i%3])
  }
  b(137,3,69,55,dark?0x93565a:0xe3a257,wood)
  for(let j=8;j<56;j+=6)for(let i=141;i<206;i+=6)d(i,j,wood)
  path([140,9,164,14,198,8],milk,2)
  for(const x of [149,159]){o(x,38,5,5,red);o(x,38,2,2,wall)}
  l(149,41,158,54,ink,2);l(159,41,151,54,ink,2)
  for(let i=0;i<3;i++){
   const x=167+i*12
   b(x,37,10,13,[cyan,honey,pink][i],wood);r(x,37,10,2,milk);r(x,48,10,2,milk)
  }
  r(165,50,38,3,wood)
  if(!empty)devonRex(56,45)
  r(0,78,208,42,chest);r(0,79,208,39,0xe8ae6c)
  for(let j=82;j<120;j+=10)r(0,j,208,1,0xd99255)
  if(!empty)guest(116,26,'table')
  b(45,83,112,37,green,leaf[0])
  for(let i=48;i<156;i+=8)r(i,84,1,35,leaf[4])
  for(let j=86;j<120;j+=8)r(46,j,110,1,leaf[4])
  path([68,74,74,86,52,92,58,96],red,3)
  strawberry(21,108);cameraBox(178,97)
  b(117,90,28,20,milk,cocoa)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)o(121+i%2*13+j*3,95+F(i/2)*9-j%2,2,2,[0xd92955,0xffb333,0x52c6ae,0xfff5d9][i])
  b(34,81,10,14,0xf694b6,cocoa);b(36,76,6,6,honey,cocoa);r(36,85,6,4,milk)
  b(146,77,8,11,red,cocoa);b(148,72,4,7,ink,cocoa)
 })
}

// 电视逐格切换：海边相遇、独自撑伞、门外有声、帽子小猫、倒置的海。
function programmes(){
 const navy=0x10273b,orange=0xf97d1c,sky=0xffc267
 function heart(x,y){
  for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])sprite(masks.heart,x+dx,y+dy,{r:wood,w:wood})
  sprite(masks.heart,x,y,{r:orange,w:white})
 }
 return draw(200,28,()=>{
  for(const x of [0,40,160]){
   r(x,0,40,18,sky);r(x,12,40,6,0xff993b);o(x+19,17,8,8,0xffed9c);r(x,18,40,10,0x28677b)
   for(let i=0;i<4;i++)r(x+12+i,19+i*2,13-2*i,1,milk)
   if(x===160){
    r(x,0,40,9,water[1]);boat(x+21,8);heart(x+16,18)
    continue
   }
   for(const u of [13,x===0?26:33]){o(x+u,18,3,4,navy);o(x+u,26,5,6,navy)}
   if(x===0)heart(16,3)
   else{l(51,9,51,24,navy);o(51,9,10,5,0xc24c0c);r(41,10,21,5,sky)}
  }
  r(80,0,80,28,0x244354);b(90,2,20,26,wood,navy);b(93,5,14,19,chest,navy)
  o(105,17,2,2,honey);l(86,8,83,5,milk);l(85,11,81,11,honey)
  b(125,2,30,27,0x091923,wood)
  const cat=draw(48,36,()=>devonRex(24,0,{'#':navy,b:0x36444a,m:0x727b7a,t:0xa7aeaa,p:0xe3ad65,r:0x9d612e}))
  for(let j=0;j<18;j++)for(let i=0;i<24;i++){
   const c=cat.p[j*96+i*2];if(c>=0)d(128+i,10+j,c)
  }
  o(140,10,11,6,0x8f9b9a);r(129,11,23,5,0xc3ccc7)
  for(let i=0;i<4;i++)r(131+i*5,15,3,3,white)
  for(let i=0;i<3;i++)r(139,1+i,2+i,2,white)
 })
}

// 茶桌、帽子、杯子与小猫的位置对应 map.css 内的触点。
function teaScene(dark,empty=false){
 theme(dark)
 return draw(208,120,()=>{
  r(0,0,208,60,dark?0x24345e:0x82d7ed)
  r(0,32,208,28,dark?0x354e80:0xb2ebf2)
  o(179,17,9,9,light)
  if(dark){
   o(175,14,8,8,0x24345e)
   for(let i=0;i<40;i++)d(rand(208),rand(47),milk)
  }
  for(const [x,y] of [[12,20],[44,38],[157,31],[199,40]]){
   const c=dark?0x546799:white
   o(x,y,19,3,c);o(x-6,y-3,8,5,c);o(x+3,y-5,6,6,c)
  }
  put(draw(208,65,()=>waterBase(208,65)),0,55)
  o(27,57,24,4,ink);o(27,55,21,3,leaf[3])
  b(22,33,11,22,milk,ink);r(23,40,9,6,red);b(20,25,15,10,honey,ink)
  r(24,26,6,7,light);r(18,33,19,2,ink)
  for(let i=1;i<=7;i++)r(27-i,18+i,1+2*i,1,ink)
  boat(196,69)
  for(let i=0;i<10;i++)r(170+rand(12),56+rand(11),3+rand(5),1,light)
  // 从两侧拉起彩旗。
  for(const side of [-1,1])for(let i=0;i<60;i++){
   const x=104+(45+i)*side,y=F(5+8*sin(i/19))
   if(i%12===6) for(let j=0;j<7;j++)r(x-3+F(j/2),y+j,7-2*F(j/2),1,[pink,milk,honey,cyan,milk][F(i/12)])
   d(x,y,wood)
  }
  b(101,0,7,85,chest,ink)
  parasol(104,22,14)
  for(const x of [6,44,86,125,166,201])b(x,71,7,49,woodSet[2],woodSet[0])
  b(0,77,208,7,woodSet[2],woodSet[0]);r(0,78,208,2,woodSet[3])
  // 奶油格子桌布与小碟。
  o(104,112,103,32,wood);o(104,111,101,30,0xf7a349)
  for(let j=0;j<40;j++)for(let i=0;i<208;i++){
   if(((i-104)/100)**2+((j-28)/27)**2<=1)
    d(i,80+j,[0xfff2d9,0xffdb9d,0xffb85b][(F(i/10)%2)+(F(j/6)%2)])
  }
  if(!empty)guest(104,28,'table')
  for(const [y,w,h,c] of [[99,23,7,0xd5816c],[97,23,7,wood],[97,22,6,white],[97,17,4,0xf2c891],[98,16,3,milk]])o(104,y,w,h,c)
  if(!empty){o(162,89,16,2,0xd5816c);devonRex(162,56)}
  strawberry(106,105);sundae(138,111);cameraBox(167,102)
  b(69,90,19,15,0xe69841,cocoa);b(69,87,19,13,honey,cocoa)
  for(const x of [75,81])o(x,93,3,2,wood)
  // 桃心热茶。
  o(52,97,19,4,0xcd7863);o(52,96,19,3,white)
  o(38,86,6,6,cocoa);o(38,86,5,5,white);o(39,86,4,3,woodSet[2])
  o(52,90,12,7,cocoa);o(52,89,11,7,milk)
  r(40,79,25,11,cocoa);r(41,79,23,11,white)
  o(52,79,12,4,cocoa);o(52,79,11,3,white);o(52,80,10,2,chest)
  sprite(masks.heart,49,85,{r:0xe13856,w:white})
  for(const x of [47,54])path([x,72,x+2,69,x,66,x+2,63],milk,2)
  for(const a of [-1,1])for(let i=0;i<6;i++){
   const x=104+a*(73+i*6),y=119-i*4
   o(x,y,10,9,leaf[1]);o(x,y,8,8,leaf[3])
   o(x-4*a,y,2,4,leaf[4])
  }
  for(const a of [-1,1])for(let i=0;i<3;i++){
   const x=104+a*(76+i*11),y=[116,110,101][i]
   for(const [u,v] of [[0,2],[0,-2],[2,0],[-2,0]])o(x+u,y+v,2,2,i%2?pink:white)
   o(x,y,1,1,honey)
  }
 })
}

// 从左到右每格 24 × 24，菜单和投喂共用同一帧。
function snacks(){
 return draw(72,24,()=>{
  b(3,6,18,15,0xc36330,0x783632);b(3,3,18,15,honey,0x783632)
  b(5,5,14,11,0xe78933,0xffe993)
  sprite(masks.heart,9,7,{r:milk,w:white})
  o(36,13,10,8,0x8f4759);o(36,13,9,7,0xf08299);o(36,11,8,6,0xffc6ca)
  r(30,9,4,2,white);o(36,6,4,2,0x417856);l(36,5,42,3,0x68aa57,2)
  o(60,13,10,9,0x934033);o(60,13,9,8,0xe36522);o(59,12,8,7,0xff9a23)
  o(64,4,4,2,0x447347);l(60,6,66,3,0x79b549);r(54,10,3,2,milk)
  for(const x of [36,60]){r(x-4,13,1,2,wood);r(x+4,13,1,2,wood);r(x-1,15,3,1,wood)}
 })
}

// 两处校园纪念照复用地图上的造型，前景保留门牌和花丛。
function campus(dance){
 return draw(128,72,()=>{
  r(0,0,128,72,0xa6dfef)
  r(0,23,128,18,0xc9eff3)
  r(0,41,128,31,grass[0])
  r(49,55,30,17,road[2])
  for(const x of [7,20,34,94,108,120])tree(x,48,x%3)
  school(64,54,dance)
  for(const x of [16,112])bulb(x,61)
  for(let i=0;i<8;i++)for(const a of [-1,1])flower(64+a*(20+i*6),64+i%3*3,dance?pink:milk)
 })
}
function images(){
 seed=202612
 theme(false)
 const map=bay()
 const sea=draw(64,64,()=>waterBase(64,64))
 return [['trail-map',map],['open-sea',sea],['academy',campus(false)],['dance',campus(true)],
  ['tea-day',teaScene(false)],['tea-night',teaScene(true)],['tea-snacks',snacks()],
  ['tea-sofa-day',lounge(false)],['tea-sofa-night',lounge(true)],
  ['tea-studio-day',studio(false)],['tea-studio-night',studio(true)],['tea-tv',programmes()],
  ...require('./treasures.cjs').images(),
  ['tea-empty',draw(416,360,()=>[teaScene,lounge,studio].forEach((room,i)=>{
    put(room(false,true),0,i*120)
    put(room(true,true),208,i*120)
  }))],
  ['travel-cat',draw(48,36,()=>devonRex(24,0))]]
}
if(require.main===module)for(const [name,img] of images()){
 fs.writeFileSync(files.join(__dirname,'../assets/island',name+'.png'),png(img))
 console.log(name,img.w,img.h)
}
module.exports={images}
