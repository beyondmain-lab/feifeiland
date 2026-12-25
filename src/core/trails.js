// 地图单位与图像分辨率分开。渲染、离线绘制、测试共用这棵无环路网。
const IslandTrails = (() => {
  'use strict'
  const size = [360,260]
  const distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y)
  const stops = []
  // 放映幕和码头小屋在路边，点击建筑仍应走到门前的路面上。
  const offset = { square:-17,dock:14 }
  function road(points, junction) {
    const line = { vertices:[], length:0, junction }
    for (const [x,y,id,name] of points) {
      const last = line.vertices[line.vertices.length-1]
      if (last) line.length += distance(last,{x,y})
      const v = { x,y,s:line.length,road:line,id,name }
      line.vertices.push(v)
      if (name) {
        v.artX=x+(offset[id] || 0)
        stops.push(v)
      }
    }
    return line
  }
  const main = road([
    [180,206,'dock','登岛码头'],[180,195],[173,189],[148,189],[135,183],[112,183],
    [100,177],[91,177,'field','向日葵田'],[77,177],[66,169],[66,156],[51,143],
    [51,120,'light','岬角灯塔'],[66,120],[81,132],[105,132],[119,140],[144,140],
    [154,144],[180,144,'square','放映广场'],[197,144],[217,155],[228,155],
    [242,169],[257,177],[269,177,'studio','电影工坊'],[282,177],[289,168],
    [289,146],[280,136],[280,120,'fork'],[280,101],[270,92],[270,78],
    [260,69,'house','月下深宅'],[243,69],[228,57],[213,57],[204,54],[180,54,'stage','纪念舞台']
  ])
  const trunk = id => main.vertices.find(v => v.id === id)
  function spur(id,points) {
    const start = trunk(id)
    return road([[start.x,start.y],...points],start)
  }
  const roads = [main,
    spur('light',[[65,107],[65,95],[81,80],[91,80],[101,69,'forest','云上森林']]),
    spur('square',[[180,100,'lake','湖畔栈台']]),
    spur('fork',[[294,120],[301,124],[308,120,'shop','海边小铺']])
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
    let best, min=Infinity
    for (const v of stops) {
      const h=v.id==='light'?36:v.id==='lake'?5:21
      const dx=point.x-v.artX, dy=point.y-v.y
      const d=Math.min(distance(v,point),Math.hypot(dx,dy-Math.max(-h,Math.min(-5,dy))))
      if (d<min) {min=d;best=v}
    }
    if (min<=Math.max(14,18/scale)) return best
    const foot=nearest(point)
    if (distance(point,foot)>35) return null
    return stops.find(v=>distance(v,foot)<5) || foot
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
    return stops.find(v => v.road===main && v.s>point.s+0.01) || trunk('house')
  }
  return {size,main,roads,stops,nearest,destination,route,at,distance,forward}
})()
if (typeof module !== 'undefined') module.exports = IslandTrails
