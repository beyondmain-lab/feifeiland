'use strict'
// 穗羽扇。云桥、选片封面、结算和收藏使用同一套 192 × 108 像素图元。
function createCloudPainter(g,{rect,box,disk,line,glyph,hero,shine}) {
  const {cos,sin,round,PI}=Math
  const {feathers,platforms,plumeAt,winds,windAt,rack,stretches,cloudAt,cloudFade,moving,fading,currents,
    ferries,ferryReady,highJumps,peacockCloud}=ReelRules
  const ink='#36365c',milk='#fffce9',gold='#ffcd61',bronze='#a4574f',jade='#20717d'
  const palette={
    白:['#535f94','#93cff0','#fffefa'],
    金:['#994527','#ffab32','#fff694']
  }
  const colors=feathers.map(f=>palette[f.name])
  const silk=['#786b96','#b3afcf','#e1dfed']
  const skies=[]
  function mist(x,y,c) {
    rect(x-16,y,35,2,c);rect(x-11,y-2,23,2,c);rect(x-7,y-4,9,2,c)
    rect(x+7,y-3,5,1,c);rect(x+14,y+3,13,1,c)
  }
  function mountain(x,y,w,shade,lit) {
    for(let j=0;j<80-y;j++) {
      const r=2+Math.floor(j*.33)+Math.floor(j/7)%3
      const a=x-Math.floor(j/11)*2
      rect(a-r,y+j,2*r+w,1,shade)
      rect(a+r-2,y+j,w+2,1,lit)
      if(j%13<4)rect(a-r-2,y+j,4,1,shade)
    }
  }
  function temple(x,y) {
    rect(x-1,y-18,1,10,ink)
    rect(x,y-17,4,2,'#e56f68')
    for(let i=0;i<2;i++) {
      const h=y-6*i,w=9-2*i
      rect(x-w+3,h-4,2*w-6,6,'#a15b69')
      for(let j=-1;j<=1;j++)rect(x+3*j-1,h-3,2,4,gold)
      for(let j=0;j<4;j++)rect(x-2*j-1,h-8+j,j*4+2,1,j===0?gold:ink)
      rect(x-w,h-5,2*w,2,'#384261')
      for(const k of [-1,1])rect(x+k*w-1,h-6,2,2,ink)
    }
  }
  function blossomTree(x,y,d) {
    // 枝干向画面内探出，花冠分成迎光、背光两层。
    const wood='#705479'
    line(x,y,x+6*d,y-20,wood,5);line(x+6*d,y-20,x+21*d,y-32,wood,3)
    line(x+6*d,y-17,x-5*d,y-26,wood,3);line(x+16*d,y-28,x+35*d,y-26,wood,2)
    for(const [dx,h,r] of [[-4,27,10],[10,35,11],[25,36,8],[35,29,6],[18,27,6],[1,20,6]]){
      const a=x+dx*d,b=y-h
      disk(a,b,r,'#ad618c');disk(a,b-2,r-1,'#e589a4')
      disk(a-2,b-4,r-3,'#ffb7be');disk(a+3,b-3,3,'#ffced1')
      rect(a-3,b-6,4,2,'#fff0d8');rect(a+4,b+2,3,1,'#ffc7be')
    }
  }
  // 静止远景逐段缓存，切换时按世界坐标交叠，折返沿用同一个边界。
  function landscape(stage) {
    const bands=[
      ['#597abb','#648fc9','#76b0d6','#8bcada','#b4dee3','#f5e5ce','#ffdcac','#ffbf9f','#f8bdc0'],
      ['#655b9c','#8276b5','#ae90c8','#e0abc9','#ffcfca','#ffe0c5','#fee8d2','#ebb7c8','#cc93bb'],
      ['#49457d','#855389','#c46382','#e98178','#ffab72','#ffd679','#ffe29d','#e79580','#af6482']
    ][stage]
    bands.forEach((c,i)=>rect(0,12*i,192,12,c))
    const sun=[137,112,129][stage],h=[27,34,47][stage]
    disk(sun,h,25,'#ffeabb40');disk(sun,h,19,'#ffdfb0');disk(sun,h,17,'#fff6cd')
    for(let i=0;i<24;i++)rect(i*43%191,i*17%61,2+i%11,1,'#fff6cd55')
    for(const [x,y] of [[10,16],[53,31],[155,19],[117,39],[187,30],[80,6]])mist(x,y,stage===2?'#ffaf83':'#ffebd7')
    for(let i=0;i<10;i++)mountain(i*23,37+i*17%21,5,stage?'#ae759f':'#849aca',stage?'#efa8ab':'#c5b9d6')
    for(let i=0;i<6;i++)mist(16+32*i,56+i%3*3,'#ffe3cb')
    if(stage===0){
      for(const [x,y] of [[4,25],[32,44],[67,55],[102,39],[163,47],[185,23]]) {
        mountain(x,y,4,'#4b749b','#78a7b2')
        for(let i=0;i<3;i++) {
          rect(x-2,y-4,1,8,jade);rect(x-7+i*2,y-4-i*2,10-i*2,2,jade)
        }
      }
      temple(32,43);temple(165,45)
    }else if(stage===1){
      mountain(7,52,10,'#83648d','#cca1ae');mountain(171,55,12,'#83648d','#cca1ae')
      blossomTree(7,54,1);blossomTree(177,58,-1)
      for(let j=0;j<25;j++)disk(8*j,66+round(sin(j)*4),6,j%2?'#e998b2':'#fab9bd')
    }else{
      for(let i=0;i<4;i++)rect(sun-20+i*3,h+6+i*3,41-i*5,1,'#ffb777')
      mountain(24,47,7,'#624772','#b85e78');mountain(163,56,8,'#72517e','#ed8f77')
      temple(25,46);temple(165,55)
      for(const [x,y] of [[54,25],[65,21],[75,26],[101,31]]){
        line(x-3,y-1,x,y+1,ink);line(x,y+1,x+3,y-1,ink)
      }
    }
    const sea=[['#ffdac8','#fff2d3','#b9dce6'],['#f7d4cf','#f4bacb','#b591b9'],['#ffcb88','#e68e86','#95618a']][stage]
    for(let i=0;i<3;i++) {
      const y=71+i*15,c=sea[i]
      rect(0,y,192,13,c)
      for(let j=0;j<20;j++)disk(11*j,y,5+(j*7+i*3)%9,c)
    }
    const sky=document.createElement('canvas')
    sky.width=192;sky.height=108
    const ctx=sky.getContext('2d')
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(g.canvas,0,0,192,108)
    skies[stage]=sky
  }
  function horizon(x=0) {
    let stage=0,blend=0
    for(let i=1;i<stretches.length;i++){
      const distance=x-platforms[stretches[i].start][0]
      if(distance>=0)stage=i
      else {blend=Math.max(0,1+distance/122);break}
    }
    if(!skies[stage])landscape(stage)
    if(blend && !skies[stage+1])landscape(stage+1)
    g.drawImage(skies[stage],0,0)
    if(blend){
      g.save();g.globalAlpha=blend;g.drawImage(skies[stage+1],0,0);g.restore()
    }
  }
  function bridge(x,y,w,i=-1,fade=0) {
    const drift=moving.includes(i),petal=fading.includes(i),lift=currents.includes(i)
    for(let k=0;k<2;k++) {
      const c=k?(petal?'#ffb5c3':drift?'#71aff1':lift?'#66dfcf':'#a6dced'):(petal?'#934466':'#446598')
      for(let i=5;i<=w-4;i+=7)disk(x+i,y+5,5+(i%3)-k,c)
      rect(x+k,y+k,w-2*k,7,c)
    }
    rect(x,y,w,1,ink);rect(x+1,y+1,w-2,3,milk)
    rect(x+3,y+4,w-6,1,'#fed293')
    for(let i=5;i<w-4;i+=10) {
      rect(x+i,y+6,5,1,milk);rect(x+i+3,y+7,2,2,milk)
    }
    rect(x+4,y+2,3,2,gold);rect(x+w-7,y+2,3,2,gold)
    if(drift){
      for(const d of [-1,1]){
        const a=x+w/2+6*d
        line(a,y+5,a+3*d,y+7,ink);line(a,y+9,a+3*d,y+7,ink)
      }
    }else if(petal){
      rect(x+3,y+3,w-6,2,'#ae4566')
      rect(x+3,y+3,(w-6)*(1-fade),2,milk)
      for(let j=0;j<3;j++)line(x+7+j*9,y+6,x+9+j*9,y+8,'#b84063')
    }
  }
  function updraft(x,y,time) {
    for(let j=0;j<3;j++){
      const h=y-7-round((j*10+time*18)%30)
      for(const d of [-1,1]){
        line(x+d*5,h+4,x,h,jade,3);line(x+d*5,h+4,x,h,'#b5fff0',2)
      }
    }
    for(const d of [-1,1])for(let j=0;j<3;j++){
      const h=y-6-(time*24+j*13)%39
      rect(x+d*13,h,2,6,jade);rect(x+d*13,h,1,5,milk)
    }
  }
  function cloudBank(s,left,time){
    platforms.forEach((_,i)=>{
      const [a,b,y]=cloudAt(i,s.time)
      if(b<left || a>left+192)return
      const x=round(a-left),w=round(b-a),fade=cloudFade(s,i)
      if(fade===1){
        for(let k=0;k<5;k++)rect(x+3+k*7,y+4,3,1,'#a44268')
        return
      }
      if(currents.includes(i))updraft(x+w/2,y,time)
      g.save()
      g.globalAlpha=1-fade*.6
      bridge(x,y,w,i,fade)
      g.restore()
      if(ferries.includes(i)){
        const ready=ferryReady(i,s.time)
        rect(x+1,y+1,w-2,3,ready?gold:'#8addff')
        if(ready){
          shine(x+w-3,y-3,gold)
          for(const dx of [5,10]){
            line(x+w+dx,y-8,x+w+dx+3,y-5,ink,3)
            line(x+w+dx+3,y-5,x+w+dx,y-2,ink,3)
            line(x+w+dx+1,y-7,x+w+dx+4,y-4,gold)
            line(x+w+dx+4,y-4,x+w+dx+1,y-1,gold)
          }
        }
      }
      if(highJumps.includes(i)){
        for(const d of [-1,1]){
          rect(x+w/2+d*17,y-28,1,26,jade)
          rect(x+w/2+d*17,y-28,1,6,milk)
          shine(x+w/2+d*17,y-31,'#79ffeb')
        }
      }
      if(fade && !s.still)for(let j=0;j<4;j++){
        rect(x+4+j*8,y+7+(s.time*16+j*5)%15,3,2,'#ea7398')
      }
    })
  }
  function garden(s,left,time){
    const [x,y]=plumeAt(feathers[1])
    if(s.x>platforms[stretches[1].start][0]-60 && s.x<platforms[stretches[2].start][0]){
      for(let i=0;i<16;i++){
        const a=(i*53+time*9)%204-6,h=(i*17+time*6)%72
        rect(a,h,3,1,'#f17798');rect(a+1,h-1,2,1,'#ffd3dd')
      }
    }
    if(!s.taken.includes(feathers[1].cloud) && Math.abs(x-left-96)<144){
      for(const d of [-1,1])for(let j=1;j<=3;j++){
        const px=x-left+d*(6+j*8),py=y+4+j*j*3
        disk(px,py,2,'#cb4d81');rect(px-1,py-1,3,2,'#ffedf0');rect(px,py,1,1,gold)
      }
    }
  }
  // 先在云上收羽等候，触发后伴飞。尾屏在人物前方展开，白羽和可踩云台绘制在它上层。
  function peacock(s,left){
    const [a,b,y]=platforms[peacockCloud],perch=(a+b)/2-left
    const age=s.peacockAt===null?-1:s.time-s.peacockAt
    if((age<0 && (perch>207 || perch<0)) || age>=4.6)return
    const t=s.still && age>=0?1:age
    const rise=1-(1-Math.min(1,Math.max(0,t/.65)))**2
    const leave=Math.max(0,(t-3.4)/1.2)
    const spread=.12+.88*rise*(1-leave)
    const x=round((perch+15)*(1-rise)+141*rise+34*leave)
    const h=round(y-8-15*rise-75*leave*leave)
    const blue='#153860',teal='#108987',mint='#89ffe0'
    // 两圈错开的孔雀眼，最外层暗轮廓保证在暖色晚霞中可读。
    for(const ring of [0,1]){
      const n=ring?5:6
      for(let j=-n;j<=n;j++){
        const angle=j*1.37*spread/n,r=(ring?23:35)-Math.abs(j)*.75
        const px=x+round(sin(angle)*r),py=h-round(cos(angle)*r)
        line(x-3,h-3,px-3,py-3,blue,7)
        line(x-2,h-2,px-2,py-2,ring?jade:teal,5)
        line(x,h,px,py,mint)
        disk(px,py,ring?4:5,blue);disk(px,py,ring?3:4,mint)
        disk(px,py,ring?2:3,gold);disk(px,py+1,ring?1:2,blue)
        rect(px-1,py-1,2,1,milk)
      }
    }
    disk(x,h,8,ink);disk(x,h,7,'#215396')
    disk(x+3,h-1,5,teal);line(x,h+1,x+6,h-2,mint,2)
    line(x-6,h-15,x-4,h-3,blue,6);line(x-5,h-14,x-3,h-3,'#348ada',4)
    disk(x-6,h-14,5,ink);disk(x-6,h-14,4,'#40c6d0')
    rect(x-14,h-14,5,2,gold);rect(x-9,h-15,3,2,milk);rect(x-9,h-15,2,2,ink)
    for(const d of [-1,0,1]){
      line(x-6,h-18,x-6+d*4,h-22,blue)
      disk(x-6+d*4,h-22,1,gold)
    }
    if(t>.5)for(let j=0;j<7;j++){
      const p=(t*.56+j/7)%1
      const sx=x-40+j*13,sy=h-44+p*49
      if(j%2)shine(sx,sy,milk)
      else {line(sx,sy,sx+3,sy-3,gold,2);rect(sx+1,sy-2,2,1,milk)}
    }
  }
  function glide(s,x,y,time){
    const d=s.facing<0?-1:1
    g.save();g.translate(round(x+10*d),round(y-14));g.scale(d,1)
    for(let i=-2;i<=2;i++){
      const a=.8+i*.37,px=round(sin(a)*19),py=-round(cos(a)*19)
      line(0,0,px,py,ink,3);line(1,0,px+1,py,gold)
      disk(px,py,4,jade);disk(px,py,3,i===0?gold:milk);disk(px,py,1,'#67bcc6')
    }
    disk(0,0,2,gold);g.restore()
    for(let j=0;j<3;j++){
      const a=(time*15+7*j)%22
      rect(x-(12+a)*d,y-8+a*.38,4,2,milk);rect(x-(13+a)*d,y-7+a*.38,2,1,gold)
    }
  }
  function plume(x,y,i) {
    const [e,m,h]=colors[i]
    glyph(round(x)-6,round(y)-7,[
      '........eeee','......eehhme','....eehhhmee','...ehhhhmee.','..ehhhmehme.',
      '..ehhmehme..','.ehhmehmee..','.ehmehmme...','.emehmee....','..eemm......',
      '..ee........','.ee.........','e...........'
    ],{e,m,h})
  }
  function puff(x,y) {
    glyph(round(x)-10,round(y)-7,[
      '.........kkkkk......','...kk...kwwwwwk.....','.....kkkwwwaaawk....',
      '.....kwwwkaaaakkkk..','..kkkwwwkaaaakwwwwk.','.kwwwwaaaawwwwaaaak.',
      'kwwwaakaaaakaaaaaak.','kwaaaakaaaakaaawwk..','.kaapaappaaapawwk...',
      '..kkwaaaaaaaaakk....','....kkkkkkwwaak.....','....aaa...kkwk......',
      '...........kk.......'
    ],{k:'#513a83',w:'#f6f2ff',a:'#b599e5',p:'#ff82ac'})
    rect(x-15,y-3,5,1,ink);rect(x-18,y,6,1,milk);rect(x-12,y+4,4,1,ink)
  }
  function stand(x,y) {
    box(x-16,y-5,33,5,bronze);rect(x-14,y-5,29,1,gold)
    for(const d of [-1,1]) {
      const a=x+d*11
      box(a-2,y-26,5,22,bronze);disk(a,y-26,3,ink);disk(a,y-26,2,gold)
      rect(a-1,y-18,3,2,gold);line(a,y-12,x,y-6,ink,2)
      rect(a+d*4,y-24,1,9,bronze);rect(a+d*4-1,y-19,3,6,'#ee5c54')
    }
    box(x-13,y-24,27,5,bronze);rect(x-11,y-23,23,1,gold)
    disk(x,y-18,5,bronze);disk(x,y-18,4,gold);disk(x,y-18,2,jade)
    shine(x,y-34)
  }
  // 每根羽毛占三根扇翎。缺少的扇区只露出素绢，零羽也能展开。
  function fan(x,y,taken,open,angle) {
    for(let j=-4;j<=4;j++) {
      const i=Math.floor((j+4)/3),[edge,mid,hi]=taken.includes(feathers[i].cloud)?colors[i]:silk
      const a=j*.248*open+angle,r=32-Math.abs(j)
      const px=d=>x+sin(a)*d,py=d=>y-cos(a)*d
      line(x,y,px(r),py(r),bronze,2)
      for(let d=9;d<=r;d++) {
        const w=d<r-4?Math.ceil(d*.14):1+r-d
        line(px(d)-cos(a)*w,py(d)-sin(a)*w,px(d)+cos(a)*w,py(d)+sin(a)*w,edge)
        line(px(d)-cos(a)*(w-1),py(d)-sin(a)*(w-1),px(d)+cos(a)*(w-1),py(d)+sin(a)*(w-1),mid)
      }
      line(px(4),py(4),px(r-3),py(r-3),hi)
      disk(px(r-4),py(r-4),2,hi);disk(px(r-4),py(r-4),1,edge)
    }
    line(x,y,x-3,y+9,ink,3);line(x+1,y,x-2,y+9,gold)
    disk(x,y,4,bronze);disk(x,y,3,gold);disk(x,y,1,jade)
    rect(x-3,y+11,2,5,'#d8506c')
  }
  function finale(s,t) {
    bridge(35,91,122)
    stand(53,91)
    if(s.scenery)return
    hero(2,0,90,90,2)
    const p=Math.min(1,t/1.15)
    feathers.forEach((f,i)=>{
      if(!s.taken.includes(f.cloud))return
      const a=p*PI*2+i*2*PI/3
      if(p<1)plume(90+18*p+cos(a)*57*(1-p),49+26*p+sin(a)*35*(1-p),i)
      if(t>1.7 && t<3.1) {
        const q=(t-1.7)/1.4
        plume(126+i*17+sin(8*q+i)*7,48+i*8-54*q,i)
      }
    })
    if(t>=1.05) {
      const swing=t>1.7 && t<2.9 ? .27*sin((t-1.7)*PI*2/.6):0
      rect(100,80,6,5,ink);rect(100,81,5,3,'#ffdece')
      fan(108,75,s.taken,Math.min(1,(t-1.05)/.6),.48+swing)
      shine(145,40);shine(126,29,gold)
    }
  }
  function opening() {
    horizon()
    mist(25,51,milk);mist(153,68,milk)
    bridge(36,90,114)
    hero(2,0,86,89,2)
    plume(46,42,0);plume(117,32,1);plume(129,61,2)
    shine(55,34);shine(109,24,gold);shine(138,54)
  }
  function paint(s,t=3.2) {
    if(!s.cutout)horizon(s.done?rack:s.x)
    if(s.done){finale(s,t);return}
    const left=ReelRules.camera(s.x),time=s.still?0:s.time
    for(let i=0;i<6;i++){
      const x=i*48-left*.24%288
      mist(x< -30?x+288:x,62+i%3*14,'#fffaf1')
    }
    garden(s,left,time)
    peacock(s,left)
    // 从高台再次跃起时为头顶留空；水平坐标与点云位置保持一致。
    g.save()
    g.translate(0,Math.max(0,round(46-s.y)))
    cloudBank(s,left,time)
    if(rack-left<211)stand(round(rack-left),platforms[platforms.length-1][2])
    feathers.forEach((f,i)=>{
      const [x,y]=plumeAt(f)
      if(s.taken.includes(f.cloud) || x-left>204 || x-left< -12)return
      const dy=round(2*sin(time*3+i))
      plume(x-left,y+dy,i);shine(x-left+8,y-6+dy)
    })
    for(const i of winds) {
      const [x,y]=windAt(i,s.time)
      if(x-left< -12 || x-left>212)continue
      puff(x-left,y)
    }
    if(s.scenery){g.restore();return}
    const col=s.ground<0?(s.vy<0?6:8):s.moving?10+Math.floor(s.x/6)%4:0
    const x=s.x-left
    if(s.ground>=0)rect(x-7,s.y+1,14,2,'#799aba')
    hero(2,col,x,s.y+(col===6?5:col===8?4:0),1,s.facing<0)
    if(s.gliding)glide(s,x,s.y,time)
    if(s.shield>0){shine(x-13,s.y-17);shine(x+11,s.y-26,gold)}
    g.restore()
  }
  return {paint,fan,plume,opening}
}
