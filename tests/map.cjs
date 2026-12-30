// 只检查纯几何、绘图输出和静态包，不加载页面或模拟玩家。
const assert = require('node:assert/strict')
const {inflateSync} = require('node:zlib')
const {main,roads,stops,forward,destination,route,distance,nearest,at,onward} = require('../src/core/trails.js')
const {images} = require('../tools/map.cjs')
const {png} = require('../tools/pixels.cjs')
const {collect,readSource} = require('../tools/release.cjs')
const {resolveIslandTraveler,ridingPose,dockNotice} = require('../src/view/map.js')
for(const [width,height] of [[320,568],[375,667],[390,844],[568,320],[667,375],[844,390],[1440,810],[1920,1080]]){
  for(const full of [false,true]){
    const scale=full?Math.min((width-12)/512,Math.max(140,height-128)/372):height<400?2:3
    const {dx,dy,reach,pin}=dockNotice(scale,full,width,height)
    const half=full?35:42
    assert(dx-half>=40 && dx+half<width/2,'木牌应避开登岛人物和码头名牌，窄屏不出界')
    assert(dy+19*scale>=(full?38:48) || dx-half-53*scale>=45,'木牌触区不与北舞路牌重叠')
    assert(Math.abs(dx-reach-10*scale)<=.5,'木板和全岛引线都要接回栈桥右沿')
    if(full) assert(Math.abs(dy+pin-31*scale)<=.5,'全岛标签引线应对准栈桥末端木桩')
    else assert(dy+40>=0 && dy+40<=32*scale,'近看木牌的底座必须接在栈桥范围内')
  }
}
// 相同的轮胎位移对应同一帧。上下行保留朝向，折返时调转车头。
for(const unit of [1,2,3,4,5]){
  for(let frame=0;frame<=6;frame++){
    const traveled=frame*8*unit/4
    assert.deepEqual(ridingPose(traveled,4,unit,0,true),{frame:frame%6,right:true})
    assert.deepEqual(ridingPose(traveled,4,unit,-1,true),{frame:frame%6,right:false})
  }
}
assert.deepEqual(ridingPose(0,3,2,1,false),{frame:0,right:true})
const {campusCamera,campusPhotos} = require('../src/view/campus.js')
for (const [w,h,wide] of [[320,480,false],[390,844,false],[768,1024,false],[568,320,true],[844,390,true],[1440,810,true]]) {
  const {x,y,scale}=campusCamera(w,h,wide)
  assert(Number.isInteger(scale) && scale>=2)
  assert(x-34*scale>=0 && x+34*scale<=w*(wide ? .34 : 1),'校园建筑避开右侧放映区')
  assert(y-53*scale>0 && y+43<h*(wide ? .77 : .39),'保留屋顶和路牌，避免底部胶片遮挡')
}
assert.equal(campusPhotos.dance.length,6)
assert.equal(campusPhotos.academy.length,5)
assert.equal(campusPhotos.dance.at(-1)[2],'一起挥手')
assert.equal(campusPhotos.academy.at(-1)[2],'学士帽合影')
const schoolPhotos=[]
for (const group of Object.values(campusPhotos)) {
  let total=0
  for (const [file,preview,alt] of group) {
    assert.equal(preview,file.replace('/campus/','/campus/thumb/'))
    assert(alt && !alt.endsWith('.jpg'))
    const size=readSource(preview.slice(2)).length
    assert(size<readSource(file.slice(2)).length)
    total+=size
    schoolPhotos.push(file,preview)
  }
  assert(total<160*1024,'单所学校总览缩略图应控制在 160 KiB 内')
}
assert.equal(new Set(schoolPhotos).size,22)
const {characters,palette} = require('../art-source/pixel/characters.json')
// 故意改变展示顺序，按名字找回图集原行。无有效记录时默认使用王一菲本人。
const people=characters.map(({name},row)=>({name,row})).reverse()
characters.forEach(({name},row)=>assert.equal(resolveIslandTraveler(people,name).row,row))
for (const value of [undefined,null,'',3,'不存在',{}]) {
  const first=resolveIslandTraveler(people,value)
  assert.equal(first.name,'王一菲')
  assert.equal(first.row,characters.findIndex(c=>c.name==='王一菲'))
}
assert.equal(resolveIslandTraveler(people,'韩雪').name,'韩雪')
const named = id=>stops.find(v=>v.id===id)
const trunk = stops.filter(v=>v.road===main)
const {program,ids}=require('../src/core/reels.js')
const {travelerPage,billScenes,billFeet,posterScene,posterRows,posterFrame}=require('../src/view/selection.js')
// 真实片名占高变化时，剧照止于文字上沿。双人签名只能取放得下的整数倍率。
assert.deepEqual(posterFrame(390,800,94,432,155,true,2),{top:94,height:338,feet:422,scale:1})
assert.equal(posterFrame(390,800,94,389,155,true,1).height,295)
assert.deepEqual(posterFrame(744,366,46,80,96,false,1),{top:46,height:224,feet:260,scale:1})
assert.equal(posterFrame(744,366,46,80,0,false,0).height,320,'终章不预留胶片带')
assert.equal(posterFrame(320,530,94,116,105,true,1).scale,0,'剧照高度不足时不遮住片名')
// 三平台的素材根目录不同，海报沿用相册路径，不能依赖图集展示顺序。
for(const root of ['assets','critical']){
  const scenes=Object.values(billScenes).reverse().map(name=>({image:'./'+root+'/pixel/scenes/'+name+'.png'}))
  for(const [id,name] of Object.entries(billScenes)){
    assert.equal(posterScene(id,scenes),'./'+root+'/pixel/scenes/'+name+'.png')
  }
}
assert.equal(posterScene('finale',[]),'./assets/island/cape-wide1.png')
assert.deepEqual(posterRows({row:0},people),[0])
assert.deepEqual(posterRows({who:'陆筱杉 × 黎雯'},people),['陆筱杉','黎雯'].map(name=>characters.findIndex(c=>c.name===name)))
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
assert.deepEqual(trunk.map(v=>v.id),['dock',...program.map(item=>item.id),'finale'])
assert.equal(trunk.length,11)
const stage=named('finale'),clock=named('escape')
assert.equal(stage.name,'星光舞台')
assert(!ids.includes(stage.id),'星光舞台不增加正片胶片')
assert.equal(forward(clock),stage)
assert.equal(forward(stage),clock)
assert.equal(stage.s,main.length)
assert(stage.x<clock.x && stage.y<clock.y)
assert.equal(route(named('qin'),stage).sample(clock.s-named('qin').s).s,clock.s)
for(const scale of [.5,2,5]){
  for(const [x,y] of [[0,-49],[-24,-22],[24,-22],[0,-7]]) {
    assert.equal(destination({x:stage.x+x,y:stage.y+y},scale),stage,'星冠、两翼和台阶均可点选')
  }
}
assert.deepEqual(roads.slice(1).map(r=>[r.junction.id,r.vertices[r.vertices.length-1].id]),
  [['school','academy'],['school','dance'],['lantern','fireworks'],['pier','lake'],['fork','shop'],['duel','detour']])
assert.equal(stops.length,18)
const beach=named('fireworks'),teaStop=named('light')
assert.equal(beach.road,teaStop.road)
assert.equal(teaStop.road.junction,named('lantern'))
assert(beach.s>teaStop.s)
assert.equal(route(beach,teaStop).legs.length,1)
assert.equal(route(beach,teaStop).length,beach.s-teaStop.s)
assert(!ids.includes(beach.id))
assert.equal(destination({x:54,y:60},3),beach)
const sky=require('../src/view/shore.js')
const acts=require('../src/view/shore-patterns.js').create()
assert.deepEqual(acts.map(v=>v.title),['扬帆向海','七步猫爪','月亮上的猫','歪头飞行','十周年蛋糕','王一菲出道十周年快乐','all is well','祝我们　祝未来　祝当下'])
assert.equal(acts[1].steps.length,7)
const shoreChoices=sky.programme(acts)
assert.deepEqual(shoreChoices.map(choice=>choice.index),[0,1,2,3,4,5,6,7])
assert.equal(shoreChoices[0].label,'第1幕 · 扬帆向海')
assert.equal(sky.moment(acts,acts[0].duration+.02,true,shoreChoices[0].index),null)
assert.equal(new Set(shoreChoices.map(choice=>choice.icon.join('/'))).size,8)
for(const {icon} of shoreChoices){
  assert(icon.length<=16 && /[oycws]/.test(icon.join('')))
  for(const row of icon)assert(row.length===icon[0].length && row.length<=16 && /^[.oycws]+$/.test(row))
}
for(const [i,act] of acts.entries()){
  assert.equal(shoreChoices[i].label,'第'+(i+1)+'幕 · '+act.title)
  const peak=sky.moment(acts,0,true,shoreChoices[i].index)
  assert.equal(peak.index,i)
  assert.equal(peak.pan,1)
  assert.deepEqual(peak,sky.moment(acts,act.duration-.01,true,i))
  assert.equal(sky.moment(acts,0,false,i).pan,0)
  assert.equal(sky.moment(acts,1.52,false,i).pan,1)
  // 单幕到时回到选择栏，不串到下一幕。
  assert.equal(sky.moment(acts,act.duration+.01,true,i),null)
  assert.equal(sky.moment(acts,1.52,false,i).index,i)
  const back=sky.moment(acts,act.duration+2,false,i)
  assert.equal(back.index,i)
  assert(back.pan>0 && back.pan<1)
  assert.equal(sky.moment(acts,act.duration+3,false,i),null)
  if(!act.steps)assert(act.figures.length)
  for(const figure of act.figures){
    assert(figure.p.length>0)
    for(const [x,y,c,k,start] of figure.p){
      assert(Number.isFinite(x+y+k+start) && c && start+figure.delay<act.duration)
    }
  }
}
// 核对两句中文的实际点阵，不启动演出，转屏不改原始点位。
for(const [w,h] of [[320,568],[390,844],[844,390],[640,280],[768,1024],[1024,768],[1920,1080],[3840,2160]]){
  const {sky:unit,mid}=sky.framing(w,h)
  acts.forEach((act,i)=>{
    const layout=sky.lettering(i,w,h,act.figures)
    if(i!==5 && i!==7){assert.equal(layout,null);return}
    const {lines,scale,radius,ratio}=layout
    const [width,height]=i===5?[370,330]:w<h?[218,365]:[518,245]
    const fit=Math.min((w-24)/width,h/height)
    if(i===7)assert(scale<fit && scale>=fit*.95)
    else assert.equal(scale,fit)
    assert(radius>(i===5?3.04:2.54)*1.24)
    assert(scale>=unit && radius<4)
    assert(ratio>Math.min(2,1250/Math.max(w,h)))
    assert(ratio*ratio*w*h<=3200001)
    if(i===7 && w<h){
      assert.deepEqual(lines.map(line=>line.x),[288,288,288])
      assert(lines[0].y<lines[1].y && lines[1].y<lines[2].y)
      assert.deepEqual(act.figures.map(line=>line.x),[108,288,468])
    }else assert.strictEqual(lines,act.figures)
    lines.forEach((line,row)=>{
      assert.strictEqual(line.p,act.figures[row].p)
      for(const [dx,dy] of line.p){
        const x=w/2+(line.x+dx-288)*scale,y=mid+(line.y+dy-96)*scale
        assert(x>radius*scale && x<w-radius*scale)
        assert(y>radius*scale && y+radius*scale<h*.6)
      }
    })
  })
}
for(const invalid of [null,undefined,-1,acts.length,2.5])assert.equal(sky.moment(acts,0,true,invalid),null)
for(const [w,h] of [[320,640],[390,844],[844,390],[640,280],[1366,768]]){
  const {scale,feet,sky:unit,mid}=sky.framing(w,h)
  assert(w/2+64*scale<w && mid+90*unit<feet-22*scale && mid-86*unit>0)
  assert(unit*525<w)
}
assert.equal(new Set(stops.map(v=>v.id)).size,stops.length)
for (const [i,v] of trunk.slice(0,-1).entries()) assert.equal(forward(v),trunk[i+1])
for (const [i,v] of trunk.entries()) {
  const action=onward(v)
  assert.equal(action.next,trunk[i+1] || clock)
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
const lakeToStage=route(named('lake'),stage)
assert(Math.abs(lakeToStage.length-lakeToClock.length-route(clock,stage).length)<1e-6,'湖畔到舞台必须经过钟楼')
assert(distance(lakeToStage.sample(lakeToClock.length),clock)<1e-6)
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
// 普通弯道逐步转向，停靠点与岔口仍须落在原坐标上。
for (const [i,v] of main.vertices.entries()) {
  if (v.id) continue
  const a=main.vertices[i-1], b=main.vertices[i+1]
  const cos=((v.x-a.x)*(b.x-v.x)+(v.y-a.y)*(b.y-v.y))/(distance(a,v)*distance(v,b))
  assert(cos>Math.cos(Math.PI/6),`主路急折或重复采样 (${v.x},${v.y})`)
}
assert(main.radius>named('academy').road.radius)
for (const side of [-1,1]) {
  for (const scale of [.5,3]) {
    const entrance=destination({x:221+side*main.radius,y:274},scale)
    assert(distance(entrance,{x:221,y:274})<.01,'主路两侧不能误进学校')
    const schoolPath=named('academy').road
    const tile=destination({x:178,y:299+side*schoolPath.radius},scale)
    assert(tile.road===schoolPath && distance(tile,{x:178,y:299})<.01,'石板边缘仍落在校园小径')
  }
}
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
assert.equal(destination({x:199,y:312},3),named('dock'))
assert.equal(destination({x:315,y:157},3),named('shop'))
assert.equal(destination({x:189,y:133},3),named('lake'))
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
const {teaSwipe}=require('../src/view/tea.js')
for(const turned of [false,true]){
  for(const [x,y,result] of [[3,2,0],[33,0,0],[-55,6,1],[41,9,-1],[44,44,0],[5,60,0]]){
    const v=turned?delta(-y,x,true):delta(x,y,false)
    assert.equal(teaSwipe(v.x,v.y),result)
  }
}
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
  for(const path of ['src/view/shore-patterns.js','src/view/shore.js','src/view/shore.css']){
    assert(files.has(path) && html.includes(path))
  }
  assert(html.includes('aria-controls="shore-program"') && html.includes('id="shore-program"'))
  assert(html.indexOf('src/core/trails.js')<html.indexOf('src/view/map.js'))
  assert(html.indexOf('src/view/map.js')<html.indexOf('src/view/home.js'))
  assert(html.indexOf('src/view/albums.js')>0 && html.indexOf('src/view/albums.js')<html.indexOf('src/view/home.js'))
  assert(files.has((files===web?'assets/':'critical/')+'pixel/characters/motion.png'))
  assert(files.has('src/view/map.css'))
  const life=files.get('src/view/life.js').toString()
  assert(files.has('src/view/life.css') && html.includes('src/view/life.css'))
  assert(html.indexOf('src/view/life.js')>0 && html.indexOf('src/view/life.js')<html.indexOf('src/view/home.js'))
  for(const m of life.matchAll(/\$\('([\w-]+)'\)/g))assert(html.includes('id="'+m[1]+'"'),m[1])
  assert(life.includes('【自行去某云听】') && !life.includes('原曲待接入'))
  assert(life.includes('IslandSound.love()'))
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
  const resetMap=map.slice(map.indexOf('reset() {'),map.indexOf('rejoin(id)'))
  assert(resetMap.includes('traveler=resolveIslandTraveler(people,state.traveler)') &&
    resetMap.includes('showTraveler()') && resetMap.includes('position=stops[0]'),'清档同时更新地图小人、换人头像和落点')
  for(const m of map.matchAll(/\$\('([\w-]+)'\)/g)) assert(html.includes('id="'+m[1]+'"'),m[1])
  assert(map.includes('progress.premiere(state,showing,position.id)') && map.includes('theatre.open(showing)'))
  assert(map.includes('progress.missing(state)[0].id') && map.includes('progress.locationFor(id)'))
  assert(html.includes('id="bench-shows"') && map.includes('progress.extras.map'))
  const {footlights}=require('../src/core/trails.js')
  assert.equal(footlights.length,program.length+1)
  assert.equal(new Set(footlights.map(p=>p.x)).size,footlights.length)
  for(const p of footlights)assert.equal(destination(p,3),stage)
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
  assert(home.includes('saved.found') && !home.includes('state.found.push'))
  assert(!map.includes('state.found') && map.includes('state.life.items.includes'))
  for(const icon of ['lighthouse','projector','flowers']){
    assert(!files.has((files===web?'assets/':'critical/')+'island/'+icon+'.png'))
  }
  const campus=files.get('src/view/campus.js').toString()
  assert(campus.includes('overview(false,photos.length-1)'))
  assert(html.includes('id="campus-strip"') && html.includes('id="campus-modes"'))
  assert(campus.includes('thumb.src=preview') && campus.includes('full.src=src'))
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
  assert(html.indexOf('src/view/tea.js')>=0 && html.indexOf('src/view/tea.js')<html.indexOf('src/view/home.js'))
  assert.deepEqual(Array.from(tea.matchAll(/data-room="(\d)"/g),m=>m[1]),['0','1','2'])
  for(const img of ['tea-day','tea-night','tea-snacks','tea-sofa-day','tea-sofa-night','tea-studio-day','tea-studio-night','tea-tv']) {
    assert(files.has((files===web?'assets/':'critical/')+'island/'+img+'.png'))
  }
  assert(files.get('src/view/map.css').toString().includes('#f97d1c'))
}
const mapArt=new Map(images())
const green=mapArt.get('life-shaker'),amber=mapArt.get('life-amber')
for(const cup of [green,amber]){
  assert.deepEqual([cup.w,cup.h],[15,22])
  assert.equal(cup.p[2*15+7],-1,'敞口中央透明，不加盖')
  assert.equal(cup.p[5*15+4],-1,'杯沿下方留出透明玻璃')
}
assert.deepEqual(green.p.slice(0,15*6),amber.p.slice(0,15*6),'昼夜共用敞口玻璃杯沿')
assert.equal(green.p[13*15+6],0x52a644)
assert.equal(amber.p[13*15+6],0xdb641c)
const guard=mapArt.get('life-patrol'),helmet=mapArt.get('life-helmet')
const guardPixel=(row,col,x,y)=>guard.p[(row*44+y)*guard.w+col*33+x]
const faye=characters.findIndex(c=>c.name==='王一菲')
const hoodColors=Array.from('<;:^>O',key=>parseInt(palette[key].slice(1),16))
assert.deepEqual([guard.w,guard.h],[33*5,44*characters.length])
for(let row=0;row<characters.length;row++){
  for(const [col,dx,top] of [[0,0,11],[1,-1,11],[2,0,10],[3,1,11],[4,0,10]]){
    const point=(x,y)=>guardPixel(row,col,x+dx,y+top)
    for(let y=-5;y<11;y++)for(let x=3;x<30;x++)
      assert.equal(point(x,y),helmet.p[(y+5)*27+x-3],'整盔随头移动，透明处不能露出原帽')
    for(let y=14;y<=20;y++)for(let x=12;x<=20;x++){
      const key=characters[row].rows[y][x]
      assert.equal(point(x,y),parseInt(palette[key].slice(1),16),'保留角色原脸')
    }
    if(row===faye)for(let y=11;y<24;y++)for(let x=4;x<29;x++)
      assert(!hoodColors.includes(point(x,y)),'帽齿、尖角和帽领不能叠在保安造型上')
  }
}
const salute=mapArt.get('life-salute')
assert.deepEqual([salute.w,salute.h],[33*3,44])
const salutePixel=(frame,x,y)=>salute.p[y*salute.w+33*frame+x]
for(let frame=0;frame<3;frame++){
  for(let y=0;y<44;y++)for(let x=0;x<33;x++){
    const face=x>=12 && y>=25 && y<=31
    if(frame && x>=4 && x<=13 && y>=22 && y<=35 && !face)continue
    assert.equal(salutePixel(frame,x,y),guardPixel(faye,0,x,y),'敬礼不移动盔沿、五官、另一只手和脚点')
  }
  if(frame){
    assert.notEqual(salutePixel(frame,12,35),guardPixel(faye,0,12,35),'抬臂时不能留下垂手')
    assert.equal(salutePixel(frame,13,34),guardPixel(faye,0,14,34),'衣袖与肩部连在一起')
  }
}
assert.equal(salutePixel(2,11,22),guardPixel(faye,0,12,35),'敬礼的指尖贴在盔沿下方')
const skin=guardPixel(faye,0,12,35)
const handWidth=y=>Array.from({length:13},(_,x)=>salutePixel(2,x,y)).filter(c=>c===skin).length
assert.deepEqual([22,23,24].map(handWidth),[1,2,2],'指尖收窄，掌心并拢')
for (const [name,img] of mapArt) {
  if(name==='life-bike'){
    // 坐姿沿用长车座和原车轮廓。
    assert.deepEqual([img.w,img.h],[45,26])
    for(let x=25;x<=33;x++){
      assert.equal(img.p[6*img.w+x],-1,'车座上方给人物留白')
      assert.notEqual(img.p[7*img.w+x],-1,'长坐垫必须托住人物')
    }
    for(const wheel of [7,37])assert.notEqual(img.p[25*img.w+wheel],-1,'车轮必须落地')
  }
  if(name==='life-ride'){
    assert.deepEqual([img.w,img.h],[45*24,52*characters.length])
    for(let row=0;row<characters.length;row++){
      const point=(frame,x,y)=>img.p[(row*52+y)*img.w+frame*45+x]
      for(let frame=0;frame<24;frame++){
        for(const x of [7,37])assert.notEqual(point(frame,x,51),-1,'换帧时轮胎仍着地')
      }
      for(let y=0;y<52;y++)for(let x=0;x<45;x++){
        assert.equal(point(0,x,y),point(6,44-x,y),'转向时保留原画')
        // 只有恐龙帽边、领口和帽齿需要替换，眉眼、车身、手和衣服保持原样。
        const hood=row===faye && x>=18 && x<=40 && y>=19 && y<32 &&
          (y<21 || y>29 || x<25 || x>33)
        if(y>=19 && !hood)assert.equal(point(0,x,y),point(12,x,y),'头盔不遮脸')
      }
      if(row===faye)for(let frame=0;frame<6;frame++){
        const down=frame===1||frame===4?1:0
        for(let y=-6;y<24;y++)for(let x=5;x<=27;x++){
          const h=y+8+down
          // 袖口、手套和车把挡住头发时，前景必须与未戴盔的骑行帧相同。
          const before=point(frame,x+13,h)
          const key=y>=0?characters[row].rows[y][x]:'.'
          const foreground=y>=18 && before!==(key==='.'?-1:parseInt(palette[key].slice(1),16))
          const expected=foreground?before:guardPixel(row,0,x,y+11)
          assert.equal(point(frame+12,x+13,h),expected,'左行换盔应与步行一致 '+[frame,x,y])
          assert.equal(point(frame+18,31-x,h),y<11?guardPixel(row,0,32-x,y+11):expected,'右行保持盔字正读')
        }
      }
      for(let frame=0;frame<6;frame++){
        const top=frame===1||frame===4?4:3
        for(let y=0;y<16;y++)for(let x=0;x<27;x++){
          const pixel=helmet.p[y*27+x]
          assert.equal(point(12+frame,16+x,top+y),pixel,'左行头盔随起伏贴合')
          assert.equal(point(18+frame,2+x,top+y),pixel,'右行头盔随起伏贴合且保安字样不能镜像')
        }
      }
      assert.notEqual(point(0,10,44),point(1,10,44),'轮毂随路程转动')
    }
  }
  if(/^life-(dock|shop|dance|academy|lake)$/.test(name)){
    assert.deepEqual([img.w,img.h],[480,270],name+' 需要保留场景两翼和上下留景')
    assert(!img.p.includes(-1),name+' 背景不能露底')
  }
  if(/^tea-.*(day|night)$/.test(name))assert.deepEqual([img.w,img.h],[208,120])
  if(name==='tea-tv')assert.deepEqual([img.w,img.h],[200,28])
  const key='island/'+name+'.png', source=readSource('assets/'+key)
  // 本项目画布只写一个 IDAT，跨 Node 版本比较解压后的像素。
  const pixels=b=>inflateSync(b.subarray(41,41+b.readUInt32BE(33)))
  assert.equal(source.readUInt32BE(16),img.w)
  assert.equal(source.readUInt32BE(20),img.h)
  assert.deepEqual(pixels(source),pixels(png(img)),'请执行 node tools/map.cjs')
  assert.deepEqual(web.get('assets/'+key),source)
  assert.deepEqual(xhs.get('critical/'+key),source)
}
console.log(`登岛地图通过：${trunk.length} 个主路地点、${roads.length-1} 条独立小径、${stops.length**2} 组往返路径及地图素材。`)
