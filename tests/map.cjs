// 只检查纯几何、绘图输出和静态包，不加载页面或模拟玩家。
const assert = require('node:assert/strict')
const {inflateSync} = require('node:zlib')
const {main,roads,stops,forward,destination,route,distance,nearest} = require('../src/core/trails.js')
const {images} = require('../tools/map.cjs')
const {png} = require('../tools/pixels.cjs')
const {collect,readSource} = require('../tools/release.cjs')
const named = id=>stops.find(v=>v.id===id)
const trunk = stops.filter(v=>v.road===main)
assert.deepEqual(trunk.map(v=>v.id),['dock','field','light','square','studio','house','stage'])
assert.deepEqual(roads.slice(1).map(r=>[r.junction.id,r.vertices[r.vertices.length-1].id]),
  [['light','forest'],['square','lake'],['fork','shop']])
assert.equal(stops.length,10)
assert.equal(new Set(stops.map(v=>v.id)).size,stops.length)
for (const [i,v] of trunk.slice(0,-1).entries()) assert.equal(forward(v),trunk[i+1])
for (const r of roads.slice(1)) {
  assert.equal(r.junction.road,main)
  assert.equal(distance(r.junction,r.vertices[0]),0)
  assert.equal(forward(r.vertices[r.vertices.length-1]),r.junction)
}
const lakeToStage=route(named('lake'),named('stage'))
assert.equal(lakeToStage.legs.length,2)
assert.equal(lakeToStage.legs[0].length,44)
assert.equal(distance(lakeToStage.sample(44),named('square')),0)
assert(lakeToStage.length>300,'湖畔不能横穿湖面去舞台')
assert.equal(route(trunk[0],trunk[6]).length,main.length)
for (const v of stops) {
  for (const scale of [.9,3,6]) {
    assert.equal(destination(v,scale),v)
    assert.equal(destination({x:v.artX,y:v.y-10},scale),v)
  }
  for (const end of stops) {
    const trip=route(v,end), back=route(end,v)
    assert(Math.abs(trip.length-back.length)<1e-6)
    for (let d=0;d<trip.length;d+=2) {
      const p=trip.sample(d)
      assert(distance(p,back.sample(back.length-d))<1e-6)
      assert(distance(p,nearest(p))<1e-6)
      assert(distance(p,trip.sample(d+2))<=2.000001)
    }
    assert.equal(trip.sample(trip.length),end)
  }
}
assert.equal(destination({x:0,y:0},3),null)
const mid=nearest({x:180,y:115})
assert.equal(route(mid,named('shop')).legs.length,3)
assert.equal(route(mid,named('lake')).length,15)
const web=collect(),xhs=collect(true)
// 同一地标在原窗口和旋转后的窗口中位置一致，拖拽的两个轴也要同步转换。
const {point,delta}=require('../src/view/viewport.js')
const local={x:173,y:60}
assert.deepEqual(point({left:12,top:8,width:780},185,68,false),local)
assert.deepEqual(point({left:12,top:8,width:360},312,181,true),local)
assert.deepEqual(delta(24,-12,false),{x:24,y:-12})
assert.deepEqual(delta(12,24,true),{x:24,y:-12})
for (const files of [web,xhs]) {
  const html=files.get('index.html').toString()
  assert(html.indexOf('src/core/trails.js')>0)
  assert(html.indexOf('src/core/trails.js')<html.indexOf('src/view/map.js'))
  assert(html.indexOf('src/view/map.js')<html.indexOf('src/view/home.js'))
  assert(files.has('src/view/map.css'))
}
for (const [name,img] of images()) {
  const key='island/'+name+'.png', source=readSource('assets/'+key)
  // 本项目画布只写一个 IDAT，跨 Node 版本比较解压后的像素。
  const pixels=b=>inflateSync(b.subarray(41,41+b.readUInt32BE(33)))
  assert.equal(source.readUInt32BE(16),img.w)
  assert.equal(source.readUInt32BE(20),img.h)
  assert.deepEqual(pixels(source),pixels(png(img)),'请执行 node tools/map.cjs')
  assert.deepEqual(web.get('assets/'+key),source)
  assert.deepEqual(xhs.get('critical/'+key),source)
}
console.log('登岛地图通过：7 个主路地点、3 条独立小径、100 组往返路径及地图素材。')
