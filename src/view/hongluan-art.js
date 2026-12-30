'use strict'
// 桃林食铺，192 × 108。花枝和花模与规则共用坐标，热区由视图叠加。
function createPeachPainter({rect,box,line,disk,hero,shine}){
  const {sin,cos,round}=Math
  const plum='#603a43',wood='#ad674a',honey='#ffc465',paper='#fff3d7'
  const pink='#fd98a6',dark='#b44566',green='#558568'
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){
      const span=round(w*Math.sqrt(1-i*i/((h+.25)*(h+.25))))
      rect(x-span,y+i,span*2+1,1,c)
    }
  }
  function bloom(x,y,r,bright=false){
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5,px=x+sin(a)*r*1.1,py=y-cos(a)*r*1.1
      disk(px,py,r,dark)
      disk(px,py,r-1,bright?paper:pink)
      rect(px-1,py-1,2,1,'#fff9de')
    }
    disk(x,y,round(r*.65),honey)
  }
  function garden(t){
    rect(0,0,192,108,'#fff3d5')
    rect(0,20,192,35,'#f8dfbd')
    for(let i=0;i<19;i++){
      const x=i*11,y=37+round(sin(i)*6)
      rect(x,y,2,20,'#bb8163')
      disk(x,y,10,'#edb575')
      disk(x-2,y-4,9,'#ffc3b6')
      disk(x+3,y-6,4,'#ffded0')
      disk(x,56,8,i%2?'#93bd78':'#799e61')
    }
    rect(0,57,192,12,'#75b8ae')
    for(let i=0;i<24;i++)rect((i*31+t*5)%196-6,58+i*7%10,3+i%6,1,i%3?'#a3dacf':paper)
    // 瓦檐、木柱与双纸灯。
    rect(0,0,192,9,plum)
    for(let i=0;i<192;i+=8){
      rect(i,0,7,7,'#785461');rect(i,0,2,7,'#ad7870')
      rect(i+1,7,5,1,honey)
    }
    for(const x of [5,181]){
      box(x,9,7,65,wood,plum);rect(x+1,10,1,58,honey)
    }
    for(const x of [116,168]){
      rect(x,8,1,10,plum);rect(x-3,14,7,17,plum)
      oval(x,22,6,7,dark);oval(x,22,4,7,'#e63848')
      rect(x-1,16,2,12,honey);rect(x-1,31,2,5,dark)
    }
    line(4,56,24,28,plum,5);line(26,28,52,24,plum,4)
    line(52,24,85,36,plum,3);line(83,36,98,25,plum,2)
    line(18,33,11,17,plum,2);line(34,28,42,12,plum,2)
    for(const [x,y] of [[9,17],[17,21],[30,27],[42,14],[48,23],[70,30],[92,29],[98,24],[12,43]]){
      oval(x-4,y+2,4,2,green);bloom(x,y,2)
    }
    for(let i=0;i<13;i++){
      const x=(i*37+t*4+3*sin(t+i))%187,y=10+(i*17+t*8)%53
      rect(x,y,3,1,'#ea85b2');rect(x,y+1,2,1,'#ffccce')
    }
  }
  function table(){
    rect(0,68,192,40,plum)
    for(let i=0;i<4;i++){
      rect(0,69+10*i,192,9,'#e3a36b')
      rect(0,69+10*i,192,1,'#ffce91')
      for(let j=0;j<7;j++)rect((31*j+i*7)%185,72+i*10+j%4,6+j,1,'#cc8c5f')
    }
    box(29,73,102,31,'#d44968',plum)
    rect(31,75,98,27,'#ffe4be')
    for(let i=0;i<11;i++)rect(33+i*9,100,5,1,'#df936c')
  }
  function bowl(x,y,c){
    oval(x,y+10,19,4,wood)
    for(let j=0;j<11;j++)rect(x-20+j,y+j,41-2*j,2,j===10?plum:'#b86c40')
    oval(x,y,21,9,plum);oval(x,y,20,8,'#f9bf79');oval(x,y,17,6,c)
    rect(x-9,y+8,16,1,'#ffd893')
  }
  function cake(x,y,s){
    const burnt=s.burnt
    oval(x,y+4,14,5,wood)
    for(let j=0;j<5;j++){
      const offset=s.shaped[j]!==j?2:0
      const px=x+sin(j*1.257)*(8+offset),py=y-cos(j*1.257)*(6+offset)
      oval(px,py+2,6,5,burnt?plum:dark)
      oval(px,py,6,5,burnt?wood:pink)
      oval(px,py-1,5,4,burnt?'#945237':'#ffded2')
      rect(px-2,py-3,4,1,burnt?wood:paper)
    }
    disk(x,y,3,honey);rect(x-1,y-2,2,2,paper)
  }
  function stove(s,t){
    const x=160
    box(139,80,42,19,wood,plum);box(146,86,28,11,plum,'#f4ac65')
    for(let i=0;i<5;i++){
      const h=3+round(sin(t*7+i)*1.4)+(s.fire===1?4:0)
      rect(149+i*4,96-h,3,h,'#e5573a');rect(150+i*4,97-h,1,h,honey)
    }
    box(139,69,43,14,'#e7a34b',plum)
    for(let i=0;i<8;i++)rect(141+i*5,72,2,9,'#c57b42')
    oval(x,70,21,7,plum);oval(x,70,19,6,honey)
    if(s.step===4 && (s.fire || s.burnt) || s.step===5 && !s.plate)cake(x,69,s)
    const lift=s.step===5?(s.still?1:Math.min(1,s.elapsed*1.7)):0
    if(!s.plate){
      const top=66-20*lift
      oval(x,top,23,7,plum);oval(x,top-1,22,6,'#f0ae56')
      for(let j=-2;j<=2;j++)rect(x-16,top+j*2,32,1,'#d48745')
      box(154,top-10,13,6,'#ffd884',wood)
    }
    if(s.fire || s.step===5 || s.burnt)for(let i=0;i<3;i++){
      for(let j=0;j<6;j++){
        const age=(t*6+j+i*2)%8
        rect(147+i*12+sin(age+i)*2,61-age*3,3,3,s.burnt?'#754d5888':'#fff8e9b0')
      }
    }
  }
  return function paintPeach(s){
    const t=s.time || 0, pulse=s.still?0:Math.max(0,1-(s.elapsed || 0)*2)
    garden(t)
    if(!s.scenery)hero(14,t%5>4.83?2:0,114,76,2)
    if(s.done){
      if(s.gift)bloom(98,40,4,true)
      else{bloom(58,24,5,true);shine(68,19,honey)}
    }
    table()
    stove(s,t)
    for(let i=0;i<3;i++){
      const [x,y]=PeachRules.blossoms[i]
      if(!s.picked.includes(i)){
        bloom(x,y,5,true);shine(x+10,y-6,Math.floor(t*3)%2?paper:honey)
      }else if(s.lastPick===i && s.step<=1 && pulse){
        bloom(50+(x-50)*pulse,82+(y-82)*pulse,3)
      }
    }
    if(s.step<3){
      const wash=s.step===1, mix=s.step===2
      bowl(54,84,wash?'#7fc9c5':mix && s.added.length?'#ffeacd':'#aa643e')
      if(!mix || s.added.includes(0))s.picked.forEach((n,i)=>{
        const loose=wash&&!s.soaking
        if(s.lastPick===n && pulse)return
        bloom((loose?12:43)+i*(loose?1:10)+sin(t+i)*pulse*6,(loose?66+i*11:83+i%2*3),3)
      })
      if(wash && s.soaking)for(let j=0;j<7;j++)rect(40+j*4,83-(j%3)*pulse*11,2,2,paper)
      if(mix){
        if(s.added.includes(1))oval(52,83,9,4,paper)
        if(s.added.includes(2))oval(58,84,5,2,honey)
        if(s.added.includes(3))rect(40,85,7,1,'#aadac5')
        if(s.mixes.length)oval(54,83,13,6,'#f7bfaf')
        line(54+10*sin(pulse*6),83,72+6*sin(pulse*6),60,plum,3)
        line(55+10*sin(pulse*6),83,73+6*sin(pulse*6),60,honey)
      }
      bowl(100,86,paper);oval(100,84,11,4,'#fffdf0')
      box(9,79,15,19,honey,plum);box(8,76,17,6,wood,plum)
      rect(12,84,9,7,paper);bloom(16,87,2)
    }else if(s.step===3){
      oval(96,81,34,24,wood);oval(96,80,33,23,'#fff0cb')
      disk(96,80,10+round(pulse*2),pink)
      PeachRules.petals.forEach(([x,y],i)=>{
        const lit=s.shaped.includes(i)
        line(96,80,x,y,lit?honey:'#cd997e',2)
        disk(x,y,8,lit?dark:wood);disk(x,y,7,lit?pink:'#f2cc9f')
        if(lit)bloom(x,y,3,true)
        else if(i===PeachRules.petals.findIndex((_,j)=>!s.shaped.includes(j)))shine(x,y,paper)
      })
    }else{
      const x=s.done?92-round(15*pulse):77,y=s.done?80+round(7*pulse):87
      oval(x,y+2,34,13,plum);oval(x,y,33,12,wood);oval(x,y,30,10,'#ffce89')
      if(s.step===4&&!s.fire&&!s.burnt || s.plate)cake(x,y-2,s)
      if(s.done){
        for(const a of [-1,1])oval(x+a*30,y,5,4,'#ffe4d5')
        for(let i=0;i<5;i++)bloom(28+i*19,95+i%2*4,2)
      }
    }
  }
}
