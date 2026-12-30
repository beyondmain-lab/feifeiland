// 与悬浮键共用安全区。最高跳跃约 40 格，冠顶再留 30 格，地面预警留 46 格。
function battleFrame(view){
  if(!view || !view.landscape)return {width:192,height:108,floor:89,margin:12}
  const w=view.width,h=view.height
  const key=Math.max(44,Math.min(w*.055,h*.115,100))
  const bar=Math.max(44,Math.min(key*.83,78))
  const hud=Math.max(54,key*1.18)
  const reserve=key*2.56
  // 出生时角色与魔神相隔 124 格，前方还需留出完整的首领轮廓。
  const zoom=Math.max(1,Math.min(w/224,h/108,(h-reserve-bar-6)/70,(h-reserve-bar-hud)/46))
  const height=Math.ceil(h/zoom),width=Math.round(w*height/h)
  const floor=Math.floor(height*(1-reserve/h))
  return {width,height,floor,margin:Math.round(width*.33),key,bar,hud}
}
if(typeof module!=='undefined')module.exports=battleFrame

// 复用剧场的河床、荒城、大殿与人物图集，战场只绘制本地像素图元。
function createSiyingPainter(g,{rect,box,disk,line,hero,shine,img,glyph,demon}){
  const R=SiyingRules,{round,sin,cos,PI}=Math
  const ink='#24172c',red='#d73544',wine='#831d36',gold='#ffc65b',white='#fff6cb',
    purple='#be82ff',blue='#8ee1f5',ground=89
  function meter(x,y,w,n,c){
    box(x,y,w,5,'#422c41')
    rect(x+1,y+1,Math.max(0,(w-2)*n),3,c)
  }
  function parasol(x,y,r,angle,edge){
    disk(x,y,r+1,ink);disk(x,y,r,edge);disk(x,y,r-1,red)
    for(let i=0;i<8;i++){
      const a=angle+i*PI/4
      const dx=cos(a)*r,dy=sin(a)*r
      line(x,y,x+dx,y+dy,i%2?wine:'#ff9c43')
      rect(x+dx,y+dy,1,1,white)
    }
    disk(x,y,2,wine);rect(x-1,y-1,3,3,edge)
  }
  function warrior(s,still){
    const x=round(s.x),y=ground-round(s.y),d=s.face
    const col=s.y>0?s.vy>0?6:8:s.stun?5:s.walk?10+Math.floor(s.walk/5)%4:0
    rect(x-7,ground,15,2,'#1a142995')
    if(s.grace && !still)rect(x-7,y+2,15,1,blue)
    hero(0,col,x,y,1,d<0)
    if(s.armor){
      rect(x-3,y-6,7,5,'#4e2542');rect(x-4,y-4,9,1,gold)
      line(x-3,y-7,x,y-5,gold);line(x+3,y-7,x,y-5,gold)
    }
    if(s.cut){
      const t=1-s.cut/(s.chain===3?22:14),r=s.chain===3?28:24
      for(let i=0;i<12;i++){
        const a=(2.3*t-1-i*.078)*(s.chain===2?-1:1)
        const u=x+d*(4+r*cos(a)),v=y-11+r*.57*sin(a)
        rect(u,v,3,2,i<2?white:i<6?gold:'#ff9c43aa')
        if(!i)line(x+3*d,y-7,u,v,white,2)
      }
    }else if(!s.guard)line(x+4*d,y-6,x+15*d,y-11,white)
    if(s.guard||s.parry)parasol(x+d*9,y-11,10,0,s.parry?blue:gold)
    if(s.umbrella){
      const u=s.umbrella
      parasol(round(u.x),ground-round(u.y),8,still?0:u.age*.23,s.number===2?purple:gold)
    }
  }
  function opponent(e,ceiling){
    const x=round(e.x),y=ground-round(e.y),d=e.face
    if(e.wind){
      const length=e.move==='cleave'?42:e.move==='rush'?72:28
      rect(x+(d<0?-length:0),ground-2,length,2,'#ff8b2888')
      const top=Math.max(ceiling,y-43),mark=top>y-31?x+14*d:x
      rect(mark-1,top,3,6,gold);rect(mark-1,top+8,3,2,white)
    }
    if(e.boss){
      demon(x,y-15,e.type==='general'?1:2)
      if(e.type==='general')line(x+9*d,y-6,x+d*(e.dash?31:16),y-(e.dash?8:30),gold,3)
      else for(let i=0;i<e.phase;i++)disk(x-6+i*6,y-28,2,purple)
    }else if(e.type==='wing'){
      glyph(x-10,y-13,['x.........x','px..xxx..xp','.pxxrwrxxp.','..xpppppx..','....xgx....'],
        {x:ink,p:purple,r:red,w:white,g:gold},2)
    }else{
      glyph(x-8,y-22,['..x..x..','.xppppx.','.xxxxxx.','.xwxxwx.','..xxxx..','.xpgppx.','xxppppxx','.xppppx.','.xxxxxx.','..x..x..','.xx..xx.'],
        {x:ink,p:e.type==='mage'?'#9952a7':'#605887',g:gold,w:e.wind?gold:white},2)
      if(e.type==='guard'){box(x+8*d-3,y-18,7,17,'#a06c58');rect(x+8*d,y-17,1,15,gold)}
      else if(e.type==='mage'){rect(x+d*9,y-21,2,21,ink);disk(x+d*9,y-21,3,purple)}
      else line(x+d*5,y-7,x+d*15,y-14,white)
    }
    if(e.flash)shine(x,y-10,gold)
    if(!e.boss){
      const lifeY=e.type==='wing' && y-20<ceiling?y+2:y-(e.type==='wing'?20:29)
      meter(x-8,lifeY,17,e.hp/R.life[e.type],red)
    }
  }
  function flag(x,on){
    rect(x,54,2,36,ink);rect(x,54,1,35,gold)
    for(let i=0;i<12;i++)rect(x-13+i,56+round(sin(i*.4)*2),1,11,on?red:'#694262')
    disk(x,53,2,on?gold:ink)
    if(on)shine(x,53)
  }
  function backdrop(n,cam,width=192,height=108,floor=ground){
    const key=['river','city','palace'][n],dx=round(cam*.2)
    // 镜头会越过左右边界，按奇偶镜像接续远景，在道路下方续画石阶。
    g.save();g.translate(0,ground-floor);g.scale(1,floor/ground)
    for(let tile=Math.floor(dx/192);tile*192-dx<width;tile++){
      const x=tile*192-dx
      if(tile%2){
        g.save();g.translate(x+192,0);g.scale(-1,1);img(key);g.restore()
      }else img(key,x,0)
    }
    g.restore()
    rect(0,ground-floor,width,floor,'#29142f40')
    rect(0,ground,width,height-floor,ink);rect(0,ground,width,2,'#e2a166')
    for(let i=-((cam%24+24)%24);i<width+12;i+=24){
      rect(i,92,23,4,'#79444a');rect(i+4,96,14,2,'#562e44')
      line(i+9,91,i+13,94,ink);line(i+13,94,i+11,98,ink)
      for(let j=0;floor!==ground && j*8+12<height-floor;j++){
        rect(i-(j%2)*12,101+j*8,23,7,j%2?'#392033':'#482638')
        rect(i-(j%2)*12,101+j*8,15,1,'#663346')
      }
    }
  }
  return (s,still)=>{
    if(s.mode==='title'||s.mode==='won'){
      backdrop(s.mode==='won'?2:0,0)
      if(s.scenery)return
      rect(0,0,192,108,'#41142a45')
      disk(104,43,36,'#ffae5c38')
      parasol(110,43,29,.2,s.mode==='won'?purple:gold)
      hero(0,0,79,93,3)
      if(s.armor){
        rect(69,74,21,15,'#4e2542');rect(67,81,25,3,gold)
        line(70,72,79,78,gold,2);line(88,72,79,78,gold,2)
      }
      for(const [x,y] of [[37,46],[145,57],[57,22],[129,21],[162,44]])shine(x,y,gold)
      return
    }
    const view=s.mode==='play'?IslandViewport.current:null
    const {width,height,floor,margin,bar,hud}=battleFrame(view)
    const cam=R.camera(s,width,margin),level=R.chapters[s.number]
    const ceiling=view && view.landscape?ground-floor+Math.ceil((bar+hud)*height/view.height):0
    g.save();g.scale(192/width,108/height);g.translate(0,floor-ground)
    backdrop(s.number,cam,width,height,floor)
    g.save();g.translate(-cam,0)
    for(const x of [0,s.length]){
      rect(x-2,ground-7,5,9,ink);rect(x-2,ground-7,5,2,gold)
    }
    if(level.post && !s.rush)flag(level.post,!!s.post)
    if(!s.number)flag(s.length-10,true)
    for(const x of s.drops){
      const y=ground-13+(still?0:round(2*sin(s.ticks*.07+x)))
      disk(x,y,6,'#ffbf425e');disk(x,y,3,red);shine(x,y,gold)
    }
    if(s.field){
      rect(s.fieldX-48,ground-15,96,16,'#ff4b373d')
      for(let i=0;i<12;i++){
        const x=s.fieldX-48+i*8
        line(x,96,x+6,89,red,2);line(x+6,89,x+3,84-i%4,gold)
      }
    }
    for(const m of s.marks){
      rect(m.x-18,ground-3,36,3,purple)
      if(m.wait)rect(m.x-18,ground-5,36*Math.min(1,m.wait/45),2,white)
      else for(let j=-16;j<=16;j+=4)rect(m.x+j,ground-22+j%7,3,25,'#db8cffcc')
    }
    for(const e of s.enemies)if(e.hp && e.x>cam-26 && e.x<cam+width+26)opponent(e,ceiling)
    warrior(s,still)
    for(const q of s.shots){
      const x=round(q.x),y=ground-round(q.y),c=q.friendly?gold:purple
      line(x-5*q.vx,y+5*q.vy,x,y,c,2);disk(x,y,4,c);disk(x,y,2,white)
    }
    for(const v of s.effects){
      const c=v.kind==='guard'?blue:v.kind==='hit'||v.kind==='slash'?red:gold
      for(let j=0;j<6;j++){
        const r=still?4:16-v.time
        rect(v.x+cos(j*1.05)*r,ground-v.y+sin(j*1.05)*r,2,2,c)
      }
    }
    if(s.mode==='finish'){
      const x=R.boss(s).x
      rect(x-27,0,54,ground,'#f63c3277')
      for(let j=0;j<8;j++)line(x-30+j*7,ground,x+14-j*5,4,j%2?gold:red,3)
      shine(x,60)
    }
    g.restore()
    g.restore()
    if(s.mode!=='play'){
      rect(0,0,192,17,'#200e20bb')
      meter(5,3,66,(s.hp+s.red)/100,'#a27370')
      rect(6,4,64*s.hp/100,3,red)
      meter(5,9,66,s.energy/100,gold);rect(44,8,1,7,white)
      const b=R.boss(s)
      if(b)meter(114,5,73,b.hp/R.life[b.type],purple)
      else meter(114,5,73,s.x/s.length,blue)
    }
    if(s.flash && !still)rect(0,0,192,108,'#f6293033')
    if(s.mode==='pause'||s.mode==='out')rect(0,0,192,108,'#180e3090')
  }
}
