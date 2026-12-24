// 从候选场景和逐格原画离线导出游戏可直接加载的 PNG，不运行页面。
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const lib = require('../art-source/pixel/characters.json')
const scenes = require('./scenes.cjs')
const {draw, dot, put, png} = require('./pixels.cjs')
const output = path.resolve(__dirname, '../assets/pixel')
const cast = [
  {name:'姒婴', eyes:['HHH/FKK/PKK','HHH/KKF/KKP'], lash:'H', seam:25},
  {name:'霍染', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:24, gem:'G'},
  {name:'穗禾', eyes:['XXX/FTT/PHH','XXX/TTF/HHP'], lash:'X', seam:24, gem:'V'}
]
const poses = ['原画','半闭','闭眼','呼吸','饰品','蓄力','离地','最高点','回落','着地',
  '左步','左换步','右步','右换步','右前','右侧','右后','背面','左后','左侧','左前']
const frameWidth = 33, frameHeight = 44, foot = 37

// 步态的下摆与袖口从原画第 22 行开始替换。每组按接地、换步排列。
const stride = {
  姒婴: [
    ['AWWAHRRRRRRRHAAWWA','AWWAKHDDDDDHHKAAWWA','AWWAHHDDDDDHHAWWWA','AWWAAHRRRRRRHAAWWA','WWAAHRRRRH.AAWW'],
    ['AWWAHRRRRRRRHAWWA','AWWAHHDDDDDHKAWWA','AWWAAHRRRRRHHAWWA','AWWAAHRRRRRHAAWWA','WWAAHRRRRHHAAWW']
  ],
  霍染: [
    ['XLLGLLLLXX','XHXLLLGLXHX','XXGGLLLXX','XLLLGLXX','XGLLLX'],
    ['XXLLGLLLX','XHXLLLGLXX','XXGGLLLXX','XLLLGLX','XGLLLLX']
  ],
  穗禾: [
    ['XOMOOOMOXX','XOXOMRMOXOX','XXMOROMXX','XOMRMOXX','XMOROX'],
    ['XXOMOOMOX','XOXOMRMOXX','XXMOROMXX','XOMRMOX','XMOROMX']
  ]
}
function centered(pattern, dx=0) {
  const x = 16 - Math.floor(pattern.length / 2) + dx
  assert(x >= 0 && x + pattern.length <= lib.width)
  return [...('.'.repeat(x) + pattern).padEnd(lib.width,'.')]
}
function walk(rows, actor, phase) {
  const side = phase < 2 ? -1 : 1
  const passing = phase % 2
  const step = stride[actor.name][passing]
  if (!passing) for (let y=0;y<22;y++) {
    const line = rows[y].join('')
    rows[y] = [...(side < 0 ? line.slice(1)+'.' : '.'+line.slice(0,-1))]
  }
  // 下摆滞后于重心，袖口反向摆动。换步时露出另一侧衣角。
  step.forEach((line,i)=>{
    const offset = (passing ? [0,-1,0,0,1] : [1,0,0,1,1])[i]
    rows[22+i] = centered(line,-offset)
    if (side > 0) rows[22+i].reverse()
  })
  // 霍染的衣扣始终在穿着者同侧，不随步态翻转。
  if (actor.name === '霍染' && side > 0) {
    for (let y=22;y<=26;y++) {
      const colors = step[y-22].match(/[LG]/g)
      if (!colors) continue
      rows[y] = rows[y].map(key => /[LG]/.test(key) ? colors.shift() : key)
    }
  }
}

// 四个右转关键角度。帽冠保留原画，按视角调整发髻位置。
// 从第 11 行开始逐格绘制脸、后发与耳坠，g 是耳坠，s 是角色的眼部暗色。
const darkHead = [
  ['XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX','XKKKKKKKsFFFFFsKKKX',
    'XKKKKKKsFFFFFFFsKKX','XKKKKKKFFFFFFFFFKKX','XKKKKsKXXXFFFXXKKX',
    'XKKKPKFssFFFssFKX','XKKXFXPHHFFFHHFX','XKXgXBBPFFFPBBX','..g.XXXFFFX..'],
  ['XKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKFFsKKX',
    'XKKKKKKKKKKFFFFsKX','XKKKKKKKKKKFFFFFKX','XKKKKKKKKKsKXXXFX',
    'XKKKKKKKPKKFssFF','XKKKKKKXFXKPHHFF','XKKKKXXgXKBBPFF','XXXXXgXXXFF'],
  ['XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX',
    'XKKKsKKKKKKKKKKKsKX','XKKKKsKKKKKKKKKsKKX','XKKKKKssKKKKKssKKX',
    'XKKKKKKKsssssKKPKX','XKKKKKKKKKKKKXFX','XKKKKKKKKKXXgX','XXXXXXX...g'],
  ['XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX',
    'XKsKKKKKKKKKKKKKsKX','XKKsKKKKKKKKKKKsKKX','XKKKssKKKKKKKssKKKX',
    'XKKKKKsssssssKKKKKX','XKKKKKKKKKKKKKKKX','gXKKKKKKKKKKKXg','g..XXXXXXXXX..g']
]
const whiteHead = [
  ['AWWWAWWWWWWWWWAWWWA','AWWAWWWWWWAWAWWAWWA','AWWAWWWWWWFAFWWAWWA',
    'AWWWWWWWWFFFFFWWWWA','AWWWWWWWFFFFFFFWWWA','AWWWWAWHHHFFFHHWWA',
    'AWWWPWFKKFFFKKFWA','AWWWFWPKKFFFKKFWA','AWWWWWBBPFFFPBBWA','AWWWWWAHHHFFFHHWA'],
  ['AWWWAWWWWWWWWWAWWA','AWWAWWWWWWWWWWWAWWA','AWWAWWWWWWWWWFAWWA',
    'AWWWWWWWWWWWFFFAWA','AWWWWWWWWWWFFFFFWA','AWWWWWWWWWAWHHHFA',
    'AWWWWWWWPWWFKKFF','AWWWWWWAFWWPKKFF','AWWWWWWAWWWBBPFF','AWWWWWWAWWWHHFF'],
  ['AWWWAWWWWWWWWWWAWWA','AWWAWWWWWWWWWWWWAWA','AWWAWWWWWWWWWWWWAWA',
    'AWWWWWWWWWWWWWWWWWA','AWWWWWWWWWWWWWWWWWA','AWWWWAWWWWWWWWAWWA',
    'AWWWWAWWWWWWWWAPWA','AWWWWAWWWWWWWWAFWA','AWWWWAWWWWWWWWAWWA','AWWWWAWWWWWWWWAWWA'],
  ['AWWWAWWWWWWWWWAWWWA','AWWAWWWWWWWWWWWAWWA','AWWAWWWWWWWWWWWAWWA',
    'AWWWWWWWWWWWWWWWWWA','AWWWWWWWWWWWWWWWWWA','AWWWAWWWWWWWWWAWWWA',
    'AWWWAWWWWWWWWWAWWWA','AWWWAWWWWWWWWWAWWWA','AWWWAWWWWWWWWWAWWWA','AWWWAWWWWWWWWWAWWWA']
]
// 各角度的衣领、衣袖和后发。背面不沿用正面的领口和衣襟。
const coats = {
  姒婴: [
    ['AWWWWWAAHRFFFRHWA','AWWWWWAHRRRRRRHWA','AWWWWWAKHDDDDDHWA','AWWWWWAHHDDDDDHWA','AWWWWWAAHRRRRRHA','WWWWWAAHRRRRRH'],
    ['AWWWWWWAWWWHRFH','AWWWWWWAWWWHRRH','AWWWWWWAWWAKHDH','AWWWWWWAWWAHHDH','AWWWWWWAWWAHRRH','WWWWWWAWWAHRRH'],
    ['AWWWWAWWWWWWWWAWWA','AWWWWAWWWWWWWWAWWA','AWWWWAWWWWWWWWAHKA','AWWWWAWWWWWWWWAHHA','AWWWWAWWWWWWWWAHA','WWWWAWWWWWWWWAH'],
    ['AWWWAWWWWWWWWWAWWWA','AWWWAWWWWAWWWWAWWWA','AWWWAWWWWAWWWWAWWWA','AWWAWWWWWAWWWWWAWWA','AWWAWWWWAWWWWAWWA','WW.AWWWAWWWA.WW']
  ],
  霍染: [
    ['XGLLGLGX','XLLLGLLLX','XHXLLLLGX','XXGGLGLX','XLLLLGX','XGLLLLX'],
    ['XGLLGX','XLLLLX','XGXXLLX','XGHXLLX','XGLLLX','XGLLLX'],
    ['XGGGGLX','XLLLLLLX','XLLLLLXHX','XGGGGLXX','XLLLLLX','XLLLLGX'],
    ['XGGGGGX','XLLLLLLLX','XHXLLLLLXHX','XXGGGGGXX','XLLLLLX','XLLLLLX']
  ],
  穗禾: [
    ['XOFFFOX','XOMOOOMOX','XOXOOMRMX','XXMOMROX','XOOMRMX','XOMOROX'],
    ['XOFFOX','XOMOOX','XMXXOOX','XMOXMOX','XOOMOX','XMOOOX'],
    ['XMMMMMX','XOOOOOOX','XOOOOMXOX','XMMOMMXX','XOOOOOX','XOMOOOX'],
    ['XMMMMMX','XOOOOOOOX','XOXOOMOOXOX','XXMMRMMXX','XOOMOOX','XOOOMOX']
  ]
}
function turn(rows, actor, angle) {
  const view = Math.min(angle, 6-angle)
  const white = !actor.gem
  if (view===1 || view===2) {
    for(let y=0;y<8;y++) rows[y] = rows[y].slice(1).concat('.')
    if (white && view===1) {
      const crown = ['C','C.C','CC.C.CC','ACCCA','ACCWCWCCA','AWCWCWCWCWA','AWWWCWCWWWA']
      crown.forEach((line,i)=>{rows[i+1]=centered(line, i<4 ? 1 : 0)})
    }
  }
  const head = (white ? whiteHead : darkHead)[view]
  const shadow = actor.gem === 'V' ? 'T' : 'S'
  head.forEach((line,i)=>{
    const pixels = line.replace(/g/g,actor.gem).replace(/s/g,shadow)
    rows[11+i] = centered(pixels, view===0 && i>=5 ? 1 : 0)
  })
  coats[actor.name][view].forEach((line,i)=>{
    rows[21+i] = centered(line, white && view===1 ? -1 : 0)
  })
  if (angle>3) rows.forEach(row=>row.reverse())
}

function pose(actor, index) {
  const {name, eyes, lash, seam, gem} = actor
  const original = lib.characters.find(c => c.name === name).rows
  const rows = original.map(row=>[...row])
  const airborne = index >= 6 && index <= 8
  eyes.forEach((pattern,i)=>{
    const x = 12 + i*6
    const open = pattern.split('/')
    assert.deepEqual(original.slice(16,19).map(row=>row.slice(x,x+3)),open,name+' 请复核眼睛')
    let lines = open
    if (index === 1) lines = ['FFF',open[0],open[2]]
    if (index === 2) lines = ['FFF','FFF',lash.repeat(3)]
    if (airborne) lines = ['FFF','F'+lash+'F',lash+'F'+lash]
    lines.forEach((line,j)=>rows[16+j].splice(x,3,...line))
  })
  if (index === 4 || airborne) {
    for(const side of [-1,1]) {
      if (gem) {
        const x = 16 + 6*side
        assert.equal(rows[20][x],gem)
        assert.equal(rows[20][x+side],'.')
        rows[20][x] = '.'
        rows[20][x+side] = gem
      } else {
        // 白发最外侧向外摆一格，保留衣袖和内层轮廓。
        for(let y=23;y<=26;y++) {
          const x = 16 + side*(y===26?7:8)
          assert.equal(rows[y][x+side],'.')
          rows[y][x+side] = rows[y][x]
          rows[y][x] = 'W'
        }
      }
    }
  }
  if (index>=10 && index<14) walk(rows,actor,index-10)
  if (index>=14) turn(rows,actor,index-14)
  const lift = airborne ? [5,8,4][index-6] : 0
  // 上抬在 44 格高的图集里完成，给原画第 0 行的发冠留出一格。
  const passing = index===11 || index===13
  const shift = index === 3 || passing ? -1 : index === 5 || index === 9 ? 1 : 0
  return draw(frameWidth,frameHeight,()=>{
    for(let y=shift;y<lib.height;y++) {
      const source = y<(passing ? 22 : seam) ? y-shift : y
      rows[source].forEach((key,x)=>{
        if(key === '.')return
        const left = x-lib.anchor.centerColumn+16
        const top = y-lib.anchor.lastOccupiedRow+foot-lift
        assert(left>=0 && left<frameWidth && top>=0 && top<frameHeight,name+' 动作越界')
        assert.match(lib.palette[key],/^#[0-9a-f]{6}$/i)
        dot(left,top,parseInt(lib.palette[key].slice(1),16))
      })
    }
  })
}
function sheet() {
  return draw(frameWidth*poses.length,frameHeight*cast.length,()=>{
    cast.forEach((actor,row)=>poses.forEach((_,col)=>{
      put(pose(actor,col),col*frameWidth,row*frameHeight)
    }))
  })
}
function images() {
  return [...scenes().map(([id,img])=>['scenes/'+id,img]),['characters/motion',sheet()]]
}
if (require.main === module) {
  for(const [id,img] of images()) {
    const file = path.join(output,id+'.png')
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file,png(img))
    console.log(id,img.w,img.h)
  }
}
module.exports = {images,cast,poses,pose}
