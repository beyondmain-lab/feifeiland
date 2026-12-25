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
  {name:'穗禾', eyes:['XXX/FTT/PHH','XXX/TTF/HHP'], lash:'X', seam:24, gem:'V'},
  {name:'韩雪', eyes:['XXX/FII/PJJ','XXX/IIF/JJP'], lash:'X', seam:22},
  {name:'阮苏', eyes:['XXX/FTT/PHH','XXX/TTF/HHP'], lash:'X', seam:23},
  {name:'知鹤', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:24},
  {name:'林兮', eyes:['XXX/Fjj/Pkk','XXX/jjF/kkP'], lash:'X', seam:24},
  {name:'卿瑶', eyes:['XXX/FTT/PHH','XXX/TTF/HHP'], lash:'X', seam:24},
  {name:'肖宝丽', eyes:['XXX/FTT/PHH','XXX/TTF/HHP'], lash:'X', seam:23},
  {name:'柳如烟', eyes:['XXX/FTT/PHH','XXX/TTF/HHP'], lash:'X', seam:23},
  {name:'郑异', eyes:['XXX/FTT/PHH','XXX/TTF/HHP'], lash:'X', seam:23},
  {name:'路云溪', eyes:['XXX/FTT/PHH','XXX/TTF/HHP'], lash:'X', seam:24},
  {name:'乌潋紫', eyes:['XXX/FSS/Pww','XXX/SSF/wwP'], lash:'X', seam:24},
  {name:'黎雯', eyes:['XXX/F77/P88','XXX/77F/88P'], lash:'X', seam:23},
  {name:'红鸾', eyes:['XXX/FSS/Pww','XXX/SSF/wwP'], lash:'X', seam:24},
  {name:'林茹', eyes:['XXX/FSS/Pww','XXX/SSF/wwP'], lash:'X', seam:23},
  {name:'琴姬', eyes:['XXX/F##/P%%','XXX/##F/%%P'], lash:'X', seam:24},
  {name:'迦耶', eyes:['XXX/FSS/Pww','XXX/SSF/wwP'], lash:'X', seam:24},
  {name:'王一菲', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:24}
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
  ],
  韩雪: [
    ['XEIXOONONOOXIEX','XEIFXOONOOXOFIEX','XEIXXQUQUQXXIEX','EIIXFFXXFFXIIE','XXX..XX'],
    ['XEIXOONONOOXIEX','XEIFXOONOOXFIEX','XEIXXQUQUQXXIEX','EIIXXFFXFXIIE','..XXX.X']
  ],
  阮苏: [
    ['XKTKKXbbbcabbXKKTKX','XKTKKFXbbbbbXFFKTKX','KTKKXXcccccXXKKTK','XFFXXFFX','XXX..XX'],
    ['XKTKKXbbbcabbXKKTKX','XKTKKFXbbbbbXFKKTKX','KTKKXXcccccXXKKTK','XXFFXFX','..XXX.X']
  ],
  知鹤: [
    ['XKKXhheOehhXKKX','XKKhXeeeeeXhhKKX','XKKXXfeeefXXKKX','KKSXefefeXSKK','XeeefeeX'],
    ['XKKXhheOehhXKKX','XKKhXeeeeeXhKKX','XKKXXfeeefXXKKX','KKSXefefeXSKK','XfeeeeX']
  ],
  林兮: [
    ['K.KXOOOOOOOXK.K','K.KOXiiiiiXOK.K','K..XXlkkklXX..K','K...XlkkklX...K','XlkkkklX'],
    ['K.KXOOOOOOOXK.K','K.KOXiiiiiXOK.K','K..XXlkkklXX..K','K...XlkkklX...K','XlkkklX']
  ],
  卿瑶: [
    ['XpX.XmmmmmmmX.XpX','X.XnXoooooXnX.X','X..XXmmnmmXX..X','X...XmmnmmX...X','XmmnmmmX'],
    ['XpX.XmmmmmmmX.XpX','X.XnXoooooXnX.X','X..XXmmnmmXX..X','X...XmmnmmX...X','XmmnmmX']
  ],
  肖宝丽: [
    ['XKTKXiiiKiiiXKTKX','XKTKKXKKiKKXKKTTKX','KTKXXiiiiiXXKTK','XFFXXFFX','XXX..XX'],
    ['XKTKXiiiKiiiXKTKX','XKTKKXKKiKKXKKTKX','KTKXXiiiiiXXKTK','XXFFXFX','..XXX.X']
  ],
  柳如烟: [
    ['KKKXqqrtqqqXKKK','KKFXqqqqqXFFKK','XXqtqrqXX','XFFXXFFX','XXX..XX'],
    ['KKKXqqrtqqqXKKK','KKFXqqqqqXFKK','XXqtqrqXX','XXFFXFX','..XXX.X']
  ],
  郑异: [
    ['TXOOOAOOOXT','XFXOOOOOXFFX','XXuuuuuXX','XuuXXuuX','XXX..XX'],
    ['TXOOOAOOOXT','XFXOOOOOXFX','XXuuuuuXX','XXuuXuX','..XXX.X']
  ],
  路云溪: [
    ['XAKKXvvvOvvvXKKAX','XKKKvXAAAAAXvvKKKX','XKKKXXvvvvvXXKKKX','KKKTXvvvvvXTKKK','XvvvvvvX'],
    ['XAKKXvvvOvvvXKKAX','XKKKvXAAAAAXvKKKX','XKKKXXvvvvvXXKKKX','KKKTXvvvvvXTKKK','XvvvvvX']
  ],
  乌潋紫: [
    ['XKKSX443F344XSKKX','XKKS454434454SKKX','XKKS4543x3454SKKX','KKS4543x3454SKK','4543x34454'],
    ['XKKSX443F344XSKKX','XKKS454434454SKKX','XKKS4543x3454SKKX','KKS4543x3454SKK','4543x3454']
  ],
  黎雯: [
    ['X676XKKK-KKKX676X','X6766KXKKKKKXKK6676X','X6766XXSSSSSXX6676X','67667XSSXXSSX76676','XXX..XX'],
    ['X676XKKK-KKKX676X','X6766KXKKKKKXK6676X','X6766XXSSSSSXX6676X','67667XXSSXSX76676','..XXX.X']
  ],
  红鸾: [
    ['XKKSX=pOpOp=XSKKX','XKKS=X=pOp=X==SKKX','XKKSXXpppppXXSKKX','KKSSX=====XSSKK','X======X'],
    ['XKKSX=pOpOp=XSKKX','XKKS=X=pOp=X=SKKX','XKKSXXpppppXXSKKX','KKSSX=====XSSKK','X=====X']
  ],
  林茹: [
    ['XKKKXuuuOuuuXKKKX','KKKuXuuOuuXuuKKK','KKXX?????XXKK','X??XX??X','XXX..XX'],
    ['XKKKXuuuOuuuXKKKX','KKKuXuuOuuXuKKK','KKXX?????XXKK','XX??X?X','..XXX.X']
  ],
  琴姬: [
    ['X##XOOO&OOOX##X','X##OX&&&&&XOO##X','X##XXOOOOOXX##X','##@XOOOOOX@##','XOOOOOOX'],
    ['X##XOOO&OOOX##X','X##OX&&&&&XO##X','X##XXOOOOOXX##X','##@XOOOOOX@##','XOOOOOX']
  ],
  迦耶: [
    ['XDD~~~DDX','XDXD~~~DXDDX','XXDi~iDXX','XDi~iDX','Xii~iiiX'],
    ['XDD~~~DDX','XDXD~~~DXDX','XXDi~iDXX','XDi~iDX','Xii~iiX']
  ],
  王一菲: [
    ['Xgg)[[[[[[[[[)ggX','XggggX)))))))XggggX','Xgg#FXxxwxxXFF#gggX','Xgg#XXwwKKwwXX##gX','XXX..XX'],
    ['Xgg)[[[[[[[[[)ggX','XggggX)))))))XggggX','Xggg#FXxxwxxXF#gggX','Xg##XXwwKwwXX##gX','..XXX.X']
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
    const hanging = actor.name==='林兮' || actor.name==='卿瑶'
    const offset = hanging && i<4 ? 1-passing : (passing ? [0,-1,0,0,1] : [1,0,0,1,1])[i]
    rows[22+i] = centered(line,-offset)
    if (side > 0) rows[22+i].reverse()
  })
  // 霍染的衣扣和柳如烟的花纹始终在穿着者同侧，不随步态翻转。
  if (['霍染','柳如烟'].includes(actor.name) && side > 0) {
    const fabric = actor.name==='霍染' ? 'LG' : 'qrt'
    for (let y=22;y<=26;y++) {
      const colors = [...step[y-22]].filter(key=>fabric.includes(key))
      rows[y] = rows[y].map(key => fabric.includes(key) ? colors.shift() : key)
    }
  }
  // 阮苏的领针始终在衣襟同一侧。
  if (actor.name==='阮苏' && side>0) {
    const pin=rows[22].indexOf('a')
    rows[22].splice(pin,3,'b','c','a')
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
// 韩雪的耳饰嵌在长发内，转向时由鬓发遮挡，后脑保留棕色发束。
const brownHead = [
  ['XEEEEEEEEEEEEEEEEEX','XEEEEIEEEEEEEEEIEEX','XEEEIEEEIIIIIEEIEEX',
    'XEEEIEEEFFFFFEEEIEX','XEEEEEEFFFFFFFEEEEX','XEEEEXXXFFFXXEIEX',
    'XEPEEFIIFFFIIFEEX','XEFEPJJFFFJJPEEX','XEOEYYPFFFPYYEEX','XEEIXXXFFFXXXIEX'],
  ['XEEEEEEEEEEEEEEEEX','XEEEEEEEEEEEEIIEEX','XEEEEEEEEEEIIIEEEX',
    'XEEEEEEEEEEFFFFEEX','XEEEEEEEEEEFFFFFEX','XEEEEEEEEIEXXXFEX',
    'XEEEEEEEPEEFIIFX','XEEEEEEEFEEPJJF','XEEEEEEEOEEYYPF','XEEEEEEIEIEXXFF'],
  ['XEEEEEEEEEEEEEEEEEX','XEEEEEEEEEEEEEEEEEX','XEEIEEEEEEEEEEEIEEX',
    'XEEEIEEEEEEEEEIEEEX','XEEEEIIEEEEEIIEEEEX','XEEEEEEIIIIIEEEEEX',
    'XEEEEEEEEEEEEEPEEX','XEEIEEEEEEEEEEFEEX','XEEIEEEEEEEEEEOEX','XEEIEEEEEEEEEIEX'],
  ['XEEEEEEEEEEEEEEEEEX','XEEEEEEEEEEEEEEEEEX','XEEIEEEEEEEEEEEIEEX',
    'XEEEIEEEEEEEEEIEEEX','XEEEEIIEEEEEIIEEEEX','XEEEEEEIIIIIEEEEEX',
    'XEEEEEEEEEEEEEEEEX','XEEIEEEEEEEEEIEEX','XEEIEEEEEEEEEIEEX','XEIEEEEEIEEEIEX']
]
// 长发遮住侧后方的耳朵。阮苏和知鹤共用脸部透视，分别补卷发、耳钉和银坠。
const longHead = [
  ['XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX','XKKKKKKKsFFFFFsKKKX',
    'XKKKKKKsFFFFFFFsKKX','XKKKKKKFFFFFFFFFKKX','XKKKKsKXXXFFFXXKKX',
    'XKKKPKFssFFFssFKX','XKKKFKPHHFFFHHFKX','XKKKgKBBPFFFPBBKX','XKKKgKXXXFFFXXXKX'],
  ['XKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKFFsKKX',
    'XKKKKKKKKKKFFFFsKX','XKKKKKKKKKKFFFFFKX','XKKKKKKKKKsKXXXFX',
    'XKKKKKKKPKKFssFF','XKKKKKKKFKKPHHFF','XKKKKKKKgKKBBPF','XKKKKKKgKKXXFF'],
  ['XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX',
    'XKsKKKKKKKKKKKKKsKX','XKKsKKKKKKKKKKKsKKX','XKKKKssKKKKKKssKKX',
    'XKKKKKKssssssKKKKX','XKKsKKKKKKKKKKKsKX','XKKsKKKKKKKKKKsKX','XKKsKKKKKKKKKKsKX'],
  ['XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX','XKKKKKKKKKKKKKKKKKX',
    'XKsKKKKKKKKKKKKKsKX','XKKsKKKKKKKKKKKsKKX','XKKKKssKKKKKssKKKKX',
    'XKKKKKKsssssKKKKKKX','XKKsKKKKKKKKKKKsKKX','XKKsKKKKKKKKKsKKX','XKKsKKKKKKKKKsKKX']
]
// 林兮的红色发带、双辫、额发和红瞳随朝向变化。
const braidHead = [
  ['XiXKKKKKKKKKKKKKKKKKXiX','XKXKKKKKKKKTKTKTKKKKXKX','iKXKKKKKKKKFKFKFKKKKXKi',
    'iXKKKKKKKFKFFFKFKKKXi','XKXKKKKKKFKFFFFFKFKKXKX','XKKXKKKKXXXFFFXXKKXKKX',
    'XKiXKKPKFjjFFFjjFKXiKX','XiKXKKFKPkkFFFkkFKXKiX','XX.KKKKBBPFFFPBBK.XX','K.KKKXXXFFFXXXK.K'],
  ['XiXKKKKKKKKKKKKKKKKKX','XKXKKKKKKKKKKKTKTKKKX','iKXKKKKKKKKKKKFKFKKKX',
    'iXKKKKKKKKKKKFFFKKX','XKXKKKKKKKKKKFKFFFKX','XKKXKKKKKKKKKKXXXFX',
    'XKiXKKKKKKKPKKFjjF','XiKXKKKKKKKFKKPkkF','XX.KKKKKKKKKKKBBP','K.KKKKKKKKKXXFF'],
  ['XiXKKKKKKKKKKKKKKKKKXiX','XKXKKKKKKKKKKKKKKKKKXKX','iKXKKKKKKKKKKKKKKKKKXKi',
    'iXKTKKKKKKKKKKKKKTKXi','XKXKTTKKKKKKKKKTTKKXKX','XKKXKKKTTKKKKKTTKKKXKX',
    'XKiXKKKKKTTTTTKKKKXiKX','XiKXKKKKKKKKKKKKKXKiX','XX.KKKKTKKKKKKKKK.XX','K.KKKTKKKKKKKKK.K'],
  ['XiXKKKKKKKKKKKKKKKKKXiX','XKXKKKKKKKKKKKKKKKKKXKX','iKXKKKKKKKKKKKKKKKKKXKi',
    'iXKTKKKKKKKKKKKKKTKXi','XKXKKTTKKKKKKKKKTTKKXKX','XKKXKKKTTKKKKKTTKKKXKKX',
    'XKiXKKKKKTTTTTKKKKKXiKX','XiKXKKKKKKKKKKKKKKKXKiX','XX.KKKKTKKKKKKKTKKK.XX','K.KKKTKKKKKTKKK.K']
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
  ],
  韩雪: [
    ['XEEIIXONFNOXIEX','XEEIXOONONOOXEX','XEEIFXOOONOXXFX','XEEIXXQUQUQXXIX','EEIIXFFXFFXII','..XXX.XXX'],
    ['XEEEEEIIXONFOX','XEEEEEIIXONOOX','XEEEEIIXOFXOOX','XEEEEIIXXXQUQX','EEIEIIIXFFXX','......XXXX'],
    ['XEEIEEEEEEEEIEX','XEEIEEEEEEEIEOX','XEEIEEEEEEIEXOX','XEEEIEEEIIEXUQX','EEIIEEEIIEXXX','..XXX.XXX'],
    ['XEIEEEEEIEEEIEX','XEIEEEEEIEEEIEX','XEIIEEEIEEEIIEX','XEEIIEEIEEIIEEX','EEIIEEIEEIIEE','XXX.XXX']
  ],
  阮苏: [
    ['XKTKKKXbcFcbXKTKX','XKTKKKXbbbcabbXKTKX','XKTKKKFXbbbbbXFKTKX','KTKKKXXcccccXXKTK','XFFXFFX','XXX.XXX'],
    ['XKTKKKKKKXbcFbX','XKTKKKKKKXbbbcX','XKTKKKKKKFXbbbX','KTKKKKKKXXcccX','XXFFX','XXXX'],
    ['XKTKKKKKKKKKTKKKX','XKTKKKKKKKKKKKTKKX','XKTKKKKKKKKKKKTKKX','KTKKKKKKKKKKTKKK','XXccXccX','XXX.XXX'],
    ['XKTKKKKKKKKKKKTKX','XKTKKKKKKKKKKKKKTKX','XKTKKKKKKKKKKKKKTKX','KTKKKKKKKKKKKKKTK','XccXccX','XXX.XXX']
  ],
  知鹤: [
    ['XKKKSXfOFOeXSKKX','XKKKXhheOehhXKKX','XKKKhXeeeeeXhKKX','XKKKXXfeeefXXKKX','KKKSXefefeXSKK','XeeeeeX'],
    ['XKKKKKKKXfOFX','XKKKKKKKXheOX','XKKKKKKKhXeeX','XKKKKKKKXXfeX','KKKKKKKXefX','XeeeeX'],
    ['XKKSKKKKKKKKSKX','XKKKSKKKKKKSKKX','XKKKSKKKKKKSKhX','XKKKSKKKKKKSKKX','KKKSKKKKKKSKK','XheeeehX'],
    ['XKKSKKKKKKKSKKX','XKKSKKKKKKKSKKX','XKKKSKKKKKSKKKX','XKKKSKKKKKSKKKX','KKKSKKKKKSKKK','XheeehX']
  ],
  林兮: [
    ['K.KKOXOOFOOXOK.K','K.KKXOOOOOOOXK.K','K.KKOXiiiiiXOK.K','K...XXlkkklXX..K','K....XlkkklX...K','XlkkklX'],
    ['K.KKKKKOXOOFX','K.KKKKKXOOOOX','K.KKKKKOXiiiX','K...KKXXlkkX.','K.....XlkkX..','...XlkkX'],
    ['K.KKKKKKKKKKOX.K','K.KKKKKKKKKOOX.K','K.KKKKKKKKKiiX.K','K..KKKKKKKklX..K','K....XlkkklX...K','XlkkklX'],
    ['K.KKKKKKKKKKK.K','K.KKKKKKKKKKK.K','K.KKKKKKKKKKK.K','K..KKKKKKKKK..K','K...XlkkklX...K','XlkkklX']
  ],
  卿瑶: [
    ['XpX..XnnFnnX..XpX','XpX.XmmmmmmmX.XpX','X.XnXoooooXnX.X','X..XXmmnmmXX..X','X...XmmnmmX...X','XmmnmmX'],
    ['..XpXnnFnX','..XpXmmmmX','...XXooooX','...XXmmnmX','...XXmmnmX','..XmmnmX'],
    ['XpX.XnnnnnX.XpX','XpXXmmmmmmmXXpX','X.XnXoooooXnX.X','X..XXmmmmmXX..X','X...XmmmmmX...X','XmmmmmX'],
    ['XpX..XnnnnnX..XpX','XpX.XmmmmmmmX.XpX','X.XnXoooooXnX.X','X..XXmmmmmXX..X','X...XmmmmmX...X','XmmmmmX']
  ],
  肖宝丽: [
    ['XKTKKKXiKiKiXKTKX','XKTKKXiiiKiiiXTKX','XKTKKKXKKiKKXKTKX','KTKKXXiiiiiXXTK','XFFXFFX','XXX.XXX'],
    ['XKTKKKKKXiKiX','XKTKKKKKXiiiX','XKTKKKKKXKKiX','KTKKKKKXiiiX','XXFFX','XXXX'],
    ['XKKTKKKKKKKKTKKKX','XKKTKKKKKKKKTKKX','XKKTKKKKKKKKTKKX','KTKKKKKKKKKTKK','XXiiXiiX','XXX.XXX'],
    ['XKTKKKKKKKKKKKTKX','XKTKKKKKKKKKKTKX','XKTKKKKKKKKKKTKX','KTKKKKKKKKKTK','XiiXiiX','XXX.XXX']
  ],
  柳如烟: [
    ['XKKKKXqtqqrXKKX','KKKKXqqrtqqqXKK','KKKFXqqqqqXFK','XXqtqrqXX','XFFXFFX','XXX.XXX'],
    ['XKKKKKKKKXtqqX','KKKKKKKKXqrtX','KKKKKKKFXqqX','XXqqtX','XXFFX','XXXX'],
    ['XKKKTKKKKKKKTKKX','KKKKTKKKKKKTKK','KKKKKKKKKKKXqX','XXqqtrqXX','XqqXqqX','XXX.XXX'],
    ['XKKKTKKKKKKKTKKX','KKKKTKKKKKKTKKK','KKKKKKKKKKKKK','XXqrqtqXX','XqqXqqX','XXX.XXX']
  ],
  郑异: [
    ['TKXOAFAOXKT','TXOOOAOOOXT','XFXOOOOOXFX','XXuuuuuXX','XuuXuuX','XXX.XXX'],
    ['TKXOAFX','TXOOOAX','XFXOOOX','XXuuuuX','XuuuX','XXXX'],
    ['TKXAAAOX','TXOOOOOOX','XXOOOOOXOX','XXuuuuuXX','XuuXuuX','XXX.XXX'],
    ['XAAAAAX','XOOOOOOOX','XOXOOOOOXOX','XXuuuuuXX','XuuXuuX','XXX.XXX']
  ],
  路云溪: [
    ['XAKKKXvOFOvXKKAX','XAKKKXvvvOvvvXKAX','XKKKvXAAAAAXvKKX','XKKKXXvvvvvXXKKX','KKKKTXvvvvvXTKK','XvvvvvX'],
    ['XKKKAKKKXvOFX','XKKKAKKKXvvOX','XKKKKKKvXAAAX','XKKKKKKXXvvvX','KKKKKKXvvvX','XvvvvX'],
    ['XKAKKKKKKKKKKAKX','XKAKKKKKKKKKKAKX','XKKKTKKKKKKKTKvX','XKKKTKKKKKKKTKKX','KKKTKKKKKKKTKK','XvvvvvX'],
    ['XAKKKKKKKKKKKKAX','XAKKKKKKKKKKKKAX','XKKTKKKKKKKKTKKX','XKKTKKKKKKKKTKKX','KKKTKKKKKKKTKK','XvvvvvX']
  ],
  乌潋紫: [
    ['XKKKSX3FFF3XSKKX','XKKKSX443F344XSKX','XKKKS454434454SKX','XKKKS4543x3454SKX','KKKS4543x3454SK','4543x3454'],
    ['XKKKKKKKKX3FF3X','XKKKKKKKKX4434X','XKKKKKKK454434X','XKKKKKKK4543x3X','KKKKKKK4543x3','45443x3'],
    ['XKKSKKKKKKKKKSKX','XKKSKKKKKKKKKSKX','XKKKSKKKKKKKKS4X','XKKKSKKKKKKK4S4X','KKKSKKKKKKK454','454444454'],
    ['XKKSKKKKKKKKKSKKX','XKKSKKKKKKKKKSKKX','XKKKSKKKKKKKSKKKX','XKKKSKKKKKKKSKKKX','KKKSKKKKKKKSKKK','454444454']
  ],
  黎雯: [
    ['X67667XK9+9KX7676X','X6766XKKK-KKKX676X','X6766KXKKKKKXK676X','X6766XXSSSSSXX676X','67667XSSXSSX7676','XXX.XXX'],
    ['X67666667XK9+X','X67666667XKK-X','X67666667KXKKX','X67666667XXSSX','67666667XSSX','....XXXX'],
    ['X67666666666766X','X67666666666766X','X6766666666676KX','X6766666666676SX','6766666666676','XXX.XXX'],
    ['X676666666666676X','X676666666666676X','X6766666666666676X','X6766666666666676X','6766666766666676','XXX.XXX']
  ],
  红鸾: [
    ['XKKKSXppFppXSKKX','XKKKX=pOpOp=XSKX','XKKS=X=pOp=X=SKX','XKKSXXpppppXXSKX','KKSSX=====XSSKK','X=====X'],
    ['XKKKKKKKXpFpX','XKKKKKKKX=pOX','XKKKKKK=XpOpX','XKKKKKKXXpppX','KKKKKKX===X','X====X'],
    ['XKKSKKKKKKKKSKX','XKKKSKKKKKKSKKX','XKKKSKKKKKKSK=X','XKKKSKKKKKKSpKX','KKKSKKKKKKSKK','X=====X'],
    ['XKKSKKKKKKKSKKX','XKKSKKKKKKKSKKX','XKKKSKKKKKSKKKX','XKKKSKKKKKSKKKX','KKKSKKKKKSKKK','X=====X']
  ],
  林茹: [
    ['XKKKKXuuOuuXKKX','XKKKXuuuOuuuXKKX','KKKuXuuOuuXuKK','KKXX?????XXK','X??X??X','XXX.XXX'],
    ['XKKKKKKKXuuOX','XKKKKKKKXuuuX','KKKKKKKuXuuX','KKKKKKXX??X','X???X','XXXX'],
    ['XKKKSKKKKKKSKKKX','XKKKSKKKKKKSKKKX','KKKSKKKKKKSKuX','KKKSKKKKKKSK','X??X??X','XXX.XXX'],
    ['XKKKSKKKKKKKSKKKX','XKKKSKKKKKKKSKKKX','KKKSKKKKKKKSKKK','KKSKKKKKKKSKK','X??X??X','XXX.XXX']
  ],
  琴姬: [
    ['X###@XO&F&OX@##X','X###XOOO&OOOX##X','X###OX&&&&&XO##X','X###XXOOOOOXX##X','###@XOOOOOX@##','XOOOOOX'],
    ['X#######XO&FX','X#######XOO&X','X#######OX&&X','X#######XXOOX','#######XOOX','XOOOOX'],
    ['X##@########@#X','X###@######@##X','X###@######@#OX','X###@######@##X','###@######@##','XOOOOOX'],
    ['X##@#######@##X','X##@#######@##X','X###@#####@###X','X###@#####@###X','###@#####@###','XOOOOOX']
  ],
  迦耶: [
    ['XDFFFDX','XDD~~~DDX','XDXD~~~DXDX','XXDi~iDXX','XDi~iDX','Xii~iiX'],
    ['XDFFDX','XDD~~X','XDXD~X','XDDi~X','XDi~X','Xii~X'],
    ['XDDDDDX','XDDiiiDDX','XDXDiiiDX','XXDiiiDX','XDiiiDX','XiiiiiX'],
    ['XDDDDDX','XDDiiiDDX','XDXDiiiDXDX','XXDiiiDXX','XDiiiDX','XiiiiiX']
  ]
}
// 王一菲的帽檐、下颌和背部骨架连成一体。按右前、右侧、右后、正背绘制原画第 1 到 26 行。
const dinosaurTurns = [
  [
    '..............(((((',
    '............((]]]]]((',
    '..........((]][[[[[]]((',
    '.........(]][[[[[[[[[]](',
    '........(][[[[O{[[[[[[O{(',
    '.......(][[[[{{[[[]]][{{[(',
    '.......([[)[[{{[[]]]]][{[[(',
    '......([[)[[}}[[]{]]]{][}[[(',
    '......([[)[[[[[]]]]]]]]]]][(',
    '......()[)))OO)OO))))))OO)O(',
    '.......Xg)[gOOgggggOOgOOggX',
    '.......XgggggggggggggggggX',
    '.......XgssgggggggFFgggsgX',
    '.......XggggggggFgFFFgFggX',
    '.......XgggggggFFFFFFFFgX',
    '.......XgggggggXXXFFFXXgX',
    '......XggggggggFSSFFFSSgX',
    '......XggggggggPHHFFFHHgX',
    '......XggggggggBBPFFFPBgX',
    '.......Xgggggg[XXXFFFXX[X',
    '.......Xggg)))[O[))))[O[X',
    '........Xggg)[[[[[[[[[[)X',
    '........XggggX)))))))XggX',
    '........XggggFXxxxwXFgggX',
    '.........Xggg#XXwwKXX#gX',
    '.............XXX.XXX'
  ],
  [
    '.............(((((',
    '...........((]]]]]((',
    '.........((]][[[[[]]((',
    '........(]][[[[[[[[[]](',
    '.......(][[[))[[[[O{[[((',
    '......(][[)[[[[[[{{[[]]((',
    '......([[[)[[)[[[{{[[]]]](',
    '......([[[)[[)[[[}}[[]]]{](',
    '......()[[)[[)[[[[[]]]]]]]](',
    '......()[[[))))OO)OO))OO)OO(',
    '.......()[[)XgggOOggggOOgOO',
    '.......()[)XggggggggggggX',
    '.......()[)XgssggggggFFgX',
    '.......()[)XggggggggFgFFX',
    '.......()[)XgggggggFFFFFX',
    '.......()[)XgggggggXXXFX',
    '.......()[)XgggggggFSSFX',
    '......()[[)XgggggggPHHFX',
    '......()[[)XgggggggBBPFX',
    '......()[[)Xggggg[XXXF(',
    '......()[)[)Xggg))[O[)[O(',
    '......()[)[[)Xggg)[[[[[)(',
    '......()[)[)XgggX))))X',
    '......()[)[)XgggXxwFX',
    '.......()[)XXgg#XwwX',
    '...............XXXX'
  ],
  [
    '.............(((((',
    '...........((]]]]]((',
    '.........((]][[[[[]]((',
    '........(]][[[[[[[[[]](',
    '.......(][[[[))[[[[[[[[(',
    '......(][[[[[][[[[[[[[[(',
    '......([[[[[[][[[[[)[[[(',
    '......([[[[[[][[[[[)[[[(',
    '......([[[))[[]))[[)[[[(',
    '......())[[[[][[[))))))(',
    '.......Xgg)[[[][[)gggggX',
    '.......Xg)[[[][[[)gggggX',
    '.......Xgg))[]))ggggssgX',
    '.......Xggg[]ggggggggggX',
    '.......Xg))[]))ggggggggX',
    '.......X)[[[][[)gggggggX',
    '......X)[[[][[)gggggggggX',
    '......Xg))[]))ggggggggggX',
    '......Xggg[]ggggggggggggX',
    '......Xg))[]))gggggggggX',
    '......X)[[[][[)gggggggX',
    '.......X))[]))ggggggggX',
    '.......Xgg[]ggggggggggX',
    '.......X))[]))ggggggggX',
    '........X)[[][[)gggg##X',
    '.............XXX.XXX'
  ],
  [
    '..............(((((..............',
    '............((]]]]]((............',
    '..........((]][[[[[]]((..........',
    '.........(]][[[[][[[[]](.........',
    '........(][[[[[[][[[[[[](........',
    '.......(][[[[[[[][[[[[[[](.......',
    '.......([[[))[[[][[[))[[[(.......',
    '......([[)[[[[[[][[[[[[)[[(......',
    '......([[)[[))[[[[[))[[)[[(......',
    '......()))))[[[[][[[[)))))(......',
    '.......Xgggg)[[[][[[)ggggX.......',
    '.......Xggggg))[][))gggggX.......',
    '.......Xgssgggg(](ggggssgX.......',
    '.......Xggggg))[][))gggggX.......',
    '.......Xgggg)[[[][[[)ggggX.......',
    '.......Xggg)[[)(]()[[)gggX.......',
    '......Xgggg))gg(](gg))ggggX......',
    '......Xgggggg))[][))ggggggX......',
    '......Xggggg)[[[][[[)gggggX......',
    '.......Xggg)[[)(]()[[)gggX.......',
    '.......Xgggg))g(](g))ggggX.......',
    '........Xgggg))[][))ggggX........',
    '.......Xgggg)[[[][[[)ggggX.......',
    '.......Xggg)[[)(]()[[)gggX.......',
    '........Xggg))g(](g))gggX........',
    '.............XXX.XXX.............'
  ]
]
function turn(rows, actor, angle) {
  const view = Math.min(angle, 6-angle)
  if (actor.name==='王一菲') {
    dinosaurTurns[view].forEach((line,i)=>{
      assert(line.length<=lib.width)
      const row=[...line.padEnd(lib.width,'.')]
      rows[i+1]=angle>3 ? row.reverse() : row
    })
    return
  }
  const white = actor.name === '姒婴'
  if (view===1 || view===2) {
    for(let y=0;y<8;y++) rows[y] = rows[y].slice(1).concat('.')
    if (white && view===1) {
      const crown = ['C','C.C','CC.C.CC','ACCCA','ACCWCWCCA','AWCWCWCWCWA','AWWWCWCWWWA']
      crown.forEach((line,i)=>{rows[i+1]=centered(line, i<4 ? 1 : 0)})
    }
  }
  const heads = {姒婴:whiteHead,韩雪:brownHead,阮苏:longHead,知鹤:longHead,林兮:braidHead,
    肖宝丽:longHead,柳如烟:longHead,路云溪:longHead,乌潋紫:longHead,
    黎雯:longHead,红鸾:longHead,林茹:longHead,琴姬:longHead}
  const head = (heads[actor.name] || darkHead)[view]
  const shadow = actor.eyes[0][5]
  const studs={阮苏:'a',黎雯:'1'}
  const pendants={知鹤:'d',红鸾:'!',琴姬:'O'}
  const hair=actor.name==='黎雯' ? '6' : actor.name==='琴姬' ? '#' : 'K'
  head.forEach((line,i)=>{
    const stud=i===8 && angle<2 && studs[actor.name]
    const jewel=stud || pendants[actor.name] || actor.gem || 'K'
    const pixels=line.replace(/g/g,jewel).replace(/s/g,shadow).replace(/K/g,hair)
      .replace(/H/g,white ? 'H' : actor.eyes[0][9])
    rows[11+i] = centered(pixels, view===0 && i>=5 ? 1 : 0)
  })
  coats[actor.name][view].forEach((line,i)=>{
    rows[21+i] = centered(line, white && view===1 ? -1 : 0)
  })
  if (actor.name==='乌潋紫') {
    // 额扣随头部转向，背面只露编带。
    const band=[
      ['X0KKKKKK111K2X','X02y202y101y20X','XKK020z2121020KKX'],
      ['X0KKKKKKKK11X','X02y202y202101X','XKK020z2020210KKX'],
      ['X0KKKKKKKKK2X','X02y2020y202y0X','XKK020z2020220KKX'],
      ['X0KKKKKKKKK2X','X02y2020202y20X','XKK020z2020z020KKX']
    ]
    band[view].forEach((line,i)=>{rows[7+i]=centered(line)})
  }
  if (actor.name==='红鸾' && view<2) {
    const x=view ? 20 : 15
    rows[13].splice(x,5,...'SKFKF')
    rows[14].splice(x,5,...'FKFKF')
  }
  if (actor.name==='迦耶') {
    // 金色垂饰向下延伸到头部模板内。侧面只保留近侧的一束。
    if (view===1 || view===2) {
      rows[7].fill('.',22)
      for(let y=8;y<=10;y++) rows[y].fill('.',25)
    }
    for(let y=11;y<=13;y++) {
      rows[y][6]='*'
      if(view===0 || view===3) rows[y][26]='*'
    }
  }
  if (actor.name==='卿瑶') {
    // 两侧低髻和坠绳，侧面只露近侧。
    for (const x of [[9,23],[14],[9,23],[9,23]][view]) {
      const knot=['TTKKT','XKKTKX','XKKTKX','XKKKX','XXXXX','..X..']
      knot.forEach((line,i)=>rows[15+i].splice(x-2,line.length,...line))
    }
  }
  if (actor.name==='路云溪') {
    for (const x of [[9,23],[14],[10,22],[9,23]][view]) {
      for(let y=14;y<=20;y++) rows[y][y===14 ? x+Math.sign(x-16) : x]='A'
    }
  }
  if (angle>3) rows.forEach(row=>row.reverse())
  // 知鹤的长流苏只在一侧，侧身时藏在发髻后，背面移到另一侧。
  if (actor.name==='知鹤') {
    if (angle===1 || angle===2) {
      for (let y=3;y<=7;y++) for (let x=21;x<=23;x++) {
        if ('de'.includes(rows[y][x])) rows[y][x]='.'
      }
    }
    if (angle===3 || angle===6) for (let y=2;y<=7;y++) rows[y].reverse()
  }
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
    if (name==='王一菲') {
      // 只抬起帽顶和牙齿，帽檐下露出一行头发。回落时帽子先贴回头顶。
      if (index!==8) {
        for (let y=0;y<=11;y++) rows[y]=[...original[y+1]]
      }
    } else if (name==='知鹤') {
      // 冠饰的固定端不动，银色流苏从末端向外偏移。
      for (const y of [6,7]) {
        assert.equal(rows[y][24],'d')
        rows[y][24]='.'
        rows[y][25]='d'
      }
      rows[5][25]='d'
    } else
    for(const side of [-1,1]) {
      if (gem) {
        const x = 16 + 6*side
        assert.equal(rows[20][x],gem)
        assert.equal(rows[20][x+side],'.')
        rows[20][x] = '.'
        rows[20][x+side] = gem
      } else if (name==='阮苏' || name==='黎雯') {
        const end=name==='黎雯' ? 25 : 24
        for (let y=end-2;y<=end;y++) {
          const start=16+side*5
          for(let i=5;i>0;i--) rows[y][start+i*side]=rows[y][start+(i-1)*side]
          rows[y][start]=name==='黎雯' ? '6' : 'K'
        }
      } else if (name==='林兮') {
        // 将整束辫梢移出去一格。红缎、轮廓和内侧的空格一起移动。
        for (let y=17;y<=19;y++) {
          for (let i=12;i>=9;i--) rows[y][16+side*i]=rows[y][16+side*(i-1)]
          rows[y][16+side*8]='.'
        }
      } else if (name==='卿瑶' || name==='郑异') {
        const cord=name==='卿瑶'
        const x=16+side*(cord ? 7 : 5)
        for(const y of cord ? [24,25] : [21,22]) {
          rows[y][x+side]=rows[y][x]
          rows[y][x]='.'
        }
      } else if (['肖宝丽','柳如烟','林茹','乌潋紫'].includes(name)) {
        const end=name==='乌潋紫' ? 25 : name==='柳如烟' ? 23 : 24
        for (let y=end-1;y<=end;y++) {
          const edge=rows[y].findIndex(key=>key!=='.')
          for(let i=16-edge;i>=5;i--) rows[y][16+side*(i+1)]=rows[y][16+side*i]
          rows[y][16+side*5]='K'
        }
      } else if (name==='红鸾' || name==='琴姬') {
        const x=16+side*6
        rows[20][x+side]=rows[20][x]
        rows[20][x]=name==='红鸾' ? 'K' : '#'
      } else if (name==='迦耶') {
        const x=16+side*10
        for (const y of [12,13]) {
          rows[y][x]='.'
          rows[y][x+side]='*'
        }
      } else if (name==='路云溪') {
        for (let y=20;y<=22;y++) {
          rows[y][16+side*7]='K'
          rows[y][16+side*8]='A'
        }
      } else if (name === '韩雪') {
        // 耳饰留在耳侧，只外扬衣袖两侧的发梢，保留内层阴影和手指。
        for(let y=23;y<=25;y++) {
          const x = 16 + side*(y===25 ? 6 : 7)
          assert.equal(rows[y][x+side],'.')
          rows[y][x+side] = rows[y][x]
          rows[y][x] = y===25 ? 'I' : 'E'
        }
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
function portraits() {
  const stills=lib.characters.map(({name,rows})=>{
    assert.equal(rows.length,lib.height)
    return [name,draw(lib.width,lib.height,()=>rows.forEach((line,y)=>{
      assert.equal(line.length,lib.width)
      Array.from(line).forEach((key,x)=>{
        if (key==='.') return
        assert.match(lib.palette[key],/^#[0-9a-f]{6}$/i)
        dot(x,y,parseInt(lib.palette[key].slice(1),16))
      })
    }))]
  })
  const strip=draw(lib.width*stills.length,lib.height,()=>{
    stills.forEach(([,img],i)=>put(img,i*lib.width,0))
  })
  return [...stills,['strip',strip]]
}
if (require.main === module) {
  // 首批原画的 PNG 带有独立色彩信息，保留原始文件。新增人物由矩阵生成。
  for(const [name,img] of portraits()) {
    const file=path.join(output,'characters',name+'.png')
    if (!['姒婴','霍染','穗禾','韩雪'].includes(name) || !fs.existsSync(file)) fs.writeFileSync(file,png(img))
  }
  for(const [id,img] of images()) {
    const file = path.join(output,id+'.png')
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file,png(img))
    console.log(id,img.w,img.h)
  }
}
module.exports = {images,cast,poses,pose,portraits}
