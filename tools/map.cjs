// 以两倍地图网格绘制。透明海岸叠在可重复的海水上，镜头移动时不露白边。
const fs = require('node:fs')
const path = require('node:path')
const {draw,rect,dot,line,oval,box,png} = require('./pixels.cjs')
const {size,roads,stops,main} = require('../src/core/trails.js')
const [W,H]=size.map(v=>v*2)
const {round,sin,cos,hypot,abs,min,max,floor}=Math
const ink=0x294863, cream=0xfff4cc, red=0xd75340, sun=0xffb737
function random(seed) {
  return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return floor(seed/4294967296*n)}
}
function water() {
  const r=random(71)
  return draw(128,128,()=>{
    rect(0,0,128,128,0x399fc6)
    for(let i=0;i<78;i++) {
      const x=r(115), y=r(125)
      rect(x,y,3+r(10),1,[0x53bad6,0x2e96bc,0x66cada][r(3)])
      if(i%5===0) rect(x+4,y+2,3,1,0x90dede)
      if(i%12===0){rect(x+4,y,1,5,0xa2edee);rect(x+2,y+2,5,1,0xc1fcf2)}
    }
  })
}
function mapArt() {
  const r=random(1025), pick=arr=>arr[r(arr.length)]
  // 多个不规则岬角拼成海岸；湖和海分别生成水深色带。
  const shapes=[[180,120,142,90],[100,123,73,79],[63,124,33,46],[85,169,45,30],
    [247,130,71,79],[291,122,40,45],[261,79,38,39],[181,198,38,18],[182,52,44,27],
    [276,170,32,26],[104,68,39,30]]
  function coast(x,y) {
    let d=100
    for(const [a,b,w,h] of shapes) d=min(d,(hypot((x-a)/w,(y-b)/h)-1)*min(w,h))
    return d+1.4*sin(x*.24+y*.12)+1.1*sin(y*.37-x*.11)+.48*cos(x*.65+y*.46)+.45*sin(y*.79)
  }
  const lake=(x,y)=>(hypot((x-180)/46,(y-99)/25)-1)*25+1.5*sin(x*.27+y*.14)+.7*cos(y*.64)
  const mask=new Uint8Array(W*H)
  return draw(W,H,()=>{
    for(let j=0;j<H;j++) for(let i=0;i<W;i++) {
      const x=i/2,y=j/2,d=coast(x,y),l=lake(x,y)
      if(d>16) continue
      let c
      if(d>12) {if(d>13 || r(3))continue; c=0x78dcd7}
      else if(d>9) c=0x46bcd1
      else if(d>6) c=0x59d5d6
      else if(d>3) c=0x80e8d9
      else if(d>1.9) c=0xfffee1
      else if(d>1) c=0xffdf92
      else if(d>-3.5) c=r(28)?0xffe6a4:0xefbc72
      else if(d>-5) c=0xeab56b
      else if(d>-7.5) c=[0xb97950,0xc98952,0xdf9c55,0xb06a4b][floor((i+sin(j*.23)*2+10)/6)%4]
      else if(d>-8.4) c=0x477f58
      else if(d>-10) c=0xd2ed80
      else if(l<0) c=l>-1?0xdef6c2:l>-3?0x76daca:l>-6?0x48c1bd:l>-12?0x38adc1:0x3599b5
      else if(l<2) c=l<1?0x438875:0xffdc87
      else {
        const t=sin(x*.16+y*.07)+sin(y*.29-x*.03)+.55*cos(x*.4-y*.35)+r(7)*.07
        c=t<-.9?0x83c668:t<1.1?0x97d56a:t<2.1?0xa6db6b:0xb3df75
        mask[j*W+i]=1
      }
      dot(i,j,c)
    }
    for(let i=0;i<3200;i++) {
      const x=r(W),y=r(H)
      if(mask[y*W+x]) {
        const c=pick([0xd9f184,0x6db865,0x7ac363,0xc6e77a])
        rect(x,y,2+r(3),1,c)
        if(i%3===0) {dot(x+1,y-1,c);dot(x+3,y-2,c)}
        if(i%8===0) {rect(x,y,1,3,0x48925c);rect(x-1,y-1,3,2,pick([cream,0xff9273,0xffdc43]))}
      } else if(lake(x/2,y/2)<-2 || (coast(x/2,y/2)>4 && coast(x/2,y/2)<9)) {
        rect(x,y,2+r(7),1,pick([0x8ee3db,0xc5f6d7,0x5bc7d1]))
      }
    }
    for(let i=0;i<45;i++) {
      const x=278+r(166),y=154+r(87)
      if(abs(360-x)>24 && lake(x/2,y/2)<-1 && lake(x/2,y/2)>-9) {
        oval(x,y,4,2,0x267e79);oval(x,y-1,3,1,0x8cca58)
        if(i%2) {rect(x-1,y-4,3,2,0xff95ad);dot(x,y-5,cream)}
      }
    }
    function stones(x,y) {
      for(const [dx,dy,s] of [[0,0,8],[-11,5,4],[9,6,3]]) {
        oval(x+dx,y+dy+1,s+2,3,0xbaede0)
        oval(x+dx,y+dy-1,s,round(s*.7),0x375574)
        oval(x+dx-1,y+dy-3,s-2,round(s*.5),0x63849a)
        rect(x+dx-3,y+dy-round(s*.6)-2,s-1,2,0xb4c4bb)
      }
    }
    for(const [x,y] of [[52,168],[124,102],[30,264],[83,360],[250,442],[472,426],[624,370],[668,185],[554,60],[289,61],[397,474]]) stones(x,y)
    // 先铺路床，再用同一中心线压出金色主路和浅色支路。
    function stroke(a,b,width,c) {
      const n=Math.ceil(2*hypot(b.x-a.x,b.y-a.y))
      for(let i=0;i<=n;i++) {
        const x=round(2*(a.x+(b.x-a.x)*i/n)),y=round(2*(a.y+(b.y-a.y)*i/n))
        oval(x,y,width,width,c)
        for(let j=-width;j<=width;j++) mask.fill(2,(y+j)*W+x-width,(y+j)*W+x+width+1)
      }
    }
    for(const road of [...roads].reverse()) {
      const w=road===main?8:4
      for(const [width,c] of [[w+2,0x8da451],[w+1,0xd2964d],[w,road===main?0xffcd65:0xffedaf],[w-2,road===main?0xffdd7d:0xffefb8]]) {
        road.vertices.slice(1).forEach((b,i)=>stroke(road.vertices[i],b,width,c))
      }
    }
    for(let i=0;i<2000;i++) {
      const x=r(W),y=r(H)
      if(mask[y*W+x]===2) rect(x,y,2+r(3),1,pick([0xf6b95a,cream,0xf3bd60]))
    }
    // 避开路面和建筑，按纵坐标排树，形成前后遮挡。
    const trees=[]
    for(let i=0;i<3100;i++) {
      const x=32+r(652),y=62+r(356)
      if(mask[y*W+x]!==1 || coast(x/2,y/2)>-12 || lake(x/2,y/2)<4) continue
      if(stops.some(v=>abs(v.x*2-x)<(v.id==='field'?46:37) && y>v.y*2-62 && y<v.y*2+27))continue
      const h=19+r(13)
      let clear=true
      for(let u=x-11;u<=x+11;u+=3) for(let v=y-h;v<=y+4;v+=3) if(mask[v*W+u]===2)clear=false
      if(!clear || trees.some(a=>hypot(a.x-x,a.y-y)<16))continue
      if(sin(x/29)+cos(y/20)<-.5 && r(5))continue
      trees.push({x,y,h})
    }
    function tree(x,y,h,pink=false) {
      const palette=pink?[0x88485a,0xc46a7b,0xf28699,0xffadab,0xffdfbf]:
        pick([[0x215559,0x227663,0x319659,0x6abf56,0xc1dc5c],[0x295958,0x287d62,0x38a968,0x78cf64,0xc3e87f],[0x27595a,0x267264,0x339665,0x5bb755,0xa6d951]])
      const [edge,shade,mid,lit,tip]=palette
      oval(x+2,y,11,4,0x6aaf57);box(x-3,y-10,7,12,0x965f3e,0x594537)
      rect(x-1,y-5,2,5,0xe5a052)
      const w=round(h*.38)
      for(const [dx,dy,s] of [[0,0,w],[-w+4,1,6],[w-4,2,6],[0,-6,w-2]]) {
        const a=x+dx,b=y-h+12+dy
        oval(a,b,s,s,edge);oval(a,b-1,s-1,s-2,shade)
        oval(a-1,b-3,s-2,s-3,mid);oval(a-2,b-4,s-3,s-4,lit)
        rect(a-3,b-s+1,4,2,tip); dot(a+2,b-3,tip)
      }
    }
    trees.sort((a,b)=>a.y-b.y).forEach(({x,y,h})=>tree(x,y,h,x>428 && y<167 && r(3)===0))
    function deck(cx,top,bottom,w) {
      box(cx-w,top,w*2+1,bottom-top,0x92593b,0x603f36)
      for(let y=top+2;y<bottom-2;y+=5) {
        rect(cx-w+2,y,w*2-3,4,pick([0xe8a456,0xf2b568,0xf9c578]))
        rect(cx-w+2,y,w*2-3,1,0xffdd93);rect(cx-w+4+r(w),y+2,5,1,0xd68f4d)
      }
      for(const x of [cx-w,cx+w]) for(let y=top+5;y<=bottom;y+=13) {
        box(x-2,y-6,5,10,0x996240,0x573e3a);rect(x-1,y-5,3,3,cream)
      }
    }
    deck(360,195,255,7);deck(360,191,211,21)
    deck(360,383,444,14);deck(360,415,435,28)
    function flag(x,y) {
      rect(x,y-23,2,23,ink);rect(x,y-23,1,22,cream)
      for(let i=0;i<9;i++) rect(x+2,y-22+i,14-abs(4-i)*2,1,i<5?0xff7052:red)
      rect(x+3,y-20,3,2,cream)
    }
    function boat(x,y) {
      oval(x,y+3,19,4,0x267ea4);rect(x-17,y+5,11,1,cream)
      for(let i=0;i<7;i++)rect(x-17+i,y-5+i,35-i*2,1,[ink,cream,cream,red,red,0x983e32,ink][i])
      rect(x-1,y-35,2,31,ink)
      for(let i=0;i<24;i++) {
        rect(x-2-floor(i*.58),y-31+i,1+floor(i*.58),1,i<21?0xfff8d8:0xecd5a4)
        if(i>5)rect(x+2,y-31+i,floor((i-4)*.61),1,i<18?0xffe6b3:0xf38955)
      }
      rect(x,y-36,8,4,red)
    }
    boat(406,461);boat(61,120);boat(666,342);flag(345,401)
    // 道旁路牌，箭头只指示主路方向。
    function sign(x,y,dx,dy) {
      rect(x-1,y-7,3,9,0x754634);box(x-7,y-16,15,12,0xa4603b,0x704039)
      rect(x-5,y-15,10,1,0xe4a869)
      line(x-4*dx,y-10-4*dy,x+3*dx,y-10+3*dy,cream,2)
      for(const k of [-1,1])line(x+3*dx,y-10+3*dy,x-3*dy*k,y-10+3*dx*k,cream,2)
    }
    for(const s of [[307,368,-1,0],[117,308,0,-1],[161,251,1,0],[267,268,1,0],[438,301,1,0],[592,290,0,-1],[570,200,0,-1],[450,102,-1,0]])sign(...s)
    // 建筑与路面落点留出距离，让人物站在门前。
    function bunting(x,y,w) {
      for(let i=0;i<=w;i++) {
        const top=y+round(sin(i/w*Math.PI)*5)
        dot(x+i,top,ink)
        const h=4-abs(i%8-4)
        if(h)rect(x+i,top+1,1,h,[red,cream,0x3697b1,sun][floor(i/8)%4])
      }
    }
    function windowPane(x,y) {
      box(x,y,9,11,0x407a99);rect(x+1,y+1,3,4,0x86d5d9)
      rect(x+4,y+1,1,9,cream);rect(x+1,y+5,7,1,cream);rect(x-1,y+10,11,2,0x995138)
    }
    function house(x,y,w,color,roof,temple=false) {
      oval(x,y+1,w+4,5,0x669953)
      box(x-w+4,y-24,w*2-7,26,color)
      for(const dx of [-w+6,w-8,-6,5])rect(x+dx,y-22,3,22,0x8f4940)
      box(x-5,y-15,11,17,0x643e36);rect(x-3,y-12,7,5,0xffcb69)
      for(const dx of [-w+10,w-18])windowPane(x+dx,y-15)
      for(let i=0;i<14;i++) {
        const half=w-13+i
        rect(x-half-2,y-35+i,half*2+5,3,ink)
        rect(x-half,y-35+i,half*2+1,2,i%4===0?roof[1]:roof[0])
        if(i%4===0)for(let u=x-half+1;u<x+half;u+=6)rect(u,y-35+i,2,1,roof[2])
      }
      rect(x-w-1,y-21,w*2+3,2,ink);rect(x-w+9,y-36,w*2-17,2,roof[2])
      if(temple)for(const k of [-1,1]) {
        line(x+k*w,y-21,x+k*(w+4),y-26,ink,3)
        box(x+k*(w-5)-3,y-19,7,10,red,0x833737);rect(x+k*(w-5)-1,y-17,2,6,sun)
        rect(x+k*(w-5),y-9,1,3,red)
      }
      rect(x-9,y+1,19,2,0xffdfab);rect(x-11,y+3,23,2,0xaf7655)
    }
    function reel(x,y,s) {
      oval(x+1,y+1,s+1,s+1,ink);oval(x,y,s,s,0xffdda1);oval(x,y,s-2,s-2,0xbd6e40)
      for(let i=0;i<5;i++) {
        const a=i*1.257
        oval(round(x+sin(a)*s*.57),round(y-cos(a)*s*.57),2,2,ink)
      }
      oval(x,y,1,1,cream)
    }
    function flower(x,y) {
      line(x,y,x,y-8,0x467637,2)
      oval(x-2,y-3,2,1,0x589943);oval(x+3,y-4,2,1,0x376b37)
      oval(x,y-9,4,3,0xe88527);oval(x,y-10,3,4,0xffd52a)
      oval(x,y-10,4,2,0xffdf42);oval(x,y-10,2,2,0x833d26);dot(x-1,y-11,0xce7135)
    }
    function fence(x,y,n) {
      rect(x,y-5,n*10,4,0x914f37);rect(x,y-5,n*10,2,0xffdc89)
      for(let i=0;i<=n;i++){box(x+i*10-2,y-9,5,11,0xc9814c,0x805037);rect(x+i*10-1,y-8,3,3,cream)}
    }
    for(const v of stops) {
      const x=v.artX*2,y=v.y*2-11
      switch(v.id) {
        case 'field':
          fence(x-36,y-23,7)
          for(let j=0;j<4;j++)for(let i=0;i<7;i++)flower(x-30+i*10+r(3),y-24+8*j+r(4))
          fence(x-36,y+1,2);fence(x+14,y+1,2)
          break
        case 'light':
          oval(x,y,19,5,0x507c59);box(x-14,y-5,29,8,0x9a7961)
          for(let i=0;i<35;i++){
            const w=7+floor(i/8),stripe=i>9 && i<19
            rect(x-w-2,y-38+i,2*w+5,1,ink);rect(x-w,y-38+i,2*w+1,1,stripe?red:cream)
            rect(x+w-4,y-38+i,5,1,stripe?0xad373a:0xe2b896)
          }
          box(x-4,y-15,9,12,0x704542);box(x-3,y-33,7,8,0x4885a3)
          box(x-10,y-53,21,15,0xffad32);rect(x-7,y-51,12,10,0xfffa9b)
          for(let k=-1;k<=1;k++)rect(x+k*7,y-51,2,12,ink)
          for(let i=0;i<9;i++){rect(x-i-3,y-62+i,2*i+7,1,ink);rect(x-i-1,y-62+i,2*i+3,1,i<6?0xff6c49:red)}
          box(x-14,y-40,29,5,0x496781);flag(x,y-61)
          break
        case 'square':
          oval(x,y+5,36,13,0xe4af65);oval(x,y+4,34,11,0xffdf97)
          for(const k of [-1,1])rect(x+18*k,y-20,3,24,0x7a4a39)
          box(x-24,y-31,49,28,0x77443d);box(x-22,y-29,45,24,cream)
          rect(x-19,y-26,39,18,0x80d6dc);oval(x+10,y-21,4,4,0xffe270)
          oval(x-9,y-12,10,4,0x409585);rect(x-19,y-12,39,5,0x479aba)
          reel(x-25,y-14,8);reel(x-9,y-14,8)
          box(x-27,y-7,22,13,red);rect(x-22,y-4,10,6,cream);box(x-6,y-6,8,9,0x5887a3)
          break
        case 'studio':
          box(x+12,y-48,10,28,0xb86049);box(x+10,y-48,14,5,0x804739)
          house(x,y,29,0xf6bc75,[0xd85c3e,0xf58244,0xffce71])
          reel(x-7,y-37,10);reel(x+9,y-36,8);bunting(x-29,y-24,58)
          break
        case 'house':
          tree(x-32,y-12,30,true);tree(x+33,y-11,27,true)
          house(x,y-12,20,cream,[0x395978,0x587797,0x85a8ac],true)
          house(x,y,27,0xf6d7a9,[0x344662,0x445d80,0x7294a0],true)
          break
        case 'stage':
          box(x-31,y-32,63,33,0x732f49);box(x-23,y-28,47,24,0x334e7b)
          for(const k of [-1,1]) {
            for(let j=0;j<4;j++)rect(x+k*(21+j*3)-1,y-29,3,28,j%2?red:0xf16a43)
            for(let j=0;j<4;j++)oval(x+k*16,y-25+j*6,1,1,0xffcf57)
            flag(x+k*32,y-27)
          }
          box(x-35,y-36,71,9,red);box(x-36,y-3,73,7,0xd57735)
          for(let j=-30;j<=30;j+=6)oval(x+j,y-32,1,1,cream)
          for(let j=0;j<4;j++)rect(x-12-j,y+2+j*2,25+2*j,2,j%2?0xc35036:0xffc060)
          rect(x-9,y-21,4,14,0xffdb64);rect(x-12,y-20,4,3,cream)
          box(x-2,y-22,12,16,0xffdb64);rect(x+2,y-18,4,8,0x334e7b)
          break
        case 'forest':
          for(const k of [-2,-1,0,1,2])tree(x+k*11,y-abs(k)*3,35+r(7))
          for(const k of [-1,1])for(let i=0;i<3;i++) {
            const a=x+k*(12+i*8),b=y-16-r(5)
            oval(a,b,9,5,0xa1d8db);oval(a,b-2,8,5,0xfffadc)
          }
          box(x-6,y-19,13,21,0x754f41);oval(x,y-17,5,5,0x8e5036);rect(x-2,y-11,5,6,sun)
          break
        case 'shop':
          house(x,y,22,0xffdd93,[0x1d8d93,0x30ada6,0x8ee2d4])
          for(let j=0;j<8;j++) {
            const a=x-20+j*5,c=j%2?cream:0xf26750
            rect(a,y-21,5,8,c);oval(a+2,y-14,2,2,c)
          }
          box(x-5,y-31,11,11,0xffd05f);box(x-3,y-35,7,6,0x8ce0cd)
          break
        case 'lake':flag(x+18,y+9);break
        case 'dock':
          box(x-11,y-30,23,20,0xffe0a5);windowPane(x-4,y-26)
          box(x-15,y-35,31,9,0x307e9e);rect(x-13,y-34,26,3,0x65c7ce)
          bunting(x-43,y-11,32)
          break
      }
    }
  })
}
function images(){return [['trail-map',mapArt()],['open-sea',water()]]}
if(require.main===module)for(const [name,img] of images()){
  fs.writeFileSync(path.join(__dirname,'../assets/island',name+'.png'),png(img))
  console.log(name,img.w,img.h)
}
module.exports={images}
