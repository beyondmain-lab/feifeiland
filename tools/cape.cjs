// 灯塔海岸。离线绘制，固定种子保证同一构图的昼暮图能原位切换。
const fs=require('fs'),{draw,rect:r,dot:d,line:l,oval:o,path:p,png}=require('./pixels.cjs')
const {abs,round:R,floor:F,min,max,sin,cos,hypot,sqrt}=Math
const mix=(a,b,v)=>(((a>>16)*(1-v)+(b>>16)*v+.5)<<16)+((((a>>8&255)*(1-v)+(b>>8&255)*v+.5)|0)<<8)+(((a&255)*(1-v)+(b&255)*v+.5)|0)
const tone=(a,u)=>{u=min(1,max(0,u))*(a.length-1);return mix(a[F(u)],a[min(a.length-1,F(u)+1)],u%1)}
function ocean(w,h,t){
 let seed=731,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),n=a=>F(rand()*a)
 let mobile=h>w,y=R(h*(mobile?.556:.563)),x=R(w*(mobile?.70:.741)),sun=x-(mobile?85:99)
 let c=str=>str.split(' ').map(v=>parseInt(v,16)),col=(a,b)=>c(t?b:a)
 // 暮色上方留深蓝衬白字，暖光集中在天际、塔灯和水面倒影。
 let sky=col('155486 1f88b0 54bcce 9ddfd8 fff0c0','0a203a 102c47 183953 204560 34546b 625e56 b46635 e3772b fc9336 ffb84c ffdd8e')
 const afterglow=c('0f2540 193550 31465b 695344 ab6231 df762c f99132 ffa639 ffb949 ffc960 ffe296')
 let sea=col('228ca9 298fa4 22afa9 1a8e99 145177 0b3451','a5663b 676052 345665 1d4057 122f45 0b1d34')
 let cloud=col('fffde2 ccf5e9 97d7de 6eb9cf','ffe4a1 ffad50 d2692c 854323')
 let [ink,shd,warm,lite,glow,red,verm]=col('142c43 638893 ffe3ae fffae0 fffad5 b73831 f7692d','121e29 885333 ffcb79 fff0b8 fff6c0 a93617 ff6f22')
 let bush=col('133b47 16514c 1a7261 359852 77b943 c2dd5b fbe76c','102632 22383b 3d4432 85532a c86b26 ffa331 ffd478')
 let crag=col('152d47 24516a 457383 87a48d d7bb8c','122130 2d353c 5b4032 a4572c e59240')
 // 让暖光沿日轮上方向高空渐淡，左右两侧保留较深的暮色。
 const light=Array.from({length:w},(_,i)=>{
  const dx=(i-sun)/max(.36*w,.49*y)
  return Math.exp(-dx*dx)
 })
 function dusk(a,b){
  return mix(tone(sky,b/y),tone(afterglow,b/y),light[a])
 }
 return draw(w,h,()=>{
 for(let j=0;j<y;j++){
  if(t)for(let i=0;i<w;i++)d(i,j,dusk(i,j))
  else r(0,j,w,1,tone(sky,F(54*j/y)/54))
 }
 if(t)for(let i=0;i<66;i++){let a=n(w),b=n(y*.70);d(a,b,rand()>.6?0xffdfba:0xb4c6c4);if(i%17==0){r(a-1,b,3,1,lite);r(a,b-1,1,3,lite)}}
 function halo(a,b,rad,amt,co){
 for(let j=-rad;j<=rad;j++)for(let i=-rad;i<=rad;i++){
 let f=hypot(i,j)/rad
 if(f<1&&a+i>=0&&a+i<w&&b+j>=0&&b+j<y){
 let old=t?dusk(a+i,b+j):tone(sky,F(54*(b+j)/y)/54)
 d(a+i,b+j,mix(old,co,amt*(1-F(f*15)/15)**2))
 }}}
 let sy=y-29
 halo(sun,sy,78,.78,0xffc854)
 if(!t)o(sun,sy,17,17,glow)
 for(let j=0;j<40;j++){
 let b=y-n(68),a=n(w)
 r(a,b,n(31)+5,1,mix(t?dusk(a,b):tone(sky,b/y),cloud[0],.38))
 }
 if(t)o(sun,sy,17,17,glow)
 function cumulus(a,b,s){
 let chunks=[[0,0,17],[-13,3,9],[-21,6,6],[15,2,11],[26,5,7],[30,7,4]]
 for(let k=0;k<4;k++)for(let [i,j,u]of chunks){
 let xx=a+R((i+k*1.5)*s),yy=b+R((j+k*4)*s),z=R(s*u)
 o(xx,yy,z,z,cloud[k])
 }
 }
 cumulus(-9,y-32,1.68);cumulus(w+4,y-61,2.35)
 cumulus(sun-73,y-17,.88);cumulus(x+65,y-44,.98);cumulus(sun+42,y-8,.7)
 for(let j=0;j<3;j++){
 let hue=col('82bec0 509da9 348093','bd602a 784323 48312b')[j]
 for(let a=0;a<w;a++){
 let dy=R((.4+abs(cos(a*.023+3*j))*.6)*(12+sin(a*.068+5*j)*5+sin(a*.15)*2+sin(a*.29))+((a<54||a>w-45)?5:0))-j*3
 dy-=max(0,15-abs(a-sun)*.42)
 r(a,y-R(dy),1,max(0,R(dy)+1),hue)
 }}
 for(let j=y;j<h;j++){
 let u=(j-y)/(h-y),base=tone(sea,F(u*48)/48)
 r(0,j,w,1,base)
 for(let i=0;i<w/(4+u*12);i++){
 let a=n(w),b=n(6+u*18)
 r(a,j,b+2,1,mix(base,rand()<.46?cloud[1]:ink,.08+rand()*.18))
 }
 if(u<.69){
 let h1=R(21+8*sin(j*.31)-u*25)
 for(let a=0;a<(u<.35?5:2);a++) r(sun-h1+n(2*h1+1)-6,j,n(9)+1,1,mix(base,(a%3?glow:warm),rand()*.72+.19-u*.4))
 }}
 r(0,y,w,1,cloud[1])
 function glint(a,b,color){r(a-1,b,3,1,color);r(a,b-2,1,5,color)}
 for(let j=0;j<30;j++){let a=n(w),b=y+n((h-y)*.63);if(j%4)d(a,b,glow);else glint(a,b,glow)}
 function gull(a,b,k){p([a-4*k,b-2*k,a-2*k,b-2*k,a,b,a+2*k,b-2*k,a+4*k,b-3*k],lite,k)}
 gull(sun-46,sy-25,1);gull(sun-31,sy-30,1);gull(sun-23,sy-18,1)
 let shore=y+37,rock=x-(mobile?86:113)
 for(let i=0;i<30;i++)r(rock-17+n(w-rock),shore+n(7)-3,n(29)+3,1,cloud[n(2)])
 function shelf(a){let u=(a-rock)/(x-rock);return R(shore-6-39*min(1,max(0,u))**.78+sin(a*.12)*2+sin(a*.033)*4)}
 for(let i=rock;i<w;i++){
 let b=shelf(i)
 r(i,b,1,shore-b,crag[0])
 let dep=(i-rock)%17
 r(i,b+6,1,max(0,shore-b-8-n(3)),crag[dep<2?0:dep<6?2:1])
 }
 for(let j=0;j<90;j++){
 let a=rock+n(w-rock),b=shelf(a)+n(max(1,shore-shelf(a)-2)),z=n(9)+3
 for(let q=0;q<z;q++){let f=R(z*.35*abs(q-z*.47)/z)
 r(a-z+q,b+f,1,min(z,shore-b-f+1),crag[q<z*.4?2:0])
 d(a-z+q,b+f,crag[3])}
 }
 for(let i=rock;i<w;i++){
 let b=shelf(i)
 r(i,b,1,6+n(5),bush[1]);r(i,b,1,3+n(4),bush[3]);r(i,b,1,1+n(3),bush[5])
 }
 for(let j=0;j<24;j++){let a=rock+n(w-rock);r(a,shore+n(5),n(13)+2,1,cloud[n(2)])}
 function shrub(a,b,z){
 o(a,b,z,z,bush[0]);o(a-1,b-2,z-1,z-1,bush[2]);o(a-2,b-4,z-3,z-3,bush[3])
 for(let j=0;j<10;j++){let dx=n(z*2)-z;let f=b-R(sqrt(z*z-dx*dx));o(a+dx,f,2+n(3),2,bush[n(2)+3]);d(a+dx,f-2,bush[5])}}
 function pine(a,b,z){
 r(a-1,b-z+4,3,z,ink)
 for(let i=0;i<z-3;i++){
 let m=R(i*.18+(i%7)*.44)
 r(a-m,b-z+i,m*2+1,1,bush[0]);r(a-m,b-z+i,m+1,1,bush[2]);r(a-m,b-z+i,1+n(3),1,bush[i%7<5?3:2])}}
 for(let i=0;i<23;i++){let a=x+26+n(w-x);pine(a,shelf(a),25+n(35))}
 for(let i=0;i<33;i++){let a=x-51+n(w-x+54);shrub(a,shelf(a),5+n(6))}
 let by=y-7
 function cottage(a,b){
 r(a-19,b-18,39,18,ink);r(a-17,b-17,35,16,warm);r(a+8,b-17,10,16,shd)
 for(let j=0;j<12;j++){r(a-12-j,b-29+j,24+2*j,1,ink);if(j>0&&j<10)r(a-10-j,b-29+j,21+2*j,1,j%3===1?verm:red)}
 for(let i of [-13,-5,4]){r(a+i,b-13,5,i===-5?13:8,ink);r(a+i+1,b-12,3,5,glow)}
 r(a-12,b-32,5,7,ink);r(a-12,b-31,3,6,warm)
 }
 cottage(x+27,by+3)
 let base=by+1
 for(let j=0;j<58;j++){
 let a=R(9+j*.102),b=base-58+j,band=(j>12&&j<23)||(j>38&&j<48)
 r(x-a,b,2*a+1,1,ink);r(x-a+1,b,2*a-1,1,band?red:shd);r(x-a+1,b,a+2,1,band?verm:warm);r(x-a+1,b,F(a*.62),1,band?0xff9b49:lite)
 }
 for(let j of [8,30,52]){r(x-4,base-j-5,5,7,ink);r(x-3,base-j-4,2,4,glow)}
 r(x-16,base-60,33,4,ink);r(x-11,base-76,23,16,ink);r(x-9,base-74,19,13,0xff8e2c);r(x-7,base-73,14,11,0xffda60);r(x-3,base-73,6,11,glow)
 for(let j of [-6,6])r(x+j,base-75,1,14,ink)
 for(let j=-15;j<=15;j+=5)r(x+j,base-66,1,7,ink)
 r(x-16,base-66,33,1,ink)
 for(let j=0;j<=10;j++){r(x-j-3,base-86+j,7+2*j,1,ink);if(j>1&&j<10){r(x-j-1,base-86+j,j+2,1,verm);r(x+1,base-86+j,j+1,1,red)}}
 r(x,base-102,2,18,ink)
 for(let i=0;i<19;i++)r(x+2+i,base-101+R(1.3*sin(i*.37)),1,7-F(i*.21),verm)
 r(x-19,base,41,4,ink)
 for(let i=0;i<12;i++){let a=x-53+i*6;r(a,shelf(a)-5,2,8,ink);if(i<11)l(a,shelf(a)-4,a+6,shelf(a+6)-4,ink)}
 for(let j=0;j<25;j++){let a=x-40+n(w-x+46);shrub(a,shelf(a)+6,4+n(5))}
 for(let j=0;j<64;j++){let a=x-47+n(w-x+50);let b=shelf(a)+n(7)-1;o(a,b,1,1,j%4?0xffb129:lite);d(a,b,red)}
 for(let j=0;j<13;j++)r(x-8+n(14),shore+6+n(21),2+n(5),1,j%3?0xffba52:warm)
 function sail(a,b,s){
 let m=R(s*1.25)
 r(a,b-m,1,m,ink)
 for(let j=0;j<m-3;j++){
 let z=R(s*j/m*.77)
 r(a-z,b-m+j+1,z,1,j>m*.78?warm:lite)
 r(a+2,b-m+j+1,R(z*.62),1,verm)}
 r(a,b-m,6,2,verm)
 for(let j=0;j<s*.22;j++)r(a-s+j,b+j,s*2-2*j,1,j===0?warm:ink)
 r(a-s-2,b+R(s*.22),s*2+4,1,cloud[0])
 for(let j=0;j<8;j++)r(a-s+n(s*2),b+R(s*.22)+n(12),n(6),1,j%3?warm:shd)
 }
 sail(sun-30,y+24,mobile?11:12);if(!mobile)sail(68,y+44,19)
 for(let j=0;j<140;j++){
 let a=w-n(mobile?67:128),b=R(h-6-(a-w+(mobile?67:128))*.54)+n(19)
 o(a,b,13,12,bush[n(3)]);r(a,b,18,h-b,bush[0]);for(let q=0;q<8;q++)l(a-n(12),b-n(16),a,b,bush[n(4)])
 if(j%3==0){p([a,b,a-1,b-16],bush[3]);o(a-1,b-16,3,3,j%2?0xffbb24:lite);o(a-1,b-16,1,1,verm)}
 }
 })
}

const letters = require('../art-source/pixel/cape.json')
const output = require('node:path').join(__dirname,'../assets/island')
const save = (name,art) => fs.writeFileSync(output+'/cape-'+name+'.png',png(art))
for (const [name,w,h] of [['wide',480,270],['phone',248,452],['square',344,344],['pan',576,248]]) {
  for (const phase of [0,1]) save(name+phase,ocean(w,h,phase))
}

function typeset(text,x,y,step,size,color) {
  Array.from(text).forEach((v,i)=>{
    const rows=letters[v]
    const left=min(...rows.map(row=>row.indexOf('#')).filter(a=>a>=0))
    rows.forEach((row,j)=>[...row].forEach((ch,k)=>{
      if (ch==='#') r(x+step*i+(k-left)*size,y+j*size,size,size,color)
    }))
  })
}
save('logo', draw(111,16,()=>typeset('菲来岛上看看',0,0,19,1,0xfffcf2)))
save('rotate',draw(24,26,()=>{
  p([2,7,2,2,9,2,6,0],0,2)
  p([20,17,20,23,13,23,16,24],0,2)
  p([2,14,9,21,20,10,13,3,2,14],0,2)
}))

const sailGrid=[
'.........w.........',
'........ow.........',
'........ow.w.......',
'.......how.ww......',
'......hoow.www.....',
'.....hoow.www.....',
'.....hooow.wwww....',
'....hoooow.wwwww...',
'...hooooow.wwwww...',
'..hoooooow.wwwwww..',
'..ooooooow.wwwwwww.',
'.........w.........',
'wwwwwwwwwwwwwwwwwww',
'.wpppppppppppppppw.',
'..ppooooooooooopp..',
'...................',
'..aaaa....aaaa.....',
'aa....aaaa....aaaa.',
'...................',
'...........aaa.....']
const hues={w:0xfff8e6,o:0xf97d1c,h:0xffbd67,p:0xffca85,a:0x86d8e3}
// 共享帆船图标与登岛字面。透明底与细线由页面单独绘制。
function sail(x,y,size) {
  sailGrid.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if (ch!=='.') r(x+i*size,y+j*size,size,size,hues[ch])
  }))
}
save('sail',draw(19,20,()=>sail(0,0,1)))
save('ferry',draw(300,90,()=>{
  sail(35,16,3)
  typeset('登上小岛',136,29,38,2,0xfffaf0)
}))

// 首页前景单独出图。脚下为第 36 行，木板延伸到竖屏菜单下方。
function jetty(night){
  const [edge,shade,wood,grain,light,rope]=night
    ? [0x221d1b,0x543421,0xa35b2e,0x7a411f,0xf6a341,0xffdd93]
    : [0x24243a,0x66343a,0xb96743,0x914634,0xffbf73,0xffebae]
  return draw(200,220,()=>{
    let y=22
    for(let j=0;y<220;j++){
      const a=max(0,44-4*j),h=min(19,9+j)
      r(a,y,200-2*a,h,edge)
      r(a+2,y+1,196-2*a,h-2,shade)
      r(a+2,y+1,196-2*a,h-4,wood)
      r(a+2,y+1,196-2*a,1,light)
      for(let i=0;i<5;i++){
        const x=a+7+(j*23+i*31)%(162-2*a)
        r(x,y+3+(i*7+j)%(h-6),7+(j+i*3)%17,1,grain)
      }
      for(const x of [a+5,193-a])r(x,y+3,2,2,shade)
      y+=h
    }
    o(88,36,27,3,shade);o(130,36,14,2,shade)
    for(const x of [39,161]){
      r(x-8,0,17,43,edge);r(x-6,2,13,39,shade)
      r(x-6,2,9,38,wood);r(x-5,2,2,37,light)
      r(x-6,2,13,5,light);r(x-3,3,7,2,wood)
      r(x-9,12,19,12,shade)
      for(let i=0;i<3;i++){
        r(x-9,12+4*i,19,3,light);r(x-8,12+4*i,14,2,rope)
      }
    }
  })
}
for(const phase of [0,1])save('jetty'+phase,jetty(phase))

// 每帧 40 × 30，猫爪和耳尖固定，只换尾巴。
const kitten=[
  '00...........00',
  '0100.......0010',
  '012100...001210',
  '012111000111210',
  '.0121133311210.',
  '..01131313110..',
  '..01001110010..',
  '..01401110410..',
  '..04441214440..',
  '...011141110...',
  '....0000000....',
  '...013113110...',
  '..0144114410...',
  '..0000000000...'
]
save('kitten',draw(120,30,()=>{
  const coat=[0x292337,0xa8a3a1,0xf09fba,0x716270,0xfff1d6]
  for(let i=0;i<3;i++){
    const x=i*40
    for(const [w,c] of [[6,coat[0]],[3,coat[1]]]){
      const d=F(w/2)
      p([x+23-d,26-d,x+31-d,26-d,x+35-d,22-d,x+35-d,18-d+i*2,x+32-d+i*2,15-d+i*2],c,w)
    }
    kitten.forEach((row,j)=>[...row].forEach((ch,k)=>{
      if(ch!=='.')r(x+k*2,2+j*2,2,2,coat[ch])
    }))
  }
}))
