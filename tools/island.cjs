// 离线像素素材源。只使用 Node 内置模块，不依赖浏览器。
const fs = require('fs')
const {draw, rect, dot, png} = require('./pixels.cjs')
const out = require('path').resolve(__dirname, '../assets/island')
fs.mkdirSync(out, {recursive: true})
const {floor} = Math
const ink=0x192943, cyan=0x80cdd5, paper=0xfffdf0, ivory=0xfff1bd, sand=0xf7d893,
  amber=0xfc982b, orange=0xe45832, red=0xc23931, wood=0x502e3c
function save(name,img) {
  fs.writeFileSync(out+'/'+name+'.png',png(img))
}

// 湖畔栈台听歌时的帆船。
const boat=draw(27,29,()=>{
  rect(12,1,1,24,wood);rect(13,1,6,3,red);dot(18,3,-1)
  for(let i=0;i<16;i++){
    const d=floor(i*.63)
    rect(11-d,5+i,d+1,1,paper)
    rect(14,6+i,d,1,ivory)
    if(i>9)rect(14,6+i,2,1,sand)
  }
  rect(1,23,25,1,wood);rect(3,24,21,2,orange);rect(5,26,16,1,wood)
  rect(0,27,24,1,paper);rect(6,28,13,1,cyan)
})
save('boat',boat)

function icon(name,rows,palette) {
  save(name,draw(rows[0].length,rows.length,()=>{
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{if(palette[key])dot(x,y,palette[key])}))
  }))
}
const stampInk={K:0x204560}
icon('gear',[
 '......KKKK......','......KKKK......','..KK.KKKKKK.KK..','..KKKKKKKKKKKK..',
 '...KKKKKKKKKK...','..KKKK....KKKK..','KKKKK......KKKKK','KKKKK......KKKKK',
 'KKKKK......KKKKK','KKKKK......KKKKK','..KKKK....KKKK..','...KKKKKKKKKK...',
 '..KKKKKKKKKKKK..','..KK.KKKKKK.KK..','......KKKK......','......KKKK......'
],stampInk)
const heartRows = [
 '.KKKK.KKKK.','KWWRRKRRRRK','KWRRRRRRRRK','KRRRRRRRRRK','.KRRRRRRRK.',
 '..KRRRRRK..','...KRRRK...','....KRK....','.....K.....'
]
icon('heart-orange',heartRows,{K:ink,W:paper,R:amber})

icon('moon',[
 '....KK...K...','..KKK....K...','.KKKK..KKKKK.','.KKK.....K...',
 'KKKK.....K...','KKKKK........','KKKKKK.......','KKKKKKKK...KK',
 '.KKKKKKKKKKKK','.KKKKKKKKKKK.','..KKKKKKKKK..','....KKKKK....'
],stampInk)
icon('sun',[
 '......K......','..K...K...K..','...K.....K...','.....KKK.....',
 '....KKKKK....','...KKKKKKK...','KK.KKKKKKK.KK','...KKKKKKK...',
 '....KKKKK....','.....KKK.....','...K.....K...','..K...K...K..','......K......'
],stampInk)
icon('expand',[
 'KKKK....KKKK','KKKK....KKKK','KK........KK','KK........KK',
 '............','............','............','............',
 'KK........KK','KK........KK','KKKK....KKKK','KKKK....KKKK'
],stampInk)
