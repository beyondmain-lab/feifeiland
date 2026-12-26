'use strict'
// 早雾中的山道。相同种子固定枝叶和石子，动效只影响落叶与角色。
function createYunxiPainter({rect,box,disk,line,glyph,hero}) {
  const {round,sin,cos}=Math
  const ink='#263448',light='#fff1bb'
  let seed
  function pick(max){
    seed=seed*16807%2147483647
    return Math.floor(seed/2147483647*max)
  }
  function bough(x,y,k){
    const color=['#195158','#267063','#509365','#9abb67','#ebd780']
    for(let i=0;i<11;i++){
      const a=x+pick(24)-12,b=y+pick(10)-5,r=3+pick(6)
      disk(a,b,r,color[k]);disk(a+1,b-2,r-2,color[k+1])
      rect(a+1,b-r,4,1,color[k+2])
    }
  }
  function landscape(){
    seed=176
    for(let i=0;i<6;i++)rect(0,i*11,192,11,['#7bb7c1','#9fd3cc','#c1e4ca','#ffebbe','#f7d79f','#dae1a5'][i])
    disk(139,22,20,'#fff9c937');disk(139,22,14,'#fff8c766');disk(139,22,10,'#fff5c8')
    for(let i=0;i<15;i++)rect(pick(192),pick(32)+7,10+pick(29),1,'#fff6d082')
    for(let i=0;i<3;i++)for(let x=0;x<192;x+=2){
      const y=round(27+10*i+7*cos(x/11+i)+5*sin(x/8)+pick(3))
      rect(x,y,2,74-y,['#9fc7ad','#78aaaa','#4b8990'][i])
    }
    for(let i=0;i<36;i++){
      const x=pick(191),y=24+pick(27)
      if(x>119 && x<157)continue
      for(let j=0;j<10;j++)rect(x-j,y+j*3,2*j+1,4,i%2?'#387578':'#4e8c7c')
    }
    for(let i=0;i<18;i++)rect(pick(178),42+pick(18),24+pick(32),2,'#fff7c74a')
    rect(0,59,192,49,'#78a568')
    for(let i=0;i<200;i++)rect(pick(192),60+pick(48),pick(12)+2,2,i%2?'#afbd66':'#5b935e')
    // 林间小路从远处折回树下。
    for(let j=0;j<55;j++){
      const x=round(137-j*.79+11*sin(j*.17)),w=round(3+.91*j)
      rect(x-w-3,54+j,2*w+6,1,'#c0bd71')
      rect(x-w,54+j,w*2,1,j<14?'#f7e2ac':'#e7bd83')
      rect(x-w+pick(2*w),54+j,2+pick(6),1,j%2?'#ca926c':'#ffe2a0')
    }
    for(const [x,w] of [[39,7],[11,21],[177,14]]){
      rect(x,0,w,82,ink);rect(x+3,0,w-4,81,'#604056');rect(x+w-4,0,3,79,'#aa6557')
      for(let j=0;j<9;j++)rect(x+pick(w-2),pick(62),2,12,'#3c344b')
      line(x,73,x-17,89,ink,5);line(x+w-7,68,x+w+13,84,'#4c364a',5)
    }
    line(27,36,63,3,'#312e44',6);line(41,26,80,17,'#603f4b',3)
    for(const [x,y] of [[5,29],[11,5],[33,9],[48,4],[65,12],[86,4],[103,0],[169,1],[190,17],[191,4]])bough(x,y,0)
    for(const x of [1,24,43,69,92,160,186])bough(x,0,1)
    for(const x of [9,109,177])bough(x,66,1)
    for(let i=0;i<3;i++)line(132+9*i,0,64+12*i,91,'#fffaca0d',6+i*2)
    for(let i=0;i<18;i++){
      const x=pick(43)+(i%2?144:0),y=68+pick(30)
      rect(x-2,y,5,1,'#518264');rect(x,y-3,1,4,'#39655d')
      rect(x-1,y-4,3,2,i%3?'#ffb661':light);rect(x,y-5,1,3,light)
    }
  }
  function provisions(scene){
    box(39,78,20,13,'#a55d43');box(38,77,22,5,'#de9862')
    rect(41,79,16,1,light);rect(47,81,4,4,'#fbd175')
    line(42,77,45,70,ink,2);rect(45,70,9,2,ink);line(53,70,56,77,ink,2)
    if(scene==='cake'||scene==='taste'){
      const eating=scene==='taste'
      glyph(eating?90:112,eating?69:81,[
        '...bbbbbb...','..bggggggb..','.bgyyggyggb.','byggygggygyb','byyyyyyyyyyb',
        'bwwwwwwwwwwb','bwoowowoowob','byyyyyyyyyyb','.bbbbbbbbbb.'
      ],{b:'#754331',g:'#d28146',y:'#ffd47a',w:'#fff3be',o:'#d49168'})
      if(eating){rect(102,76,2,2,light);rect(105,79,1,1,light)}
    }
  }
  return function draw(s,tick){
    landscape()
    const still=tick===undefined
    if(still)tick=0
    let x=78,y=94,size=2
    const beat=tick%42
    let pose=beat===23?2:beat===22||beat===24?1:beat>=34?4:beat>=15?3:0
    if(!still && s.scene==='name' && tick<5)pose=[15,15,14,14,0][tick]
    if(s.scene==='wish')pose=15
    if(s.done && tick>=11){
      const progress=Math.min(1,(tick-11)/23)
      x+=round(60*progress);y-=round(34*progress)
      size=2-round(progress*2)/2
      pose=tick<15?14:tick<20?15:tick<34?16:17
      if(tick<34)y-=tick%4<2?1:0
    }else provisions(s.scene)
    const w=round(13*size)
    rect(x-w,y-1,2*w,3,'#683f5055');rect(x-w+4,y-2,2*w-8,5,'#58394a57')
    hero(11,pose,x,y,size)
    for(const a of [2,22,168,192])bough(a,106,0)
    for(let i=0;i<9;i++){
      const u=tick+i*37,X=(u*.42+sin(u*.12)*4)%194,Y=(i*13+tick*.68)%108
      rect(X,Y,2,1,i%2?'#fff7c3':'#f3b172');rect(X+1,Y-1,2,1,'#ffe79c')
    }
  }
}
