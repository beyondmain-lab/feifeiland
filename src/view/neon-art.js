'use strict'
// 衣橱、头像和海报共用相册格稿。预览与导出都只向画布写像素，无需读取图片。
const neonCast=typeof module!=='undefined'?require('./neon-cast.generated.js'):NeonCast
const neonGrip={x:35,y:77}
function drawNeon(canvas,s,fx={}){
  const R=typeof module!=='undefined'?require('../core/neon.js'):NeonRules
  const g=canvas.getContext('2d')
  const bonus=s.mode==='bonus',print=bonus||s.mode==='album'||s.mode==='edit'
  const p=R.current(s)
  const {wear,hands,time}=p.look,[dress,hair,jewel,lip,,scene]=wear
  const {round,sin,cos,PI}=Math
  // 每层独立恢复，避免手持物、头像或导出绘制中断后留下平移和裁剪。
  function layer(draw){
    g.save()
    try{draw()}finally{g.restore()}
  }
  const dark='#211528',wine='#75344a',rose='#ed5690',pink='#ffa9b1',peach='#ffe6b8',gold='#edb65f',
    aqua='#8be8d1',teal='#1f6069',ivory='#fff7dc',skin=neonCast.palette.F
  const colors=[
    ['#601730','#ac2443','#dc4472'],['#133c3d','#136455','#66ae83'],['#718eaa','#def4ef','#ffffff'],
    ['#9b522c','#e9ac55','#ffe99a'],['#41568c','#80a6df','#d5edff'],['#4c676a','#8ab2ab','#dce6ce']
  ]
  const [shadow,silk,light]=colors[dress]
  const {palette,frames}=neonCast
  const accent=[gold,pink,peach,rose,aqua][p.frame]
  const pose=fx.action,progress=fx.t||0,arc=sin(progress*PI)
  const turn=pose==='turn'?14+Math.min(6,Math.floor(progress*7)):0
  const frameIndex=turn||(fx.blink||pose==='ear'?2:0)
  const bw=print&&p.format===4,film=print&&p.format===2,press=print&&p.format===0
  const cx=bonus?126:print?[131,108,96,128,96][p.format]:96
  const gray={}
  function color(c){
    if(!bw || c[0]!=='#')return c
    if(!gray[c]){
      const m=parseInt(c.slice(1,7),16)
      const k=Math.min(255,round(.3*(m>>16)+.58*((m>>8)&255)+.12*(m&255)))
      gray[c]='rgb('+k+','+k+','+k+')'
    }
    return gray[c]
  }
  function r(x,y,w,h,c){g.fillStyle=color(c);g.fillRect(round(x),round(y),round(w),round(h))}
  function box(x,y,w,h,c,b=dark){r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,c)}
  function circle(x,y,n,c){
    for(let j=-n;j<=n;j++){
      const a=round(Math.sqrt(n*n-j*j));r(x-a,y+j,2*a+1,1,c)
    }
  }
  function line(x,y,a,b,c,w=1){
    const steps=Math.max(1,Math.abs(a-x),Math.abs(b-y))
    for(let j=0;j<=steps;j++)r(x+(a-x)*j/steps,y+(b-y)*j/steps,w,w,c)
  }
  function star(x,y,c){r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,ivory)}
  function flower(x,y,c){
    for(const d of [-1,1]){r(x+d*2-1,y-1,3,3,c);r(x-1,y+d*2-1,3,3,c)}
    r(x-1,y-1,3,3,gold);r(x,y,1,1,ivory)
  }
  function word(str,x,y,sz,c,max=180,align='center'){
    g.fillStyle=color(c);g.font='bold '+sz+'px Georgia,"Songti SC",serif'
    g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y,max)
  }
  function city(){
    r(0,0,192,108,['#ffd4a0','#df8d4a','#262347'][time])
    for(let i=0;i<3;i++)r(0,22+15*i,192,15,[['#ffdaa6','#ffe0ad','#ffeabe'],['#ec9b53','#ffab79','#ffc889'],['#41335a','#634369','#a55265']][time][i])
    circle(147,23,11,time===2?ivory:'#fff4c0')
    for(let i=0;i<17;i++){
      const x=i*12,y=28+(i*23)%33
      r(x,y,11,52,time===2?'#302440':'#945765')
      r(x+2,y-3,7,4,time===2?'#302440':'#945765')
      for(let j=0;j<4;j++)for(let k=0;k<2;k++)r(x+2+k*5,y+j*6+3,2,3,(i+j+k)%3?gold:teal)
    }
    for(const d of [-1,1])layer(()=>{
      if(d===1){g.translate(192,0);g.scale(-1,1)}
      box(0,7,36,77,wine);box(3,11,29,63,teal,gold)
      for(let i=0;i<4;i++)r(6+7*i,14,2,53,peach)
      for(let i=0;i<8;i++)r(i*5,38,5,6,i%2?ivory:redSign)
      box(33,17,12,27,dark,peach);word('映',39,25,8,rose);word('画',39,35,8,peach)
      r(54,42,2,39,dark);circle(55,42,5,dark);circle(55,41,4,peach)
    })
    r(0,76,192,32,time===2?'#433049':'#ae7263')
    for(let i=0;i<28;i++)r(i*31%183,79+i*13%28,3+i%8,1,[gold,peach,wine][i%3])
  }
  const redSign='#c83e50'
  function spot(x,y,to){
    g.globalAlpha=.21
    for(let i=0;i<72;i++)r(x+(to-x)*i/72-i*.26,y+i,5+i*.52,1,peach)
    g.globalAlpha=1
  }
  function room(){
    r(0,0,192,108,['#f3bf9c','#bc686c','#34203f'][time])
    for(let i=0;i<16;i++){
      const x=12*i
      r(x,0,1,80,['#db957b','#944957','#53274f'][time])
      r(x+3,8+i%3*4,6,64,scene===0?'#61244d':time===2?'#52344b':'#c77968')
    }
    r(0,76,192,32,['#ba7462','#8f4b57','#301c3c'][time])
    for(let j=0;j<4;j++){
      r(0,78+8*j,192,1,scene===0?'#a34675':wine)
      for(let i=0;i<10;i++)r(i*22+(j%2)*11,79+8*j,10,6,scene===0?'#67355d':'#a8615e')
    }
    if(scene===0){
      for(let i=0;i<4;i++){
        const x=9+6*i,c=i%2?rose:aqua
        for(const d of [x,191-x]){r(d,14+i*5,1,61-i*5,c);r(d+1,14+i*5,1,61-i*5,wine)}
        line(x,14+i*5,48+i*3,0,c);line(191-x,14+i*5,143-i*3,0,c)
      }
      for(const x of [36,156]){
        r(x,0,1,24,gold);circle(x,25,10,dark);circle(x,25,9,'#793c78')
        for(let i=-6;i<=6;i+=4)for(let j=-6;j<=6;j+=4)r(x+i,25+j,3,3,[pink,aqua,gold,rose][((i+j+12)/4)%4])
        star(x-6,20,ivory)
      }
      spot(12,4,90);spot(175,4,93)
      for(let i=0;i<12;i++){const x=4+i*17;circle(x,72,2,gold);r(x,71,1,2,ivory)}
      word('STAR',45,47,8,pink)
      word('LIGHT',148,47,8,aqua)
    }else if(scene===1){
      for(const x of [24,167]){
        line(x,30,x-14,85,dark,2);line(x,30,x+14,85,dark,2);r(x,24,2,62,dark)
        box(x-10,17,21,15,dark,gold);circle(x,24,6,ivory);spot(x,26,96)
      }
      for(const x of [32,47]){circle(x,44,8,dark);circle(x,44,6,teal);circle(x,44,2,ivory)}
      box(28,50,25,16,teal);box(52,53,7,9,gold)
      for(let i=0;i<6;i++)r(59+i,54-i,1,7+i*2,dark)
      for(const d of [-1,1])line(40,65,40+12*d,91,dark,2)
      box(135,62,28,20,dark,peach);word('09',149,74,9,ivory)
      for(let i=0;i<5;i++)line(136+i*5,67,139+i*5,63,ivory,2)
    }else if(scene===2){
      for(const x of [36,156]){
        box(x-24,11,49,52,wine,gold);box(x-18,17,37,40,'#8ab3bd',peach)
        for(let i=0;i<3;i++)line(x-16,44+i*4,x+7,20+i*4,'#b0d7d0',2)
        for(let i=-2;i<=2;i++)for(const d of [-1,1])circle(x+d*21,37+i*10,2,ivory)
        box(x-29,61,59,24,wine);r(x-29,61,59,3,peach)
        for(let i=0;i<4;i++){box(x-16+i*9,65,7,15,rose);r(x-14+i*9,67,3,2,gold)}
        box(x+4,53,8,9,pink);box(x+6,49,4,6,gold);box(x-10,54,5,8,dark);r(x-9,49,3,6,rose)
      }
    }else{
      for(const x of [38,96,154]){
        box(x-27,5,55,68,[ivory,'#ffab77','#453958'][time],wine)
        for(const j of [-1,0,1])r(x+14*j,5,2,67,'#9a5d51')
        r(x-26,35,53,2,'#9a5d51')
      }
      for(let i=0;i<7;i++)for(const x of [16,158]){
        line(x+7,75,x+i*4-6,52+i%3*6,teal,2);flower(x+i*4-6,52+i%3*6,i%2?rose:pink)
        box(x,71,15,13,teal,gold)
      }
    }
  }
  // 正面原画占 x=7…25，y=4…26。图集的行列仍以原始 33 格画布为准。
  function portrait(size,foot,headOnly=false){
    const rows=frames[headOnly?0:frameIndex]
    const left=-Math.floor(16.5*size),top=foot-27*size
    const cell=(x,y,c)=>r(left+x*size,top+y*size,size,size,c)
    const front=headOnly||!turn
    const bun=hair===2||hair===4
    for(let y=0;y<rows.length;y++){
      if(headOnly && y>20)break
      for(let x=0;x<rows[y].length;x++){
        const key=rows[y][x]
        if(key==='.')continue
        let c=palette[key]
        if(key==='i' && dress){
          c=x===16 && y===23?light:y===24 && x===14?shadow:silk
        }
        if(front){
          // 只剪发尾。脸侧、眼睛、腮红和领口均从原格读取。
          const edge=Math.abs(x-16)
          if(edge>=5 && (bun && y>=20 || hair===3 && y>=22))continue
          if(edge>=5 && (bun && y===19 || hair===3 && y===21))c=palette.X
          if(hair===3 && y===12 && edge<=3)c=palette.K
        }else if((bun||hair===3) && y>=(bun?21:22) && y<=24){
          // 转身时只修剪衣领外侧的头发，保留图集中的侧身和背身轮廓。
          const center=[17,19,16,16,16,13,15][turn-14]
          if(key!=='i' && Math.abs(x-center)>4)continue
        }
        cell(x,y,c)
      }
    }
    if(hair===1){
      for(let i=0;i<2;i++)for(let x=10;x<=22;x++){
        const y=8+2*i+Math.floor((x-10+i*2)/3)%2
        cell(x,y,palette.H)
      }
    }else if(bun){
      const x=front?7:[8,9,12,16,20,23,24][turn-14]
      for(let j=-2;j<=2;j++){
        const w=2-(Math.abs(j)===2?1:0)
        for(let i=-w;i<=w;i++)cell(x+i,18+j,Math.abs(i)===w||Math.abs(j)===2?palette.X:palette.K)
      }
      cell(x-1,17,palette.H);cell(x,17,palette.H)
      if(hair===2){cell(x-1,16,gold);cell(x,16,pink);cell(x+1,17,gold)}
    }
    if(jewel===3){
      for(let i=0;i<5;i++){
        cell(23+i,12-i,ivory)
        if(i<4)cell(24+i,12-i,aqua)
      }
      cell(23,12,gold);cell(23,13,wine)
    }
    if(!front)return
    for(const d of [-1,1]){
      if(jewel===2||jewel===5)cell(16+6*d,19,ivory)
      if(jewel===2){cell(16+6*d,20,gold);cell(16+6*d,21,aqua)}
    }
    // 自然妆保留原画留白。唇色和微笑局限在两颊之间。
    if(!headOnly && (lip!==5||print)){
      const tint=['#c32438','#aa5f68','#dc552c','#da2d68','#f39dc7','#da8b82'][lip]
      const x=left+16*size,y=top+19*size
      r(x,y+1,size,2,tint)
      if(print){r(x-1,y,1,2,tint);r(x+size,y,1,2,tint)}
    }
    if(headOnly)return
    if(jewel===1){
      for(let i=-2;i<=2;i++)cell(16+i,22-Math.floor(Math.abs(i)/2),ivory)
    }
    if(jewel===4){
      for(const d of [-1,1]){
        cell(16+4*d,22,ivory);cell(16+4*d,23,ivory)
        cell(16+5*d,23,gold)
      }
    }
  }
  function object(k,x,y,d){
    if(k===1){
      const tilt=pose==='fan'?sin(progress*4*PI)*.6:0
      for(let i=-4;i<=4;i++){
        const a=i*.16+tilt+.36*d,u=x+sin(a)*23,v=y-cos(a)*23
        line(x,y,u,v,dark,3);line(x,y,u,v,i%2?peach:ivory,2)
        circle(u,v,2,i%2?aqua:ivory)
      }
      circle(x,y-2,2,gold)
    }else if(k===2){
      box(x-5,y-1,11,10,shadow,gold);box(x-9,y+4,19,12,wine,gold)
      r(x-7,y+6,15,3,rose);r(x-2,y+8,5,2,gold)
    }else if(k===3){
      box(x-7,y-10,15,19,ivory,wine);r(x-5,y-10,2,18,gold)
      for(let i=0;i<4;i++)r(x-1,y-6+i*3,6,1,teal)
    }else if(k===4){
      box(x-10,y-7,21,14,'#544255');box(x-7,y-10,7,4,ivory);circle(x,y,6,dark);circle(x,y,4,teal);star(x-1,y-1,aqua)
    }else if(k===5){
      for(let i=0;i<5;i++){
        const a=x+i*4-8,b=y-14+i%2*5
        line(x,y+5,a,b,teal,2);flower(a,b,i%2?pink:rose)
      }
      r(x-4,y-2,9,3,gold)
    }
  }
  const size=film||bw?3:4,foot=film?85:bw?89:neonGrip.y+5*size
  function model(){
    g.translate(cx,0)
    portrait(size,foot)
    if(turn)return
    for(const d of [-1,1]){
      const k=hands[d===-1?0:1],up=pose==='ear' && d===(hands[1]&&!hands[0]?-1:1)
      if(!k&&!up)continue
      const sleeveY=foot-5*size
      const x=d*(size===3?27:neonGrip.x)
      const y=sleeveY-(pose==='bag' && k===2?round(9*arc):0)
      const hand=jewel===4?ivory:skin
      // 从袖口伸出短手。优先用空手整理耳坠。
      const hx=up?round(d*(6*size)):x,hy=up?sleeveY-round(2*size*arc):y
      line(3*size*d,sleeveY,hx,hy,dark,size+1)
      line(3*size*d,sleeveY+1,hx,hy+1,dress?silk:palette.i,size-1)
      r(hx-1,hy,size,size,hand)
      if(k)object(k,hx,hy,d)
    }
  }
  function poster(){
    const title=R.captions[p.caption],label=p.caption===4?'':title
    const frame=bw?ivory:accent
    for(const j of [0,2]){
      r(j,j,192-2*j,1,frame);r(j,107-j,192-2*j,1,frame)
      r(j,j,1,108-2*j,frame);r(191-j,j,1,108-2*j,frame)
    }
    if(p.frame===3)for(const x of [9,182])for(const y of [9,98])flower(x,y,pink)
    if(p.frame===2||film)for(let j=0;j<15;j++)for(const x of [4,184])r(x,4+j*7,4,4,bw?dark:peach)
    if(p.frame===4)for(let j=0;j<16;j++)star(9+j*11,j%2?8:99,frame)
    if(bonus){
      box(8,11,62,85,dark,gold)
      for(let i=0;i<9;i++)line(39,41,13+6*i,16+Math.abs(i-4)*3,gold)
      circle(39,40,9,rose);circle(39,39,7,gold)
      word('自有光芒',39,58,12,ivory,56)
      word('肖 宝 丽',39,73,7,aqua)
      word('ÉDITION   IX',39,86,5,peach)
      for(const y of [15,92])for(const x of [12,65])star(x,y,ivory)
    }else if(press){
      box(6,6,69,96,ivory,dark);word('银幕画报',40,18,13,dark,62)
      r(11,28,59,1,dark);r(11,30,59,1,dark);word('SILVER   SCREEN',40,37,5,wine,61)
      word(label,40,53,11,wine,57)
      for(let i=0;i<8;i++)for(let j=0;j<2;j++)r(12+30*j,66+i*3,21+i%3*2,1,wine)
      word('NO. 09',40,96,5,dark)
    }else if(film){
      r(11,88,170,15,dark);word(label,96,95,8,peach,90);word('09 A',27,95,5,gold)
    }else if(bw){
      r(4,92,184,12,ivory);word(label,96,98,7,dark)
    }else if(p.format===3){
      word('ÉCLAT',43,22,18,ivory,68);r(12,35,59,1,accent)
      word(label,43,49,11,ivory,63);word('STYLE   /   09',43,61,5,accent,55)
      for(let i=0;i<12;i++)r(14+i*2,84,1,9+i%3,ivory)
    }else{
      box(12,10,26,88,dark,frame);word('★',25,21,8,frame)
      Array.from(label).forEach((c,i)=>word(c,25,37+i*13,10,ivory))
      word('IX',25,90,6,frame)
    }
  }
  function mirror(){
    for(const x of [6,185])for(const y of [6,101]){
      r(x<96?x:x-8,y,9,1,peach);r(x,y<54?y:y-8,1,9,peach)
    }
    if(s.badge){
      box(151,7,32,33,dark,gold)
      layer(()=>{
        g.beginPath();g.rect(153,9,28,29);g.clip()
        g.translate(167,0);portrait(1,36,true)
      })
      star(151,7,gold);star(182,39,gold)
    }
  }
  layer(()=>{
    const scale=canvas.width/192
    g.setTransform(scale,0,0,scale,0,0)
    if(scene===3||scene===5)city()
    else room()
    if(s.scenery)return
    if(bonus){
      for(let j=0;j<20;j++){
        const a=2*PI*j/20
        line(cx+23*sin(a),44+23*cos(a),cx+40*sin(a),44+40*cos(a),ivory,2)
      }
    }
    r(cx-5*size,foot,10*size,2,dark)
    layer(model)
    if(print)poster()
    else mirror()
    if(fx.flash){g.globalAlpha=.64;r(0,0,192,108,ivory)}
  })
}
if(typeof module!=='undefined')module.exports=drawNeon
