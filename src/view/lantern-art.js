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
const riddleColumns=[55,96,137],arrayColumns=[44,70,96,122,148]
function createLanternPainter(g,{rect,box,disk,line,glyph,hero,shine}) {
  const ink='#1d1939',red='#ad3738',wood='#70343a',rim='#d17546',gold='#ffcb65',cream='#fff2bd'
  const dyes=['#f4583c','#ffa733','#36c3b2','#ef86ac']
  const {round,sin,cos,PI}=Math
  function halo(x,y,r) {
    disk(x,y,r,'#ff933118');disk(x,y,round(r*.68),'#ff9b2935');disk(x,y,round(r*.42),'#ffb63c38')
  }
  // 灯笼横向鼓起，纸面随竹骨收拢。小灯只保留两根侧篾和一束穗子。
  function lamp(x,y,r,on=true,dye=0,stage=5) {
    const h=round(.78*r),cap=round(.48*r),edge=on?gold:'#ba7754'
    if(on)halo(x,y,round(2.2*r))
    const colored=on || stage<5
    const paper=colored?dyes[dye]:'#a94a42',shade=colored?['#ad2e34','#ba5129','#227975','#aa3f65'][dye]:'#6d3244'
    for(let j=-h;j<=h;j++){
      const w=round(r*Math.sqrt(1-.78*(j/h)**2)),rib=round(w*.63)
      if(stage===1){
        if(j%9===0)rect(x-w,y+j,2*w+1,1,rim)
        for(const k of [-w,-rib,0,rib,w])rect(x+k,y+j,1,1,gold)
        continue
      }
      rect(x-w-1,y+j,2*w+3,1,ink)
      rect(x-w,y+j,2*w+1,1,shade)
      rect(x-rib,y+j,2*rib+1,1,paper)
      for(const k of [-rib,rib])rect(x+k,y+j,1,1,on?'#ffdc86':'#d87b55')
      if(on && Math.abs(j)<h-1){
        const beam=round(.4*w)
        rect(x-beam,y+j,2*beam+1,1,Math.abs(j)<.5*h?cream:gold)
      }
      if(r>=8 && j%3===0)rect(x-w,y+j,2*w+1,1,'#831d3229')
      if(r>16)for(const k of [-rib,rib])rect(x+k-1,y+j,2,1,gold)
    }
    for(const a of [y-h-2,y+h]){
      box(x-cap-1,a,cap*2+3,3,edge)
      rect(x-cap,a+1,cap,1,on?cream:rim)
    }
    if(stage<4)return
    rect(x,y+h+3,1,3,edge)
    rect(x-1,y+h+5,3,Math.max(2,cap-1),red)
    rect(x,y+h+5,1,cap+1,'#ff6843')
    if(r>=7)rect(x-1,y+h+4,3,1,edge)
  }
  function roof(x,y,w) {
    for(let i=0;i<8;i++){
      const a=x+9-i,b=w-18+2*i
      rect(a,y+i,b,1,i%3?'#283057':'#404774')
      for(let j=4;j<b-2;j+=7)rect(a+j,y+i,1,1,'#596089')
    }
    rect(x+6,y+8,w-12,3,ink);rect(x+6,y+8,w-12,1,rim)
    for(const side of [-1,1])for(let i=0;i<7;i++){
      const a=side===1?x+i:x+w-1-i,b=y+8-[5,3,2,1,1,0,0][i]
      rect(a,b,1,3,ink);rect(a,b,1,1,i?rim:gold)
    }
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
      if(day===2)rect(i*53%192,i*19%46,1,1,'#fff9da')
      if(i%4===0){
        const x=i*47%183,y=16+i*7%26
        rect(x,y,25,1,'#ffe5ca55');rect(x+7,y-1,14,1,'#ffe5ca44');rect(x+12,y-2,6,1,'#ffe5ca33')
      }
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
      for(let j=0;j<y;j++){
        const a=x+round(2*sin(j*.19+i))
        rect(a,j,1,1,'#203451')
        if(j%3===0)line(a,j,a+(j%2?2:-2),j+3,j%2?'#337773':'#235366')
      }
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
    for(let x=12;x<192;x+=24){
      const y=6+round(9*Math.abs(sin(PI*x/96)))
      rect(x,y,1,4,red);lamp(x,y+7,4,on)
    }
  }
  function table(x,y,w) {
    for(const a of [x+3,x+w-9])box(a,y+4,6,14,wood)
    box(x,y,w,6,wood);rect(x+1,y+1,w-2,1,rim)
    rect(x+6,y+4,w-12,1,'#de9a58')
  }
  function scroll(x,y,map=false) {
    const w=map?15:10
    line(x-w,y-14,x,y-21,gold);line(x,y-21,x+w,y-14,gold)
    box(x-w,y-14,w*2+1,31,map?'#4e8583':'#bb6843')
    rect(x-w+2,y-11,w*2-3,24,'#f6d794')
    rect(x-w+3,y-10,w*2-5,20,cream)
    for(const j of [-15,14]){
      box(x-w-3,y+j,w*2+7,4,wood)
      rect(x-w,y+j+1,w*2+1,1,gold)
    }
    if(map){
      // 灯俗图画出曲水、远山和莲灯，与相邻的手书长卷区分。
      for(let i=-11;i<=11;i++)rect(x+i,y-4-Math.abs(i)%6,1,5+Math.abs(i)%6,'#829884')
      disk(x+5,y-6,2,'#dc6643')
      for(let j=0;j<11;j++)rect(x-1+round(5*sin(j*.65))-round(j/2),y-1+j,3+j,1,'#5695a2')
      glyph(x-2,y+1,['....r....','p..pwp..p','rppwwwppr','.rrppprr.','..rrrrr..'],{p:'#fa8562',r:red,w:cream})
    }else{
      for(let i=0;i<4;i++)for(let j=0;j<4+i%3;j++){
        rect(x+4-i*3,y-8+j*3,1,2,wood)
        rect(x+3-i*3,y-8+j*3+(i+j)%2,2,1,wood)
      }
    }
    rect(x-w+3,y+6,3,3,red);rect(x-w+4,y+7,1,1,cream)
  }
  function tag(x,y) {
    line(x,y-14,x-4,y-7,red);line(x,y-14,x+4,y-7,red)
    box(x-7,y-6,15,16,wood);box(x-5,y-8,11,3,red)
    rect(x-6,y-5,13,13,'#dfa054');rect(x-5,y-6,10,13,'#ffdb8b')
    glyph(x-4,y-4,['.r..rrrrr','....r...r','rrr.rrrrr','..r......','.r..rrrrr','rrr.r.r.r','.r..rrrrr','.r..r.r.r','.r..rrrrr'],{r:'#a63533'})
    rect(x,y+9,1,4,gold);rect(x-1,y+12,3,4,red);rect(x,y+13,1,4,'#ff6741')
  }
  function lotus(x,y,close=false) {
    const tint={w:'#fffac9',g:gold,p:'#ff859a',r:'#b93760',h:'#ffd1b0',a:'#ff9536',b:'#712747'}
    halo(x,y,close?16:9)
    rect(x-6,y+2,13,1,'#cc6776');rect(x-2,y+3,6,1,gold);rect(x-3,y+5,4,1,rim)
    if(!close){
      glyph(x-6,y-7,[
        '......g......','.....gag.....','..h..gwg..h..','..ph.hwh.hp..',
        'hhpphhwhhpphh','.phprhhhprhp.','..rpphhhppr..','....rgggr....'
      ],tint)
      return
    }
    glyph(x-11,y-12,[
      '............a..........','...........ag..........','..........agg..........',
      '.........agwga.........','....h....gwwag....h....','....ph..hagwagh..hp....',
      '....pphhphggghphhpp....','hh..rpphpprhrpphppr..hh',
      'pphhrrppphhwhhppprrhhpp','.ppphpprphwwwhprpphppp.',
      '..rpphhprphhhprphhppr..','...rrppphrppprhppprr...',
      '.....brrppprppprrb.....','.......bbgggggbb.......'
    ],tint)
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
  function supplies() {
    const [[bx,by],[px,py],[wx,wy],[sx,sy]]=lanternSpots[0]
    // 扇开竹篾，束口下留出参差的切口。
    rect(bx-7,by+8,18,2,'#683643')
    for(let j=-3;j<=3;j++){
      const a=bx+2*j,b=bx+4*j-2,top=by-18+Math.abs(j*5)%7
      line(a-1,by+6,b-1,top,'#49333a',3)
      line(a,by+6,b,top,j%2?'#dca552':'#b8974e',2)
      line(a,by+5,b,top,cream);rect(b,top,2,1,gold)
    }
    rect(bx-9,by-5,19,5,wood);rect(bx-9,by-4,18,2,'#ed5338')
    line(bx-3,by-1,bx-9,by+6,red,2);rect(bx-4,by-5,3,4,'#ff8761')
    // 层叠的灯纸，右上角翻起，下面露出制灯图一角。
    for(let i=0;i<3;i++){
      const a=px-16+i%2*3,b=py-10-i*3
      box(a,b,31,11,[cream,'#e0786b','#ffdd93'][i])
      rect(a+1,b+9,29,1,'#d88b55')
    }
    for(let j=0;j<6;j++)rect(px+8+j,py-15+j,6-j,1,cream)
    line(px+8,py-15,px+13,py-10,rim)
    for(const i of [-6,0,6])glyph(px+i-2,py-14,['..r..','.rgr.','rgwgr','.rgr.','..r..'],{r:'#dc6849',g:gold,w:cream})
    // 棉芯从青瓷油盏中探出，末端保留一截焦黑。
    glyph(wx-10,wy-10,[
      '.......kk............','......kak............','......khk............',
      '......kwhk...........','.......kwhk..........','........kwhk.........',
      '........kwhk.........','.........kwk.........','.........kwk.........',
      '...kkkkkkkwkkkkkkk...','.khhhhhhhkwkhhhhhhhk.','khmbbaaaagwgaaaabbmhk',
      'kmhhggggggggggggghhmk','.kmmhhhhhhhhhhmmmmbk.','..kmhmmmmmmtmmtmtbk..',
      '...kbmmmmttttttbbk...','.....kbbttttbbbk.....','.......kmmmmmk.......','......kkkkkkkkk......'
    ],{k:ink,a:rim,g:gold,w:cream,h:'#c4eee0',m:'#66b6af',t:'#398586',b:'#205169'})
    // 绕线木轴、斜绕的红绳与松开的绳尾。
    for(const a of [sy-14,sy-3]){
      box(sx-9,a,19,4,rim);rect(sx-7,a+1,14,1,gold)
    }
    rect(sx-6,sy-11,13,9,'#9d2038')
    for(let i=0;i<4;i++)line(sx-6,sy-9+i*2,sx+6,sy-11+i*2,'#ff513a')
    rect(sx-4,sy-10,2,7,'#ff9a68')
    line(sx+4,sy-6,sx+12,sy-3,'#fa3c37',2)
    line(sx+12,sy-3,sx+9,sy+2,'#fa3c37',2);rect(sx-5,sy+2,16,2,'#ff6740')
    rect(sx-8,sy+1,4,2,gold)
  }
  function openBook(x,y) {
    for(const side of [-1,1]){
      for(let i=0;i<=17;i++){
        const a=x+i*side,b=y-10-round(3*sin(PI*i/17))
        rect(a,b,1,16,ink);rect(a,b+12,1,3,'#418293')
        if(i===0 || i>15)continue
        rect(a,b-1,1,14,'#d59958');rect(a,b-1,1,12,i<3?'#efc77c':cream)
        if(i%3===0)for(let j=1;j<9;j+=3)rect(a,b+j,1,i===12?1:2,wood)
      }
    }
    rect(x,y-10,1,14,wood);rect(x+4,y+1,2,6,'#e54536')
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
    rect(0,8,192,61,'#23172d55')
    table(38,85,146);rect(39,66,144,19,'#995244')
    rect(39,66,144,1,rim)
    for(let i=0;i<3;i++)rect(39,71+i*6,144,1,'#834138')
    if(book) {
      const [bookSpot,roll,map]=lanternSpots[3]
      for(const [x,y] of [roll,map])rect(x,8,1,y-28,gold)
      scroll(...roll);scroll(...map,true);openBook(...bookSpot)
      for(let i=0;i<3;i++){
        const x=131+i*2,y=70+i*5
        box(x,y,30,6,i%2?red:'#477c8a');rect(x+4,y+2,25,2,cream)
      }
      rect(25,8,1,11,gold);lamp(25,23,8)
    }else{
      rect(24,8,1,9,gold);rect(164,8,1,12,gold)
      lamp(24,22,8);lamp(164,27,10);supplies()
      if(s.stage===5){rect(95,7,1,17,gold);lamp(95,36,14,true,s.paper)}
    }
    actor(20,99,1.5,s,false,false)
  }
  function bell(x,y) {
    rect(x-1,10,2,y-26,red);box(x-3,y-16,7,6,gold);rect(x-1,y-15,3,3,ink)
    // 铃肩圆、腰窄、下沿外撇，亮面偏左，铃口里露出铃舌。
    const widths=[3,5,6,7,7,8,8,8,8,8,9,9,10,11]
    widths.forEach((w,j)=>{
      const b=y-11+j
      rect(x-w-1,b,2*w+3,1,ink);rect(x-w,b,2*w+1,1,'#905036')
      rect(x-w+1,b,w+3,1,'#d4883d');rect(x-w+2,b,w-1,1,gold)
      if(j<6)rect(x-w+3,b,2,1,cream)
    })
    rect(x-8,y-5,17,1,wood);rect(x-8,y-4,17,1,gold)
    box(x-13,y+2,27,5,rim);rect(x-11,y+3,23,1,gold);rect(x-10,y+5,21,2,ink)
    rect(x,y+6,1,8,gold);disk(x,y+8,2,'#a75b34');rect(x-1,y+7,2,2,gold)
    box(x-5,y+11,11,4,cream);rect(x-1,y+11,2,6,red)
  }
  function rack(x,y,solved) {
    for(const a of [x-14,x+11]){
      box(a,y-16,4,31,wood);rect(a+1,y-15,1,28,rim)
      box(a-2,y+14,8,4,wood);rect(a-1,y+15,6,1,rim)
      box(a,y-19,4,4,gold)
    }
    box(x-18,y-15,37,5,wood);rect(x-17,y-14,35,1,rim)
    box(x-13,y+9,27,4,wood);rect(x-12,y+10,25,1,rim)
    for(let i=0;i<3;i++){
      const a=x+9*(i-1)
      rect(a,y-10,1,4,gold);rect(a-2,y-7,3,1,gold);rect(a-2,y-8,1,2,gold)
      if(solved.includes(i))lamp(a,y-2,3)
    }
  }
  function tower(s) {
    rail(84)
    for(const x of [4,78,131,182])box(x,0,7,86,red)
    roof(-4,0,200)
    for(let i=0;i<3;i++) {
      const x=45+48*i
      rect(x,10,1,12,gold);lamp(x,26,7,s.solved.includes(i))
    }
    const [[x,y],chime,stand]=lanternSpots[1]
    rect(x,10,1,y-20,gold);lamp(x,y,12,s.stage===5)
    for(let j=-1;j<=1;j++)rect(x-3,y+3*j,5+(j===0?2:0),1,wood)
    bell(...chime);rack(...stand,s.solved)
    actor(21,99,1.5,s,false,s.stage===5)
  }
  function stoneTable(x,y) {
    rect(x-17,y+17,36,3,'#312437')
    box(x-9,y+4,19,13,'#73748a');rect(x-7,y+6,6,9,'#a19da8')
    box(x-13,y+14,27,5,'#9294a6');rect(x-11,y+15,23,1,'#cfbec0')
    for(let j=-5;j<=6;j++){
      const w=round(21*Math.sqrt(1-(j/7)**2))
      rect(x-w-1,y+j,2*w+3,1,ink);rect(x-w,y+j,2*w+1,1,j<2?'#ccc5c1':'#828398')
    }
    rect(x-17,y+2,34,1,'#f6dbc3')
    rect(x+10,y-2,7,5,cream);rect(x+13,y,2,2,red)
    box(x-12,y-10,25,12,'#e5a45c')
    for(let j=-9;j<=9;j+=3)rect(x+j,y-9,1,9,'#a35839')
    for(let j=-8;j<=-2;j+=2)rect(x-10,y+j,21,1,'#a35839')
    for(const [a,b] of [[-6,-6],[3,-4],[6,-6],[-3,-2]])rect(x+a,y+b,2,2,a<0?ink:cream)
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
      const [plaque,flower,stone]=lanternSpots[2]
      rect(plaque[0],15,1,plaque[1]-28,red);tag(...plaque)
      rect(flower[0],9,1,flower[1]-16,gold);lamp(...flower,9,LanternRules.lit(s))
      stoneTable(...stone)
      actor(19,101,1.5,s,false,s.stage===5)
      for(let i=0;i<5;i++)lamp(49+17*i,87,4,s.placed.includes(i))
      if(LanternRules.lit(s)) {lamp(91,60+(fx.rise || 0),10);shine(77,52);shine(105,62)}
    }
  }
  function boat(x,y) {
    rect(x-22,y+7,43,2,'#141c3e');rect(x-26,y+9,23,1,'#7487aa')
    // 竹篷沿船身向后延伸，近端留出拱形入口。
    for(let j=0;j<15;j++){
      const a=round(10*Math.sqrt(1-((14-j)/14)**2)),b=y-15+j
      rect(x-10-a,b,19+2*a,1,ink)
      if(!j)continue
      rect(x-9-a,b,16+a,1,['#9c5438','#bb7246','#cf8f53','#a5583a'][j%4])
      for(const k of [-8,-2,4])rect(x+k-a,b,1,1,'#582d35')
      rect(x+7-a,b,2*a+1,1,'#e7a356')
      if(j>2)rect(x+9-a,b,2*a-3,1,'#361e32')
    }
    rect(x+3,y-5,6,4,cream);rect(x+6,y-4,2,1,red)
    // 船头、船尾翘起，沿舷留一线灯光。
    for(let i=-28;i<=28;i++){
      const up=Math.max(0,round((Math.abs(i)-16)**2/24))
      const h=8+up-Math.max(0,Math.abs(i)-19)*1.3
      rect(x+i,y-2-up,1,h+2,ink);rect(x+i,y-1-up,1,h,wood)
      rect(x+i,y-1-up,1,1,rim)
      if(h>5)rect(x+i,y+2-up,1,1,'#a05034')
    }
    line(x-12,y-5,x-29,y+6,'#d89553',2);line(x-26,y+5,x-31,y+8,'#985139',3)
    rect(x+19,y-19,2,16,wood);rect(x+18,y-19,9,2,rim)
    rect(x+24,y-17,1,4,gold);lamp(x+24,y-9,3)
    for(let j=0;j<4;j++)rect(x+19+j%2*3,y+5+j*2,8-j,1,j%2?rim:gold)
  }
  function ripples(x,y) {
    for(const w of [8,15]){
      const h=round(w/3)
      for(let j=-h;j<=h;j++){
        const a=round(w*Math.sqrt(1-(j/(h+.5))**2))
        const inner=Math.abs(j)===h?0:round(w*Math.sqrt(1-((Math.abs(j)+1)/(h+.5))**2))
        rect(x-a,y+j,a-inner+1,1,'#6794be')
        rect(x+inner,y+j,a-inner+1,1,j>0?'#96c9e0':'#6386ae')
      }
    }
    shine(x-3,y-1,cream);rect(x+3,y+2,4,1,cream);rect(x+10,y-4,2,1,cream)
  }
  function river(s,fx) {
    const [flower,hull,waves]=lanternSpots[4]
    for(let i=0;i<4;i++){
      const y=76+8*i
      rect(0,y,42,7,wood);rect(0,y,42,1,rim);rect(37,y+3,2,2,ink)
      rect(3+i*7,y+4,9,1,'#914438')
    }
    boat(...hull);ripples(...waves)
    if(s.done || s.flow>0 || s.scenery){
      const t=fx.flow===undefined?1:fx.flow
      const lights=[[70,77],[62,100],[125,98],[179,79],[110,102],[82,95],[48,75],[152,102],[179,98],[99,87]]
      for(let i=0;i<lights.length*t;i++)lotus(...lights[i])
      lotus(flower[0]+105*t,flower[1]-13*t+sin(PI*t)*10,true)
    }else lotus(...flower,true)
    if(!s.scenery)actor(19,92,1.5,s,false,true)
  }
  function bench(s) {
    // 木案上方留出谜面，下方留给材料或灯签。
    box(24,19,144,65,'#241d35',wood)
    for(let j=0;j<6;j++)rect(26,22+j*10,140,1,'#382337')
    for(const x of [25,162]){
      rect(x,20,5,64,wood);rect(x+1,20,1,64,rim)
      for(const y of [22,76])box(x-1,y,7,5,gold)
    }
    for(const y of [19,81]){rect(21,y,150,3,wood);rect(21,y,150,1,rim);rect(28,y,136,1,gold)}
    if(s.mode==='make'){
      const n=s.stage
      if(n>0){
        if(n>=4){line(82,27,96,13,red,2);line(96,13,110,27,red,2)}
        lamp(96,49,29,false,s.paper,n)
        if(n>=3){
          box(87,62,19,5,wood);rect(89,63,15,1,gold)
          rect(93,48,7,14,'#d88d60');rect(94,48,4,14,cream)
          line(96,47,94,42,ink,2);rect(94,44,1,4,gold)
        }
      }else{
        for(let j=0;j<6;j++){
          const a=51+3*(j%3),b=137-4*(j%2)
          line(a,41+j*5,b,31+j*5,'#9f613a',3)
          line(a,41+j*5,b,31+j*5,gold,2);line(a,41+j*5,b,31+j*5,cream)
        }
        rect(89,35,7,31,red);rect(90,35,2,31,'#ff7251')
        line(93,49,80,72,red,2);line(93,49,105,69,red,2);disk(93,49,3,'#ea5436')
      }
    }else if(s.mode==='guess'){
      for(let i=0;i<3;i++){
        const x=riddleColumns[i]
        rect(x,20,1,21,gold);lamp(x,51,13,s.solved.includes(i))
        if(i===s.riddle){shine(x,73);rect(x-11,76,23,1,gold)}
      }
      table(83,79,26);lamp(137,85,6)
      for(const [x,y,r] of [[49,82,4],[56,80,5],[62,82,4]])disk(x,y,r,'#88a2c6')
      rect(47,83,17,3,'#56719c')
      for(let x=47;x<67;x+=5)line(x,88+x%3,x-2,92+x%3,'#9ddcf5')
    }else{
      for(let i=0;i<5;i++){
        const x=arrayColumns[i]
        box(x-10,70,21,7,rim)
        if(s.placed.includes(i)){lamp(x,46,10,true,i%4);shine(x,64)}
        else {rect(x,36,1,30,rim);disk(x,44,4,ink);if(i===s.placed.length)shine(x,46,gold)}
      }
    }
  }
  // 画面按钮、书页和路线共用原景的图元，插图画布为 48 × 48。
  function miniature(key){
    if(key==='scroll' || key===3)scroll(24,26,true)
    else if(key==='lotus' || key===4)lotus(24,28,true)
    else if(key===1)for(const x of [10,24,38])lamp(x,x===24?27:18,5)
    else if(key===2)for(let i=0;i<5;i++)lamp(6+i*9,19+i%2*8,3,true,i%4)
    else if(key===5)tag(24,23)
    else if(key==='hills'){
      for(let i=0;i<3;i++)for(let x=0;x<48;x++){
        const h=round((4-i)*Math.abs(sin(x*.25+i)*cos(x*.15))+i)
        rect(x,48-h,1,h,['#bea477','#909373','#596f68'][i])
      }
    }else if(key==='hint'){
      disk(24,19,12,gold);disk(24,19,9,ink);rect(19,33,11,3,gold);rect(21,38,7,2,gold)
      for(let i=0;i<5;i++)rect(22+round(cos(i*PI/4)*18),18-round(sin(i*PI/4)*17),3,3,gold)
    }else if(key==='fire'){
      halo(24,23,19)
      glyph(12,6,['....g...','...gg...','...yg.g.','..gyy.g.','.gywwgyg','ggywwyyg','gywwwwyg','.gywwyg.','..gggg..'],{g:'#ee5831',y:gold,w:cream},3)
    }else if(typeof key==='string' && key.indexOf('supply')===0){
      const [x,y]=lanternSpots[0][Number(key.slice(6))]
      g.save()
      g.beginPath();g.rect(7,6,34,36);g.clip()
      g.translate(24-x,30-y);supplies()
      g.restore()
    }else lamp(24,21,11,key!=='locked',key===0?1:0)
  }
  function draw(s,fx={}) {
    const end=s.done,area=end?(s.ending===1?4:2):s.area
    sky(s.day,end || s.free || LanternRules.lit(s))
    if(s.mode==='intro'||end && area===2){
      rail(87);stringLights(end)
      if(end)for(let i=0;i<5;i++)lotus(43+i*29,98)
      actor(end?76:44,94,2,s,false,true)
      if(end) {lamp(120,61,12,true,s.paper);shine(136,54);shine(104,44)}
      else scroll(96,61)
    }else if(area===0 || area===3)room(area===3,s)
    else if(area===1)tower(s)
    else if(area===2)yard(s,fx)
    else river(s,fx)
    if(s.mode==='book')rect(0,0,192,108,'#090f25aa')
    if(['make','guess','array'].includes(s.mode)){rect(0,0,192,108,'#0b112bd9');bench(s)}
    if(fx.dim)rect(0,0,192,108,'#0c102487')
  }
  draw.miniature=miniature
  return draw
}

function lanternIllustration(canvas,key){
  canvas.width=canvas.height=48
  const g=canvas.getContext('2d')
  createLanternPainter(g,reelBrush(g)).miniature(key)
}
if(typeof module!=='undefined')module.exports={lanternSpots,lanternSlots,riddleColumns,arrayColumns}
