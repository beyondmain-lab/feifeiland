// 离线像素素材源。只使用 Node 内置模块，不依赖浏览器。
const fs = require('fs')
const {draw, rect, dot, line, path, oval, box, put, png} = require('./pixels.cjs')
const out = require('path').resolve(__dirname, '../assets/island')
fs.mkdirSync(out, {recursive: true})
const {abs, floor, round, sin, cos, PI, sqrt, max, min} = Math
const colors = str => str.split(' ').map(c => parseInt(c, 16))
const [ink, deep, steel, blue, cyan, mist, paper, ivory, sand, gold, sunny, amber, orange, red, wine, wood, bark, cedar, plank, straw, pine, leaf, moss, green, lime, butter, pink] =
  colors('192943 273857 426287 558cb1 80cdd5 b4e1df fffdf0 fff1bd f7d893 ffc342 ffe970 fc982b e45832 c23931 812e3a 502e3c 884639 b75c39 df8849 f7b45a 1c5550 298152 56a94d 91cb50 cce362 f6ed84 f38779')
let seed = 83
function rand() {
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
const int = (lo,hi) => floor(rand()*(hi-lo+1))+lo
const pick = arr => arr[int(0,arr.length-1)]
function save(name,img) {
  fs.writeFileSync(out+'/'+name+'.png',png(img))
}

// 红白灯塔、看守小屋和海风旗帜
const lighthouse=draw(77,87,()=>{
  const cx=41
  oval(40,81,34,4,leaf)
  oval(38,81,27,3,pine)
  for(let j=0;j<51;j++) {
    const radius=8+floor(j/10)
    const y=j+29, stripe=(j>=10&&j<20)||(j>=32&&j<42)
    const [lit,mid,shade]=stripe?[orange,red,wine]:[paper,0xffe3ac,0xb98b7d]
    rect(cx-radius-1,y,2*radius+3,1,ink)
    rect(cx-radius,y,2*radius+1,1,shade)
    rect(cx-radius,y,radius+5,1,mid)
    rect(cx-radius+1,y,radius-1,1,lit)
    if(j%11===6)rect(cx-radius+2,y,3,1,mid)
  }
  box(26,77,31,5,steel);rect(28,78,26,1,mist)
  for(const y of [33,51,68]) {
    box(38,y,5,7,deep);rect(39,y+1,2,4,cyan);rect(39,y+1,2,1,paper)
    rect(37,y+6,7,1,ink)
  }
  rect(32,16,19,12,ink);rect(34,17,15,10,amber)
  rect(35,18,12,8,sunny);rect(38,18,6,8,paper)
  for(const x of [35,39,45,48])rect(x,17,1,10,wood)
  box(27,27,29,5,deep);rect(28,28,27,1,blue)
  for(let x=28;x<=55;x+=4)rect(x,23,1,5,ink)
  rect(28,23,27,1,ink)
  box(29,14,25,4,red)
  for(let i=0;i<8;i++) {
    rect(cx-i-1,7+i,2*i+3,1,ink)
    rect(cx-i,8+i,2*i+1,1,red)
    rect(cx-i,8+i,i,1,orange)
  }
  rect(40,2,2,7,ink);dot(41,1,ink)
  path([42,2,47,2,50,3,56,2],red,3);rect(43,2,5,1,orange)
  box(7,64,27,18,0xe4a16b);rect(9,68,17,11,ivory)
  for(let x of [11,25]){box(x,70,6,7,blue);rect(x+1,71,4,2,mist);rect(x+2,71,1,5,steel)}
  box(18,70,5,12,cedar);dot(21,76,ivory)
  box(9,54,5,9,red)
  for(let i=0;i<12;i++) {
    rect(11-floor(i*.6),55+i,19+floor(i*.6)*2,1,ink)
    if(i>0&&i<10)rect(12-floor(i*.6),55+i,17+floor(i*.6)*2,1,i%3===1?blue:steel)
  }
  rect(11,55,19,1,deep)
  for(let x=13;x<=29;x+=4)line(x,56,x-4,64,deep)
  path([56,53,65,56,74,51],ink)
  rect(74,49,1,30,wood)
  for(let x=57;x<74;x+=4) {
    const y=x<65?54+floor((x-56)/3):57-floor((x-65)/2)
    const col=pick([gold,orange,red,ivory])
    rect(x,y,3,2,col);dot(x+1,y+2,col)
  }
})

// 胶片盘、放映机、镜头和木台各自可独立复用
function reel(cx,cy,phase) {
  oval(cx+2,cy+1,13,13,ink);oval(cx+2,cy+1,12,12,wood)
  oval(cx,cy,13,13,ink);oval(cx,cy,12,12,amber)
  oval(cx,cy-1,11,11,ivory);oval(cx,cy,10,10,gold)
  for(let j=0;j<5;j++){
    const t=j*2*PI/5+phase, x=cx+7*cos(t),y=cy+7*sin(t)
    oval(x,y+1,3,3,sunny);oval(x,y,3,3,wood);oval(x,y,2,2,ink)
    dot(x-1,y-1,steel)
  }
  oval(cx,cy,3,3,ink);oval(cx,cy,2,2,orange);dot(cx-1,cy-1,ivory)
}
const cinema=draw(78,76,()=>{
  oval(40,70,35,5,leaf)
  box(7,65,64,7,wood);rect(9,66,60,3,cedar);rect(10,66,58,1,straw)
  for(let x of [14,23,49,61])rect(x,66,1,4,wood)
  box(13,60,52,6,orange);rect(15,61,46,1,gold)
  for(let x of [21,51])box(x,53,7,8,deep)
  box(16,25,48,32,wine);box(15,24,42,32,red)
  rect(17,25,37,2,orange);rect(17,27,2,24,orange);rect(19,52,35,2,wine)
  box(59,32,8,13,steel);box(65,34,5,10,deep)
  for(let y of [29,48,51])rect(59,y,3,1,ink)
  box(23,29,28,19,wood);box(24,29,26,17,ivory,wood)
  rect(26,30,21,2,paper)
  for(let x of [30,42]){rect(x,35,2,4,ink);rect(x-2,39,4,1,pink)}
  path([35,39,36,40,38,40,39,39],wood)
  for(let x of [28,33,38])rect(x,49,2,3,wood)
  oval(47,50,3,3,ink);oval(47,50,2,2,gold);dot(46,49,ivory)
  box(8,32,13,13,steel);box(14,32,4,13,gold);box(2,29,8,19,orange)
  rect(4,30,3,17,gold);rect(2,31,2,15,ink);rect(3,33,1,10,ivory)
  reel(24,14,.4);reel(52,14,-.25)
})
save('lighthouse',lighthouse)
save('projector',cinema)

// 岸边的起伏、砂岩断面与浪线共用同一条轮廓。
const shore = (x) => {
  const d=(x-150)/126, slope=sqrt(max(0,1-d*d))
  const uneven=2*sin(x*.18)+1.6*cos(x*.11)+sin(x*.55)
  return [round(102-45*slope+uneven*.53),round(101+33*slope+uneven)]
}
function shrub(x,y,w,h) {
  oval(x,y,w,h,pine)
  for(let i=0;i<9;i++){
    const dx=int(2-w,w-2),dy=int(-h+2,0)
    oval(x+dx,y+dy,3,3,leaf)
    rect(x+dx-1,y+dy-3,3,2,moss); dot(x+dx,y+dy-3,green)
  }
}
function blossom(x,y,size=2,c=sunny){
  line(x,y,x,y+size*2,pine)
  rect(x-2,y+size+1,2,1,leaf);rect(x+1,y+size,2,1,pine)
  oval(x,y+1,size,size,cedar);oval(x,y,size,size,amber)
  rect(x-size,y-1,size*2+1,2,c);rect(x-1,y-size,2,size*2+1,c)
  oval(x,y,min(1,size-1),min(1,size-1),bark);dot(x,y-1,orange)
}
const field=draw(76,33,()=>{
  oval(38,19,36,12,moss)
  for(let j=0;j<4;j++) for(let k=0;k<9;k++){
    const x=6+k*7+(j%2)*4+int(-1,1)
    if((k===0||k===8)&&(j===0||j===3))continue
    blossom(x,5+j*6+int(-1,1),j<2?2:3,pick([sunny,gold,butter]))
  }
})
save('flowers',field)
function boulder(x,y,w,h){
  oval(x,y,w+1,h+1,0x27546b);oval(x,y,w,h,wood)
  oval(x-1,y-1,w-1,h-1,bark);oval(x-2,y-2,w-2,max(1,h-3),cedar)
  rect(x-w+2,y-h+1,w,1,plank)
}
// 沿路径依次铺设栈道木板，按同一条曲线设置两侧的栏杆。
function walk() {
  const stops=[[149,68],[137,72],[126,77],[121,83],[120,88],[124,93],[139,99],[154,104],[160,109],[161,114],[158,119],[145,126],[132,132],[119,139],[111,146],[109,154]]
  const boards=[]
  for(let i=1;i<stops.length;i++){
    const [x,y]=stops[i-1],[u,v]=stops[i],n=Math.ceil(Math.hypot(u-x,v-y)/3.6)
    for(let k=0;k<n;k++){
      const t=k/n, cx=x+(u-x)*t,cy=y+(v-y)*t
      const w=6+(cy-68)*.065
      const angle=Math.atan2(v-y,(u-x)*.45)
      const dx=sin(angle)*w, dy=-cos(angle)*w*.62
      boards.push([cx-dx,cy-dy,cx+dx,cy+dy])
    }
  }
  function rail(side){
    const posts=boards.filter((_,i)=>i%3===0||i===boards.length-1)
    for(let i=0;i<posts.length;i++){
      const [x,y]=posts[i].slice(side)
      if(i){
        const [x0,y0]=posts[i-1].slice(side)
        line(x0,y0-5,x,y-5,wood,2);line(x0,y0-5,x,y-5,plank)
      }
      rect(x-1,y-7,3,10,wood);rect(x,y-6,1,8,cedar);rect(x-1,y-7,3,1,straw)
    }
  }
  for(let [x,y,u,v] of boards)line(x-1,y+2,u-1,v+2,wood,5)
  for(let [x,y,u,v] of boards){
    line(x-1,y-1,u-1,v-1,pick([plank,plank,straw]),4)
    line(x,y,u,v,cedar);line(x,y+1,u,v+1,straw)
  }
  rail(0);rail(2)
}
const island=draw(300,164,()=>{
  for(const [w,h,c] of [[146,48,0x50c8c2],[142,46,0xb9f5d8],[137,44,0x4bbfb1],[134,42,0x279d9d],[131,41,0xfff7cf],[127,40,0x246680]])
    oval(150,108,w,h,c)
  for(let j=0;j<115;j++){
    const t=rand()*PI*2
    rect(146+cos(t)*int(132,147),108+sin(t)*int(41,49),int(2,9),1,pick([mist,paper,0x56d7c7]))
  }
  for(let j=0;j<210;j++) {const t=rand()*PI*2;rect(148+cos(t)*int(137,145),108+sin(t)*int(43,48),int(3,9),1,pick([paper,mist,0x59ddcd]))}
  for(let x=22;x<=278;x++){
    const [top,bottom]=shore(x)
    const height=9+round(5*sin(x*.2)+3*cos(x*.32))
    const cap=bottom+height+3
    rect(x,top,1,cap-top,wood)
    rect(x,top,1,cap-top-3,bark)
    const ridge=round(4*sin(x*.38))
    rect(x,top,1,bottom-top+3+ridge,cedar)
    rect(x,top,1,bottom-top+1,leaf)
  }
  for(let x=24;x<276;x+=int(9,16)){
    const y=shore(x)[1]
    boulder(x,y+6,int(6,13),int(6,10))
    if(rand()<.7)boulder(x-6,y+11,int(4,7),int(3,5))
  }
  for(let x=24;x<=276;x++){
    const [top,b]=shore(x)
    rect(x,top-1,1,b-top+4,leaf);rect(x,top,1,b-top+1,moss)
    rect(x,top,1,max(0,b-top-3),green)
    if(x%19<10)rect(x,b-2,1,int(2,5),moss)
  }
  for(let j=0;j<145;j++){
    const x=int(32,267),[top,b]=shore(x),y=int(top+2,b-4)
    oval(x,y,int(2,10),int(1,3),pick([0xadd651,0xa1d247,green,lime]))
  }
  for(let j=0;j<540;j++){
    const x=int(31,268),[top,b]=shore(x),y=int(top,b-2)
    const c=pick([lime,green,moss,0xb0dc53,butter])
    rect(x,y,int(1,3),1,c)
    if(j%3===0)dot(x+1,y-1,c)
  }
  for(let [x,y,w,h] of [[44,88,8,5],[55,83,10,6],[72,76,11,6],[126,68,9,4],[148,64,9,6],[216,75,11,7],[234,81,10,7],[248,90,10,7],[262,98,8,5],[56,100,8,5]])shrub(x,y,w,h)
  put(lighthouse,50,0)
  put(cinema,151,12)
  for(let [x,y,w,h] of [[67,84,9,4],[112,81,7,3],[229,88,6,4],[205,87,6,3],[47,103,8,4]])shrub(x,y,w,h)
  for(let j=0;j<42;j++){
    const x=int(50,117),y=int(90,shore(x)[1]-3)
    if(x>109&&y<100)continue
    if(j%4===0)blossom(x,y,1,pick([ivory,orange,paper]))
    else{rect(x,y,2,2,pick([butter,paper,pink]));dot(x,y,ivory)}
  }
  put(field,177,89)
  walk()

})
save('island',island)

// 云团和远岸保持独立，允许窄屏改变裁切范围。
function cloud(x,y,w,h) {
  const shades=colors('8cccd6 bbe4dd fff2cf fffcf0')
  for(let i=0;i<11;i++){
    let k=i/10,rx=round(w*(.07+rand()*.11)),ry=round(h*(.19+sin(k*PI)*(.48+rand()*.36)))
    const u=x+k*w
    for(let j=0;j<4;j++)oval(u-j,y-ry*.48-j*1.5,rx,round(ry*(1-j*.105)),shades[j])
  }
  rect(x-w*.08,y,w*1.15|0,3,0xbbe4dd)
  rect(x-w*.15,y+3,w*1.26|0,2,0x96d6dd)
  rect(x-w*.2,y+6,w*1.2|0,1,0xd9f2df)
}
const clouds=draw(640,100,()=>{
  for(const x of [5,83,153,388,475,539,605])cloud(x,89,80,int(13,21))
  cloud(93,79,90,22);cloud(470,77,92,24)
  cloud(185,87,46,9);cloud(409,90,46,8)
  cloud(46,50,46,8);cloud(563,45,39,6)
  for(let x=0;x<640;x++){
    const h=round(6+7*sin(x*.04)+4*sin(x*.115)+sin(x*.45))
    if(h>0)rect(x,100-h,1,h,0x6cb4ba)
    const k=round(h*.56+3*cos(x*.23))
    if(k>0)rect(x,100-k,1,k,0x388f9e)
  }
})
save('clouds',clouds)
const ocean=draw(640,156,()=>{
 const sea=colors('68cdd1 4ac1ca 38b7c6 2ab0c1 21a6bb 1b97b0 1887a6 16739a 17628b')
 for(let y=0;y<156;y++){
   const band=min(7,floor((y/156)**.7*8))
   rect(0,y,640,1,sea[band])
   for(let i=0;i<9;i++)rect(int(0,640),y,int(4,30),1,pick([sea[band+1],sea[max(0,band-1)]]))
 }
 for(let i=0;i<1040;i++){
   let x=int(0,639),y=int(1,155)
   rect(x,y,int(1,8),1,pick([0x70dcd2,0x4fc8c5,0x2496ae,0x91e7d2]))
   if(i%13===0)rect(x+1,y-1,3,1,ivory)
 }
 rect(0,0,640,1,mist)
})
save('sea',ocean)
const boat=draw(27,29,()=>{
  rect(12,1,1,24,wood);rect(13,1,6,3,red);dot(18,3,-1)
  for(let i=0;i<16;i++){
    const d=floor(i*.63)
    rect(11-d,5+i,d+1,1,paper)
    rect(14,6+i,d,1,ivory)
    if(i>9)rect(14,6+i,2,1,sand)
  }
  rect(1,23,25,1,wood);rect(3,24,21,2,orange);rect(5,26,16,1,wood)
  rect(0,27,24,1,paper);rect(6,28,13,1,cyan)
})
save('boat',boat)

// 标题字模。每个字占 20 × 20 格，按横、竖与阶梯笔画构造。
function glyph(ch) {
  return draw(20,20,()=>{
    const h=(x,y,n)=>rect(x,y,n,2,1)
    const v=(x,y,n)=>rect(x,y,2,n,1)
    if(ch==='菲'){
      h(1,2,18);v(5,0,6);v(13,0,6)
      v(7,6,14);v(11,6,14)
      for(let y of [7,11,15]){h(1,y,7);h(12,y,7)}
    }
    if(ch==='来'){
      h(2,3,16);v(9,0,20);h(0,9,20)
      path([4,6,5,7],1,2);path([14,6,13,7],1,2)
      for(let i=0;i<7;i++){h(7-i,10+i,3);h(10+i,10+i,3)}
      h(0,17,3);h(17,17,3)
    }
    if(ch==='岛'){
      v(3,3,10);h(3,3,14);h(8,1,3);v(15,3,6);h(13,8,4)
      path([8,6,9,7],1,2);h(3,11,16);v(17,11,8);h(14,18,4)
      v(1,14,5);h(1,17,12);v(6,13,5);v(11,14,5)
    }
    if(ch==='上'){v(8,1,17);h(8,7,10);h(0,17,20)}
    if(ch==='看'){
      h(2,2,9);h(10,1,7);h(2,5,16);h(0,8,20)
      path([9,3,7,8,5,11,0,15],1,2)
      for(let y of [10,13,16,19])rect(6,y,12,1,1)
      v(6,11,9);v(16,11,9)
    }
  })
}
const logo=draw(142,30,()=>{
  const face=draw(142,30,()=>{
    Array.from('菲来岛上看看').forEach((ch,i)=>put(glyph(ch),4+i*23,[4,3,4,3,4,3][i]))
  })
  function layer(c,dy,radius){
    face.p.forEach((v,k)=>{
      if(v>0)rect(k%142-radius,floor(k/142)+dy-radius,2*radius+1,2*radius+1,c)
    })
  }
  layer(0x205578,4,2);layer(ink,3,2);layer(ink,0,2)
  layer(0xbc582f,2,0);layer(0xffb537,1,0)
  face.p.forEach((v,k)=>{
    if(v>0){const x=k%142, y=floor(k/142);dot(x,y, y>18?0xffebad:paper); if(face.p[k+1]<0)dot(x+1,y,0xffdc79)}
  })
  // 窄笔画之间留出深色负空间，小屏下仍能读出「目」。
  for(const [x,y] of [[96,4],[119,3]]) {
    for(const row of [12,15,18]) rect(x+8,y+row,8,1,ink)
  }
})
save('title',logo)
function icon(name,rows,palette) {
  save(name,draw(rows[0].length,rows.length,()=>{
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{if(palette[key])dot(x,y,palette[key])}))
  }))
}
const swatch={K:ink,D:steel,W:paper,H:ivory,A:gold,R:orange,B:blue,C:cyan,O:wood}
// 海风信笺的单色印刷图标，透明格露出纸纹。
const stampInk={K:0x204560}
icon('sail',[
 '.......K........','.......K........','......KK.K......','.....KKK.KK.....',
 '....KKKK.KK.....','...KKKKK.KKK....','..KKKKKK.KKKK...','.KKKKKKK.KKKKK..',
 'KKKKKKKK.KKKKKK.','.......K........','KKKKKKKKKKKKKKKK','.KKKKKKKKKKKKKK.',
 '..KKKKKKKKKKKK..','...KKKKKKKKKK...','................','..KKKK...KKKK...'
],{K:0xbd412d})
icon('album',[
 '..KKKKKKKKKKKKK.','.KKKKKKKKKKKKKK.','.KK.KK.......KK.','.KK.KK.......KK.',
 '.KK.KK.KKKKK.KK.','.KK.KK.......KK.','.KK.KK.KKKK..KK.','.KK.KK.......KK.',
 '.KK.KK.......KK.','.KK.KK.......KK.','.KK.KK.......KK.','.KKKKKKKKKKKKKK.',
 '.KKKKKKKKKKKKK..','.KK.........KK..','.KKKKKKKKKKKKK..','..KKKKKKKKKKKK..'
],stampInk)
icon('gear',[
 '......KKKK......','......KKKK......','..KK.KKKKKK.KK..','..KKKKKKKKKKKK..',
 '...KKKKKKKKKK...','..KKKK....KKKK..','KKKKK......KKKKK','KKKKK......KKKKK',
 'KKKKK......KKKKK','KKKKK......KKKKK','..KKKK....KKKK..','...KKKKKKKKKK...',
 '..KKKKKKKKKKKK..','..KK.KKKKKK.KK..','......KKKK......','......KKKK......'
],stampInk)
const heartRows = [
 '.KKKK.KKKK.','KWWRRKRRRRK','KWRRRRRRRRK','KRRRRRRRRRK','.KRRRRRRRK.',
 '..KRRRRRK..','...KRRRK...','....KRK....','.....K.....'
]
icon('heart',heartRows,swatch)
icon('heart-orange',heartRows,{...swatch,R:amber})
save('gulls',draw(45,19,()=>{
  for(const [x,y,k] of [[1,8,4],[18,2,5],[33,13,3]]){
    path([x,y,x+2,y,x+k,y+2,x+2*k-2,y,x+2*k,y],deep)
    rect(x+1,y-1,2,1,paper)
  }
}))

icon('moon',[
 '....KK...K...','..KKK....K...','.KKKK..KKKKK.','.KKK.....K...',
 'KKKK.....K...','KKKKK........','KKKKKK.......','KKKKKKKK...KK',
 '.KKKKKKKKKKKK','.KKKKKKKKKKK.','..KKKKKKKKK..','....KKKKK....'
],stampInk)
icon('sun',[
 '......K......','..K...K...K..','...K.....K...','.....KKK.....',
 '....KKKKK....','...KKKKKKK...','KK.KKKKKKK.KK','...KKKKKKK...',
 '....KKKKK....','.....KKK.....','...K.....K...','..K...K...K..','......K......'
],stampInk)
icon('expand',[
 'KKKK....KKKK','KKKK....KKKK','KK........KK','KK........KK',
 '............','............','............','............',
 'KK........KK','KK........KK','KKKK....KKKK','KKKK....KKKK'
],stampInk)
