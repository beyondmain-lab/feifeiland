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
  {name:'王一菲', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:24, walkStart:24},
  {name:'幽璃', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:25},
  {name:'杨心遥', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:24},
  {name:'萧情', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:24},
  {name:'连清', eyes:['XXX/Fκκ/Pθθ','XXX/κκF/θθP'], lash:'X', seam:24},
  {name:'陆筱杉', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:24},
  {name:'徐小慧', eyes:['XXX/FSS/PHH','XXX/SSF/HHP'], lash:'X', seam:24},
  {name:'朝颜', eyes:['www/Fσσ/Pοο','www/σσF/οοP'], lash:'w', seam:24},
  {name:'龙芷', eyes:['XXX/FXX/PHH','XXX/XXF/HHP'], lash:'X', seam:24}
]
const poses = ['原画','半闭','闭眼','呼吸','饰品','蓄力','离地','最高点','回落','着地',
  '左步','左换步','右步','右换步','右前','右侧','右后','背面','左后','左侧','左前']
const frameWidth = 33, frameHeight = 44, foot = 37

// 步态的下摆与袖口默认从原画第 22 行开始替换。每组按接地、换步排列。
const stride = {
  幽璃: [
    ['XKSXαKαKαKαXSKX','XKSαKKαααKKααSKX','XKSαKKβββKKαSKX','KSαKKKKKKKαSK','αKKKKKKKKα'],
    ['XKSXαKαKαKαXSKX','XKSαKKαααKKαSKX','XKSαKKβββKKαSKX','KSαKKKKKKKαSK','αKKKKKKα']
  ],
  杨心遥: [
    ['XγγδδδγγX','XγXγδγδγXγγX','XXγγγγγXX','XFFXXFFX','XXX..XX'],
    ['XγγδδδγγX','XγXγδγδγXγX','XXγγγγγXX','XXFFXFX','..XXX.X']
  ],
  萧情: [
    ['XKSXεεζOζεεXSKX','XKSεηεεζεεηεεSKX','XKSεηεεεεεηεSKX','KSεηεεεεεηεSK','εηεεεεεεηε'],
    ['XKSXεεζOζεεXSKX','XKSεηεεζεεηεSKX','XKSεηεεεεεηεSKX','KSεηεεεεεηεSK','εηεεεεηε']
  ],
  连清: [
    ['XικιιXFγγKKKFXιικιX','XικιFXγKKKKXFFικιX','XικιXKKKγγγγXικιX','ικικXFFXXFFXκικι','XXX..XX'],
    ['XικιιXFγγKKKFXιικιX','XικιFXγKKKKXFικιX','XικιXKKKγγγγXικιX','ικικXXFFXFXκικι','..XXX.X']
  ],
  陆筱杉: [
    ['XOOOμOOOX','XKXOOOOOXKKX','XXKKKKKXX','XKKXXKKX','XXX..XX'],
    ['XOOOμOOOX','XKXOOOOOXKX','XXKKKKKXX','XXKKXKX','..XXX.X']
  ],
  徐小慧: [
    ['XνKνOνKνX','XKXνKOKνXKKX','XXξξξξξXX','XξξXXξξX','XXX..XX'],
    ['XνKνOνKνX','XKXνKOKνXKX','XXξξξξξXX','XXξξXξX','..XXX.X']
  ],
  朝颜: [
    ['wχχυφωχχw','wFwυωψψφwFFw','wwυυυυυww','wFFwwFFw','www..ww'],
    ['wχχυφωχχw','wFwυωψψφwFw','wwυυυυυww','wwFFwFw','..www.w']
  ],
  龙芷: [
    ['XZZZZZZZX','XZX_____XZZX','XXZZZZZXX','XZZZZZX','XZZZZZZX'],
    ['XZZZZZZZX','XZX_____XZX','XXZZZZZXX','XZZZZZX','XZZZZX']
  ],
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
    ['Xgg#FXxxwxxXFF#gggX','Xgg#XXwwKKwwXX##gX','XXX..XX'],
    ['Xggg#FXxxwxxXF#gggX','Xg##XXwwKwwXX##gX','..XXX.X']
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
  // 王一菲的帽领随头部平移，只替换第 24 行起的袖口和脚步。
  const start = actor.walkStart || 22
  if (!passing) for (let y=0;y<start;y++) {
    const line = rows[y].join('')
    rows[y] = [...(side < 0 ? line.slice(1)+'.' : '.'+line.slice(0,-1))]
  }
  // 下摆滞后于重心，袖口反向摆动。换步时露出另一侧衣角。
  step.forEach((line,i)=>{
    const hanging = actor.name==='林兮' || actor.name==='卿瑶'
    const offset = hanging && i<4 ? 1-passing : (passing ? [0,-1,0,0,1] : [1,0,0,1,1])[start+i-22]
    rows[start+i] = centered(line,-offset)
    if (side > 0) rows[start+i].reverse()
  })
  // 侧辫随重心平移，不随左右脚互换。贴近手臂时，袖口画在辫子前面。
  if (actor.name==='徐小慧' || actor.name==='龙芷') {
    const braid = actor.name==='徐小慧' ? ['XK','XKK','.X','..X'] : ['.XK','XKK','.XK','.X','..X']
    const dx=passing ? 0 : side
    braid.forEach((line,i)=>{
      const y=22+i
      for (const [j,key] of [...line].entries()) {
        if (rows[y][8+j+dx]==='.') rows[y][8+j+dx]=key
      }
      const tip=23-i%2+dx
      if (actor.name==='龙芷' && i<4 && rows[y][tip]==='.') rows[y][tip]='K'
    })
  }
  // 单侧花纹和衣襟始终在穿着者同侧，不随步态翻转。
  const fabric = {霍染:'LG',柳如烟:'qrt',连清:'γK',朝颜:'χφυωψ'}[actor.name]
  if (fabric && side > 0) {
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
  幽璃: [
    ['XKSSXαKKKαXSSKX','XKSSXαKαKαKαXSK','XKSαKKKαααKKαSK','XKSαKKKβββKKαSK','KSαKKKKKKKαSK','KKKKKKKKK'],
    ['XKKKKKKKSXαKKX','XKKKKKKKSXαKαX','XKKKKKKKSαKKαX','XKKKKKKKSαKKβX','KKKKKKKSαKKX','KKKKKKK'],
    ['XKKSKKKKKKKKSKX','XKKKSKKKKKKKSKX','XKKKSKKKKKKKSαX','XKKKSKKKKKKKSαX','KKKSKKKKKKSα','KKKKKKKKK'],
    ['XKSKKKKKKKKKSKX','XKSKKKKKKKKKSKX','XKKSKKKKKKKSKKX','XKKSKKKKKKKSKKX','KKSKKKKKKKSKK','KKKKKKKKK']
  ],
  杨心遥: [
    ['X.XγγFγγX','XγγγδδδγX','XγXγγδγδXγX','XXγγγγγXX','XγγXγγX','XXX.XXX'],
    ['X.XγFγX','XγγγδX','XγXγδX','XXγγγX','XγγγX','XXXX'],
    ['XXKKKKXXX','XγγγγγγγX','XγXγγγγγX','XXγγγγγXX','XγγXγγX','XXX.XXX'],
    ['X.XKKKKKX.X','XγγγγγγγX','XγXγγγγγXγX','XXγγγγγXX','XγγXγγX','XXX.XXX']
  ],
  萧情: [
    ['XKSSXXζOFOζXSKX','XKSSXεεζOζεεXSK','XKSεηεεεζεεηεSK','XKSεηεεεεεεηεSK','KSεηεεεεεηεSK','εηεεεεεηε'],
    ['XKKKKKKKSXζOF','XKKKKKKKSXεζO','XKKKKKKKSεηεζ','XKKKKKKKSεηεε','KKKKKKKSεηε','εηεεεεε'],
    ['XKKSKKKKKKKKSKX','XKKKSKKKKKKKSKX','XKKKSKKKKKKKSεX','XKKKSKKKKKKKSεX','KKKSKKKKKKSε','εηεεεεεηε'],
    ['XKSKKKKKKKKKSKX','XKSKKKKKKKKKSKX','XKKSKKKKKKKSKKX','XKKSKKKKKKKSKKX','KKSKKKKKKKSKK','εηεεεεεηε']
  ],
  连清: [
    ['XικιικXFFFFXκιιX','XικιιXFγγKKKFXιιX','XικιFXγKKKKXFιιX','XικιXKKKγγγXκιX','ικικXγγXγγXκι','XXX.XXX'],
    ['XιικιιιιικXFFX','XιικιιιιικXγKX','XιικιιιιικFXKX','XιικιιιιικXγX','ιικιιιικXγγX','XXXX'],
    ['XιικιιιιιιιικιιX','XιιικιιιιιικιιιX','XιιικιιιιιικιιX','XιικιιιιιικιιX','ιικιιιιιικιι','XXX.XXX'],
    ['XιικιιιιιιιιικιιX','XιιικιιιιιιικιιιX','XιιικιιιιιιικιιιX','XιικιιιιιιιιικιιX','ικιιιιιιιιιικι','XXX.XXX']
  ],
  陆筱杉: [
    ['XOOOλOX','XOOOOμOOX','XKXOOOOOXKX','XXKKKKKXX','XKKXKKX','XXX.XXX'],
    ['XOOOλX','XOOOμX','XKXOOX','XXKKKX','XKKKX','XXXX'],
    ['XKOOOOKX','XOOOOOOOX','XKXOOOOOX','XXKKKKKXX','XKKXKKX','XXX.XXX'],
    ['XKKKKKX','XOOOOOOOX','XKXOOOOOXKX','XXKKKKKXX','XKKXKKX','XXX.XXX']
  ],
  徐小慧: [
    ['XννOOνX','XνKννOνKX','XKXνKνOKXKX','XXξξξξξXX','XξξXξξX','XXX.XXX'],
    ['XννOOX','XKνKνX','XKXνKO','XXξξξX','XξξξX','XXXX'],
    ['XKνKνKX','XνKνKνKνX','XKXKνKνKX','XXξξξξξXX','XξξXξξX','XXX.XXX'],
    ['XKνKνKX','XνKνKνKνX','XKXKνKνKXKX','XXξξξξξXX','XξξXξξX','XXX.XXX']
  ],
  朝颜: [
    ['wφχχυψw','wχχχυφωχw','wFwυωψψφwFw','wwυυυυυww','wυυwυυw','www.www'],
    ['wφχυχw','wχχχυw','wFwυωw','wwυυυw','wυυυw','wwww'],
    ['wππππχw','wχχχχχχχw','wχwυυυυυw','wwυυυυυww','wυυwυυw','www.www'],
    ['wπππππw','wχχχχχχχw','wχwυυυυυwχw','wwυυυυυww','wυυwυυw','www.www']
  ],
  龙芷: [
    ['XZZZFZX','XZZZZZZZX','XZX_____XZX','XXZZZZZXX','XZZZZZX','XZZZZZX'],
    ['XZZFZX','XZZZZX','XZX__X','XXZZZX','XZZZX','XZZZX'],
    ['XKKKKZX','XZZZZZZZX','XZX_____X','XXZZZZZXX','XZZZZZX','XZZZZZX'],
    ['XKKKKKX','XZZZZZZZX','XZX_____XZX','XXZZZZZXX','XZZZZZX','XZZZZZX']
  ],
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
// 恐龙帽只在上沿露齿。转向时中央背棘随视角偏移，背面接回骨架。
const dinosaurTurns = [
  [
    '...............<',
    '..............<;<',
    '.............<;;;<',
    '..........<<<;^^^;<<<<',
    '.........<;;;;^^^;;;;;<<',
    '.......<<;;;:::::::::;;<<',
    '......<<;;::::::::::::;;<<',
    '......<;;:::::::::::::::;<',
    '.....<;::::::::::::::::::;<',
    '.....<;::::::::::::::::::;;<',
    '.....<^:::::;;;;;;;;;;;;;;:^<',
    '.....<^:>^OO^^OO>>>>>OO^OO^><',
    '.....<^::>XOOggOgggggOggOOX^<',
    '.....<:::^XssgggggFFgggsgX^<',
    '.....<:::^XgggggFgFFFgFggX^<',
    '.....<:::^XggggFFFFFFFFgX^<',
    '.....<:::^XggggXXXFFFXXgX^<',
    '.....<:::^XggggFSSFFFSSgX^<',
    '.....<^^:>XggggPHHFFFHHgX^<',
    '......<^:^XggggBBPFFFPBgX^<',
    '......<^::^XgggFFFFFFFFgg^<',
    '.......<:::^XgggFFFFFggX^:<',
    '........X<:^Xgg>^^^^^>gX^<X',
    '........Xgg<<::::;;;::<<gX',
    '........XggggFXxxxwXFgggX',
    '.........Xggg#XXwwKXX#gX',
    '.............XXX.XXX'
  ],
  [
    '..............<',
    '.............<;<',
    '............<;;;<',
    '.........<<<;^^^;<<<<',
    '.......<<;;;;^^^;;;;;<<',
    '......<;;;::::::::::;;;<',
    '.....<<;;::::::::::::;;<<',
    '.....<;;::::::::::::::::;<',
    '.....<;::::::::::::::::::;<',
    '.....<;::::::::::::::::::;;<',
    '.....<^::::::::;;;;;;;;;;;;;<',
    '.....<^:::::^>^OO^^OO>>OO^OO<',
    '.....<^:::::^XgOOggOgggOggOO',
    '.....<^:::::^XggssgggFFgX',
    '.....<^:::::^XggggggFgFFX',
    '.....<^:::::^XgggggFFFFFX',
    '.....<^:::::^XgggggXXXFX',
    '.....<^:::::^XgggggFSSFX',
    '.....<^^::::^XgggggPHHFX',
    '.....<^:^:::^XgggggBBPFX',
    '.....<^::^::^XgggggFFFFX',
    '.....<^:^:^:^XggggggFFX',
    '.....<^:^::^XgggX>^^^>X',
    '......<^:^:^XgggX<:;;:<',
    '......<^:^:^XgggXxwFX',
    '.......<^:^XXgg#XwwX',
    '...............XXXX'
  ],
  [
    '...............<',
    '..............<;<',
    '.............<;;;<',
    '..........<<<;^^^;<<<<',
    '.........<;;;;^^^;;;;;<<',
    '.......<<;;;:::::::::;;<<',
    '......<<;;:::::;::::::;;<<',
    '.....<^<:::::::;;::::::::<',
    '.....<;::::::^:;:^:::::::<',
    '.....<:::::^:::;:::^:::::<',
    '.....<^:::^::^:;:^::^:::^<',
    '.....<^::::^^:^;^:^^::::^<',
    '.....<^::::::^:;:^::::::^<',
    '.....<^::::^:::;:::^::::^<',
    '.....<^:::^::^:;:^::^:::^<',
    '.....<^::::^^:<;<:^^::::^<',
    '.....<^:::::^:;:^:::::::^<',
    '.....<^:::^:::;:::^:::::^<',
    '.....<^::^::^:;:^::^::::^<',
    '......<^::^^:<;<:^^::::^<',
    '......<^^::^:;:^::::::^<',
    '.......Xg^::;:::^gggggX',
    '.......X^^:;^^ggggggggX',
    '.......Xgg:;ggggggggggX',
    '.......X^^:;^^gggggggX',
    '........X^::;::^ggg#X',
    '.............XXX.XXX'
  ],
  [
    '................<',
    '...............<;<',
    '..............<;;;<',
    '...........<<<;^^^;<<<',
    '.........<<;;;;^^^;;;;<<',
    '.......<<;;;:::::::::;;;<<',
    '......<;::::::::;::::::::;<',
    '.....<;:::::::^:;:^:::::::;<',
    '.....<::::::^:::;:::^::::::<',
    '.....<:::::^::^:;:^::^:::::<',
    '.....<^:::::^^:<;<:^^:::::^<',
    '.....<^:::::^:::;:::^:::::^<',
    '.....<^::::::^^:;:^^::::::^<',
    '.....<^::^^::::<;<::::^^::^<',
    '.....<^::::::^^:;:^^::::::^<',
    '.....<^:::::^:::;:::^:::::^<',
    '.....<^::::^::^<;<^::^::::^<',
    '.....<^::::^^::<;<::^^::::^<',
    '.....<^::::::^^:;:^^::::::^<',
    '.....<^:::::^:::;:::^:::::^<',
    '......<^:::^::^<;<^::^:::^<',
    '.......Xgggg^^g<;<g^^ggggX',
    '........Xgggg^^:;:^^ggggX',
    '.......Xgggg^:::;:::^ggggX',
    '.......Xggg^::^<;<^::^gggX',
    '........Xggg^^g<;<g^^gggX',
    '.............XXX.XXX'
  ]
]
function turn(rows, actor, angle) {
  const view = Math.min(angle, 6-angle)
  if (actor.name==='王一菲') {
    dinosaurTurns[view].forEach((line,i)=>{
      assert(line.length<=lib.width)
      const row=[...line.padEnd(lib.width,'.')]
      rows[i]=angle>3 ? row.reverse() : row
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
    黎雯:longHead,红鸾:longHead,林茹:longHead,琴姬:longHead,
    幽璃:longHead,萧情:longHead,连清:longHead}
  const head = (heads[actor.name] || darkHead)[view]
  const shadow = actor.eyes[0][5]
  const studs={阮苏:'a',黎雯:'1'}
  const pendants={知鹤:'d',红鸾:'!',琴姬:'O'}
  const hair=({黎雯:'6',琴姬:'#',连清:'ι',朝颜:'π'})[actor.name] || 'K'
  const short=['杨心遥','陆筱杉','徐小慧','朝颜','龙芷'].includes(actor.name)
  head.forEach((line,i)=>{
    const stud=i===8 && angle<2 && studs[actor.name]
    const jewel=stud || pendants[actor.name] || actor.gem || 'K'
    if (short && i>=8) line=[
      ['XKXXBBPFFFPBBX','XXXFFFXX'],
      ['XKKKKKXXXKBBPFF','XXXXXXXFF'],
      ['XKKKKKKKKKXXX','XXXXXXXXX'],
      ['XKKKKKKKKKKKX','XXXXXXXXX']
    ][view][i-8]
    let pixels=line.replace(/g/g,jewel).replace(/s/g,shadow).replace(/K/g,hair)
      .replace(/H/g,white ? 'H' : actor.eyes[0][9])
    if (actor.name==='朝颜') {
      pixels=pixels.replace(/B/g,'τ').replace(/X/g,'ο')
      if (i===5 && view<2) pixels=pixels.replace(/οοοFFFοο/,'wwwFFFww').replace(/οοοFο$/,'wwwFο')
      if (i!==6 || view>=2) pixels=pixels.replace(/σ/g,'ο')
    }
    rows[11+i] = centered(pixels, view===0 && i>=5 ? 1 : 0)
  })
  coats[actor.name][view].forEach((line,i)=>{
    rows[21+i] = centered(line, white && view===1 ? -1 : 0)
  })
  if (actor.name==='幽璃') {
    // 发髻外侧的金环顺着鬓发垂下，侧面只露出近侧一环。
    rows[10]=centered(['αXKKKKKKKKKKKKKKKXα','XKαKKKKKKKKKKKKKX','XαKKKKKKKKKKKKKαX','αXKKKKKKKKKKKKKKKXα'][view])
    for (const [x,side] of [[[6,1],[26,-1]],[[10,1]],[[9,1],[23,-1]],[[6,1],[26,-1]]][view]) {
      const rim=['.αX','XαS','XKα','XKSα','XKSα','.XKα','.XKα','...α','...α','...α']
      rim.forEach((line,i)=>{
        for (let j=0;j<line.length;j++) {
          if(line[j]!=='.') rows[11+i][x+(j-1)*side]=line[j]
        }
      })
    }
  }
  if (actor.name==='陆筱杉' && view<2) {
    rows[13]=centered(view ? 'XKKKKKKKKKKKKFFKKX' : 'XKKKKKKKKKFFKKKKKKX')
    rows[14]=centered(view ? 'XKKKKKKKKKKFFFFKKX' : 'XKKKKKKKKFFFFKKKKKX')
  }
  if (actor.name==='朝颜') {
    for (const x of [[10,24],[13],[10,22],[9,23]][view]) {
      rows[19][x]='ο'
      rows[20][x]='ο'
      rows[21][x+Math.sign(16-x)]='ο'
    }
  }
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
  // 披到一侧的粗辫从近侧移向背面，转到远侧时被头发遮住。
  if (actor.name==='徐小慧' || actor.name==='龙芷') {
    const dragon=actor.name==='龙芷'
    const x=[8,11,17,21,22,null,null][angle]
    if (x!==null) {
      const braid=dragon ? ['.XK','XKK','.XK','XK','XKK','.XK','.X','..X'] : ['.XK','XKK','.XK','XK','XKK','.X','..X']
      const dir=angle<3 ? 1 : -1
      braid.forEach((line,i)=>{
        for(let j=0;j<line.length;j++) if(line[j]!=='.') rows[19+i][x+dir*j]=line[j]
      })
    }
    const lock=[23,null,null,10,15,12,9][angle]
    if (dragon && lock!==null) for(let y=19;y<=25;y++) rows[y][lock-(y+1)%2]='K'
  }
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

function poseRows(actor, index) {
  const {name, eyes, lash, gem} = actor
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
  if ((index === 4 || airborne) && name!=='王一菲') {
    if (name==='知鹤') {
      // 冠饰的固定端不动，银色流苏从末端向外偏移。
      for (const y of [6,7]) {
        assert.equal(rows[y][24],'d')
        rows[y][24]='.'
        rows[y][25]='d'
      }
      rows[5][25]='d'
    } else
    for(const side of [-1,1]) {
      if (name==='幽璃') {
        for (const y of [18,19,20]) {
          rows[y][16+8*side]='.'
          rows[y][16+9*side]='α'
        }
      } else if (name==='杨心遥' || name==='朝颜') {
        const x=16+side*(name==='杨心遥' ? 5 : 6)
        rows[21][x+side]=rows[21][x]
        rows[21][x]='.'
      } else if (name==='陆筱杉') {
        // 短发向外翻，耳朵和脸颊留在原位。
        rows[18][16+side*8]='X'
        rows[18][16+side*7]='K'
        rows[19][16+side*7]='X'
        rows[19][16+side*6]='K'
      } else if (name==='萧情' || name==='连清') {
        for (const y of [24,25]) {
          const x=16+side*((name==='萧情' ? 7 : 8)-(y-24))
          rows[y][x+side]=rows[y][x]
          rows[y][x]=name==='萧情' ? 'K' : 'ι'
        }
      } else if (name==='徐小慧' || name==='龙芷') {
        if (side===1 && name==='徐小慧') continue
        for (let y=22;y<=(name==='龙芷' && side<0 ? 26 : 25);y++) {
          for (let d=8;d>=6;d--) rows[y][16+side*(d+1)]=rows[y][16+side*d]
          rows[y][16+side*6]='.'
        }
      } else if (gem) {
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
  return rows
}
function pose(actor,index) {
  const {name,seam}=actor
  const rows=poseRows(actor,index)
  const airborne=index>=6 && index<=8
  const lift = airborne ? [5,8,4][index-6] : 0
  // 上抬在 44 格高的图集里完成，给原画第 0 行的发冠留出一格。
  const passing = index===11 || index===13
  // 帽顶的背棘占用原画第 0 行。抬帽时只移动帽顶和上沿，帽领留在下巴处。
  const hatLift = name==='王一菲' && (index===4 || index===6 || index===7)
  const joint = hatLift ? 13 : passing ? (actor.walkStart || 22) : seam
  const shift = index === 3 || passing || hatLift ? -1 : index === 5 || index === 9 ? 1 : 0
  return draw(frameWidth,frameHeight,()=>{
    for(let y=shift;y<lib.height;y++) {
      const source = y<joint ? y-shift : y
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
// 衣橱导出 PNG 需要一张未被本地文件跨源限制污染的画布。
// 直接带入相册的格稿和用到的颜色，保留换装时逐格替换的能力。
function neonSource(){
  const actor=cast.find(a=>a.name==='肖宝丽')
  const frames={},palette={}
  for(const col of [0,2,14,15,16,17,18,19,20]){
    frames[col]=poseRows(actor,col).map(row=>{
      for(const key of row)if(key!=='.')palette[key]=lib.palette[key]
      return row.join('')
    })
  }
  return '// 由 node tools/albums.cjs 导出肖宝丽相册帧，勿手改。\n'+
    'const NeonCast='+JSON.stringify({frames,palette},null,2)+'\n'+
    "if(typeof module!=='undefined')module.exports=NeonCast\n"
}
if (require.main === module) {
  fs.writeFileSync(path.join(__dirname,'../src/view/neon-cast.generated.js'),neonSource())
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
module.exports = {images,cast,poses,pose,portraits,neonSource}
