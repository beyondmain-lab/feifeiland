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
