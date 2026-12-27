// 生活物品与取景地。所有颜色使用不带透明通道的 RGB，人物沿用原版格稿。
const {draw,rect:r,dot:d,oval:o,box:b,line:l,path}=require('./pixels.cjs')
const cast=require('../art-source/pixel/characters.json')
const ink=0x202036,black=0x131827,steel=0x566280,sky=0x8ddbec,blue=0x347ba4,
  foam=0xfff5dc,white=0xfffffd,gold=0xffc45d,orange=0xf97d1c,red=0xc34649,
  rose=0xfd9a9d,wood=0xad5942,oak=0xed9c5d,shade=0x693c46,mint=0x62bd9b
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
  const salute=draw(14,12,()=>{
    path([11,8,1,5,6,1],ink,3);path([11,9,2,6,6,2],foam,2);r(6,0,5,3,0xffd2ae)
  })
  return {helmet:helmet(),bike:bike(),shoes,board,hat,vinyl,pendant:pendant(false),shine:pendant(true),salute}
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

function scenic(key){
  return draw(192,108,()=>{
    const indoor=key==='dance'||key==='academy'
    r(0,0,192,108,indoor?0xffdbab:sky)
    r(0,31,192,16,0xbef0df);r(0,47,192,29,blue);r(0,50,192,16,0x59bdc6)
    for(let i=0;i<17;i++)r(i*37%190,48+i*7%16,i%9+3,1,i%2?foam:sky)
    for(const x of [27,104,170]){
      o(x,21,13,3,foam);o(x+4,18,7,5,foam);r(x-18,23,40,2,foam)
    }
    for(let i=0;i<14;i++)r(i*14,61,4,17,shade)
    b(0,61,192,5,oak,shade)
    for(let y=74;y<108;y+=8){
      r(0,y,192,8,shade);r(0,y+1,192,7,y%16===2?oak:0xd47b50);r(0,y+1,192,1,0xffc684)
      for(let x=3*y%47;x<192;x+=47){r(x,y,1,8,wood);r(x+5,y+4,12,1,oak)}
    }
    if(indoor){
      for(const x of [0,53,106,159]){
        b(x,26,11,49,foam,wood);b(x-1,17,13,10,oak,wood)
        for(let j=3;j<53;j+=4)r(x+j,34,1,39,steel)
      }
      b(0,15,192,6,red,shade);b(0,27,192,5,oak,shade)
      b(65,4,42,26,foam,shade);o(85,16,10,10,red);o(85,16,7,7,foam)
      if(key==='dance'){
        path([80,11,85,16,91,11,85,17,82,22],wood,2)
        b(5,12,64,68,wood);b(8,15,58,60,0xb9e5dc)
        for(let j=0;j<3;j++){l(11+j*17,55,26+j*17,22,foam,3);r(25+j*20,15,2,60,oak)}
        for(const x of [14,59,165])b(x,51,4,39,oak,shade)
        b(0,51,183,5,oak,shade);r(1,52,180,1,foam)
      }else{
        b(4,4,34,60,foam);b(7,7,28,47,blue);o(21,25,10,10,gold);r(10,45,22,4,ink)
        for(let i=0;i<5;i++)r(10+i*4,56,2,2,red)
        for(const x of [51,69]){o(x,23,9,9,ink);o(x,23,7,7,steel);o(x,23,3,3,foam)}
        for(const x of [42,60,78])l(60,43,x,82,ink,3)
        b(45,31,30,17,steel);b(73,34,8,11,ink);r(80,31,5,17,ink);r(48,35,10,3,gold)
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
  return Object.keys(props).map(k=>['life-'+k,props[k]]).concat(
    ['dock','shop','dance','academy','lake'].map(k=>['life-'+k,scenic(k)]))
}
module.exports={images,landmarks}
