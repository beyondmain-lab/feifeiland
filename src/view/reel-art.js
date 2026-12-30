// 换片时重置整个绘图上下文，包括裁剪区和状态栈。仅清像素仍会受到旧变换影响。
function resetReelCanvas(canvas){
  canvas.width=canvas.width
  const g=canvas.getContext('2d')
  g.setTransform(canvas.width/192,0,0,canvas.height/108,0,0)
  g.imageSmoothingEnabled=false
  return g
}
if(typeof module!=='undefined')module.exports=resetReelCanvas

// 场景与标题栏小扇共用像素画笔，分别绘制在自己的画布上。
function reelBrush(g){
  const {round}=Math
  const ink='#272039'
  function rect(x,y,w,h,c) {
    g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
  }
  function box(x,y,w,h,c,b=ink) {
    rect(x,y,w,h,b);rect(x+1,y+1,w-2,h-2,c)
  }
  function line(x,y,a,b,c,n=1) {
    const steps=Math.max(1,Math.abs(x-a),Math.abs(y-b))
    for (let i=0;i<=steps;i++) rect(x+(a-x)*i/steps,y+(b-y)*i/steps,n,n,c)
  }
  function disk(x,y,r,c) {
    for(let i=-r;i<=r;i++) {
      const dx=round(Math.sqrt(r*r-i*i))
      rect(x-dx,y+i,dx*2+1,1,c)
    }
  }
  function glyph(x,y,rows,palette,size=1) {
    rows.forEach((r,j)=>[...r].forEach((k,i)=>{
      if (palette[k]) rect(x+i*size,y+j*size,size,size,palette[k])
    }))
  }
  return {rect,box,line,disk,glyph}
}

// 192 × 108 的设计坐标，素材与前景图元共用像素网格。
function createReelPainter(canvas,art) {
  'use strict'
  const g=resetReelCanvas(canvas)
  const ink='#272039',paper='#ffefc6',gold='#ffbf36',red='#d84344'
  const {round}=Math
  const {rect,box,line,disk,glyph}=reelBrush(g)
  function img(name,x=0,y=0,w=192,h=108) {
    g.drawImage(art[name],round(x),round(y),w,h)
  }
  function hero(row,col,x,y,scale=1,flip=false) {
    g.save()
    g.translate(round(x),round(y))
    g.scale(flip?-scale:scale,scale)
    g.drawImage(art.people,33*col,44*row,33,44,-16,-38,33,44)
    g.restore()
  }
  function shine(x,y,c=paper) {
    rect(x-1,y-3,3,7,c);rect(x-3,y-1,7,3,c);rect(x,y,1,1,'#fff')
  }
  const lantern=createLanternPainter(g,{rect,box,disk,line,glyph,hero,shine})
  const curtain=createCurtainPainter(g,{rect,box,disk,line,glyph,hero,shine})
  const peach=createPeachPainter({rect,box,disk,line,hero,shine})
  const cloud=createCloudPainter(g,{rect,box,disk,line,glyph,hero,shine})
  const escape=createHuoPainter(g,{rect,box,line,disk,shine,hero})
  function demon(x,y,wave) {
    glyph(x-18,y-18,[
      'x...............x','xx...xx...xx...xx','xpx..xwxxxwx..xpx','.xpxxpppppppxxpx.',
      '.xppppqqqqqppppx.','..xpqpppppppqpx..','..xpxxxxxxxxxpx..',
      '...xxrwwxxxwwrxx..','...xxxrrxxxrrxxx..','....xxppqqqppxx..',
      '..xx.xxpwpwpxx.xx','..xpxxxppppxxxpx.','.xppppxeeeexppppx.',
      'xxpxpxxewwexxpxpx','x..xx..xeex..xx..x','...x....xx....x..'],
      {x:'#211b38',p:['#614376','#834254','#543787'][wave],q:'#a090cb',w:'#ffe5ab',r:'#f33842',e:'#dd6940'},2)
  }
  const fight=createSiyingPainter(g,{rect,box,disk,line,hero,shine,img,glyph,demon})
  function duel(s,fx) {
    if(s.fight){fight(s.fight,s.still);return}
    img(['river','city','palace'][s.wave])
    rect(0,0,192,108,'#25173840')
    if (s.done) {
      hero(0,0,96,96,2)
      for(const [a,b] of [[51,38],[34,57],[138,49],[151,30],[125,22]])shine(a,b,gold)
      return
    }
    const cue=ReelRules.waves[s.wave][s.turn%ReelRules.waves[s.wave].length]
    const x=43+(s.move==='sword'?round(fx*35):s.move==='evade'?-round(16*fx):0)
    hero(0,fx && s.move==='evade'?7:0,x,93,2)
    demon(144+(!s.hit?round(fx*6):0),65,s.wave)
    if(s.move==='umbrella' && fx) {
      line(x+6,83,x+27,48,ink,3)
      for(let i=0;i<18;i++)rect(x+19+i,46+i-18,3,48-i*2,i%4?'#ed453d':'#982345')
      line(x+18,27,x+36,45,gold,2)
    } else {
      line(x+5,82,x+34,53+fx*23,ink,4)
      line(x+6,82,x+34,53+fx*23,'#bff9ff',2)
      line(x+7,71,x+16,81,gold,3)
    }
    if(s.move==='burst' && fx)for(let i=0;i<6;i++)line(100+i*15,95,112+i*15,95-65*fx,gold,3)
    if(cue==='飞焰')for(let i=0;i<3;i++){
      disk(102+i*9,54+i*4,4,red);disk(102+i*9,54+i*4,2,gold)
    }
    if(cue==='重击')for(let i=0;i<5;i++)rect(20+i*12,95,9,3,red)
    if(cue==='近身')for(let i=0;i<2;i++) {
      line(112+i*7,54,105+i*7,61,paper,2);line(105+i*7,61,112+i*7,68,paper,2)
    }
    for(let i=0;i<4;i++)img('heart',7+12*i,8,10,10)
    for(let i=s.hp;i<4;i++)rect(7+12*i,8,10,10,'#241e39d9')
    for(let i=0;i<3;i++)box(8+i*14,22,13,5,i<s.energy?gold:'#50405b')
    for(let i=0;i<ReelRules.waves[s.wave].length;i++)box(175-11*i,10,11,7,i<s.enemy?'#ff922f':'#50405b')
  }
  function paint(s,fx) {
    g.clearRect(0,0,192,108)
    if (s.id==='cover') return drawEditor(canvas,art.people,s,fx)
    if (s.id==='lantern') return lantern(s,fx)
    if (s.id==='curtain') return curtain(s)
    if (s.id==='hongluan') return peach(s)
    if (s.id==='neon') return drawNeon(canvas,s,fx)
    if (s.id==='cloud') return cloud.paint(s,fx)
    const paints={escape,duel}
    paints[s.id](s,fx || 0)
  }
  return {paint,cloudOpening:cloud.opening}
}
