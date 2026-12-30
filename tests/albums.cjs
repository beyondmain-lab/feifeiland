// 只核对源数据、离线绘图结果与静态包，不启动首页。
const assert = require('node:assert/strict')
const zlib = require('node:zlib')
const {cast, poses, images, pose, portraits,neonSource} = require('../tools/albums.cjs')
const {png, pngChunk} = require('../tools/pixels.cjs')
const {collect, readSource} = require('../tools/release.cjs')
const library = require('../art-source/pixel/characters.json')
const exported = new Map(images())
const sheet = exported.get('characters/motion')
assert.deepEqual(cast.map(actor=>actor.name),['姒婴','霍染','穗禾','韩雪','阮苏','知鹤','林兮','卿瑶','肖宝丽','柳如烟','郑异','路云溪',
  '乌潋紫','黎雯','红鸾','林茹','琴姬','迦耶','王一菲',
  '幽璃','杨心遥','萧情','连清','陆筱杉','徐小慧','朝颜','龙芷'])
assert.deepEqual(library.characters.map(c=>c.name),cast.map(actor=>actor.name))
assert.deepEqual([sheet.w,sheet.h],[693,1188])
const {finaleRows,finaleSeat,finaleOrbit,finaleConstellation}=require('../src/view/finale-art.js')
const ensemble=finaleRows(cast.map((actor,row)=>({row,first:actor.name==='王一菲'})))
assert.deepEqual(ensemble.map(row=>row.length),[9,9,9])
assert.deepEqual([].concat(...ensemble).sort((a,b)=>a-b),cast.map((actor,row)=>row))
assert.equal(cast[ensemble[2][4]].name,'王一菲')
const stars=finaleConstellation(cast.length)
assert.equal(new Set(stars.map(p=>p.join(','))).size,cast.length,'每位成员在数字 10 上各有一颗星')
for(const [x,y] of stars)assert(x>=6 && x<=186 && y>=6 && y<=80,'为周年文字留白')
// 模拟扣完工具栏、底部控件和安全区的星河尺寸，同一套位置供画布和按钮使用。
for(const [width,height] of [[320,244],[375,490],[390,674],[480,144],[568,201],[736,274],[844,280],[768,828],[1366,615],[1920,960]]){
  const hits=finaleOrbit(width,height,cast.length)
  assert.equal(hits.length,cast.length,'全员必须同时出现')
  for(const [i,{x,y,size}] of hits.entries()){
    assert(size>=44,'星位可点区域 '+width+'×'+height)
    assert(x>=size/2 && x<=width-size/2 && y>=size/2 && y<=height-size/2,'星位触区不能裁切')
    for(const hit of hits.slice(0,i)){
      const distance=(hit.size+size)/2
      assert(Math.abs(x-hit.x)>=distance || Math.abs(y-hit.y)>=distance,'星位触区不能重叠')
    }
  }
}
for(const [j,line] of ensemble.entries()){
  for(const i of line.keys()){
    const [cx,foot]=finaleSeat(j,i,line.length)
    assert(cx>=16 && cx<=367 && foot>=38 && foot+6<192,'合照人物不裁切，不挡题字')
  }
}
const web = collect(), xhs = collect(true)
// 衣橱不用浏览器读回 PNG，但所有原画、闭眼、转身格必须与相册对应帧逐格一致。
const wardrobe=require('../src/view/neon-cast.generated.js')
const baoli=cast.find(actor=>actor.name==='肖宝丽')
assert.deepEqual(wardrobe.frames[0],library.characters.find(c=>c.name===baoli.name).rows)
for(const column of [0,2,14,15,16,17,18,19,20]){
  const source=pose(baoli,column)
  const pixels=wardrobe.frames[column].join('').split('').map(k=>k==='.'?-1:parseInt(wardrobe.palette[k].slice(1),16))
  assert.deepEqual(pixels,Array.from(source.p.slice(11*33)),poses[column]+' 请核对衣橱帧')
}
for(const files of [web,xhs]){
  const name='src/view/neon-cast.generated.js',html=files.get('index.html').toString()
  assert(html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/neon-art.js'))
  assert.equal(files.get(name).toString().replace(/\r/g,''),neonSource(),'请执行 node tools/albums.cjs 更新衣橱原画')
}
for (const id of ['albums','map','editor','huo']) {
  assert(web.get('src/view/'+id+'.css').toString().includes('background-size:2100% auto'),id+' 图集缩放比例不符')
}
const posterCSS=web.get('src/view/selection.css').toString()
assert.match(posterCSS,/\.poster-people>span\s*\{[^}]*aspect-ratio:33\/44[^}]*background-size:auto 2700%/,'剧场选片头像应按原图比例显示')
assert.match(posterCSS,/\.poster-people>span\s*\{[^}]*background-size:2100% 2700%/,'旧设备按 21 列 27 行取帧')
const sceneNames=['studio','forest','river','city','palace']
const plan=require('../src/view/scene-list.js')
const reels=require('../src/core/reels.js')
const views=plan(sceneNames.map((name,i)=>({name,id:i>=2?'duel':undefined,image:'./assets/pixel/scenes/'+name+'.png'})),
  ...['lantern','curtain','neon','huo','heart','detour'].map(id=>require('../src/core/'+id+'.js')))
const allExtras=Object.keys(reels.progress.extraEditions)
assert.deepEqual(new Set(views.map(item=>item.id).filter(Boolean)),
  new Set([...reels.ids,...allExtras,'finale']))
assert.equal(new Set(views.map(item=>item.group+' · '+item.name)).size,views.length)
for(const [id,count] of Object.entries({lantern:5,curtain:5,escape:3,cloud:3,duel:3,neon:6,kiss:5,date:5,detour:8})){
  assert.equal(views.filter(v=>v.id===id).length,count,id+' 应覆盖每处取景')
}
const travel=plan.travel(views)
const keys=travel.map(v=>v.key)
assert.equal(keys.length,26)
assert.equal(new Set(keys).size,keys.length)
assert.deepEqual(travel.filter(v=>v.night).map(v=>v.key),['cape','tea','sofa','studio'])
assert.deepEqual(new Set(travel.map(v=>v.id).filter(Boolean)),new Set([...reels.ids,...allExtras,'finale']))
const visible=travel.filter(photo=>reels.progress.listed(photo.id))
assert.equal(visible.length,24)
assert.deepEqual(new Set(visible.map(v=>v.id).filter(Boolean)),new Set([...reels.ids,...reels.progress.extras,'finale']))
assert(travel.every(p=>p.name && p.group && (p.hint || ['dock','cape'].includes(p.key))))
const travelState=reels.progress.reset({})
const restore=()=>plan.restore(travel,travelState,reels.progress,require('../src/core/heart.js').goal)
assert.deepEqual(restore(),['cape','dock'])
travelState.travel=['kiss','date','detour']
assert.deepEqual(restore(),['cape','dock','kiss','date','detour'])
assert.deepEqual(visible.filter(photo=>restore().includes(photo.key)).map(photo=>photo.key),['cape','dock','detour'])
travelState.travel=[]
// 直达北电拍照和手动打板是两件事。已有影集的旧档也可能只拿到了场记板。
const directAcademy=readSource('src/view/home.js').toString().match(/if\s*\(location\.hash==='#academy'\)\s*\{([^}]+)\}/)
assert(directAcademy && /life\.visit\('academy'\)[\s\S]*IslandAlbum\.remember\('academy'\)/.test(directAcademy[1]))
travelState.travel=['cape','dock','academy']
assert.deepEqual(restore(),['cape','dock','academy'])
assert.deepEqual(travelState.life.items,[])
travelState.travel=['cape','dock','tea']
travelState.life.items=['board']
assert.deepEqual(restore(),['cape','dock','academy','tea'])
travelState.travel=restore()
assert.deepEqual(restore(),['cape','dock','academy','tea'])
travelState.life.items=[]
travelState.travel=['fan','fan','unknown',null]
assert.deepEqual(restore(),['cape','dock','fan'])
delete travelState.travel
travelState.opened=['cloud','lantern','duel','finale']
travelState.life.items=['board','pendant']
assert.deepEqual(restore(),['cape','dock','academy','tea','studio'])
travelState.films=['cloud','lantern','duel']
travelState.detour.seen=2
travelState.heart.gifts[3]=require('../src/core/heart.js').goal
assert.deepEqual(restore(),['cape','dock','academy','tea','studio','cloud','fan','yard','duel','palace','date','detour'])
travelState.festival=[0,1]
assert(restore().includes('lotus'))
assert(!restore().includes('fireworks'))
travelState.neon.seen=[1,2,3]
assert(!restore().includes('neon'))
travelState.neon.looks[0]=require('../src/core/neon.js').fresh().look
assert(restore().includes('neon'))
travelState.travel=keys.slice().reverse()
assert.deepEqual(restore(),keys)
reels.progress.reset(travelState)
assert.deepEqual(restore(),['cape','dock'])
for(const [files,root] of [[web,'assets/'],[xhs,'critical/']]){
  for(const name of ['tea-empty','travel-cat'])assert(files.has(root+'island/'+name+'.png'))
  assert(files.has('src/view/scene-list.js'))
  for(const item of views)if(item.image)assert(files.has(item.image.replace('./assets/',root)),item.name)
  const album=files.get('src/view/albums.js').toString()
  const list=album.match(/scenes:\s*\[([^\]]+)\]/)[1]
  assert.equal(list.match(/id:'duel'/g).length,3)
  const names=source=>[...source.matchAll(/pixel\/scenes\/(\w+)\.png/g)].map(m=>m[1])
  assert.deepEqual(names(list),sceneNames,'后台选片静帧不应出现在相册')
  const active=new Set(['theatre','finale'].flatMap(name=>names(files.get('src/view/'+name+'.js').toString())))
  assert.deepEqual(active,new Set(sceneNames),'请核对关卡实景与相册')
  const required=new Set([...active,...Object.values(require('../src/view/selection.js').billScenes)])
  const packaged=[...files.keys()].filter(k=>k.startsWith(root+'pixel/scenes/'))
  assert.deepEqual(new Set(packaged),new Set([...required].map(id=>root+'pixel/scenes/'+id+'.png')))
  assert.deepEqual(new Set(names(album)),required,'相册与选片必须覆盖需要的静帧')
  for(const old of ['album','clouds','flowers','gulls','heart','island','lighthouse','projector','sail','sea','title']){
    assert(!files.has(root+'island/'+old+'.png'),'已停用的首页素材不应入包 '+old)
  }
}
const viewer = web.get('src/view/albums.js').toString()
const people = viewer.match(/people:\s*\[([^\]]+)\]/)
assert(people,'缺少人物清单')
assert.deepEqual([...people[1].matchAll(/name:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]),
  cast.map(actor=>actor.name),'请核对相册清单与图集行序')
const featured = [...people[1].matchAll(/name:\s*'([^']+)'[^}]*?first:\s*true/g)]
assert.deepEqual(featured.map(m=>m[1]),['王一菲'],'王一菲应为唯一置顶人物')
assert(viewer.includes('draw(portrait, person.row, column, scale)') &&
  viewer.includes('draw(cell, item.row, 0, 1)'),'动作和缩略图须读取人物图集行号')
// 仅读取动作数据，确认各按钮可选且连播覆盖整行图集，不执行页面代码。
const html = web.get('index.html').toString()
assert(html.includes('>旅行影集</button>'))
for(const control of ['travel-blank','travel-time','travel-cast','travel-count','travel-hint']){
  assert(html.includes('id="'+control+'"') && viewer.includes("'#"+control+"'"))
}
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
// 逐行标记侧辫的可见格，空格仍需核对另一侧的镜像。坐标从原画第 19 行开始。
function braidPixel(name,angle,x,y) {
  const dragon=name==='龙芷'
  const start=[8,11,17,21,22,null,null][angle]
  const braid=dragon ? [' XK','XKK',' XK','XK','XKK',' XK',' X','  X'] :
    [' XK','XKK',' XK','XK','XKK',' X','  X']
  const key=start===null ? null : braid[y-19]?.[angle<3 ? x-start : start-x]
  if (key==='K' || key==='X') return key==='K' ? 0x2b2b2b : 0
  const thin=[23,null,null,10,15,12,9][angle]
  if (dragon && thin!==null && y>=19 && y<=25 && x===thin-(y%2 ? 0 : 1)) return 0x2b2b2b
}
for (const [i,actor] of cast.entries()) {
  const source = library.characters.find(c=>c.name===actor.name)
  const still = pose(actor,0)
  const whiteCount={幽璃:0,杨心遥:0,萧情:3,连清:0,陆筱杉:15,徐小慧:5,朝颜:0,龙芷:9}
  if (Object.hasOwn(whiteCount,actor.name)) {
    assert.equal(still.p.filter(c=>c===0xffffff).length,whiteCount[actor.name],actor.name+' 白色与透明格不符')
    const sway=pose(actor,4)
    for(let y=16;y<=18;y++) {
      const start=(y+11)*33+12
      assert.deepEqual(sway.p.slice(start,start+9),still.p.slice(start,start+9),actor.name+' 轻摆不应覆盖双眼')
    }
  }
  if (actor.name==='王一菲') {
    // 还原整体跳高后核对帽子和人物笑眼。回落时帽子归位。
    for (const [column,lift,hat] of [[4,0,1],[6,5,1],[7,8,1],[8,4,0]]) {
      const frame=pose(actor,column)
      for (let y=0;y<44-lift;y++) {
        const src=y+lift
        const row=src<24 ? src+hat : src
        const expected=still.p.slice(row*33,row*33+33)
        if (lift && src>=27 && src<=29) {
          const smile=['FFF','FXF','XFX'][src-27]
          for (const x of [12,18]) expected.set([...smile].map(k=>parseInt(library.palette[k].slice(1),16)),x)
        }
        assert.deepEqual(frame.p.subarray(y*33,y*33+33),expected,
          '恐龙帽位移或发际线错误，姿势 '+column+' 第 '+y+' 行')
      }
    }
    // B 版的帽子没有表情，白齿只在帽檐。按每帧帽顶定位，兼容抬帽与跳跃。
    const color=key=>parseInt(library.palette[key].slice(1),16)
    for (const col of poses.keys()) {
      const frame=pose(actor,col)
      const top=Math.floor(frame.p.findIndex(c=>c!==-1)/33)
      const ridge=frame.p.subarray((top+2)*33,(top+3)*33)
      const peak=frame.p.subarray(top*33,(top+1)*33).indexOf(color('<'))
      assert.equal(ridge.filter(c=>c!==-1).length,5,poses[col]+' 帽顶两侧不留尖角')
      assert.deepEqual([...ridge.slice(peak-2,peak+3)],[...'<;;;<'].map(color),poses[col]+' 只保留中央背棘')
      assert(!frame.p.includes(color('|')) && !frame.p.includes(color('$')),poses[col]+' 帽子不带眼睛和腮红')
      const brim=frame.p.subarray((top+11)*33,(top+13)*33)
      assert.equal(brim.includes(color('O')),col<16 || col>18,poses[col]+' 帽檐白齿朝向')
      assert(!frame.p.subarray((top+13)*33).includes(color('O')),poses[col]+' 下巴不露齿')
    }
    for(let x=12;x<=20;x++)assert.equal(still.p[31*33+x],color('F'),'脸颊下方应为连续肤色')
    const rear=pose(actor,17)
    for(let y=6;y<=25;y++) assert.equal(rear.p[(11+y)*33+16],color(';'),'背面骨架应连续')
  }
  if (actor.name==='韩雪') {
    const sway = pose(actor,4)
    for(let y=0;y<44;y++) for(let x=0;x<33;x++) {
      const offset=y*33+x
      const changed=still.p[offset]!==sway.p[offset]
      const edge=y===36 ? 6 : 7
      assert.equal(changed,y>=34 && y<=36 && [edge,edge+1].includes(Math.abs(x-16)),
        '韩雪轻摆应只改变两侧发梢 '+x+','+y)
    }
  }
  const added = poses.slice(10).map((_,n)=>pose(actor,n+10).p)
  for (let n=0;n<added.length;n++) {
    for (let k=0;k<n;k++) assert.notDeepEqual(added[n],added[k],actor.name+' 新姿势重复')
  }
  const top = pixels=>Math.floor(pixels.findIndex(c=>c!==-1)/33)
  assert.deepEqual(added.slice(0,4).map(p=>top(p)-top(still.p)),[0,-1,0,-1],'换步应抬高一格')
  for (let view=0;view<3;view++) {
    const right=added[4+view], left=added[10-view]
    for (let y=0;y<44;y++) for (let x=0;x<33;x++) {
      // 单侧饰品分别按朝向核对，其他像素仍须严格镜像。
      if (actor.name==='徐小慧' || actor.name==='龙芷') {
        const a=braidPixel(actor.name,view,x,y-11), b=braidPixel(actor.name,6-view,32-x,y-11)
        if (a!==undefined) assert.equal(right[y*33+x],a,actor.name+' 右转发绺')
        if (b!==undefined) assert.equal(left[y*33+32-x],b,actor.name+' 左转发绺')
        if (a!==undefined || b!==undefined) continue
      }
      if (['阮苏','黎雯'].includes(actor.name) && y===30 && x===[13,17][view]) {
        assert.equal(right[y*33+x],actor.name==='阮苏' ? 0xf7e5b7 : 0xdfc087)
        assert.equal(left[y*33+32-x],actor.name==='阮苏' ? 0x2b2b2b : 0x522d03)
        continue
      }
      if (actor.name==='知鹤' && y>=13 && y<=18) {
        const row=source.rows[y-11]
        const color=k=>k==='.' ? -1 : parseInt(library.palette[k].slice(1),16)
        const key=row[x+(view ? 1 : 0)] || '.'
        assert.equal(right[y*33+x],color(view && x>=21 && 'de'.includes(key) ? '.' : key))
        assert.equal(left[y*33+32-x],color(view ? key : row[32-x]))
        continue
      }
      assert.equal(right[y*33+x],left[y*33+32-x],actor.name+' 左右转身不对称')
    }
  }
  for (const key of ['F','P','B','Y']) {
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
// 首批四张单图保留原编码。新角色和完整横排图按矩阵逐格重建。
for (const [id,img] of portraits().slice(4)) {
  const file=readSource('assets/pixel/characters/'+id+'.png')
  assert(png(img).equals(normalizePng(file,img,id)),id+' 静态原画需重新导出')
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
console.log('相册核对通过，%d 处取景、%d 张旅行照、%d 张选片备用图、%d 位人物、每人 %d 个动作帧。',views.length,travel.length,exported.size-1-sceneNames.length,cast.length,poses.length)
