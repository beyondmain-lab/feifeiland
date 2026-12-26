'use strict'
// 萧府五景共用 192 × 108 网格，物件位置也供按钮定位。
const lanternSpots=[
  [[55,72],[97,84],[133,68],[164,80]],
  [[59,44],[106,53],[157,66]],
  [[52,51],[104,43],[153,81]],
  [[60,83],[112,61],[157,42]],
  [[55,87],[116,66],[161,91]]
]
const lanternSlots=[25,60,96,132,167]
function createLanternPainter(g,{rect,box,disk,line,glyph,hero,shine}) {
  const ink='#1d1939',red='#ad3738',wood='#70343a',rim='#d17546',gold='#ffcb65',cream='#fff2bd'
  const dyes=['#f4583c','#ffa733','#36c3b2','#ef86ac']
  const {round,sin,cos,PI}=Math
  function halo(x,y,r) {
    disk(x,y,r,'#ff933118');disk(x,y,round(r*.68),'#ff9b2935');disk(x,y,round(r*.42),'#ffb63c38')
  }
  function lamp(x,y,r,on=true,dye=0) {
    if(on)halo(x,y,r*3)
    const base=on?dyes[dye]:'#804152',lit=on?gold:'#986055'
    rect(x-1,y+r,2,r+3,red);rect(x-2,y+r+3,4,1,lit)
    rect(x-r+1,y-r-2,2*r-1,2,ink)
    disk(x,y,r+1,ink);disk(x,y,r,base)
    rect(x-r+2,y-r,2*r-3,2*r+1,base)
    for(const k of [-1,1]){
      rect(x+k*round(r*.64),y-r+2,1,2*r-3,on?'#ffeda46b':'#693447')
      rect(x-r+2,y+k*r,2*r-3,1,lit)
    }
    if(on) {
      disk(x,y,Math.max(1,round(.48*r)),gold)
      rect(x-1,y-r+2,2,2*r-3,cream)
    }
  }
  function roof(x,y,w) {
    for(let i=0;i<8;i++){
      const a=x+9-i,b=w-18+2*i
      rect(a,y+i,b,1,i%3?'#283057':'#404774')
      for(let j=4;j<b-2;j+=7)rect(a+j,y+i,1,1,'#596089')
    }
    rect(x,y+8,w,3,ink);rect(x+2,y+8,w-4,1,rim)
    for(const a of [x,x+w-4]){rect(a,y+5,4,4,ink);rect(a+1,y+4,2,2,gold)}
  }
  function windows(x,y,n,w,on) {
    for(let i=0;i<n;i++){
      const a=x+7*i
      box(a,y,8,w,on?'#ef8848':'#4b5279')
      rect(a+2,y+2,4,w-4,on?'#ffd072':'#67739a')
      rect(a+3,y+1,1,w-2,wood);rect(a+1,y+4,6,1,wood);rect(a+1,y+w-5,6,1,wood)
    }
  }
  function pagoda(x,y,on) {
    rect(x-1,y-40,2,8,ink);disk(x,y-41,1,gold)
    for(let i=0;i<3;i++){
      windows(x-7-i*3,y-28+i*11,2+i,14,on)
      roof(x-13-4*i,y-36+i*11,27+i*8)
    }
  }
  function sky(day,on) {
    const bands=[['#77bddb','#a9dfe2','#ffe9b9'],['#765e99','#e68b90','#ffcd89'],['#182049','#2c3f74','#676294']][day]
    for(let j=0;j<3;j++)rect(0,j*24,192,24,bands[j])
    const mx=day===1?116:138,my=day===1?35:20
    disk(mx,my,15,'#ffeeb822');disk(mx,my,11,day===1?'#ffb14d':cream)
    for(let i=0;i<24;i++){
      rect(i*53%192,i*19%46,1,1,'#fff9da')
      if(i%4===0)rect(i*47%183,16+i*7%26,19,2,'#ffe5ca55')
    }
    for(let j=0;j<2;j++)for(let x=0;x<192;x+=2){
      const h=round(11+6*sin(x*.1+j)+5*cos(x*.043+j*4)+3*sin(x*.27))
      rect(x,57+j*6-h,2,h+8,j?'#263059':'#50517b')
    }
    for(const x of [0,30,62,134,168]) {
      windows(x+6,54,4,12,on);roof(x,46,39)
    }
    pagoda(92,56,on)
    rect(0,66,192,42,'#1d2952')
    for(let i=0;i<52;i++)rect((23*i)%192,67+(i*13)%41,5+i%11,1,i%4?'#394877':'#596488')
    if(on)for(let i=0;i<22;i++)rect(80+i*7%19,67+i*7%37,3+i%6,1,i%2?gold:rim)
    for(let i=0;i<8;i++){
      const x=4+i*5,y=7+(i*11)%23
      rect(x,0,1,y,'#203451')
      for(let j=0;j<y;j+=4)rect(x-1,j,3,2,j%3?'#337773':'#235366')
    }
  }
  function rail(y) {
    rect(0,y,192,108-y,'#433449')
    for(let i=0;i<6;i++)rect(0,y+i*7,192,1,'#6b525a')
    rect(0,y-8,192,4,wood);rect(0,y-8,192,1,rim)
    for(let i=3;i<192;i+=24){box(i,y-14,6,16,red);rect(i+1,y-13,4,2,gold)}
  }
  function stringLights(on) {
    for(let x=0;x<192;x++)rect(x,6+9*Math.abs(sin(PI*x/96)),1,1,ink)
    for(let x=12;x<192;x+=24)lamp(x,12+round(9*Math.abs(sin(PI*x/96))),4,on)
  }
  function table(x,y,w) {
    for(const a of [x+3,x+w-9])box(a,y+4,6,14,wood)
    box(x,y,w,6,wood);rect(x+1,y+1,w-2,1,rim)
    rect(x+6,y+4,w-12,1,'#de9a58')
  }
  function scroll(x,y) {
    box(x-8,y-14,17,30,'#fff1bc')
    for(const j of [-15,13])box(x-11,y+j,23,4,rim)
    for(let i=0;i<4;i++)rect(x-5+i*3,y-9,1,11+i%2*6,wood)
    rect(x-5,y+6,3,3,red)
  }
  function tag(x,y) {
    rect(x,y-12,1,10,gold);box(x-5,y-7,11,17,red);rect(x-3,y-5,7,12,'#ffc171')
    rect(x,y-3,1,8,red);rect(x-2,y,5,1,red);rect(x-1,y+10,3,4,red)
  }
  function lotus(x,y) {
    halo(x,y,12)
    rect(x-5,y+3,11,1,rim);rect(x-2,y+5,6,1,gold)
    glyph(x-7,y-6,['.......w.......','......wgw......','..p..pgwgp..p..','pphppphwhppphpp','.rphpphhhpphpr.','..rrphhhhhhrr..','....rgggggr....'],{w:cream,g:gold,p:'#ff8e93',r:red,h:'#ffce9e'})
  }
  function actor(x,y,scale,s,walking,carry) {
    g.save();g.translate(round(x),round(y));g.scale(scale,scale)
    if(s.skin) {
      for(let j=0;j<3;j++)rect(-8-j,-6+j,16+2*j,7-j,s.skin===1?wood:'#5b3755')
    }
    hero(21,walking?10+Math.floor(x/4)%4:0,0,0)
    if(s.skin){
      rect(-5,-6,11,5,s.skin===1?'#b95239':'#b93865')
      rect(-5,-5,11,1,gold);rect(-1,-6,2,6,cream)
      if(s.skin===2){disk(-7,-22,3,gold);disk(-7,-22,2,red);rect(-8,-19,1,5,gold)}
    }
    if(carry){line(5,-5,15,-12,rim);rect(15,-12,1,5,gold);lamp(15,-6,4,true,s.paper)}
    g.restore()
  }
  function room(book,s) {
    rect(0,0,192,108,ink)
    for(let i=0;i<8;i++) {
      const x=24*i
      rect(x+1,0,22,82,wood);rect(x+3,4,18,70,'#462d40')
      if(book)for(let k=0;k<3;k++){
        const y=21+21*k
        for(let j=0;j<4;j++){
          const a=x+4+j*4,h=9+(j*3+i+k)%8
          rect(a,y-h,3,h,['#bf6553','#cd935c','#3e7878','#81658b'][(i+j+k)%4])
          rect(a,y-h+2,3,1,cream)
        }
        rect(x,y,24,2,'#974737')
      }
      else windows(x+1,12,3,41,i%2===0)
    }
    rect(0,70,192,38,'#3b2940')
    for(let x=4;x<192;x+=47)box(x,0,6,77,'#8f3932')
    rect(0,3,192,4,red);rect(0,7,192,1,rim)
    table(38,85,146);rect(39,69,144,16,'#995244')
    if(book) {
      scroll(112,57);scroll(157,38)
      box(47,72,31,14,cream);rect(62,73,1,12,rim)
      for(let x=50;x<76;x+=4)rect(x,75,1,6,wood)
      for(let i=0;i<3;i++)box(131+i,72+i*4,31,4,i%2?gold:'#477c8a')
      lamp(25,23,8)
    }else{
      for(let j=0;j<6;j++)line(47+j*3,79,40+j*4,48+j%2*5,'#f7bd73',2)
      rect(45,65,19,3,red)
      for(let j=0;j<3;j++)box(78+j*2,72+j*3,33,7,j===1?'#f29185':cream)
      box(127,70,13,8,rim);rect(133,61,2,11,cream)
      for(let j=0;j<3;j++){disk(158+j*5,75,6,'#ea4135');disk(158+j*5,75,3,wood)}
      lamp(24,22,8);lamp(164,27,10)
      if(s.stage===5){rect(95,7,1,17,gold);lamp(95,36,14,true,s.paper)}
    }
    actor(20,99,1.5,s,false,false)
  }
  function tower(s) {
    rail(84)
    for(const x of [4,78,131,182])box(x,0,7,86,red)
    roof(-4,0,200)
    for(let i=0;i<3;i++) {
      const x=45+48*i
      rect(x,10,1,12,gold);lamp(x,26,7,s.solved.includes(i))
    }
    lamp(59,47,10,s.stage===5)
    rect(106,11,1,37,gold);disk(106,51,7,ink);disk(106,51,6,gold)
    box(97,54,19,5,rim);rect(105,59,3,8,red)
    for(const x of [147,167])box(x,53,4,33,wood)
    box(142,50,34,5,rim);box(144,80,30,5,wood)
    actor(21,99,1.5,s,false,s.stage===5)
  }
  function yard(s,fx) {
    rail(79);stringLights(s.free?s.day===2:LanternRules.lit(s))
    if(s.free) {
      lanternSlots.forEach((x,i)=>{
        rect(x,28,1,16,rim)
        if(s.decor[i]===1)lamp(x,46,7,true,s.paper)
        else if(s.decor[i]===2)tag(x,46)
        else rect(x-3,44,7,2,gold)
      })
      if(s.scenery)return
      const x=fx.walkX===undefined?lanternSlots[s.walker]:fx.walkX
      actor(x,99,1.5,s,fx.walkX!==undefined,true)
    }else{
      tag(52,51);lamp(104,43,9,LanternRules.lit(s))
      table(130,81,49);rect(131,82,47,2,'#a2949e')
      actor(19,101,1.5,s,false,s.stage===5)
      for(let i=0;i<5;i++)lamp(49+17*i,87,4,s.placed.includes(i))
      if(LanternRules.lit(s)) {lamp(91,60+(fx.rise || 0),10);shine(77,52);shine(105,62)}
    }
  }
  function river(s,fx) {
    for(let i=0;i<4;i++){rect(0,76+8*i,42,7,wood);rect(0,76+8*i,42,1,rim)}
    for(let i=0;i<7;i++)rect(91+i,66+i,52-2*i,1,i<2?rim:wood)
    disk(116,65,13,ink);disk(116,65,11,'#b16942');rect(99,65,35,2,wood)
    lamp(134,60,4);lotus(55,87)
    rect(150,90,21,1,cream);rect(155,92,18,1,gold)
    if(s.done || s.flow>0 || s.scenery){
      const t=fx.flow===undefined?1:fx.flow
      for(let i=0;i<12*t;i++)lotus(9+i*41%177,75+i*17%30)
      lotus(43+117*t,94-20*t+sin(2*PI*t)*4)
    }
    if(!s.scenery)actor(19,92,1.5,s,false,true)
  }
  function bench(s) {
    box(23,10,146,90,'#452d42',gold)
    for(const x of [31,158])rect(x,19,3,70,rim)
    if(s.mode==='make'){
      const n=s.stage
      if(n>0){
        if(n>=2)disk(96,50,25,dyes[s.paper])
        for(const k of [-2,-1,0,1,2])for(let j=-24;j<=24;j++)
          rect(96+k*(12-Math.abs(j)/4),50+j,1,1,gold)
        for(const y of [25,74])box(78,y,37,4,rim)
        if(n>=3){rect(95,42,3,25,cream);box(91,64,11,5,wood)}
        if(n>=4){line(80,26,96,13,red,2);line(96,13,111,26,red,2);rect(94,78,5,12,red)}
      }else{
        for(let j=0;j<6;j++)line(51,41+j*4,137,31+j*5,gold,2)
        rect(87,32,6,32,red)
      }
    }else if(s.mode==='guess'){
      for(let i=0;i<3;i++){
        const x=55+i*41
        rect(x,11,1,23,gold);lamp(x,46,14,s.solved.includes(i))
        if(i===s.riddle){shine(x,69);rect(x-11,73,23,1,gold)}
      }
      table(85,79,22);lamp(137,85,6)
      for(let x=45;x<67;x+=6)for(let y=78;y<91;y+=7)line(x,y,x-3,y+4,'#9ddcf5')
    }else{
      for(let i=0;i<5;i++){
        const x=44+i*26
        box(x-10,70,21,7,rim)
        if(s.placed.includes(i)){lamp(x,46,10,true,i%4);shine(x,64)}
        else {rect(x,36,1,30,rim);disk(x,44,4,ink)}
      }
    }
  }
  return function draw(s,fx={}) {
    const end=s.done,area=end?(s.ending===1?4:2):s.area
    sky(s.day,fx.flow===undefined?end || s.free || LanternRules.lit(s):fx.flow>.45 || s.free)
    if(s.mode==='intro'||end && area===2){
      rail(87);stringLights(end)
      if(end)for(let i=0;i<5;i++)lotus(43+i*29,98)
      actor(76,94,2,s,false,true)
      if(end) {lamp(120,61,12,true,s.paper);shine(136,54);shine(104,44)}
      else scroll(126,65)
    }else if(area===0 || area===3)room(area===3,s)
    else if(area===1)tower(s)
    else if(area===2)yard(s,fx)
    else river(s,fx)
    if(['make','guess','array'].includes(s.mode)){rect(0,0,192,108,'#15163899');bench(s)}
    if(fx.dim)rect(0,0,192,108,'#0c102487')
  }
}
