// 只测纯规则的前置条件、边界值和静态资源，不加载页面，也不驱动试玩。
const assert=require('node:assert/strict')
const {ids,fresh,collection,act,fly,camera,platforms,orders,patrol}=require('../src/core/reels.js')
const {collect}=require('../tools/release.cjs')
const {measure,canvasX}=require('../src/view/viewport.js')
// 只核对窗口尺寸、方向和画布几何，不加载 DOM。
assert.deepEqual(measure(390,844,false),{canTurn:true,turned:false,width:390,height:844,landscape:false,compact:false})
assert.deepEqual(measure(390,844,true),{canTurn:true,turned:true,width:844,height:390,landscape:true,compact:true})
assert.deepEqual(measure(844,390,true),{canTurn:false,turned:false,width:844,height:390,landscape:true,compact:true})
assert.equal(measure(568,320,false).compact,true)
assert.equal(measure(1280,720,false).compact,false)
assert.equal(measure(320,440,true).turned,false)
for (const n of [0,.25,.5,.75,1]) {
  assert.equal(canvasX({left:36,top:84,width:448,height:252},36+448*n,194,false),192*n)
  assert.equal(canvasX({left:36,top:84,width:252,height:448},194,84+448*n,true),192*n)
}
function transition(id,given,key) {
  const s=Object.assign(fresh(id),given)
  act(s,key)
  return s
}
assert.deepEqual(collection(undefined),[])
assert.deepEqual(collection(['cloud','cloud','bad',null,'cover']),['cover','cloud'])
assert.equal(new Set(ids).size,5)
assert.equal(camera(19),0)
assert.equal(camera(416),230)
assert.equal(transition('cover',{day:true},'drawer').phase,'desk')
assert.equal(transition('cover',{day:true,month:true},'drawer').phase,'lock')
assert.equal(transition('cover',{phase:'lock',code:'061'},'3').code,'')
assert.equal(transition('cover',{phase:'lock',code:'061'},'4').phase,'print')
assert(!transition('cover',{phase:'print',photo:1,color:1},'print').done)
assert(transition('cover',{phase:'print',photo:1,color:0},'print').done)
assert.equal(transition('escape',{},'clock').phase,'room')
assert.equal(transition('escape',{phase:'clock',hour:1},'earlier').hour,12)
assert.equal(transition('escape',{phase:'clock',hour:12},'later').hour,1)
assert.equal(transition('escape',{phase:'clock',hour:12,key:true},'open').phase,'hall')
assert.equal(transition('escape',{phase:'hall',turn:patrol.length+1,step:3},'step').step,2)
assert.equal(transition('escape',{phase:'hall',turn:1,step:0},'step').step,0)
assert(transition('escape',{phase:'hall',step:4},'step').done)
assert.equal(transition('duel',{energy:2},'burst').turn,0)
assert.equal(transition('duel',{turn:1},'umbrella').enemy,3)
assert.equal(transition('duel',{wave:1,turn:1},'evade').energy,1)
assert.equal(transition('duel',{hp:1},'umbrella').hp,0)
assert.equal(transition('duel',{wave:1,hp:0},'retry').wave,1)
assert.equal(transition('duel',{wave:0,enemy:1},'sword').wave,1)
assert(transition('duel',{wave:2,enemy:3,energy:3},'burst').done)
for(const [order,job] of orders.entries()) {
  assert.equal(transition('bag',{order,parts:job.parts},'sew').phase,'sew')
  assert.equal(transition('bag',{order,phase:'sew'},'sell').coins,0)
}
assert.equal(transition('bag',{},'sew').phase,'cut')
assert.equal(transition('bag',{phase:'sew'},'pin3').needle,0)
assert.equal(transition('bag',{phase:'sew',needle:3},'pin3').phase,'sell')
const sold=transition('bag',{phase:'sell',order:2,coins:30},'sell')
assert(sold.done)
act(sold,'sell')
assert.equal(sold.coins,54)
// 单向平台的落地、掉落恢复、金旗门槛与理论跳距。
const ground=Object.assign(fresh('cloud'),{x:79,y:76,vy:60,ground:-1})
fly(ground,0,.05)
assert.equal(ground.y,77)
assert.deepEqual(ground.taken,[1])
ground.y=123
fly(ground,0,.01)
assert.equal(ground.ground,1)
const gate=Object.assign(fresh('cloud'),{x:400,y:54,ground:7,taken:[1,3]})
fly(gate,0,.02)
assert(!gate.done)
gate.taken.push(5)
fly(gate,0,.02)
assert(gate.done)
for (let i=1;i<platforms.length;i++) {
  const [start,,y]=platforms[i], [,end,prev]=platforms[i-1]
  const rise=Math.abs(y-prev)
  assert(rise<112*112/(2*248))
  assert(start-end<64*(112+Math.sqrt(112*112-2*248*rise))/248)
}
for(const xhs of [false,true]) {
  const files=collect(xhs), html=files.get('index.html').toString()
  for(const name of ['src/core/reels.js','src/view/reel-art.js','src/view/theatre.js','src/view/theatre.css']) {
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/home.js'))
  }
  const code=files.get('src/view/theatre.js').toString()
  assert.equal((html.match(/\brotate-view\b/g)||[]).length,3,'首页与地图、档案与设置、剧场各一个方向开关')
  assert(files.has('src/view/viewport.js') && html.indexOf('src/view/viewport.js')<html.indexOf('src/view/theatre.js'))
  assert(files.get('src/view/viewport.css').toString().includes('rotate(90deg)'))
  const sprite=files.get((xhs?'critical/':'assets/')+'pixel/characters/motion.png')
  assert.equal(sprite.readUInt32BE(16),21*33)
  assert(sprite.readUInt32BE(20)>=4*44 && sprite.readUInt32BE(20)%44===0)
  assert(files.get('src/view/theatre.css').toString().includes('background-size:2100% auto'))
  for (const id of ids) assert(code.includes(id+':['),'选片页缺少 '+id)
  for (const m of code.matchAll(/\$\('([\w-]+)'\)/g)) assert(html.includes('id="'+m[1]+'"'),m[1])
}
console.log('剧场检查通过：五组小游戏规则、横竖屏布局与落点换算、胶片兼容、资源与入口。')
