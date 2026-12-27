// 只负责镜头、指针和人物表现。路程计算独立于屏幕像素和浏览器。
function resolveIslandTraveler(people, name) {
  // 按名字记忆，避免将相册显示顺序误当作图集行号。旧存档沿用韩雪。
  return people.find(person => person.name===name) || people.find(person => person.name==='韩雪') || people[0]
}

function createIslandMap(state, places, theatre, visit, controls) {
  'use strict'
  const {openPanel,store} = controls
  const $ = id => document.getElementById(id)
  const {size,stops,destination,route,onward} = IslandTrails
  const view = $('viewport'), plane = $('terrain'), player = $('traveler')
  const overview = $('overview'), marker = $('destination'), panel = $('panel')
  const {people,draw:portrait} = IslandAlbum
  const change = $('change-traveler')
  let traveler = resolveIslandTraveler(people,state.traveler)
  function showTraveler() {
    state.traveler = traveler.name
    change.setAttribute('aria-label','换人，当前为'+traveler.name)
    portrait(change.firstElementChild,traveler.row,0,1)
  }
  showTraveler()
  const fit=createFittingRoom(panel,person=>{
    if(person===traveler)return
    traveler=person
    showTraveler()
    draw(0)
    store()
  })
  change.addEventListener('click',()=>{
    openPanel('travelers','切换人物')
    fit(traveler,position)
  })
  const card=$('arrival')
  const side=$('arrival-side')
  const bench=stops.find(stop=>stop.id==='detour')
  const umbrella=bench.road.junction
  side.addEventListener('click',()=>{
    if(position.id==='escape')theatre.open('finale')
    else go(position===umbrella?bench:umbrella,position===bench)
  })
  function dismiss(returnFocus=false) {
    const restore=returnFocus || card.contains(document.activeElement)
    card.hidden=true
    $('journey').hidden=false
    if (restore) $('onward').focus({preventScroll:true})
  }
  function arrive(stop) {
    IslandSound.fx('arrive')
    visit(stop)
    present(stop)
  }
  function present(stop) {
    const reel=theatre.preview(stop.id)
    if (!reel) return
    side.hidden=stop!==umbrella && stop!==bench && stop.id!=='escape'
    side.textContent=stop.id==='escape'?'终章 · '+FinaleRules.title:stop===umbrella?'岔路 · 番外三 ›':'‹ 返回赤伞'
    $('arrival-title').textContent=reel.name
    $('arrival-cast').textContent=reel.edition+' · '+reel.who
    const art=$('arrival-art')
    art.dataset.stop=stop.id
    art.style.setProperty('--cast-row',reel.row || 0)
    $('journey').hidden=true
    card.hidden=false
    $('arrival-play').focus({preventScroll:true})
  }
  $('arrival-play').addEventListener('click',()=>theatre.open(position.id))
  $('arrival-hide').addEventListener('click',()=>dismiss(true))
  const clamp = (x,min,max) => Math.max(min,Math.min(x,max))
  let position = stops[0], target = null, gesture = null
  const dockRoad=position.road,lakeRoad=stops.find(stop=>stop.id==='lake').road
  let scale = 1, x = 0, y = 0, follow = true, full = false
  let campusFrame=null
  const stage=$('explore').parentElement
  let lastWidth=0, lastHeight=0
  let frame = 0, last = 0, traveled = 0, path, returning = false
  const visible = () => !$('explore').hidden
  const signs = stops.map(stop => {
    const button = document.createElement('button')
    button.className = 'map-stop' + (stop.road.junction ? ' detour' : '')
    button.textContent = stop.name
    button.dataset.stop=stop.id
    button.setAttribute('aria-label','前往' + stop.name)
    button.style.left = 100*stop.x/size[0]+'%'
    button.style.setProperty('--foot',100*stop.y/size[1]+'%')
    button.style.setProperty('--roof',100*(stop.y-stop.height)/size[1]+'%')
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
    x=axis(left,w,35,size[0]-35)
    y=axis(top,h,30,size[1]-32)
    plane.style.transform='translate3d('+x+'px,'+y+'px,0)'
    view.style.backgroundPosition=x+'px '+y+'px'
  }
  function center() {
    const w=view.clientWidth,h=view.clientHeight
    if (campusFrame) {
      camera(campusFrame.x-position.x*scale,campusFrame.y-position.y*scale)
      return
    }
    if (full) {
      camera((w-size[0]*scale)/2,(h-size[1]*scale)/2-8)
      return
    }
    // 靠岸时给陆地多留一些空间，短屏也能看到人物头顶和地标。
    const cx=clamp(position.x,Math.min(size[0]/2,w*.4/scale),Math.max(size[0]/2,size[0]-w*.4/scale))
    const feet=clamp(h*.56,135,h-118)
    camera(w/2-cx*scale,feet-position.y*scale)
  }
  function draw(column) {
    player.style.left=Math.round(position.x*scale)+'px'
    player.style.top=Math.round(position.y*scale)+'px'
    const unit=Number(player.dataset.scale)
    player.style.backgroundPosition=(-column*33*unit)+'px '+(-traveler.row*44*unit)+'px'
    if (follow) center()
  }
  function layout() {
    if (!visible()) return
    const w=view.clientWidth,h=view.clientHeight
    // 拖到远处后转屏，以原镜头中心为锚点重新计算偏移。
    const focusX=(lastWidth/2-x)/scale, focusY=(lastHeight/2-y)/scale
    lastWidth=w
    lastHeight=h
    const fit=Math.min((w-12)/size[0],Math.max(140,h-128)/size[1])
    scale=full ? fit : clamp(Math.round(Math.max(w/316,h/253)),h<400?2:3,Math.max(2,Math.floor((h-112)/85)))
    campusFrame=stage.classList.contains('campus-view') ? campusCamera(w,h,IslandViewport.current.landscape) : null
    if (campusFrame) scale=campusFrame.scale
    plane.style.width=size[0]*scale+'px'
    plane.style.height=size[1]*scale+'px'
    view.style.backgroundSize=64*scale+'px '+64*scale+'px'
    view.classList.toggle('mini',full)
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
    const {next,returning:away}=onward(position)
    $('here').textContent=target ? '前往'+(target.name || '路口') : position.name || (away?'林荫小径':'岛上小路')
    $('directions').textContent=target ? '沿路行走中 · 可重新选点' : away ? '沿小径原路返回' : '点地面行走 · 拖动看地图'
    const reel=!target && !away && theatre.preview(next.id)
    $('next-cast').textContent=reel ? reel.edition+'  ·  '+reel.who : ''
    $('next-stop').textContent=target ? '停在这里' : (away?'返回':position.id==='escape'?'回到':'去')+(next.name || '主路')
    signs.forEach((b,i) => {
      const stop=stops[i]
      b.classList.toggle('upcoming',stop===next && !target && !away)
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
      traveled+=dt*Math.max(.092,path.length/5200)
      if (traveled>=path.length || state.still) {
        const reached=target
        position=reached
        stop()
        // 从小径返回只停在岔口，不触发主路地点的收集或弹窗。
        if (reached.name && !returning) arrive(reached)
        return
      }
      position=path.sample(traveled)
      const boardwalk=position.road===lakeRoad || (position.road===dockRoad && position.s<dockRoad.vertices[1].s)
      IslandSound.fx(boardwalk?'wood':position.road.junction?'grass':'step')
      draw(10+Math.floor(traveled/5)%4)
    }
    last=now
    frame=requestAnimationFrame(tick)
  }
  function go(point,backToRoad=false) {
    if (!visible() || panel.open || $('theatre').open) return
    dismiss()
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
    else dismiss()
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
    dismiss()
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
  $('onward').addEventListener('click',()=>{
    if (target) return stop()
    const action=onward(position)
    go(action.next,action.returning)
  })
  $('locate').addEventListener('click',()=>mode(false))
  overview.addEventListener('click',()=>{dismiss();mode(!full)})
  window.addEventListener('islandlayout',()=>{gesture=null;layout()})
  if (typeof ResizeObserver!=='undefined') new ResizeObserver(layout).observe(view)
  return {
    frameCampus(active) {
      stage.classList.toggle('campus-view',active)
      mode(false)
      if (!active && visible() && !panel.open) $('onward').focus({preventScroll:true})
    },
    enter() { mode(false); describe() },
    rejoin(id) {
      // 直接从剧场回岛也定位在该片的地标，不代替玩家触发到站收集。
      gesture=null
      position=stops.find(stop=>stop.id===(id==='finale'?'escape':id)) || position
      dismiss()
      mode(false)
      stop()
      if(position.id==='escape' && id!=='finale')present(position)
      else $('onward').focus({preventScroll:true})
    },
    leave() { gesture=null; dismiss(); stop() },
    refresh:describe
  }
}
if (typeof module!=='undefined') module.exports={resolveIslandTraveler}
