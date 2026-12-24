// 只核对源数据、离线绘图结果与静态包，不启动首页。
const assert = require('node:assert/strict')
const zlib = require('node:zlib')
const {cast, poses, images, pose} = require('../tools/albums.cjs')
const {png, pngChunk} = require('../tools/pixels.cjs')
const {collect, readSource} = require('../tools/release.cjs')
const library = require('../art-source/pixel/characters.json')
const web = collect(), xhs = collect(true)
const exported = new Map(images())
const sheet = exported.get('characters/motion')
assert.deepEqual([sheet.w,sheet.h],[693,132])
assert(web.get('src/view/albums.css').toString().includes('background-size:2100% 300%'),'图集缩放比例不符')
const viewer = web.get('src/view/albums.js').toString()
const people = viewer.match(/people:\s*\[([^\]]+)\]/)
assert(people,'缺少人物清单')
assert.deepEqual([...people[1].matchAll(/name:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]),
  cast.map(actor=>actor.name),'请核对相册清单与图集行序')
// 仅读取动作数据，确认各按钮可选且连播覆盖整行图集，不执行页面代码。
const html = web.get('index.html').toString()
const buttons = [...html.matchAll(/data-motion="(\w+)"/g)].map(m=>m[1])
const clips = [...viewer.matchAll(/^\s+(\w+):\s*(\[\[[\d,\s\[\]]+\]\])/gm)]
assert.deepEqual(buttons,['all','blink','breathe','sway','jump','walk','turn'])
assert.deepEqual(clips.map(m=>m[1]), buttons.slice(1))
const sequence = viewer.match(/clips\.all\s*=\s*([^\n]+)/)
assert(sequence,'缺少连播动作')
assert.deepEqual([...sequence[1].matchAll(/clips\.(\w+)/g)].map(m=>m[1]),buttons.slice(1))
const columns = new Set()
for (const [,name,data] of clips) {
  const frames = JSON.parse(data)
  assert.equal(frames[frames.length-1][0],0,name+' 应回到原画')
  if (name==='walk') assert.deepEqual(frames.map(f=>f[0]),[10,11,12,13,10,11,12,13,0])
  if (name==='turn') assert.deepEqual(frames.map(f=>f[0]),[14,15,16,17,18,19,20,0])
  for (const [column,ms] of frames) {
    assert(Number.isInteger(ms) && ms > 0,name+' 帧时长无效')
    columns.add(column)
  }
}
assert.deepEqual([...columns].sort((a,b)=>a-b),poses.map((_,i)=>i),'连播须覆盖全部姿势')
for (const [i,actor] of cast.entries()) {
  const source = library.characters.find(c=>c.name===actor.name)
  const still = pose(actor,0)
  const added = poses.slice(10).map((_,n)=>pose(actor,n+10).p)
  for (let n=0;n<added.length;n++) {
    for (let k=0;k<n;k++) assert.notDeepEqual(added[n],added[k],actor.name+' 新姿势重复')
  }
  const top = pixels=>Math.floor(pixels.findIndex(c=>c!==-1)/33)
  assert.deepEqual(added.slice(0,4).map(p=>top(p)-top(still.p)),[0,-1,0,-1],'换步应抬高一格')
  for (let view=0;view<3;view++) {
    const right=added[4+view], left=added[10-view]
    for (let y=0;y<44;y++) for (let x=0;x<33;x++) {
      assert.equal(right[y*33+x],left[y*33+32-x],actor.name+' 左右转身不对称')
    }
  }
  for (const key of ['F','P','B']) {
    assert(!added[7].includes(parseInt(library.palette[key].slice(1),16)),actor.name+' 背面残留面部像素')
  }
  for(let y=0;y<44;y++) for(let x=0;x<33;x++) {
    const row=source.rows[y-11]
    const key=row ? row[x] : '.'
    const rgb=key==='.' ? -1 : parseInt(library.palette[key].slice(1),16)
    assert.equal(still.p[y*33+x],rgb,actor.name+' 原画不符 '+x+','+y)
  }
  for (const [col,label] of poses.entries()) {
    const frame=pose(actor,col)
    if(col)assert.notDeepEqual(frame.p,still.p,actor.name+label)
    frame.p.forEach((c,n)=>{
      const offset=(i*44+Math.floor(n/33))*sheet.w+col*33+n%33
      assert.equal(sheet.p[offset],c,actor.name+label)
    })
    const bottom=Math.floor(frame.p.reduce((last,c,n)=>c===-1?last:n,-1)/33)
    assert.equal(bottom,37-([5,8,4][col-6]||0),actor.name+label)
  }
}
// 绘图工具只输出 IHDR、一个 IDAT 和 IEND。不同 Node 版本可能选用不同的
// 压缩方式，先校验原始 IDAT 的长度和 CRC，再用当前版本重压缩后比较整张 PNG。
function normalizePng(file,img,id) {
  const start=8+25 // 文件签名和 IHDR 块
  const length=file.readUInt32BE(start)
  const end=start+12+length
  const data=file.subarray(start+8,end-4)
  assert(file.subarray(start,end).equals(pngChunk('IDAT',data)),id+' IDAT 损坏')
  const size=(1+img.w*4)*img.h
  const {buffer,engine}=zlib.inflateSync(data,{info:true,maxOutputLength:size})
  assert.equal(engine.bytesWritten,length,id+' 压缩流尾部存在额外数据')
  assert.equal(buffer.length,size,id+' 像素数据长度异常')
  return Buffer.concat([file.subarray(0,start),pngChunk('IDAT',zlib.deflateSync(buffer)),file.subarray(end)])
}
for (const [id,img] of exported) {
  if(id.startsWith('scenes/')) {
    assert.deepEqual([img.w,img.h],[192,108])
    assert(!img.p.includes(-1),id+' 存在透明空洞')
  }
  const key='pixel/'+id+'.png'
  const source=readSource('assets/'+key)
  assert(png(img).equals(normalizePng(source,img,id)),id+' 需重新运行 node tools/albums.cjs')
  for(const [files,root] of [[web,'assets/'],[xhs,'critical/']]) {
    assert(files.has(root+key),root+key+' 未被引用')
    assert(source.equals(files.get(root+key)),root+key+' 包内文件与源文件不一致')
  }
}
console.log('相册核对通过，共 %d 张场景、%d 位人物、每人 %d 个动作帧。',exported.size-1,cast.length,poses.length)
