// 生活物品与取景地。所有颜色使用不带透明通道的 RGB，人物沿用原版格稿。
const pixel=require('./pixels.cjs')
const {draw,rect:r,dot:d,oval:o,box:b,line:l,path}=pixel
const cast=require('../art-source/pixel/characters.json')
const motion=require('./albums.cjs')
const ink=0x202036,black=0x131827,steel=0x566280,sky=0x8ddbec,blue=0x347ba4,
  foam=0xfff5dc,white=0xfffffd,gold=0xffc45d,orange=0xf97d1c,red=0xc34649,
  rose=0xf98eba,wood=0xad5942,oak=0xed9c5d,shade=0x693c46,mint=0x62bd9b
function helmet(){
  return draw(27,16,()=>{
    o(13,10,12,10,black);r(0,10,27,5,black);r(2,15,23,1,ink)
    o(13,9,11,8,0x303a51);r(2,8,23,6,0x262c3d)
    path([3,8,5,5,9,2,15,2],steel)
    // 正向「保安」，两边是向上收的麦穗。
    const label=['0101110.0001000','1001010.1111111','1101110.1001001','0100100.1111111','0111111.0010010','0101110.0001100','0110101.1110011']
    label.forEach((s,y)=>[...s].forEach((c,x)=>{if(c==='1')d(6+x,y+4,white)}))
    for(const a of [1,-1]){
      const x=13+10*a
      l(x,9,x-3*a,13,foam)
      for(let i=0;i<3;i++){d(x-a*i,8+i,white);d(x+a*(1-i),10+i,white)}
    }
    r(6,12,15,1,steel);r(7,14,13,1,0x485470)
  })
}
// 原画 y=11 起露出头发，站立和骑行都以此定位盔沿。
const hairTop=11
// 恐龙帽包住整张脸，换盔时补上头发和衣领，
// 保留第 13 至 21 行的原脸、刘海、眼睛和腮红。原画和未戴盔的帧不变。
function underHelmet({name,rows}){
  const dressed=rows.slice()
  dressed.fill('.'.repeat(33),0,hairTop)
  if(name==='王一菲'){
    const hair=[
      'XggsssgggggggsssggX',
      'XgggssgggggggssgggX',
      ...rows.slice(13,22).map((line,i)=>{
        const edge=i<7?'Xg':i===7?'Xgg':'Xggg'
        return edge+line.slice(7+edge.length,26-edge.length)+Array.from(edge).reverse().join('')
      }),
      'XgggggXFFFFFXgggggX',
      'XggggXxxwwwxxXggggX'
    ]
    hair.forEach((line,i)=>{dressed[hairTop+i]='.......'+line+'.......'})
  }
  return dressed
}
// 保安造型只用站立和四个步态。先画原动作，再把盔沿对准左右移重和换步抬头。
function patrol(){
  const cap=helmet(),columns=[0,10,11,12,13]
  return draw(33*columns.length,44*cast.characters.length,()=>{
    cast.characters.forEach((person,row)=>{
      const actor=motion.cast.find(a=>a.name===person.name)
      const rows=underHelmet(person)
      columns.forEach((column,i)=>{
        const dx=column===10?-1:column===12?1:0
        const lift=column===11||column===13?1:0
        const x=i*33,y=row*44,top=y+11-lift
        pixel.put(motion.pose(actor,column),x,y)
        r(x,y,33,top-y+hairTop,-1)
        if(person.name==='王一菲'){
          r(x,top+hairTop,33,24-hairTop,-1)
          for(let j=hairTop;j<24;j++)Array.from(rows[j]).forEach((key,k)=>{
            if(key!=='.')d(x+k+dx,top+j,parseInt(cast.palette[key].slice(1),16))
          })
        }
        pixel.put(cap,x+3+dx,top+hairTop-cap.h)
      })
    })
  })
}
// 码头只出现像素菲。直接取戴盔站姿作底，按原画坐标替换右臂，避免缩放时手和帽檐错位。
function saluteSheet(patrolSheet){
  const row=cast.characters.findIndex(person=>person.name==='王一菲')
  const stand=draw(33,44,()=>{
    for(let y=0;y<44;y++)for(let x=0;x<33;x++)
      d(x,y,patrolSheet.p[(row*44+y)*patrolSheet.w+x])
  })
  // 手掌并拢，抬起时略弯手腕，敬礼时只用指尖轻触盔沿。
  const lift=[
    '....XX',
    '...XFFX',
    '...XFBX',
    '..XxxX',
    '..XxwX',
    '.XxwXX',
    '.XxwwxXX',
    '..XXKwwxXX',
    '....XXXKxx'
  ]
  const hold=[
    '......XFX',
    '....XXFFX',
    '...XFFBX',
    '...XxxX',
    '..XxwX',
    '..XxwX',
    '.XxwX',
    '.XxwX',
    'XxwwX',
    'XxwwXX',
    '.XxwwxXX',
    '..XXKwwxXX',
    '....XXXKxx'
  ]
  const color=key=>parseInt(cast.palette[key].slice(1),16)
  return draw(33*3,44,()=>{
    pixel.put(stand,0,0)
    for(const [left,arm] of [[33,lift],[66,hold]]){
      pixel.put(stand,left,0)
      // 让袖子从肩线起，原先垂在身侧的手收回后露出长发。
      d(left+12,11+24,color('g'))
      arm.forEach((line,i)=>Array.from(line).forEach((key,j)=>{
        if(key!=='.')d(left+4+j,11+24-arm.length+i,color(key))
      }))
    }
  })
}
function bike(){
  return draw(45,26,()=>{
    for(const x of [7,37]){
      o(x,18,7,7,black);o(x,18,4,4,steel);o(x,18,3,3,ink);o(x,18,1,1,foam)
      r(x-3,12,6,1,steel)
    }
    path([6,18,13,6,17,5],black,3);l(7,18,12,9,0x91a8bf)
    b(11,10,26,7,ink,black);b(15,14,14,7,black);r(18,15,8,2,steel)
    b(17,7,25,5,ink,black);r(19,8,21,1,steel);r(40,10,3,2,red)
    o(16,12,5,4,black);r(13,10,8,1,steel);r(15,12,4,1,orange)
    l(27,19,37,18,steel,2);b(6,7,6,5,gold,ink);r(7,8,2,2,white)
    for(const x of [9,15])o(x,1,1,1,wood)
    o(12,4,4,3,wood);o(12,4,3,2,oak);o(12,5,1,1,foam)
    d(10,4,ink);d(14,4,ink);d(12,5,ink)
  })
}
// 每人一行，依次为向左、向右、戴盔向左、戴盔向右，各六帧。
// 坐垫上沿 y=33，前后轮触地 y=51。翻转车身后再戴头盔，字始终正读。
function riders(){
  const vehicle=bike(),cap=helmet()
  const color=c=>parseInt(cast.palette[c].slice(1),16)
  return draw(45*24,52*cast.characters.length,()=>{
    cast.characters.forEach((person,row)=>{
      const {rows}=person,capped=underHelmet(person)
      const cloth=Array.from(rows[24].slice(13,20)).find(c=>c!=='.')
      const coat=cloth?color(cloth):steel
      for(let frame=0;frame<6;frame++){
        const down=frame===1||frame===4?1:0
        const rider=outfit=>draw(45,52,()=>{
          pixel.put(vehicle,0,26)
          // 轮毂高光绕轴转动，轮胎最下沿固定。
          const [dx,dy]=[[3,0],[2,-3],[-2,-3],[-3,0],[-2,3],[2,3]][frame]
          for(const x of [7,37]){
            l(x,44,x+dx,44+dy,0x8da4bd)
            l(x,44,x-dx,44-dy,steel)
            d(x+dx,44+dy,white);d(x,44,foam)
          }
          // 复用原画头发、表情、衣领和上身，衣摆在座面收住。
          outfit.slice(0,26).forEach((line,y)=>Array.from(line).forEach((c,x)=>{
            if(c!=='.')d(x+13,y+8+down,color(c))
          }))
          // 侧坐，膝盖朝前，靴子踩在踏板上。
          path([31,34+down,24,34+down,22,36,22,41],black,5)
          path([31,35+down,25,35+down,23,37,23,39],coat,3)
          r(23,40,3,3,steel);r(20,43,7,3,black);r(20,44,3,1,steel)
          r(18,46,10,1,steel)
          // 车把连接手套，小熊仍在手套前方。
          path([15,34,18,29,21,29],black,2)
          l(17,31,19,29,steel)
          path([25,29+down,23,31+down,19,29],black,4)
          path([26,30+down,24,32+down,21,30],coat,2)
          b(18,28,5,5,0xffddc6,black)
          d(20,29,white)
        })
        const normal=rider(rows),patrolling=rider(capped)
        for(let variant=0;variant<4;variant++){
          const right=variant%2===1,x=(variant*6+frame)*45,y=row*52
          pixel.put(variant>=2?patrolling:normal,x,y,right)
          if(variant>=2)pixel.put(cap,x+(right?2:16),y+8+down+hairTop-cap.h)
        }
      }
    })
  })
}
// 露台和百宝箱共用敞口杯。杯沿前后错开，留出透明的杯口和玻璃壁。
function shaker(night){
  const [deep,juice,lit,rim]=night?[0x983619,0xdb641c,0xffad34,0xffdf86]:
    [0x216348,0x52a644,0x94d54a,0xe0f888]
  const silver=0xb1c2d8,glass=0xdaf6ff
  return draw(15,22,()=>{
    r(3,0,9,1,ink);r(1,1,2,1,ink);r(12,1,2,1,ink)
    r(3,1,9,1,glass);r(2,2,2,1,white);r(11,2,2,1,silver)
    r(2,3,11,1,glass);r(3,4,9,1,steel)
    for(let y=2;y<21;y++){
      const x=y<8?0:y<15?1:2
      d(x,y,ink);d(14-x,y,ink)
      if(y>=7){
        r(x+1,y,13-2*x,1,y===7?rim:y===20?silver:juice)
        if(y>7 && y<20){
          r(x+2,y,2,1,lit);r(11-x,y,3,1,deep)
        }
      }
      d(x+1,y,glass);d(13-x,y,silver)
    }
    r(3,21,9,1,ink);r(4,20,4,1,white)
    r(2,4,1,4,white);r(3,8,1,4,white);d(4,15,foam)
    if(night){
      r(8,6,3,3,rim);r(9,6,2,2,white);r(4,8,2,2,foam)
    }
    r(7,5,1,14,ink)
    for(let y=5;y<=17;y+=2)r(7,y,y%4===1?3:2,1,ink)
  })
}
function pendant(lit){
  return draw(21,26,()=>{
    path([0,1,5,5,10,7,16,4,20,0],ink,2)
    for(let i=0;i<6;i++)for(const x of [2*i,20-2*i])r(x,Math.min(7,i+1),2,2,i%2?white:0xadc6db)
    o(10,13,6,6,shade);o(10,13,5,5,0x9dabc4);r(9,6,3,11,foam)
    r(6,10,2,2,white);path([3,12,3,17,8,20],red,3);r(2,11,3,4,foam)
    b(7,18,7,6,red,shade);l(14,18,16,21,red,2)
    for(const x of [6,12]){
      r(x,12,3,3,lit?gold:0xc2672c);d(x+1,13,lit?white:gold)
      r(x+1,23,2,3,red);l(x+1,18,10,21,white)
      if(lit)r(x-1,13,5,1,white)
    }
    d(10,20,sky)
  })
}
function trinkets(){
  const shoes=draw(29,27,()=>{
    for(const [x,y] of [[8,13],[19,17]]){
      path([x-3,y-2,x+4,y-13,x+7,1,x-3,y-8,x+2,y-3],red,2)
      o(x,y,5,9,shade);o(x,y,4,8,rose);o(x,y-2,3,5,0xbb5260)
      l(x-3,y-4,x+3,y,foam);l(x+3,y-4,x-3,y,foam);r(x-3,y+5,6,2,foam)
    }
  })
  const board=draw(31,23,()=>{
    b(1,7,30,16,black);l(1,4,26,0,black,4)
    for(let i=0;i<5;i++){
      l(2+i*6,5-i,4+i*6,3-i,foam,2);l(2+i*6,7,4+i*6,9,foam,2)
    }
    for(const y of [12,17,20])r(4,y,24,1,foam)
    for(const x of [11,19])r(x,13,1,7,foam)
    d(2,6,gold)
  })
  const vinyl=draw(31,31,()=>{
    for(const [n,c] of [[15,black],[13,steel],[12,black],[10,ink],[8,black],[5,orange],[1,white]])o(15,15,n,n,c)
    for(let i=0;i<3;i++)for(const a of [-1,1])l(15+a*(6+i),15+a*(10-i),15+a*(3+i),15+a*(6-i),steel)
  })
  const hat=draw(33,27,()=>cast.characters.find(a=>a.name==='王一菲').rows.slice(0,27).forEach((row,y)=>{
    Array.from(row).forEach((c,x)=>{if(c!=='.')d(x,y,parseInt(cast.palette[c].slice(1),16))})
  }))
  return {helmet:helmet(),bike:bike(),shoes,board,hat,vinyl,pendant:pendant(false),shine:pendant(true),
    shaker:shaker(false),amber:shaker(true)}
}
function landmarks(port,pier,shop){
  const x=port.x-29,y=port.y-13
  b(x,y+4,16,13,foam);b(x-1,y,18,5,blue);r(x,y+1,16,1,sky)
  b(x+2,y+6,12,7,steel);r(x+3,y+7,6,4,sky);r(x,y+13,16,2,wood)
  b(x+16,y+10,12,3,foam);for(let k=0;k<3;k++)r(x+17+k*4,y+11,2,1,red)
  b(pier.x-10,pier.y-11,10,8,oak);o(pier.x-5,pier.y-8,3,3,black);d(pier.x-5,pier.y-8,orange)
  for(const k of [0,9])o(shop.x-15+k,shop.y-4,3,3,black)
  r(shop.x-16,shop.y-9,12,3,ink);r(shop.x-17,shop.y-11,3,3,oak);r(shop.x-11,shop.y-9,8,1,steel)
}

// 中央保留 192 × 108 的道具坐标，上方多留天空，两翼延伸到宽屏边缘。
function scenic(key){
  const at=fn=>(x,y,...args)=>fn(x+144,y+108,...args)
  const r=at(pixel.rect),b=at(pixel.box),o=at(pixel.oval)
  const l=(x,y,u,v,...args)=>pixel.line(x+144,y+108,u+144,v+108,...args)
  const path=(points,...args)=>pixel.path(points.map((v,i)=>v+(i%2?108:144)),...args)
  return draw(480,270,()=>{
    const indoor=key==='dance'||key==='academy'
    const skyBands=indoor?[0x6286b0,0x91b4d1,0xf4bd9d,0xffdbab]:[0x448ab9,0x66bdd9,sky,0xc0edeb]
    skyBands.forEach((c,i)=>r(-144,-108+i*39,480,39,c))
    o(145,-17,17,17,0xffe3ae);o(145,-17,14,14,foam)
    for(const x of [-112,-39,11,68,128,222,276,330]){
      const y=Math.abs(x*13)%54-58
      o(x,y,21,3,foam);o(x+8,y-4,11,6,foam);r(x-26,y+2,63,2,foam)
      r(x+19,y+6,23,1,foam)
    }
    for(const x of [56,73,84,239,-48]){
      const y=x%19-19
      path([x-4,y,x,y+2,x+3,y-1],steel)
    }
    r(-144,31,480,16,0xbef0df);r(-144,47,480,29,blue);r(-144,50,480,16,0x59bdc6)
    for(let i=0;i<47;i++)r(i*37%480-144,48+i*7%16,i%9+3,1,i%2?foam:sky)
    for(const x of [-110,-38,27,104,170,246,301]){
      o(x,21,13,3,foam);o(x+4,18,7,5,foam);r(x-18,23,40,2,foam)
    }
    for(let i=-10;i<24;i++)r(i*14,61,4,17,shade)
    b(-144,61,480,5,oak,shade)
    for(let y=74;y<162;y+=8){
      r(-144,y,480,8,shade);r(-144,y+1,480,7,y%16===2?oak:0xd47b50);r(-144,y+1,480,1,0xffc684)
      for(let x=3*y%47-188;x<336;x+=47){r(x,y,1,8,wood);r(x+5,y+4,12,1,oak)}
    }
    for(const x of [-123,-48,216,285]){
      o(x,84,18,3,wood);b(x-2,6,5,78,steel)
      b(x-8,1,17,20,gold);r(x-5,3,10,15,foam);r(x,2,1,18,oak)
      b(x-10,-2,21,5,ink);o(x,-4,7,4,ink);b(x-5,71,11,13,steel)
    }
    if(indoor){
      // 围墙后的树冠和教学楼。
      for(let x=-150;x<336;x+=36){
        const y=Math.abs(x)%19
        r(x,y+8,33,52,0xb37667);r(x-1,y+7,35,3,shade)
        for(let j=0;j<3;j++)for(let k=0;k<4;k++)b(x+3+8*k,y+13+j*11,5,8,foam,wood)
        o(x,49,24,19,0x245267);o(x-11,42,14,12,0x398278);o(x,35,10,8,mint)
      }
      for(let x=-159;x<336;x+=53){
        b(x,26,11,49,foam,wood);b(x-1,17,13,10,oak,wood)
        for(let j=3;j<53;j+=4)r(x+j,34,1,39,steel)
      }
      b(-144,15,480,6,red,shade);b(-144,27,480,5,oak,shade)
      b(86,1,42,26,foam,shade);o(107,14,10,10,red);o(107,14,7,7,foam)
      if(key==='academy'){
        for(const [x,y] of [[104,11],[110,11],[104,17],[110,17]])o(x,y,2,2,red)
        l(109,22,119,22,red,2)
      }
      if(key==='dance'){
        path([102,9,107,14,113,9,107,15,104,20],wood,2)
        b(5,12,64,68,wood);b(8,15,58,60,0xb9e5dc)
        for(let j=0;j<3;j++){l(11+j*17,55,26+j*17,22,foam,3);r(25+j*20,15,2,60,oak)}
        for(const x of [14,59,165])b(x,51,4,39,oak,shade)
        b(0,51,183,5,oak,shade);r(1,52,180,1,foam)
      }else{
        b(4,4,34,60,foam);b(7,7,28,47,blue);o(21,25,10,10,gold);r(10,45,22,4,ink)
        // 电影海报里的海岛与灯塔。
        o(18,43,10,3,ink);r(16,27,5,15,foam);r(15,24,7,4,red);r(16,21,5,3,ink)
        r(17,22,3,2,foam);r(16,32,5,3,red);r(11,49,16,1,gold)
        for(let i=0;i<5;i++)r(10+i*4,56,2,2,red)
        o(51,95,25,3,0x985144)
        for(const x of [51,69]){o(x,23,9,9,ink);o(x,23,7,7,steel);o(x,23,3,3,foam)}
        for(const x of [42,60,78])l(60,43,x,82,ink,3)
        b(45,31,30,17,steel);b(73,34,8,11,ink);r(80,31,5,17,ink);r(48,35,10,3,gold)
        for(const x of [51,69]){
          for(const [u,v] of [[-4,0],[4,0],[0,-4],[0,4]])o(x+u,23+v,2,2,ink)
          o(x,23,1,1,red)
        }
        r(47,32,25,1,0x9aa4bb);r(63,36,6,6,ink);r(64,37,4,2,red);r(83,32,1,14,sky)
      }
    }else if(key==='lake'){
      b(153,32,9,24,foam);b(151,30,13,4,red);b(153,22,9,9,gold);r(151,19,13,4,ink)
      b(0,14,83,5,wood);b(5,17,5,63,oak);b(73,17,5,63,oak)
      b(14,7,54,16,ink);for(let x=19;x<65;x+=3){const h=1+x%5;r(x,15-h,2,h*2,mint)}
      b(8,30,63,41,wood);b(11,33,57,34,ink);r(49,37,14,4,sky)
      for(const y of [46,58])o(56,y,4,4,steel)
      path([78,50,76,38,83,33,91,34,95,41,93,50],ink,3)
      for(const x of [77,92])b(x,44,6,11,orange)
      b(1,68,83,21,oak);r(2,70,81,3,foam)
    }else{
      const shop=key==='shop'
      b(3,12,80,67,shop?mint:foam);b(8,25,70,32,blue);r(11,28,64,22,sky)
      for(const x of [15,43,66])l(x,42,x+8,29,foam,2)
      b(0,8,87,14,shop?mint:blue)
      for(let i=0;i<9;i++)if(shop||i===4)b(2+9*i,9,10,16,i%2?red:foam,shade)
      if(shop){
        for(let i=0;i<10;i++){
          const x=10+i*6
          b(x,43-i%4,6,11+i%4,[red,gold,mint,foam][i%4]);r(x+2,40-i%4,2,4,wood);r(x+1,46,4,3,foam)
        }
        path([2,98,10,73,96,73,104,98,2,98],foam,2)
        b(86,41,4,36,ink);b(80,32,16,16,blue);path([85,44,85,35,91,35,91,39,85,39],foam,2)
      }else{
        r(54,25,3,31,shade);b(3,55,80,32,wood);r(5,57,76,27,oak)
        b(0,53,86,6,oak);b(77,59,37,4,foam);for(let i=0;i<5;i++)r(79+i*7,60,4,2,red)
        b(20,65,43,13,blue);for(let i=0;i<5;i++)b(23+i*8,68,6,7,foam)
        b(58,45,13,8,red);l(65,46,70,34,ink,2)
      }
    }
    for(const x of [175,182,167]){
      l(174,78,x,55+x%13,0x225162,2);o(x,55+x%13,5,7,0x257569);o(x-2,52+x%13,3,5,mint)
    }
    b(165,76,21,13,wood);b(163,74,25,5,oak)
    o(131,88,23,4,0x985144)
  })
}
function images(){
  const props=trinkets()
  props.patrol=patrol()
  props.salute=saluteSheet(props.patrol)
  props.ride=riders()
  return Object.keys(props).map(k=>['life-'+k,props[k]]).concat(
    ['dock','shop','dance','academy','lake'].map(k=>['life-'+k,scenic(k)]))
}
module.exports={images,landmarks}
