// 192 × 108 的设计坐标，素材与前景图元共用像素网格。
function createReelPainter(canvas,art) {
  'use strict'
  const g=canvas.getContext('2d')
  g.imageSmoothingEnabled=false
  g.scale(2,2)
  const ink='#272039',paper='#ffefc6',gold='#ffbf36',red='#d84344',mint='#42c4a4'
  const cloth=['#338bc4','#ec796c','#3a996d']
  const {round,cos,sin,PI}=Math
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
  function img(name,x=0,y=0,w=192,h=108) {
    g.drawImage(art[name],round(x),round(y),w,h)
  }
  function glyph(x,y,rows,palette,size=1) {
    rows.forEach((r,j)=>[...r].forEach((k,i)=>{
      if (palette[k]) rect(x+i*size,y+j*size,size,size,palette[k])
    }))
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
  function shade() {rect(0,0,192,108,'rgba(14,19,43,.57)')}
  function card(x,y,w,h,c) {
    rect(x+2,y+3,w,h,'#29233c88');box(x,y,w,h,c);rect(x+2,y+2,w-4,1,paper)
  }
  function cover(s) {
    img('editor')
    hero(3,0,86,98,1.5)
    box(48,47,10,11,'#f898b7');box(56,49,5,6,'#f898b7');rect(50,48,6,2,paper)
    if (s.phase==='lock') {
      shade();card(47,21,98,67,'#b95b50');box(54,29,84,50,'#70374a')
      for(let i=0;i<4;i++){
        box(60+i*19,40,16,23,'#242d40')
        g.fillStyle=paper;g.font="bold 14px monospace";g.fillText(s.code[i] || '·',64+i*19,56)
      }
      rect(82,69,28,3,gold)
    }
    if (s.phase!=='print') return
    shade()
    card(62,4,68,98,paper)
    if(s.photo===1) {
      rect(66,25,60,56,'#8fdce9');disk(110,36,7,'#ffe38f')
      rect(66,49,60,32,'#319dc7')
      for(let i=0;i<13;i++)rect(67+i*17%49,53+i*9%26,8,1,'#a9e8da')
      img('boat',81,34,27,29)
    } else {
      g.drawImage(art[s.photo===0?'forest':'stage'],40,0,114,108,66,25,60,56)
    }
    rect(66,9,60,15,cloth[s.color])
    g.fillStyle='white';g.font='bold 11px serif';g.fillText('F A Y E',74,20)
    rect(66,84,31,3,ink);rect(66,90,23,2,cloth[s.color])
    for(let i=0;i<10;i++)rect(105+2*i,86,i%3===0?2:1,9,ink)
    shine(54,29);shine(137,77,gold)
  }
  function escape(s) {
    if (s.phase==='hall') {
      img('corridor')
      const lit=ReelRules.patrol[s.turn%ReelRules.patrol.length]
      for (let i=0;i<6;i++) {
        const x=20+30*i
        rect(x-11,93,23,3,i<=s.step?gold:'#8a5c60')
        if (i===s.step+1 && lit) {
          for(let y=0;y<72;y++)rect(x-3-y*.21,20+y,6+y*.42,1,'rgba(255,184,64,.35)')
          rect(x-8,92,17,3,'#ff624c')
        }
      }
      box(159,52,23,40,'#a35942');box(162,55,17,33,'#512940')
      rect(165,70,3,3,gold)
      hero(1,0,20+30*s.step,93,1.5)
      return
    }
    img('bedroom')
    hero(1,0,73,100,1.5)
    if(!s.note)box(19,51,17,8,paper)
    if(!s.key) {disk(150,60,4,gold);disk(150,60,2,ink)}
    const large=s.phase==='clock'
    if(large) shade()
    const x=large?96:109,y=large?53:32,r=large?40:12
    disk(x,y,r+2,ink);disk(x,y,r,gold);disk(x,y,r-2,paper)
    for(let n=0;n<12;n++) {
      const rad=n*PI/6
      rect(x+(r-5)*sin(rad)-1,y-(r-5)*cos(rad)-1,2,2,n===0?red:ink)
    }
    line(x,y,x,y-r+8,red,large?2:1)
    line(x,y,x+.58*r*sin(s.hour*PI/6),y-.58*r*cos(s.hour*PI/6),ink,large?3:1)
    disk(x,y,large?3:1,'#a16437')
  }
  function cloud(s) {
    const left=ReelRules.camera(s.x)
    img('forest')
    rect(0,0,192,108,'rgba(24,56,82,.32)')
    ReelRules.platforms.forEach(([start,end,y],i)=>{
      const x=round(start-left),w=end-start
      if (x+w<0 || x>192) return
      box(x,y,w,6,'#67a9c9','#233d69')
      for(let j=5;j<w-2;j+=7)disk(x+j,y+5,4,'#d3f3fa')
      rect(x+1,y,w-2,4,'white');rect(x+2,y+4,w-4,2,'#93dce7')
      if (ReelRules.feathers.includes(i) && !s.taken.includes(i)) {
        const a=round(x+w/2)
        glyph(a-5,y-22,['......xxx','....xxwwx','...xwwygx','..xwwygx.','.xwwygxx.','.xwygx...','xyggx....','xgxx.....','x........'],
          {x:'#804122',g:'#ff9128',y:'#ffe14e',w:paper})
        shine(a+6,y-20)
      }
      if(i===7) {
        box(x+26,y-38,3,38,red);rect(x+29,y-37,16,10,gold);rect(x+29,y-34,11,3,red)
      }
    })
    const col=s.ground<0?(s.vy<0?6:8):s.moving?10+Math.floor(s.x/6)%4:0
    hero(2,col,s.x-left,s.y+(col===6?5:col===8?4:0),1,s.facing<0)
  }
  function demon(x,y,wave) {
    glyph(x-18,y-18,[
      'x...............x','xx...xx...xx...xx','xpx..xwxxxwx..xpx','.xpxxpppppppxxpx.',
      '.xppppqqqqqppppx.','..xpqpppppppqpx..','..xpxxxxxxxxxpx..',
      '...xxrwwxxxwwrxx..','...xxxrrxxxrrxxx..','....xxppqqqppxx..',
      '..xx.xxpwpwpxx.xx','..xpxxxppppxxxpx.','.xppppxeeeexppppx.',
      'xxpxpxxewwexxpxpx','x..xx..xeex..xx..x','...x....xx....x..'],
      {x:'#211b38',p:['#614376','#834254','#543787'][wave],q:'#a090cb',w:'#ffe5ab',r:'#ff523b',e:'#dd6940'},2)
  }
  function duel(s,fx) {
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
    for(let i=0;i<ReelRules.waves[s.wave].length;i++)box(175-11*i,10,11,7,i<s.enemy?'#ff765b':'#50405b')
  }
  const pins=[[68,49],[68,84],[124,84],[124,49]]
  function bag(s) {
    img('shop');shade()
    const [fabric,handle,charm]=s.parts
    const c=cloth[fabric]
    rect(0,91,192,17,'#7d4839');rect(0,91,192,3,'#f8c076')
    if(handle) {
      line(63,49,100,9,ink,5);line(100,9,126,45,ink,5)
      line(64,49,101,10,c,3);line(101,10,127,45,c,3)
    } else {
      box(79,20,34,33,'#c5844b')
      rect(85,26,22,23,'#352738')
    }
    card(61,42,71,50,c);box(60,41,73,23,c)
    rect(64,45,65,2,'#ffffff66');rect(64,61,65,2,'#24163244')
    for(let i=0;i<12;i++)rect(66+i*5,58,3,1,paper)
    disk(96,61,11,ink);disk(96,61,10,paper)
    const motifs=[['...o...','...o...','ooooooo','.ooooo.','..ooo..','.oo.oo.','.o...o.'],
      ['.oo.oo.','ooooooo','ooooooo','.ooooo.','..ooo..','...o...'],
      ['..ooo..','..ooo..','oooyooo','ooyyyoo','oooyooo','..ooo..','..ooo..']]
    glyph(89,54,motifs[charm],{o:['#e49a1b',red,'#da7399'][charm],y:gold},2)
    for(let i=0;i<s.needle;i++) {
      const a=pins[i],b=pins[(i+1)%4]
      line(a[0],a[1],b[0],b[1],paper)
    }
    glyph(10,71,['bb......bb','bboooooobb','boooooooob','bowboobwob','.owwoowwo.','.wwwwwwww.','..wwbbww..','...owwo...','..oooooo..','..ww..ww..'],
      {b:'#583544',o:'#ce8140',w:paper},2)
    if (s.pet) {rect(5,91,31,4,mint);img('heart',32,65,10,10)}
  }
  function paint(s,fx=0) {
    g.clearRect(0,0,192,108)
    const paints={cover,cloud,escape,duel,bag}
    paints[s.id](s,fx)
  }
  return {paint,pins}
}
