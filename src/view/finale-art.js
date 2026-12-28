// 片头取第 0 帧，合照按原图集行号选择站姿。
function finaleRows(people){
  const rows=people.filter(p=>!p.first).map(p=>p.row)
  rows.splice(rows.length-4,0,people.find(p=>p.first).row)
  return [rows.slice(0,9),rows.slice(9,18),rows.slice(18)]
}
function finaleSeat(row,index,count){
  return [192+(index-(count-1)/2)*(34+row*2),72+row*54]
}
function drawFinaleCast(canvas,people,rows,lit,dressed,photo){
  const g=resetReelCanvas(canvas)
  g.setTransform(canvas.width/384,0,0,canvas.height/216,0,0)
  const {rect,line,disk}=reelBrush(g)
  rect(0,0,384,216,'#101932')
  const gold='#ffcc76',cream='#fff3c1'
  for(let i=0;i<75;i++)rect(i*73%384,i*i*7%178,2,2,i%3?'#42517a':gold)
  for(const side of [0,1]){
    for(let x=0;x<36;x+=3){
      rect(side?381-x:x,0,3,200-5*x,['#61253b','#a63a48','#d05448'][x/3%3])
    }
    line(0,15,383,15,'#ac644e',2)
    for(let i=0;i<9;i++)disk(side?369-i*15:14+i*15,16,2,cream)
  }
  g.textAlign='center';g.fillStyle=gold;g.font='bold 14px monospace'
  g.fillText('✦ 10 ✦',192,21)
  rows.forEach((row,j)=>{
    const y=72+j*54,step=34+j*2
    const margin=192-Math.ceil(step*row.length/2)
    rect(margin,y-1,384-margin*2,12,'#30264a')
    rect(margin,y-2,384-margin*2,2,j<lit?gold:'#85596a')
    row.forEach((id,i)=>{
      const [x]=finaleSeat(j,i,row.length)
      const center=j===2 && i===4
      if(j<lit){
        for(let k=0;k<7;k++)rect(x-10-k,y-44+6*k,20+2*k,6,center?'#b65942':'#3e3a6088')
        disk(x,y+4,1,cream)
      }
      g.globalAlpha=j<lit?1:.26
      if(center && dressed){
        for(let n=0;n<11;n++)rect(x-7-n,y-11+n,15+2*n,1,n===10?gold:'#4761a1')
        for(let n=-2;n<=2;n++)disk(x+n*5,y-34+Math.abs(n)*2,1,cream)
      }
      if(people)g.drawImage(people,(photo && !center?photo[id]:0)*33,id*44,33,44,x-16,y-38,33,44)
      g.globalAlpha=1
    })
  })
  for(let x=22;x<370;x+=10)rect(x,199,5,3,'#926348')
  if(photo){
    rect(96,192,192,22,'#101932')
    g.fillStyle=cream;g.font='bold 11px monospace'
    g.fillText('FEIFEILAND  '+FinaleRules.anniversary.range,192,205)
  }
}

// 回忆页的小物件只作图签，独立于地图百宝箱的收集条件。
function drawFinaleToken(g,lit){
  const {rect,line,disk,box}=reelBrush(g)
  const cream='#fff2c7',gold='#ffcd73',ink='#101933',pink='#eb829b'
  g.save()
  g.translate(142,58)
  disk(0,0,23,ink);disk(0,0,22,gold);disk(0,0,21,'#233358')
  if(lit<=2){
    for(const d of [-1,1]){
      line(0,-16,d*8,-3,pink)
      for(let y=-4;y<=9;y++)disk(d*(y<1?7:6),y,4,pink)
      disk(d*7,-3,3,'#973c67')
      line(d*10,0,d*3,6,cream);line(d*4,0,d*9,6,cream)
      rect(d*6-2,10,5,2,cream)
    }
  }else if(lit<=4){
    box(-13,-5,27,17,ink,cream)
    line(-13,-6,11,-13,cream,4)
    for(let i=-11;i<=8;i+=6)line(i,-6-(i+11)*.28,i+1,-3-(i+11)*.28,ink,2)
    rect(-11,0,23,1,cream);rect(-11,6,23,1,cream);rect(-3,1,1,5,cream)
  }else if(lit<=6){
    g.scale(.62,.62)
    createCloudPainter(g,reelBrush(g)).fan(0,16,ReelRules.feathers.map(f=>f.cloud),1,0)
  }else if(lit<=8){
    box(-15,-10,31,21,ink,gold)
    for(let x=-12;x<=12;x+=5)for(const y of [-8,7])rect(x,y,3,2,cream)
    rect(-12,-4,11,9,'#b3555e');rect(2,-4,11,9,'#5d9ca5')
    disk(-7,0,2,cream);disk(7,0,2,cream)
  }else{
    for(const r of [16,13,12,9,8,6,2])disk(0,0,r,r===6?'#f97d1c':r%2?'#475986':ink)
    line(5,-11,10,-6,cream);line(-10,6,-5,11,cream)
  }
  g.restore()
}

// 先按真实画幅选取能放下最大触区的行数，再用空余间距错开星位。
function finaleOrbit(width,height,count){
  let rows=1,cell=0
  for(let n=1;n<=count;n++){
    const room=Math.min(width/Math.ceil(count/n),height/n)
    if(room>cell){rows=n;cell=room}
  }
  const size=Math.min(124,Math.floor(Math.min(cell,Math.max(44,cell*.8))))
  const points=[]
  for(let r=0;r<rows;r++){
    const cols=Math.round(count*(r+1)/rows)-points.length
    const dx=width/cols,dy=height/rows
    for(let col=0;col<cols;col++){
      const id=points.length
      const x=(col+.5)*dx+Math.sin(1.73*id+r)*.42*(dx-size)
      const y=(r+.5)*dy+Math.sin(1.51*col+2.3*r)*.46*(dy-size)
      points.push({x,y,size,link:col>0})
    }
  }
  return points
}
function finaleConstellation(count){
  const one=Math.round(count/3)
  return Array.from({length:count},(_,i)=>{
    if(i<3)return [43+i*15,48-i*15]
    if(i<one)return [73,Math.round(18+56*(i-2)/(one-3))]
    const a=2*Math.PI*(i-one)/(count-one)
    return [Math.round(124+24*Math.sin(a)),Math.round(46-29*Math.cos(a))]
  })
}
if(typeof module!=='undefined')module.exports={finaleRows,finaleSeat,finaleOrbit,finaleConstellation}
// 星河使用自己的透明画布，长廊原画在后方保持等比，合照和题目仍用原尺寸。
function drawFinaleStars(canvas,people,points,chosen,focus,progress){
  const g=canvas.getContext('2d'),{rect,line,disk}=reelBrush(g)
  const w=canvas.width,h=canvas.height
  g.clearRect(0,0,w,h)
  g.imageSmoothingEnabled=false
  const unit=Math.max(1,Math.round(Math.min(w,h)/260))
  for(let i=1;i<160;i++){
    const x=w*((i*.61803)%1),y=h*((i*i*.07129)%1)
    rect(x,y,unit,unit,i%6?'#aecff578':'#ffdb89c9')
  }
  function spark(x,y,r,c){
    const k=Math.max(1,Math.floor(r/4))
    disk(x,y,r+2,c+'22')
    rect(x-r,y-k,2*r+1,2*k,c);rect(x-k,y-r,2*k,2*r+1,c)
    disk(x,y,k+1,'#fffde9')
  }
  if(progress===null){
    points.forEach(({x,y,link},i)=>{
      if(!link)return
      const p=points[i-1],both=chosen.has(i-1)&&chosen.has(i)
      line(p.x,p.y,x,y,both?'#ffc57791':'#9fb5df35',unit)
    })
    points.forEach(({x,y,size},id)=>{
      const on=chosen.has(id),r=Math.floor(size*.39)
      const k=Math.min(size/34,Math.max(1,Math.round(size/38)))
      const z=Math.round(33*k),a=Math.round(44*k)
      if(on){
        disk(x,y,r+2,id===focus?'#f97d1c':'#ffe9a768')
        disk(x,y,r,id===focus?'#763a33':'#354061')
      }else disk(x,y,r,'#203660bf')
      g.globalAlpha=on?1:.48
      g.drawImage(people,0,id*44,33,44,Math.round(x-z/2),Math.round(y-a*.56),z,a)
      g.globalAlpha=1
      const ray=Math.max(4,Math.floor(size*(.093+.018*(id%3))))
      spark(x+r*.74,y-r*.67,ray,on?'#ffc56b':'#a8d9ff')
    })
    return
  }
  const stars=finaleConstellation(points.length)
  const scale=Math.min(w/136,h/102)
  const targets=stars.map(([x,y])=>[w/2+(x-96)*scale,h/2+(y-52)*scale])
  const split=Math.round(points.length/3)
  if(progress===1)targets.forEach(([x,y],i)=>{
    if(i)line(...targets[i===split?targets.length-1:i-1],x,y,'#ffc065',unit*2)
  })
  targets.forEach(([x,y],i)=>{
    const p=points[i]
    spark(x*progress+p.x*(1-progress),y*progress+p.y*(1-progress),
      Math.max(3,Math.round(scale*(i%3?1.8:3.2))),'#ffbd56')
  })
  g.textAlign='center';g.font='bold '+Math.max(12,Math.round(scale*6))+'px monospace'
  g.fillStyle='#ffe1a1'
  g.fillText(FinaleRules.anniversary.stars,w/2,h/2+42*scale,w*.9)
}

// 横向票根按原画布八倍绘制，右侧给中文留言留三行。
function drawFinaleTicket(canvas,people,ticket){
  const g=resetReelCanvas(canvas),{rect,disk}=reelBrush(g)
  const ink='#182642',paper='#fff1cf',gold='#f29d49'
  rect(0,0,192,108,ink)
  rect(2,2,188,104,gold);rect(3,3,186,102,ink)
  rect(68,4,120,100,paper)
  for(let x=8;x<64;x+=6)for(const y of [7,99])rect(x,y,3,2,'#bb8255')
  for(let y=7;y<102;y+=5)rect(67,y,2,2,ink)
  for(const y of [3,105])disk(68,y,4,ink)
  function type(str,x,y,size,color,width){
    g.font='bold '+size+'px "Microsoft YaHei",sans-serif'
    g.fillStyle=color;g.fillText(str,x,y,width)
  }
  type('菲来岛   /   十周年',9,21,6,paper,52)
  type(FinaleRules.anniversary.range,12,93,6,gold,48)
  if(people){
    const portrait=document.createElement('canvas')
    portrait.width=384;portrait.height=216
    drawFinale(portrait,people,10,true,true)
    g.drawImage(portrait,102,14,180,184,7,25,57,58)
  }else{
    type('10',13,68,39,paper,45)
    type('F A Y E',20,80,6,gold,32)
  }
  type('十年归途',76,19,10,ink,62)
  type('纪念票根',152,18,6,'#923f2a',30)
  rect(76,24,104,1,'#c49267')
  type(ticket.name,76,36,7,ink,103)
  type('初遇  ·  '+FinaleRules.meetings[ticket.met][0],76,47,6,'#97432e',103)
  const chars=Array.from(ticket.message)
  for(let i=0;i<3;i++)type(chars.slice(i*12,i*12+12).join(''),76,62+i*11,7,ink,103)
  type('F E I   F E I   I S L A N D     /     0 6 1 4',76,97,4,'#864432',103)
}

// 静态分镜：北京城、舞台与灯塔共用同一片星空，每道回忆点亮一盏廊灯。
function drawFinale(canvas,people,lit,starlight,portrait=false){
  const g=resetReelCanvas(canvas)
  const ink='#0a1632',blue='#1b3458',gold='#ffc076',milk='#fff4c8',orange='#f97d1c'
  function r(x,y,w,h,c){
    g.fillStyle=c
    g.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function star(x,y,n){
    r(x-n,y,2*n+1,1,gold)
    r(x,y-n,1,2*n+1,gold)
    r(x,y,1,1,milk)
  }
  function digit(x,y,rows){
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='1')r(x+i,y+j,1,1,milk)
    })
  }
  const sky=['#08132c','#0d2042','#142e55','#1e4067','#3c5079','#825e7e','#dc866a']
  sky.forEach((c,i)=>r(0,i*9,192,9,c))
  for(let i=0;i<64;i++){
    const x=(i*73+13)%191,y=(i*i*13+i*7+5)%47
    if(i%10===0)star(x,y,1)
    else r(x,y,1,1,i%3?'#82a7cf':milk)
  }
  // 北京的楼群和鼓楼飞檐。
  for(let i=0;i<16;i++){
    const x=i*9,y=40+(i*23)%15
    r(x,y,8,66-y,blue)
    for(let j=y+2;j<62;j+=4)r(x+2+(j%3)*2,j,1,2,j%2?gold:'#6a8db1')
  }
  r(10,44,26,20,'#732f45')
  for(let j=0;j<2;j++){
    const y=31+j*10
    r(20,y-3,6,4,ink)
    for(let i=0;i<6;i++)r(20-3*i,y+i,6+6*i,1,ink)
    r(3,y+4,40,1,ink)
    r(6,y+6,34,1,gold)
    for(let a=13;a<36;a+=6)r(a,y+7,2,3,orange)
  }
  // 舞台灯牌，十周年字样按像素格绘制。
  r(107,32,30,29,ink)
  r(110,35,24,16,'#98394b')
  for(let i=0;i<10;i++)r(108+i*3,33,1,1,gold)
  digit(116,39,['010','110','010','010','010','010','111'])
  digit(122,39,['01110','11011','10001','10001','10001','11011','01110'])
  for(let i=0;i<5;i++)r(111+i*5,54,2,5,gold)
  r(0,62,192,46,'#163458')
  // 塔身与映在水面的光。
  for(let i=0;i<32;i++){
    const beam=3+Math.floor(i/5)
    r(160-i,33-beam,1,2*beam,'#ffde8830')
  }
  r(159,28,10,30,milk)
  r(157,27,14,3,ink)
  r(160,24,8,3,'#db653e')
  r(157,35,14,3,ink)
  r(160,30,8,5,'#ffbd49')
  r(163,31,3,3,milk)
  r(159,45,10,6,'#df6043')
  r(153,57,23,6,ink)
  for(let i=0;i<38;i++)r(i*29%186,63+i*7%13,3+i%4,1,'#4e7295')
  for(let i=0;i<6;i++)r(161-i%3,63+i*2,7+i%4,1,gold)
  // 星河另画全员，背景只留城市、灯塔和海面，避免重复出现恐龙帽菲。
  if(!people)return
  r(0,77,192,31,ink)
  for(let i=0;i<5;i++)r(0,78+i*6,192,5,i%2?'#27335a':'#303a5f')
  r(0,67,192,2,ink)
  for(let i=0;i<FinaleRules.questions.length;i++){
    const x=31+i*16,on=i<lit
    r(x-1,61,3,17,ink)
    r(x-3,55,7,8,ink)
    r(x-2,56,5,6,on?gold:'#496082')
    if(on){
      r(x-6,53,13,12,'#ffb74d33')
      r(x-1,56,3,5,milk)
      r(x-4,78,9,1,gold)
      r(x-2,81,5,1,'#bd775d')
      star(x,98,2)
    }else r(x,98,1,1,'#7990ae')
  }
  if(portrait){
    r(0,0,192,108,'#061329c7')
    for(let i=0;i<96;i++){
      const x=(i*71)%192,y=Math.round(85-x*.35+8*Math.sin(x/30))+i*19%25-12
      if(i%7===0)star(x,y,2)
      else r(x,y,1,1,i%2?gold:milk)
    }
    for(let i=0;i<10;i++)star(33+i*14,99,1)
    // 以两行金边胶片围住立绘，片孔全部留在人物外。
    for(const y of [3,104]){
      for(let x=4;x<190;x+=8)r(x,y,4,2,'#8d6947')
    }
    for(const x of [20,150]){
      star(x,26,2)
      star(x+19,78,3)
      star(x+12,59,1)
    }
  }
  // 每一页仅取恐龙帽原画的静止帧。纪念装在原画外增加星冠和披风。
  const zoom=portrait?3:1,cx=portrait?96:15+lit*16,foot=portrait?92:87
  const left=cx-16*zoom,top=foot-26*zoom
  function stitch(x,y,w,h,c){r(left+x*zoom,top+y*zoom,w*zoom,h*zoom,c)}
  if(starlight){
    for(let i=0;i<9;i++){
      stitch(8-i,19+i,17+2*i,1,gold)
      stitch(9-i,19+i,15+2*i,1,i%3?'#345489':'#476fab')
    }
  }
  g.drawImage(people,0,18*44+11,33,27,left,top,33*zoom,27*zoom)
  if(starlight){
    for(const x of [6,11,16,21,26])star(left+x*zoom,top+(x===16?1:5)*zoom,zoom)
    stitch(11,22,11,1,gold)
    star(cx,top+23*zoom,zoom)
  }
}
