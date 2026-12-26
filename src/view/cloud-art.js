'use strict'
// 穗羽扇。云桥、选片封面、结算和收藏使用同一套 192 × 108 像素图元。
function createCloudPainter(g,{rect,box,disk,line,glyph,hero,shine}) {
  const {cos,sin,round,PI}=Math
  const {feathers,platforms,plumeAt,winds,windAt,rack}=ReelRules
  const ink='#36365c',milk='#fffce9',gold='#ffcd61',bronze='#a4574f',jade='#20717d'
  const colors=[
    ['#535f94','#93cff0','#fffefa'],
    ['#994527','#ffab32','#fff694'],
    ['#952d62','#ff74a3','#ffe2e1']
  ]
  const silk=['#786b96','#b3afcf','#e1dfed']
  let sky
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
  // 远景只铺一次，移动层单独按相机偏移。
  function horizon() {
    if(sky){g.drawImage(sky,0,0);return}
    const bands=['#597abb','#648fc9','#76b0d6','#8bcada','#b4dee3','#f5e5ce','#ffdcac','#ffbf9f','#f8bdc0']
    bands.forEach((c,i)=>rect(0,12*i,192,12,c))
    disk(137,27,23,'#ffeabb40');disk(137,27,19,'#ffdfb0');disk(137,27,17,'#fff6cd')
    for(let i=0;i<35;i++)rect(i*43%191,i*17%61,2+i%11,1,'#fff6cd55')
    for(const [x,y] of [[10,16],[53,31],[155,19],[117,39],[187,30],[80,6]])mist(x,y,'#ffebd7')
    for(let i=0;i<10;i++)mountain(i*23,37+i*17%21,5,'#849aca','#c5b9d6')
    for(let i=0;i<6;i++)mist(16+32*i,56+i%3*3,'#ffe3cb')
    for(const [x,y] of [[4,25],[32,44],[67,55],[102,39],[163,47],[185,23]]) {
      mountain(x,y,4,'#4b749b','#78a7b2')
      for(let i=0;i<3;i++) {
        rect(x-2,y-4,1,8,jade);rect(x-7+i*2,y-4-i*2,10-i*2,2,jade)
      }
    }
    temple(32,43);temple(165,45)
    for(let i=0;i<3;i++) {
      const y=71+i*15,c=['#ffdac8','#fff2d3','#b9dce6'][i]
      rect(0,y,192,13,c)
      for(let j=0;j<20;j++)disk(11*j,y,5+(j*7+i*3)%9,c)
    }
    sky=document.createElement('canvas')
    sky.width=192;sky.height=108
    const ctx=sky.getContext('2d')
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(g.canvas,0,0,192,108)
  }
  function bridge(x,y,w) {
    for(let k=0;k<2;k++) {
      const c=k?'#a6dced':'#446598'
      for(let i=5;i<=w-4;i+=7)disk(x+i,y+5,5+(i%3)-k,c)
      rect(x+k,y+k,w-2*k,7,c)
    }
    rect(x,y,w,1,ink);rect(x+1,y+1,w-2,3,milk)
    rect(x+3,y+4,w-6,1,'#fed293')
    for(let i=5;i<w-4;i+=10) {
      rect(x+i,y+6,5,1,milk);rect(x+i+3,y+7,2,2,milk)
    }
    rect(x+4,y+2,3,2,gold);rect(x+w-7,y+2,3,2,gold)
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
  function suihe(x,y,col,scale,flip,skin) {
    g.save()
    g.translate(round(x),round(y));g.scale(flip?-scale:scale,scale)
    hero(2,col,0,col===6?5:col===8?4:0)
    if(skin) {
      // 青羽披帛和金色发簪，保留原图五官。
      glyph(-6,-6,['.gg.......gg.','jmmgg...ggmmj','jbbmmgggmmbbj','.jbbmmgmmmbj.',
        '..jbbmgmbbj..','..jgggggggj..'],
        {g:gold,j:jade,m:milk,b:'#69d8cb'})
      glyph(-10,-26,['..jj..','.jmj.j','jmmjjj','.jbjj.','..ggg.','...g..','...g..','...m..'],
        {g:gold,j:jade,m:milk,b:'#69d8cb'})
    }
    g.restore()
  }
  // 每种羽色占三根扇翎。缺少的扇区只露出素绢，零羽也能展开。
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
    if(s.scenery)return
    bridge(35,91,122)
    stand(53,91)
    suihe(90,90,0,2,false,s.skin)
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
  return function cloud(s,t=3.2) {
    horizon()
    if(s.done){finale(s,t);return}
    const left=ReelRules.camera(s.x),time=s.still?0:s.time
    for(let i=0;i<6;i++)mist(i*48-left*.24,62+i%3*14,'#fffaf1')
    platforms.forEach(([a,b,y])=>{
      if(b>=left && a<=left+192)bridge(round(a-left),y,b-a)
    })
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
    const col=s.ground<0?(s.vy<0?6:8):s.moving?10+Math.floor(s.x/6)%4:0
    const x=s.x-left
    if(s.ground>=0)rect(x-7,s.y+1,14,2,'#799aba')
    suihe(x,s.y,col,1,s.facing<0,s.skin)
    if(s.shield>0){shine(x-13,s.y-17);shine(x+11,s.y-26,gold)}
  }
}
