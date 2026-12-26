// 只负责镜头、指针和人物表现。路程计算独立于屏幕像素和浏览器。
function createIslandMap(state, places, visit) {
  'use strict'
  const $ = id => document.getElementById(id)
  const {size,stops,main,destination,route,forward} = IslandTrails
  const view = $('viewport'), plane = $('terrain'), player = $('traveler')
  const overview = $('overview'), marker = $('destination'), panel = $('panel')
  const clamp = (x,min,max) => Math.max(min,Math.min(x,max))
  let position = stops[0], target = null, gesture = null
  let scale = 1, x = 0, y = 0, follow = true, full = false
  let lastWidth=0, lastHeight=0
  let frame = 0, last = 0, traveled = 0, path, returning = false
  const visible = () => !$('explore').hidden
  const signs = stops.map(stop => {
    const button = document.createElement('button')
    button.className = 'map-stop' + (stop.road.junction ? ' detour' : '')
    button.textContent = stop.name
    button.setAttribute('aria-label','前往' + stop.name)
    button.style.left = 100*stop.x/size[0]+'%'
    button.style.top = 100*stop.y/size[1]+'%'
    // 指针统一由地图处理，避免拖动释放后的合成 click 再次选点。
    button.addEventListener('click',event => { if (event.detail===0) go(stop) })
    button.addEventListener('focus',() => {
      if (gesture || full) return
      view.scrollTop = view.scrollLeft = 0
      follow = false
      camera(view.clientWidth/2-stop.x*scale,view.clientHeight/2-stop.y*scale)
    })
    plane.append(button)
    return button
  })
  function camera(left,top) {
    const w=view.clientWidth, h=view.clientHeight
    function axis(offset,length,a,b) {
      const low=length*.5-b*scale, high=length*.5-a*scale
      return Math.round(clamp(offset,low,high))
    }
    x=axis(left,w,45,310)
    y=axis(top,h,46,212)
    plane.style.transform='translate3d('+x+'px,'+y+'px,0)'
    view.style.backgroundPosition=x+'px '+y+'px'
  }
  function center() {
    const w=view.clientWidth,h=view.clientHeight
    // 高屏多留一些视野给北侧陆地，在码头能看到向西延伸的第一段路。
    const cx = full ? 180 : clamp(position.x, Math.min(180,w*.40/scale),Math.max(180,360-w*.40/scale))
    const cy = full ? 130 : clamp(position.y,Math.min(130,h*.35/scale),Math.max(130,260-h*.34/scale))
    const lead = full || position.road!==main ? 0 : Math.max(0,1-position.s/110)*Math.min(32*scale,.22*w)
    camera(w/2-cx*scale+lead,h/2-cy*scale-(full?7:0))
  }
  function draw(column) {
    player.style.left=Math.round(position.x*scale)+'px'
    player.style.top=Math.round(position.y*scale)+'px'
    const unit=Number(player.dataset.scale)
    player.style.backgroundPosition=(-column*33*unit)+'px '+(-3*44*unit)+'px'
    if (follow) center()
  }
  function layout() {
    if (!visible()) return
    const w=view.clientWidth,h=view.clientHeight
    // 拖到远处后转屏，以原镜头中心为锚点重新计算偏移。
    const focusX=(lastWidth/2-x)/scale, focusY=(lastHeight/2-y)/scale
    lastWidth=w
    lastHeight=h
    const fit=Math.min((w-12)/344,Math.max(140,h-114)/226)
    scale=full ? fit : Math.max(3,Math.round(Math.max(w/248,h/215)))
    plane.style.width=size[0]*scale+'px'
    plane.style.height=size[1]*scale+'px'
    view.style.backgroundSize=64*scale+'px '+64*scale+'px'
    view.classList.toggle('mini',scale<1.8)
    const unit=full ? Math.max(1,Math.floor(scale*.56)) : clamp(Math.round(scale*.57),2,5)
    player.dataset.scale=unit
    player.style.width=33*unit+'px'
    player.style.height=44*unit+'px'
    player.style.margin=(-37*unit)+'px 0 0 '+(-16*unit)+'px'
    if (target) mark()
    overview.setAttribute('aria-pressed',String(full))
    overview.querySelector('span').textContent=full?'近看':'全岛'
    draw(0)
    if (full) center()
    else if (!follow) camera(w/2-focusX*scale,h/2-focusY*scale)
  }
  function mode(all) {
    full=all
    follow=!full
    layout()
  }
  function describe() {
    const next=forward(position)
    const away=position.road.junction
    $('here').textContent=target ? '前往'+(target.name || '路口') : position.name || (away?'林荫小径':'岛上小路')
    $('directions').textContent=target ? '沿路行走中 · 可重新选点' : away ? '沿小径原路返回' : '点地面行走 · 拖动看地图'
    $('onward').textContent=target ? '停在这里' : (away?'返回':position.id==='stage'?'回到':'去')+(next.name || '主路')+' ›'
    signs.forEach((b,i) => {
      const stop=stops[i]
      b.classList.toggle('current',position===stop && !target)
      b.classList.toggle('selected',stop===target)
      b.classList.toggle('found',state.found.includes(places.findIndex(place=>place.id===stop.id)))
    })
  }
  function mark() {
    marker.hidden=false
    marker.style.left=target.x*scale+'px'
    marker.style.top=target.y*scale+'px'
  }
  function stop() {
    cancelAnimationFrame(frame)
    target=null
    marker.hidden=true
    draw(0)
    describe()
  }
  function tick(now) {
    if (!target) return
    if (!document.hidden && !panel.open && !$('theatre').open && !gesture) {
      const dt=last ? Math.min(50,now-last) : 0
      traveled+=dt*.045
      if (traveled>=path.length || state.still) {
        const reached=target
        position=reached
        stop()
        // 从小径返回只停在岔口，不触发主路地点的收集或弹窗。
        if (reached.name && !returning) visit(reached)
        return
      }
      position=path.sample(traveled)
      draw(10+Math.floor(traveled/5)%4)
    }
    last=now
    frame=requestAnimationFrame(tick)
  }
  function go(point,backToRoad=false) {
    if (!visible() || panel.open) return
    cancelAnimationFrame(frame)
    target=point
    returning=backToRoad
    path=route(position,target)
    last=traveled=0
    mode(false)
    describe()
    frame=requestAnimationFrame(tick)
  }
  function pick(event) {
    const bounds=view.getBoundingClientRect()
    const local=IslandViewport.point(bounds,event.clientX,event.clientY,IslandViewport.current.turned)
    const point={x:(local.x-x)/scale,y:(local.y-y)/scale}
    // 同时接受建筑本体和脚下的落点。空地投影到最近路段，海面远处不触发行走。
    const end=destination(point,scale)
    if (end) go(end)
  }
  view.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button!==0) return
    event.preventDefault()
    gesture={id:event.pointerId,left:x,top:y,x:event.clientX,y:event.clientY,drag:false,
      stop:stops[signs.indexOf(event.target)]}
    view.setPointerCapture(event.pointerId)
  })
  function pan(event) {
    if (!gesture || gesture.id!==event.pointerId) return
    const {x:dx,y:dy}=IslandViewport.delta(event.clientX-gesture.x,event.clientY-gesture.y,IslandViewport.current.turned)
    if (!gesture.drag && Math.hypot(dx,dy)<7) return
    gesture.drag=true
    if (!full) {
      follow=false
      camera(gesture.left+dx,gesture.top+dy)
    }
  }
  view.addEventListener('pointermove',pan)
  view.addEventListener('pointerup',event => {
    if (!gesture || gesture.id!==event.pointerId) return
    pan(event)
    const {drag,stop}=gesture
    gesture=null
    if (!drag) stop ? go(stop) : pick(event)
  })
  function cancel(event) {
    if (gesture && gesture.id===event.pointerId) gesture=null
  }
  view.addEventListener('pointercancel',cancel)
  view.addEventListener('lostpointercapture',cancel)
  $('onward').addEventListener('click',()=>target ? stop() : go(forward(position),position.road!==main))
  $('locate').addEventListener('click',()=>mode(false))
  overview.addEventListener('click',()=>mode(!full))
  window.addEventListener('islandlayout',()=>{gesture=null;layout()})
  if (typeof ResizeObserver!=='undefined') new ResizeObserver(layout).observe(view)
  return {
    enter() { mode(false); describe() },
    leave() { gesture=null; stop() },
    refresh:describe
  }
}
