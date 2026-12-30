// 192 × 108 月下琴台。分层像素景深，保留中间四弦的对比度。
const QinArt=(()=>{
  'use strict'
  const score=typeof module!=='undefined'?require('../core/qin.js'):QinScore
  const paper='#fff3c9', gold='#ffbe71', ink='#161637', pink='#ff91ad', jade='#72ead9'
  const noteColors=Object.freeze({tap:'#82b5ff',hold:jade,slide:gold})
  function draw(canvas,people,s,t,still=false,rain=false){
    const g=canvas.getContext('2d')
    const {round,sin,cos}=Math
    const r=(x,y,w,h,c)=>{
      g.fillStyle=c
      g.fillRect(round(x),round(y),round(w),round(h))
    }
    function disk(x,y,d,c){
      for(let j=-d;j<=d;j++){
        const w=round(Math.sqrt(d*d-j*j))
        r(x-w,y+j,2*w+1,1,c)
      }
    }
    function star(x,y,c){
      r(x-1,y,3,1,c);r(x,y-2,1,5,c);r(x,y,1,1,paper)
    }
    const wave=still?0:t
    const act=s?Math.min(2,Math.max(0,Math.floor((t-score.lead)/(score.unit*40)))):2
    const sky=[
      ['#504877','#926b99','#ce89a8','#faae72','#ffcb96'],
      ['#203661','#355c8b','#518ca9','#8cbbbc','#e7cfbc'],
      ['#181943','#302961','#523e7b','#97577e','#e3a260']
    ][act]
    sky.forEach((c,i)=>r(0,12*i,192,13,c))
    for(let i=0;i<44;i++){
      const x=(23*i+7)%192,y=(i*i*7+5)%43
      if(i%11===0)star(x,y,paper)
      else r(x,y,1,1,sin(i+wave)>0?paper:'#d8a4c0')
    }
    const moon=s?23:115
    disk(moon,24,20,'#ffeaaa13');disk(moon,24,16,'#fff1c922')
    disk(moon,24,13,'#ffcf91');disk(moon,23,12,paper)
    r(moon-8,29,25,1,'#ffdaaf');r(moon+3,31,24,1,'#ffdaaf')
    for(let i=0;i<9;i++){
      const x=(i*47+25+wave*1.4)%240-32,y=11+i%4*7
      r(x,y,23,1,'#ffdae877');r(x+14,y-2,13,1,'#ffdae84a')
    }
    for(let k=0;k<3;k++)for(let x=0;x<192;x+=2){
      const y=round(42+k*7+sin(x*.092+k*4)*6+sin(x*.21+k)*3+sin(x*.5))
      r(x,y,2,68-y,['#706393','#474b79','#292d54'][k])
    }
    // 两重飞檐，暖灯沿岸。
    function eaves(x,y,w){
      r(x-w,y,2*w,3,ink)
      for(let i=-w;i<=w;i++){
        const roof=y-1-round(7*(1-Math.abs(i/w))**2)
        r(x+i,roof,1,y-roof+1,'#252047')
        r(x+i,roof,1,1,'#ad7892')
      }
      r(x,y-10,1,4,gold)
      for(const a of [-1,1]){
        r(x+a*w,y-3,1,4,ink);r(x+a*(w-4),y+2,2,12,ink)
        r(x+a*(w-2),y+3,1,7,gold);disk(x+a*(w-2),y+6,2,'#d92955')
        r(x+a*(w-2),y+5,1,3,paper)
      }
    }
    r(139,55,53,12,ink);r(151,34,24,22,ink)
    for(let i=0;i<5;i++)r(154+i*4,38,2,5,i%2?gold:'#d3595d')
    eaves(163,33,16);eaves(163,44,23)
    for(let i=0;i<3;i++)r(155+i*6,48,4,7,i===1?paper:gold)
    for(let i=0;i<12;i++)r(145+i*4,58,2,2,gold)
    r(0,66,192,42,'#273660')
    for(let i=0;i<110;i++){
      const x=(i*73+sin(wave+1.5*i)*4)%192,y=66+(i*17)%42
      r(x,y,2+i%10,1,i%4?'#405987':'#6178a2')
    }
    for(let i=0;i<17;i++){
      r(moon-6+sin(wave*2+i)*5,67+i*2,4+i%8,1,i%2?gold:'#f6c789')
      r(158+sin(i+wave)*6,67+i,6+i%4,1,'#d46a78')
    }
    // 斜枝与簇状梅花。
    for(let i=0;i<64;i++){
      const y=round(5+sin(i/13)*4+i/4)
      r(i,y,1,Math.ceil((64-i)/12),ink)
      if(i%7===0){
        const b=y-(i%3)*4
        r(i,b,1,y-b+1,ink)
        for(let j=0;j<6;j++){
          const x=i+round(6*cos(j*5)),h=b+round(4*sin(j*5))
          disk(x,h,2,j%2?'#ca5177':pink);r(x-1,h-1,2,1,'#ffd2c3')
        }
      }
    }
    const count=rain?86:s?10+Math.min(20,s.combo):17
    for(let i=0;i<count;i++){
      const y=(wave*(6+i%9)+i*73)%108,x=(i*43+12*sin(y*.07+i)+192)%192
      r(x,y,2,1,i%3?pink:paper)
      if(i%3)r(x+1,y-1,1,1,'#ffc1c5')
      else if(i%2===0)star(x,y,gold)
    }
    // 相册琴姬（行号从 0 起），以衣摆为锚点。琴身压在身前，双袖覆在弦上。
    const x=s?11:84, y=s?78:76, scale=s?1:2
    const cycle=wave%4.2
    const pose=still?0:cycle<1.4?0:cycle<1.48?1:cycle<1.57?2:cycle<1.65?1:
      cycle<2.6?0:cycle<3.1?3:cycle<3.6?4:0
    if(people)g.drawImage(people,pose*33,16*44,33,44,x-16*scale,y-37*scale,33*scale,44*scale)
    function sleeves(){
      for(const side of [-1,1]){
        const lane=side<0?0:2
        const pluck=s && !still && (s.lights[lane]>t || s.lights[lane+1]>t)
        const hand=x+side*(pluck?4:6)*scale
        const h=y+(pluck?2:1)*scale
        r(x+(side<0?-8:4)*scale,y-2*scale,5*scale,4*scale,ink)
        r(x+(side<0?-7:5)*scale,y-2*scale,3*scale,3*scale,'#fff8f2')
        r(hand-scale,h,3*scale,2*scale,'#ca797c')
        r(hand-scale,h,3*scale,scale,'#fcefe7')
        if(pluck)star(x+side*9,y-4,gold)
      }
    }
    if(!s){
      // 透视琴桌，七弦、十三徽和垂穗。
      r(0,90,192,18,ink);r(0,90,192,2,'#a0535c')
      for(let i=0;i<21;i++){
        const x=21-round(i*.5)
        r(x,74+i,142+i,1,i<2?gold:i<18?'#783549':'#391d39')
      }
      r(17,83,153,3,'#512344')
      for(let i=0;i<7;i++)r(30-i,77+i*2,118+i*2,1,i%2?'#dc9166':paper)
      for(let i=0;i<13;i++)r(39+i*8,74,2,2,paper)
      r(145,75,3,18,ink);r(148,75,1,17,gold)
      r(154,89,1,15,gold);disk(154,98,2,jade);r(153,101,3,7,'#d92955')
      if(people)sleeves()
      return
    }
    // 演奏时只占左岸 24 格，第一弦从 x=24 起。
    r(0,83,24,6,ink);r(2,87,3,8,ink);r(19,87,3,8,ink)
    r(1,77,22,7,'#783549')
    for(let i=0;i<3;i++)r(1,77+i*2,22,1,i===0?gold:paper)
    r(21,81,1,8,gold);r(20,88,3,3,jade)
    sleeves()
    for(let i=0;i<4;i++){
      const x=42+36*i
      r(x-18,0,36,108,i%2?'#121532ad':'#19193ca6')
      r(x,0,1,85,'#ffd5a272');r(x-18,0,1,108,'#cabdd64a')
      const lit=s.lights[i]>t
      r(x-17,85,35,23,lit?'#b85e61':'#522d4b')
      r(x-17,87,35,1,lit?paper:'#aa5c5d')
      r(x-16,105,33,2,'#2d1e39')
      if(lit)r(x-16,72,33,12,'#fdda6938')
      disk(x,84,5,ink);disk(x,84,4,lit?paper:gold);disk(x,84,3,lit?gold:ink)
    }
    r(24,84,144,1,paper)
    for(const n of s.notes){
      if(n.at-t>1.85)break
      if(n.status!=='new' && n.status!=='held')continue
      const x=42+n.lane*36,y=n.status==='held'?84:round(84-(n.at-t)*47)
      const col=n.hold?noteColors.hold:n.slide?noteColors.slide:noteColors.tap
      if(n.hold){
        const top=round(84-(n.at+n.hold-t)*47)
        r(x-4,top,9,y-top,col);r(x-2,top+2,5,Math.max(0,y-top-2),'#287f8e')
      }
      r(x-11,y-3,23,7,ink);r(x-9,y-4,19,9,ink)
      r(x-10,y-2,21,5,col);r(x-8,y-3,17,7,col)
      r(x-8,y-3,17,1,paper)
      if(n.slide){
        r(x-5,y,11,1,ink)
        for(let i=0;i<3;i++)r(x+(5-i)*n.slide,y-i,1,1+2*i,ink)
      }else star(x,y,paper)
    }
    // 标出漏掉的那根弦，尤其是双音只弹中一根时。避开金线和键名。
    if(s.missedLane!=null && s.until>t){
      const x=42+s.missedLane*36
      r(x-16,105,33,2,'#ff922f')
      for(let i=-2;i<=2;i++)for(const side of [-1,1])r(x+side*13+i,92+i*side,2,2,'#ffcf80')
    }
    if(!s.free)r(0,0,Math.max(0,192*t/score.end),2,jade)
  }
  return {draw,noteColors}
})()
if(typeof module!=='undefined')module.exports=QinArt
