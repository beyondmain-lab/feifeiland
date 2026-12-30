'use strict'
// 工位热区、键盘焦点与提示星光共用坐标。与桌面近景的三列卡片分开。
const editorSpots=[
  ['lamp',40,32,76,64,'粉色台灯'],['bunny',46,86,62,43,'小兔挂件'],
  ['pc',125,65,90,78,'电脑'],['name',190,74,38,65,'松鼠姓名贴'],
  ['han',242,67,65,89,'韩雪'],['clock',312,20,57,40,'时钟'],
  ['plant',332,64,90,46,'多肉盆栽'],['cup',306,114,66,49,'蝴蝶结杯子'],
  ['tin',25,132,50,50,'白色小盒'],['mirror',72,128,42,40,'粉饼镜'],
  ['keys',150,123,109,32,'白键盘'],['zine',77,165,86,34,'杂志'],
  ['papers',170,161,89,42,'一叠稿纸'],['journal',259,155,81,52,'玫红手账'],
  ['rack',342,159,79,44,'口红架'],['pens',357,111,41,47,'笔筒'],
  ['stash',62,199,123,34,'左边抽屉'],['middle',192,199,128,34,'文具抽屉'],['drawer',320,199,127,34,'右边抽屉']
]
// 384 × 216 的独立工位。选片、关卡与日报使用同一套像素绘制函数。
function drawEditor(canvas,people,s,beat=0) {
  const g=canvas.getContext('2d')
  g.save()
  g.setTransform(1,0,0,1,0,0)
  g.imageSmoothingEnabled=false
  const ink='#56384b',shadow='#48406635',milk='#fff6df',light='#fffef1',navy='#353655',
    pink='#ff9db0',rose='#db5478',red='#ba385f',gold='#ffca62',green='#357c7d',mint='#7ed7c0'
  const {tones,shades}=EditorRules
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  function tile(x,y,w,h,c,r=2) {
    rect(x+r,y,w-2*r,h,c);rect(x,y+r,w,h-2*r,c)
    if(r>1) rect(x+1,y+1,w-2,h-2,c)
  }
  function box(x,y,w,h,c,edge=ink) {
    tile(x,y,w,h,edge);tile(x+1,y+1,w-2,h-2,c,1)
  }
  function dot(x,y,r,c) {
    for(let j=-r;j<=r;j++) {
      const n=Math.floor(Math.sqrt(r*r-j*j))
      rect(x-n,y+j,n*2+1,1,c)
    }
  }
  function line(x,y,a,b,c,w=1) {
    const n=Math.max(Math.abs(x-a),Math.abs(y-b),1)
    for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)
  }
  function text(t,x,y,size,c,align='left',font='sans-serif') {
    g.fillStyle=c;g.font='bold '+size+'px '+font;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y)
  }
  function glyph(x,y,rows,colors,k=1) {
    rows.forEach((row,j)=>Array.from(row).forEach((v,i)=>{
      if(colors[v])rect(x+i*k,y+j*k,k,k,colors[v])
    }))
  }
  function heart(x,y,c,k=1) {
    glyph(x,y,['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],{x:c},k)
  }
  function spark(x,y,c=light,r=4) {
    rect(x-r,y,2*r+1,1,c);rect(x,y-r,1,2*r+1,c);rect(x-1,y-1,3,3,c)
  }
  function flower(x,y,c) {
    for(const [dx,dy] of [[0,-4],[-4,0],[4,0],[0,4]])dot(x+dx,y+dy,3,c)
    dot(x,y,2,gold)
  }
  function tubes(x,y,c,k=1) {
    glyph(x,y,['....kkk...','...krwrk..','..krwrrk..','..krwrrk..','..krwrrk..','..krwrrk..',
      '.kkkkkkkk.','.kgwwggok.','.kgwwggok.','.kgwwggok.','.kgwwggok.','.kooooook.',
      'kkkkkkkkkk','krwrrrrrpk','krwrrrrrpk','krwrrrrrpk','krwrrrrrpk','krwrrrrrpk','kgggggggok','.kkkkkkkk.'],
      {r:c,w:'#ffddd2',k:ink,g:gold,o:'#bb7857',p:shadow},k)
  }
  function photo(x,y,k=1) {
    box(x,y,32*k,27*k,light)
    rect(x+3*k,y+3*k,26*k,18*k,'#ffb7a0')
    dot(x+20*k,y+10*k,6*k,'#fff2af')
    rect(x+3*k,y+15*k,26*k,6*k,'#65bfc2')
    for(let i=0;i<4;i++)rect(x+(5+i*5)*k,y+(16+i%3)*k,3*k,k,milk)
  }
  function powder(x,y) {
    box(x,y,35,22,'#cf795f');box(x,y,35,19,'#f6ae86')
    tile(x+3,y+2,29,14,'#ffe2b9')
    rect(x+5,y+3,19,2,light);rect(x+13,y+17,9,3,'#c68666')
    heart(x+14,y+6,'#e09674')
  }
  function snack(x,y,i) {
    if(i===4 || i===1) {
      box(x,y,18,14,i===4?'#e78942':'#d28c54')
      tile(x+2,y+1,14,9,'#ffcd79')
      for(let j=0;j<4;j++)rect(x+4+j*3,y+3+j%2*3,2,2,i===4?'#ee9958':ink)
      rect(x+2,y+10,14,2,'#fff1bf')
    } else if(i===0) {
      for(let j=0;j<5;j++)rect(x+j,y+j,19-j*2,10-j*2,rose)
      dot(x+9,y+5,6,ink);dot(x+9,y+5,5,pink);rect(x+7,y+2,3,2,light)
    } else {
      box(x,y,17,17,i===3?rose:'#875061')
      rect(x+1,y+2,15,2,gold);rect(x+1,y+13,15,2,gold);heart(x+5,y+5,milk)
    }
  }
  function sky() {
    const late=s.step>=3
    const skyColors=late?['#8079bc','#dc90b3','#ffb789','#ffdb9f']:['#71bedf','#96dbea','#bdece7','#fff5cc']
    rect(0,0,384,113,'#ffd29e')
    for(let x=0;x<384;x+=6) rect(x,0,1,108,'#f9b190')
    // 城市天际线、阶梯云层、窗框与斜照的反光。
    box(186,-4,155,97,'#a15f66')
    skyColors.forEach((c,i)=>rect(189,i*19,149,19,c))
    dot(293,late?41:19,14,'#fff2b7')
    for(const [x,y] of [[196,27],[239,11],[300,31],[265,48]]) {
      for(let j=0;j<4;j++)tile(x+6*j,y+Math.abs(1-j)*2,16,7,milk)
      rect(x-4,y+10,36,2,light)
    }
    for(let j=0;j<12;j++) {
      const x=189+j*12,y=45+((j*17)%23)
      rect(x,y,12,36,late?'#8e7198':'#83b5bd')
      rect(x+2,y-3,8,3,late?'#91749f':'#add1c7')
      for(let a=0;a<3;a++)for(let b=0;b<4;b++)rect(x+1+a*4,y+3+b*6,2,3,(a+j+b)%3?milk:gold)
    }
    for(const x of [207,223,280,301])line(x,0,x-18,34,'#ffffff40',4)
    for(const x of [190,259,332]) {rect(x,0,6,80,'#cc8d8f');rect(x,0,4,80,milk)}
    box(184,75,160,8,milk)
    // 背板、杂志和贴在软木板上的色样。
    box(52,4,130,81,'#c57762');rect(56,8,122,72,'#e79971')
    for(let j=0;j<6;j++){
      const x=61+19*j
      rect(x,12+j%2*4,16,22,[pink,milk,'#acf0d2','#ffdc70','#f6c4d9','#c7bdef'][j])
      rect(x+3,19+j%2*4,10,1,ink);rect(x+3,23+j%2*4,7,1,ink)
      dot(x+8,13+j%2*4,2,rose)
    }
    for(const x of [0,341]) {
      box(x-2,-4,47,114,'#ab6b72')
      for(let y=0;y<90;y+=34) {
        rect(x,y,42,31,'#8c5c71')
        for(let i=0;i<5;i++) {
          const h=19+(i*7+y)%11,a=x+i*8+2
          box(a,y+31-h,8,h,[mint,milk,rose,gold,'#b7a0d4'][i])
          rect(a+2,y+34-h,4,3,light);rect(a+2,y+26,4,2,ink)
        }
        rect(x,y+31,43,3,'#ffe2ad')
      }
    }
    box(-4,83,393,28,'#ffc75d');rect(0,86,384,4,'#ffe59c')
    dot(313,18,15,ink);dot(313,18,13,rose);dot(313,18,11,milk)
    for(const [dx,dy] of [[0,9],[9,0],[0,-9],[-9,0]])rect(312+dx,17+dy,2,2,ink)
    const [hours,minutes]=EditorRules.times[s.step].split(':').map(Number)
    const hand=(turn,r,w)=>line(313,18,313+Math.round(r*Math.sin(turn)),18-Math.round(r*Math.cos(turn)),ink,w)
    hand((hours+minutes/60)*Math.PI/6,6,2)
    hand(minutes*Math.PI/30,9,1)
  }
  function monitor() {
    tile(86,109,121,9,shadow)
    box(130,92,28,18,'#ad9db2');box(114,107,61,6,milk)
    box(80,25,121,78,'#b5979e');box(80,24,121,77,light)
    box(84,28,113,61,navy);rect(86,30,109,57,'#f8edda')
    rect(86,30,109,7,'#72bdba')
    for(let i=0;i<3;i++)dot(91+i*5,33,1,[red,gold,light][i])
    rect(89,40,17,44,'#f9c8c1')
    for(let i=0;i<4;i++)rect(92,44+i*10,11,6,[rose,'#ff9c43',gold,mint][i])
    if(s.reaction==='pc') {
      rect(108,38,86,48,'#94d2cb')
      glyph(130,43,['kk.......kk','kwk.....kwk','kwwkkkkkwwk','kwwwwwwwwwk','kwwkwwwkwwk','kwwwwpwwwwk','.kkwwwwwkk.','..kkkkkkk..'],{k:ink,w:milk,p:rose},4)
      heart(174,44,rose,2)
    } else {
      rect(111,40,78,44,light)
      text('F A Y E',115,47,10,red,'left','serif')
      for(let j=0;j<4;j++)rect(115,56+j*4,25-j%2*5,2,'#b5a1a3')
      rect(147,43,36,36,'#fac6b5')
      tones.forEach((t,i)=>tubes(149+i*11,53-i*3,t[1]))
      if(s.step===4) {rect(112,72,32,10,green);text('已交稿',128,77,8,light,'center')}
    }
    rect(104,93,55,2,'#cfa4a0')
    // 手写姓名贴与抱果子的松鼠。
    box(179,68,17,37,'#ffe49c','#b87850')
    text('韩',187,83,11,ink,'center');text('雪',187,96,11,ink,'center')
    glyph(175,53,['.x...x.....','.xxxxxx.xx.','xaaaaaaxaxx','xawawwaxaax','xwkwkwaxaxx','.xwwwxxaxx.','..xrrrxxx..','..xrrrx....','..xxxxx....'],
      {x:'#84513c',a:'#c2804c',k:ink,w:'#fff1bc',r:'#dd3251'},2)
    if(s.fun.includes('name'))heart(195,58,red)
  }
  function desk() {
    sky()
    box(204,57,77,72,'#b76183')
    box(208,53,69,67,pink);rect(212,55,60,3,'#ffcfb8')
    // 头部与身体保持图集的整数比例，桌沿遮住坐姿的下半身。
    const nap=s.reaction==='han' || beat===4, eating=s.reaction==='eat'
    const col=nap||eating?2:beat===1?1:beat===2?2:beat===3?3:0
    const y=nap?22:0
    if(!s.scenery)g.drawImage(people,33*col,44*3,33,44,195,3+y,99,132)
    if(nap)text('Z z',271,63,13,navy)
    if(eating || s.reaction==='found' || s.reaction==='drawer')heart(273,47,red,2)
    if(s.reaction==='clock')text('?',274,50,16,ink)
    for(let i=0;i<4;i++)rect(0,106+i*20,384,21,['#75b6ae','#86cec0','#98dacf','#b5e6cf'][i])
    for(let i=0;i<30;i++)rect(i*47%375,109+i*13%67,9,1,'#ffffff4d')
    if(s.step>1)rect(0,106,384,78,'#ffb85830')
    if(!s.scenery)for(const x of [222,254]){box(x,102,14,10,light);box(x+1,104,12,8,'#ffe0c8')}
    if(eating)snack(235,beat===1?86:92,EditorRules.snacks.findIndex(r=>r[0]===s.snacks[s.snacks.length-1]))
    monitor()
    // 爱心台灯、悬挂的小兔。
    box(4,106,46,9,rose);box(6,104,42,7,pink)
    for(const [a,b,c,d] of [[20,105,8,51],[8,51,41,16],[41,16,50,25]]) {
      line(a,b,c,d,ink,6);line(a+1,b+1,c+1,d+1,pink,3)
    }
    for(const [a,b] of [[11,54],[44,19]]){dot(a,b,6,ink);dot(a,b,4,rose);dot(a,b,2,milk)}
    if(s.lamp)for(let j=0;j<67;j++)rect(32-j*.36,49+j,Math.floor(44+j*.48),1,'#fff5a449')
    for(let i=0;i<24;i++) {
      const a=Math.floor(i/2)
      rect(41-a,24+i,21+a*2,1,ink)
      if(i>1)rect(43-a,24+i,17+a*2,1,pink)
    }
    box(28,45,47,7,s.lamp?'#ffef96':'#bb6a87')
    heart(45,30,'#fff3a3',2);rect(39,34,2,7,light)
    if(s.lamp){spark(37,59);spark(70,55)}
    line(51,52,51,74,ink)
    glyph(36,68,['..xx...xx..','..xwxxxwx..','..xwxxxwx..','.xwwwwwwwx.','xwwwwwwwwwx','xwwkwwwkwwx','xwpwwkwwpwx','.xwwwwwwwx.','..xpppppx..','..xxwwwxx..','..xx...xx..'],
      {x:ink,w:milk,k:navy,p:pink},3)
    if(!s.snacks.includes('bunny'))snack(55,94,0)
    // 多肉、笔筒和蝴蝶结杯子。
    for(let j=0;j<3;j++){
      const x=300+j*21
      for(let k=0;k<6;k++){
        const a=x-11+k*4,h=47+Math.abs(3-k)*3+j%2*6
        line(x,72,a,h,green,5);line(x+1,70,a+1,h+1,k%2?mint:'#c0dd81',3)
      }
    }
    box(288,67,73,19,light);rect(292,82,65,3,'#e2bdb7');text('T R',325,76,8,ink,'center')
    if(!s.snacks.includes('plant'))snack(349,65,1)
    for(let j=0;j<5;j++)line(344+j*5,111,340+j*7,79+j%3*6,[rose,green,gold,pink,navy][j],4)
    box(337,94,37,30,'#d18595');box(337,94,35,27,'#fdadb3');heart(348,102,milk,2)
    tile(279,128,51,7,shadow)
    const cy=s.found.includes('cup')?89:94
    if(!s.found.includes('cup')){box(273,120,32,18,'#ffada5');text(':)',285,131,9,ink)}
    box(313,cy+5,15,22,milk);box(315,cy+9,10,13,mint)
    box(282,cy,36,35,milk);rect(285,cy+2,30,5,'#8c5143');rect(285,cy+29,30,4,'#efd2c7')
    glyph(285,cy+10,['pp......pp','prpp..pprp','prrrpprrrp','ppprrwrppp','pp..pp..pp','...p..p...','..pp..pp..'],
      {p:pink,r:rose,w:light},3)
    if(s.reaction==='cup') {spark(292,80);spark(303,85)}
    // 小白盒和键盘。
    if(!s.snacks.includes('keys'))snack(136,112,2)
    box(92,119,113,19,'#aaa2a9');box(92,117,113,19,milk)
    for(let i=0;i<3;i++)for(let j=0;j<15;j++)rect(96+7*j,120+i*4,6,3,i===2 && j>4 && j<10?'#efc2ba':'#c0b5b1')
    if(s.cake || s.kept) {
      box(7,115,40,33,milk);box(10,118,34,24,'#ab827e');snack(18,123,4)
      if(s.kept) {box(23,126,26,18,pink);heart(29,129,red,2)}
    } else {
      box(8,117,39,35,'#c5c7c8');box(8,117,37,32,light)
      box(7,115,40,12,milk);rect(19,121,15,3,'#d8bba8');flower(26,138,pink)
    }
    if(s.reaction==='mirror'){box(56,107,33,23,pink);tile(60,109,25,17,'#92d0dc');line(64,121,74,111,light,2)}
    powder(56,124)
    const clean=s.sorted.length===6
    if(!s.found.includes('zine'))photo(42,148)
    box(50,151,66,31,milk);rect(53,153,60,26,'#ee9da6')
    text('FAYE',56,161,12,ink,'left','serif');flower(101,166,milk)
    if(!s.found.includes('papers'))tubes(192,142,red,2)
    if(!clean) {
      for(let i=0;i<3;i++)box(128+4*i,145-i*3,64,34,light)
      for(let j=0;j<5;j++)rect(142,145+j*5,j===0?23:43,2,'#b69b9e')
    }
    box(224,141,70,35,'#9f415c');box(222,137,70,35,rose)
    rect(229,138,3,33,red);rect(279,138,4,33,ink)
    text('NOTE',254,152,10,milk,'center','serif')
    if(!s.found.includes('journal')) {box(243,130,29,11,milk);tones.forEach((t,i)=>rect(246+i*8,133,6,5,t[1]))}
    box(307,161,67,17,'#d488a4')
    for(let j=0;j<5;j++)tubes(311+12*j,145-j%2*6,tones[j%3][1])
    if(s.found.includes('papers'))tubes(370,145,red)
    rect(307,166,67,4,'#ffdb9a')
    if(!clean)for(let j=0;j<2;j++)line(147,177+j*4,195,170+j*4,j?navy:rose,3)
    rect(0,183,384,33,'#907177');rect(0,183,384,4,milk)
    for(let i=0;i<3;i++) {
      const x=i*128
      const open=(i===0 && s.snacks.includes('stash')) || (i===2 && s.reaction==='drawer')
      if(open){rect(x+1,188,125,15,ink);if(i===2)rect(272,190,69,7,milk)}
      box(x,open?197:188,128,30,'#63aea9')
      rect(x+3,open?198:189,122,3,'#cef4d6');box(x+43,open?202:195,42,9,'#ffcf9a')
    }
    if(!s.snacks.includes('stash'))snack(18,184,3)
    if(s.found.includes('journal'))heart(249,158,milk)
    if(s.found.includes('zine'))rect(57,173,27,2,milk)
    if(s.hint) {
      const [,x,y]=editorSpots.find(row=>row[0]===s.hint)
      spark(x+6,y-8,'#fffbd4',9);spark(x-6,y-3,gold,6)
    }
  }
  function worktop() {
    rect(0,0,384,216,'#83c9bb')
    for(let j=0;j<384;j+=13)rect(j,0,1,216,'#bde0c4')
    for(let j=0;j<216;j+=13)rect(0,j,384,1,'#bde0c4')
    for(let j=0;j<4;j++)rect(0,94+j*3,384,1,'#77b2a6')
    const sorting=s.step===1
    for(let i=0;i<3;i++){
      const x=8+i*124
      tile(x+3,10,116,79,shadow)
      box(x,7,116,79,sorting?['#ffbad1','#ffe2ac','#afdbef'][i]:milk)
      if(sorting) {
        box(x+9,15,98,41,'#92717d')
        for(let k=0;k<2;k++) {
          const a=s.sorted.filter(n=>EditorRules.tidy[n][1]===i)[k]
          if(a!==undefined)item(a,x+34+k*43,36)
          else {rect(x+29+k*43,34,11,3,milk);rect(x+33+k*43,30,3,11,milk)}
        }
        rect(x+1,50,114,5,light)
        text(EditorRules.bins[i],x+58,70,15,ink,'center')
      } else {
        rect(x+9,17,98,36,'#eadad0')
        if(s.tested.includes(shades.indexOf(i))) {
          for(let j=0;j<18;j++)line(x+17+j%4,32+j,x+91+j%6,19+j,tones[i][1],3)
          line(x+25,32,x+82,22,'#ffffff4d',2)
        } else {
          dot(x+25,35,9,tones[i][1]);text('试色',x+66,36,13,ink,'center')
        }
        text(tones[i][0],x+58,69,15,ink,'center')
      }
    }
    const used=sorting?s.sorted:s.tested
    for(let i=0;i<(sorting?6:3);i++) {
      const x=8+i%3*124,y=sorting?103+56*Math.floor(i/3):104
      const h=sorting?50:103
      box(x,y,116,h,used.includes(i)?'#92c9b8':s.choice===i?'#ffda8d':milk,s.choice===i?red:green)
      if(used.includes(i)) {
        text(sorting?'已归位':'已试色',x+58,y+h/2,13,green,'center')
      } else if(sorting) {
        item(i,x+29,y+25)
        text(EditorRules.tidy[i][0],x+76,y+26,15,ink,'center')
      } else {
        tubes(x+43,y+9,tones[shades[i]][1],3)
        text(tones[shades[i]][0],x+58,y+86,15,ink,'center')
      }
    }
  }
  function item(i,x,y) {
    if(i===0)tubes(x-10,y-20,red,2)
    if(i===1)photo(x-16,y-13)
    if(i===2 || i===5) {
      for(let a=0;a<(i===2?1:3);a++){
        const left=x-13+a*6
        line(left,y+9,left+18,y-12,ink,6);line(left+1,y+9,left+19,y-12,[gold,rose,mint][a],4)
        rect(left,y+14,3,3,ink)
      }
    }
    if(i===3) {
      box(x-13,y-15,26,31,light);rect(x-9,y-11,15,4,red)
      for(let j=0;j<4;j++)rect(x-9,y-3+4*j,18,2,'#af93a6')
    }
    if(i===4)powder(x-17,y-11)
  }
  function print() {
    const [color,layout,stamp]=s.design
    const bg=['#a3dfce','#ffda9f','#ffc3ce'][color],accent=[green,'#b85536',red][color]
    rect(0,0,384,216,'#b97676')
    for(let i=0;i<14;i++)rect(0,i*16,384,2,'#c98b80')
    box(13,13,361,199,'#6d3d51');box(10,7,360,198,milk)
    rect(14,11,174,188,bg);rect(190,9,2,194,'#c4b2a7')
    rect(186,10,4,192,shadow);rect(193,10,3,192,'#ead8c1')
    text('F A Y E',27,34,30,accent,'left','serif')
    text('Nº 01',172,30,10,ink,'right')
    rect(27,54,146,2,accent)
    if(layout) {
      photo(31,69,3);photo(98,116,2)
      tubes(57,101,tones[color][1],3)
    } else {
      dot(101,122,61,milk)
      for(let i=0;i<3;i++)tubes(46+37*i,86+(i===1?-16:10),tones[i][1],4)
    }
    text('B E A U T Y   /   J U N E',100,189,10,ink,'center')
    text('春日唇色',211,39,24,ink)
    text('编辑  韩雪    ·    06 / 14',212,64,11,accent)
    rect(211,77,139,1,accent)
    const notes=['像刚切开的桃子','带一点小脾气','适合偷闲的午后']
    tones.forEach((t,i)=>{
      const y=92+i*32
      for(let j=0;j<13;j++)line(212+j%3,y+j,250+j%4,y+j-5,t[1],2)
      text(t[0],264,y-2,13,ink);text(notes[i],264,y+11,10,ink)
    })
    for(const [x,y] of [[33,67],[161,158],[338,45]]) {
      if(stamp===0){spark(x,y,accent,9);spark(x+8,y-10,gold,4)}
      if(stamp===1)heart(x-7,y-6,rose,2)
      if(stamp===2)flower(x,y,rose)
    }
    rect(211,183,139,1,accent);text('01     /     LIP DIARY',212,192,9,accent)
  }
  if(s.done || s.step===3 && !s.desk) print()
  else if(s.desk) desk()
  else worktop()
  g.restore()
}
