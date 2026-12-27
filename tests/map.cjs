// 只检查纯几何、绘图输出和静态包，不加载页面或模拟玩家。
const assert = require('node:assert/strict')
const {inflateSync} = require('node:zlib')
const {main,roads,stops,forward,destination,route,distance,nearest,at,onward} = require('../src/core/trails.js')
const {images} = require('../tools/map.cjs')
const {png} = require('../tools/pixels.cjs')
const {collect,readSource} = require('../tools/release.cjs')
const {resolveIslandTraveler} = require('../src/view/map.js')
const {campusCamera,campusPhotos} = require('../src/view/campus.js')
for (const [w,h,wide] of [[320,480,false],[390,844,false],[768,1024,false],[568,320,true],[844,390,true],[1440,810,true]]) {
  const {x,y,scale}=campusCamera(w,h,wide)
  assert(Number.isInteger(scale) && scale>=2)
  assert(x-34*scale>=0 && x+34*scale<=w*(wide ? .415 : 1),'校园建筑避开相册')
  assert(y-53*scale>0 && y+43<h*(wide ? 1 : .39),'保留屋顶和路牌')
}
assert.equal(campusPhotos.dance.length,6)
assert.equal(campusPhotos.academy.length,5)
const schoolPhotos=Object.values(campusPhotos).flat().map(([file])=>file)
assert.equal(new Set(schoolPhotos).size,11)
const {characters} = require('../art-source/pixel/characters.json')
// 故意改变展示顺序，按名字找回图集原行。缺失或无效的选择保留原默认人物。
const people=characters.map(({name},row)=>({name,row})).reverse()
characters.forEach(({name},row)=>assert.equal(resolveIslandTraveler(people,name).row,row))
for (const value of [undefined,null,3,'不存在',{}]) assert.equal(resolveIslandTraveler(people,value).name,'韩雪')
const named = id=>stops.find(v=>v.id===id)
const trunk = stops.filter(v=>v.road===main)
const {program,ids}=require('../src/core/reels.js')
const {travelerPage,billScenes,billFeet}=require('../src/view/selection.js')
// 缩窄和手动转向后，原来的预览人物仍落在可见页，所有人物都可选。
for(const width of [180,247,302,431,550,1190]){
  const seen=[]
  for(let i=0;i<people.length;i++){
    const page=travelerPage(people.length,i,width)
    assert(page.first<=i && i<page.last && page.last<=people.length)
    assert(page.size<=9 && page.size*61<=width)
    assert.equal(page.pages,Math.ceil(people.length/page.size))
    if(i===page.first)seen.push(...people.slice(page.first,page.last))
  }
  assert.deepEqual(seen,people)
}
assert.deepEqual(Object.keys(billScenes),[...program.map(item=>item.id),'kiss','date','detour'])
assert.deepEqual(trunk.map(v=>v.id),['dock',...program.map(item=>item.id)])
assert.equal(trunk.length,10)
assert.equal(forward(trunk.at(-1)),named('qin'))
assert.deepEqual(roads.slice(1).map(r=>[r.junction.id,r.vertices[r.vertices.length-1].id]),
  [['school','academy'],['school','dance'],['lantern','light'],['pier','lake'],['fork','shop'],['duel','detour']])
assert.equal(stops.length,16)
assert.equal(new Set(stops.map(v=>v.id)).size,stops.length)
for (const [i,v] of trunk.slice(0,-1).entries()) assert.equal(forward(v),trunk[i+1])
for (const [i,v] of trunk.entries()) {
  const action=onward(v)
  assert.equal(action.next,trunk[i+1] || named('qin'))
  assert.equal(action.returning,false)
}
for (const r of roads.slice(1)) {
  assert.equal(r.junction.road,main)
  assert.equal(distance(r.junction,r.vertices[0]),0)
  assert.equal(forward(r.vertices[r.vertices.length-1]),r.junction)
  for (const p of [at(r,r.length/2),at(r,r.length)]) {
    assert.equal(onward(p).next,r.junction)
    assert.equal(onward(p).returning,true)
    assert.equal(onward(onward(p).next).returning,false)
  }
}
const lakeToClock=route(named('lake'),named('escape'))
assert.equal(lakeToClock.legs.length,2)
const pier=named('lake').road.junction
assert.equal(lakeToClock.legs[0].length,20+Math.hypot(12,12))
assert.equal(distance(lakeToClock.sample(lakeToClock.legs[0].length),pier),0)
assert(lakeToClock.length>300,'湖畔不能横穿湖面去钟楼')
assert.equal(route(trunk[0],trunk.at(-1)).length,main.length)
const side=named('detour'), umbrella=named('duel')
assert.equal(forward(umbrella),named('qin'))
assert.equal(forward(side),umbrella)
assert(!ids.includes(side.id))
assert.equal(side.road.junction,umbrella)
assert.equal(route(umbrella,side).legs.length,1)
assert.equal(route(umbrella,side).length,side.road.length)
assert.equal(distance(route(side,named('qin')).sample(side.road.length),umbrella),0)
assert.equal(destination({x:99,y:79},3),named('light'))
assert.equal(named('light').name,'肥肥茶话会')
assert.equal(destination({x:448,y:84},.65),side)
assert.equal(destination({x:393,y:61},.65),umbrella)
// 路面优先于附近地标的外接框。逐格检查道路中心线，排除站点本身。
for (const line of roads) {
  for (let s=0;s<=line.length;s++) {
    const p=at(line,s)
    if (stops.some(v=>distance(p,v)<(v.id==='dock'?11:5))) continue
    for (const scale of [.5,2,4]) {
      const end=destination(p,scale)
      assert(end && distance(end,p)<.01,`地标抢占路面 (${p.x},${p.y})，倍率 ${scale}`)
    }
  }
}
assert.equal(destination({x:221,y:347},3),named('dock'))
assert.equal(destination({x:157,y:260},3),named('academy'))
assert.equal(destination({x:327,y:149},2),named('shop'))
assert.equal(destination({x:302,y:112},2),named('qin'))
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
const mid=nearest({x:194,y:156})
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
// 地标中心点投影到不同朝向的视口，再反算回地图，覆盖全岛和近看。
for (const turned of [false,true]) {
  const bounds={left:8,top:16,width:turned?360:780}
  for (const scale of [.45,.7,2,4]) for (const v of stops) {
    const x=v.artX,y=v.y-v.height/2
    const left=Math.round(390-x*scale),top=Math.round(180-y*scale)
    const u=left+x*scale,w=top+y*scale
    const p=point(bounds,bounds.left+(turned?bounds.width-w:u),bounds.top+(turned?u:w),turned)
    assert.equal(destination({x:(p.x-left)/scale,y:(p.y-top)/scale},scale),v,v.id)
  }
}
for (const files of [web,xhs]) {
  const html=files.get('index.html').toString()
  assert(html.indexOf('src/core/trails.js')>0)
  assert(html.indexOf('src/core/trails.js')<html.indexOf('src/view/map.js'))
  assert(html.indexOf('src/view/map.js')<html.indexOf('src/view/home.js'))
  assert(html.indexOf('src/view/albums.js')>0 && html.indexOf('src/view/albums.js')<html.indexOf('src/view/home.js'))
  assert(files.has((files===web?'assets/':'critical/')+'pixel/characters/motion.png'))
  assert(files.has('src/view/map.css'))
  for(const file of ['selection.css','selection.js','scrapbook.css','campus.css','campus.js']) {
    assert(files.has('src/view/'+file) && html.includes('src/view/'+file))
  }
  const selector=files.get('src/view/selection.js').toString()
  for(const m of selector.matchAll(/\$\('([\w-]+)'\)/g))assert(html.includes('id="'+m[1]+'"'),m[1])
  const album=files.get('src/view/albums.js').toString()
  for(const scene of Object.values(billScenes)){
    assert(billFeet[scene]>0 && billFeet[scene]<108)
    const path='pixel/scenes/'+scene+'.png'
    assert(album.includes(path) && files.has((files===web?'assets/':'critical/')+path),scene)
  }
  const map=files.get('src/view/map.js').toString()
  for(const m of map.matchAll(/\$\('([\w-]+)'\)/g)) assert(html.includes('id="'+m[1]+'"'),m[1])
  assert(map.includes('theatre.open(position.id)'))
  assert(map.includes('bench.road.junction'))
  assert(html.includes('id="arrival-side"'))
  // 首页 .heart 有绝对定位和漂浮动画，不能复用到片目图标上。
  assert(!/art\.classList\.\w+\(['"]heart['"]/.test(map))
  assert(map.includes('art.dataset.stop=stop.id'))
  assert(files.get('src/view/map.css').toString().includes('#arrival-art[data-stop="detour"]'))
  assert(!html.includes('radio-audio') && !html.includes('radio-file'))
  const tea=html.match(/<section id="tea"[^>]*>([\s\S]*?)<\/section>/)[1]
  const taps=Array.from(tea.matchAll(/<button data-tea="(\w+)"/g),m=>m[1])
  assert.deepEqual(taps.sort(),['cake','cat','cup','hat','mochi','orange'])
  const home=files.get('src/view/home.js').toString()
  const campus=files.get('src/view/campus.js').toString()
  for(const match of campus.matchAll(/\$\('([\w-]+)'\)/g))assert(html.includes('id="'+match[1]+'"'),match[1])
  assert(html.indexOf('src/view/campus.js')<html.indexOf('src/view/home.js'))
  for(const id of Object.keys(campusPhotos)) {
    assert(named(id).road.junction && home.includes("stop.id==='"+id+"'"))
  }
  for(const file of schoolPhotos){
    const key=file.slice(2)
    assert.deepEqual(files.get(files===web?key:key.replace('assets/','critical/')),readSource(key))
  }
  assert(home.includes("openPanel('tea',stop.name)"))
  assert(home.includes("if (stop.id==='light') return openTea(stop)"))
  assert(home.includes("location.hash==='#tea'"))
  for(const key of taps) assert(home.includes(key+': ['),'缺少茶话会对白 '+key)
  for(const img of ['tea-day','tea-night','tea-snacks']) {
    assert(files.has((files===web?'assets/':'critical/')+'island/'+img+'.png'))
  }
  assert(files.get('src/view/map.css').toString().includes('#f97d1c'))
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
console.log('登岛地图通过：10 个主路地点、6 条独立小径、256 组往返路径及地图素材。')
