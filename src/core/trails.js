// 地图单位与图像分辨率分开。渲染、离线绘制、测试共用这棵无环路网。
const IslandTrails = (() => {
  'use strict'
  const size = [512,372]
  const distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y)
  const stops = []
  // 节点的坐标是脚下的落点，点击范围向上覆盖地标本体。
  const widths = {academy:33,dance:33,lake:12,light:32,fireworks:11,dock:12,detour:19,shop:19,finale:27}
  // 只修圆主路的普通折角。站点和岔口必须精确经过，木栈桥保持直板拼接。
  function bend([x,y,id],i,points) {
    if (id || !i || i===points.length-1) return [points[i]]
    const [a,b]=points[i-1], [c,d]=points[i+1]
    const before=Math.hypot(a-x,b-y), after=Math.hypot(c-x,d-y)
    const trim=Math.min(12,before*.45,after*.45)
    return Array.from({length:6},(_,j)=>{
      const t=j/5, u=trim*(1-t)**2/before, v=trim*t*t/after
      return [x+(a-x)*u+(c-x)*v,y+(b-y)*u+(d-y)*v]
    })
  }
  function road(points, junction) {
    const line = { points, vertices:[], length:0, junction, radius:junction?4:7 }
    for (const [x,y,id,name] of junction ? points : points.flatMap(bend)) {
      const last = line.vertices[line.vertices.length-1]
      if (last) line.length += distance(last,{x,y})
      const v = { x,y,s:line.length,road:line,id,name }
      line.vertices.push(v)
      if (name) {
        v.artX=id==='light'?x+13:id==='fireworks'?x+12:x
        v.width=widths[id] || 24
        v.height=({dock:6,lake:13,shop:24,detour:44,light:45,fireworks:17,escape:63})[id] || 53
        stops.push(v)
      }
    }
    return line
  }
  // 正片和特演沿用剧场 ID。仅带 id 的中间折点是岔口，不作为到站地点。
  const main = road([
    [221,318,'dock','登岛码头'],[221,299,'school'],[221,258],[214,251],[170,251],
    [154,235,'cover','时尚编辑部'],[116,235],[86,214],[86,185,'cloud','穗羽云桥'],
    [107,171],[144,157],[144,129,'lantern','萧府灯阵'],[150,129],[163,142],
    [163,158],[178,173],[182,173,'pier'],[202,173],[218,190],[233,190,'curtain','露天剧场'],
    [244,190],[264,210],[278,210],[301,231],[320,231,'hongluan','桃林食铺'],
    [332,231],[355,208],[389,208],[403,194],[403,181,'neon','霓虹衣橱'],
    [389,181],[376,168],[361,149,'fork'],[382,130],[390,106,'duel','赤伞破阵'],
    [341,106],[320,127],[320,139],[302,139,'qin','湖畔琴台'],[281,139],
    [281,106],[275,100],[275,81],[228,81,'escape','云城钟楼'],
    [189,81],[172,64,'finale','星光舞台']
  ])
  const trunk = id => main.vertices.find(v => v.id === id)
  // 前九盏对应节目单，最后一盏留给终章。离线舞台和地图亮灯共用坐标。
  const stage=trunk('finale')
  const footlights=[-5,-4,-3,-2,-1,1,2,3,4,5].map(i=>({
    x:stage.x+Math.sign(i)*(3+Math.abs(i)*4)-1,y:stage.y-13-(Math.abs(i)>3?2:1)
  }))
  function spur(id,points) {
    const start = trunk(id)
    return road([[start.x,start.y],...points],start)
  }
  const roads = [main,
    spur('school',[[157,299,'academy','北京电影学院']]),
    spur('school',[[274,299,'dance','北舞附中']]),
    spur('lantern',[[120,129],[99,116],[99,104],[68,104,'light','肥肥茶话会'],
      [54,101],[43,94],[40,85],[43,75],[42,65,'fireworks','烟花滩']]),
    spur('pier',[[194,161],[194,141,'lake','湖畔栈台']]),
    spur('fork',[[345,165],[327,165,'shop','海边小铺']]),
    spur('duel',[[415,106],[427,116],[448,116,'detour','爱心长椅']])
  ]
  function interpolate(a,b,t) {
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,road:a.road,s:a.s+(b.s-a.s)*t}
  }
  function at(line,s) {
    const vs = line.vertices
    if (s<=0) return vs[0]
    if (s>=line.length) return vs[vs.length-1]
    const i = vs.findIndex(v => v.s>=s)
    const a = vs[i-1], b = vs[i]
    return interpolate(a,b,(s-a.s)/(b.s-a.s))
  }
  function nearest(point) {
    let best = null, min = Infinity
    for (const line of roads) {
      line.vertices.slice(1).forEach((b,i) => {
        const a = line.vertices[i]
        const t = ((point.x-a.x)*(b.x-a.x)+(point.y-a.y)*(b.y-a.y))/((b.s-a.s)**2)
        const p = interpolate(a,b,Math.min(1,Math.max(0,t)))
        const d = distance(point,p)
        if (d<min) { best=p; min=d }
      })
    }
    return best
  }
  function destination(point,scale) {
    const foot=nearest(point)
    const gap=distance(point,foot)
    const station=stops.find(v=>distance(v,foot)<5)
    // 北影的屋顶、琴台周围的留白等与路面相交。先认路面，再给地标扩展触控范围。
    // 南岸栈桥本身就是码头，包含连接主路的第一截木板。
    const dock=stops[0]
    if (point.x>=dock.x-30 && point.x<=dock.x-10 && point.y>=dock.y-13 && point.y<=dock.y+4) return dock
    if (Math.abs(point.x-dock.x)<=12 && point.y>=dock.y-10 && point.y<=dock.y+32) return dock
    if (gap<=foot.road.radius) return station || foot
    // 烟花箱和茶摊的宽触区有交叠，先识别箱子本身。
    const stall=stops.find(v=>v.id==='fireworks')
    if(Math.abs(point.x-stall.artX)<=8 && point.y>=stall.y-14 && point.y<=stall.y+2)return stall
    let best, min=Infinity
    for (const v of stops) {
      const dx=Math.max(0,Math.abs(point.x-v.artX)-v.width)
      const dy=point.y-v.y
      const d=Math.min(distance(v,point),Math.hypot(dx,dy-Math.max(-v.height,Math.min(-6,dy))))
      if (d<min) {min=d;best=v}
    }
    if (min<=Math.max(4,7/scale)) return best
    if (gap>35) return null
    return foot
  }
  // 每段只在同一条折线上按里程移动，换路必须先到该支路的唯一连接点。
  function route(from,to) {
    const legs = []
    function add(line,start,end) {
      if (start!==end) legs.push({line,start,end,length:Math.abs(end-start)})
    }
    if (from.road===to.road) add(from.road,from.s,to.s)
    else {
      if (from.road!==main) add(from.road,from.s,0)
      add(main,(from.road.junction || from).s,(to.road.junction || to).s)
      if (to.road!==main) add(to.road,0,to.s)
    }
    const length = legs.reduce((sum,leg) => sum+leg.length,0)
    function sample(d) {
      if (d<=0) return from
      if (d>=length) return to
      for (const leg of legs) {
        if (d<leg.length) return at(leg.line,leg.start+Math.sign(leg.end-leg.start)*d)
        d-=leg.length
      }
      return to
    }
    return {legs,length,sample}
  }
  function forward(point) {
    if (point.road!==main) return point.road.junction
    return stops.find(v => v.road===main && v.s>point.s+0.01) || trunk('escape')
  }
  // 行走提示和按钮动作使用同一份结果。小径返程只走回路口，避免再弹一次片目。
  function onward(point) {
    return {next:forward(point),returning:!!point.road.junction}
  }
  return {size,main,roads,stops,footlights,nearest,destination,route,at,distance,forward,onward}
})()
if (typeof module !== 'undefined') module.exports = IslandTrails
