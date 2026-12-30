// 只负责镜头、指针和人物表现。路程计算独立于屏幕像素和浏览器。
function resolveIslandTraveler(people, name) {
  // 优先恢复已保存的人物。首次登岛按名字定位本人，不依赖相册排序。
  return people.find(person => person.name===name) || people.find(person => person.name==='王一菲') || people[0]
}

// 沿路里程转为车轮转角。南北路段延续上一次朝向，避免垂直路段抖动。
function ridingPose(distance,scale,unit,dx,right){
  return {frame:Math.floor(distance*scale/(unit*8))%6,right:dx===0?right:dx>0}
}
// 木牌随栈桥定位，字和触区不随全岛视图缩小。全景引线接栈桥右下角的桩。
function dockNotice(scale,full,width,height){
  const short=full && height<480
  const dx=short?Math.ceil(53*scale+84):Math.min(Math.max(34*scale,full?78:94),width/2-48)
  const dy=short?-20:Math.max(full?-7*scale:10*scale-40,(full?38:48)-19*scale)
  return {dx,dy,reach:Math.round(dx-10*scale),pin:Math.round(31*scale-dy)}
}
function createIslandMap(state, theatre, visit, controls) {
  'use strict'
  const {openPanel,store} = controls
  const $ = id => document.getElementById(id)
  const {size,stops,destination,route,onward} = IslandTrails
  const {progress,program}=ReelRules
  const view = $('viewport'), plane = $('terrain'), player = $('traveler')
  const overview = $('overview'), marker = $('destination'), panel = $('panel')
  const {people,draw:portrait} = IslandAlbum
  const change = $('change-traveler')
  const notice=$('guide-open')
  let traveler = resolveIslandTraveler(people,state.traveler)
  function showTraveler() {
    state.traveler = traveler.name
    change.setAttribute('aria-label','换人，当前为'+traveler.name)
    portrait(change.firstElementChild,traveler.row,0,1)
  }
  showTraveler()
  const fit=createFittingRoom(panel,(person,gear)=>{
    Object.assign(state.life,gear)
    traveler=person
    showTraveler()
    draw(0)
    describe()
    store()
  })
  change.addEventListener('click',()=>{
    openPanel('travelers','切换人物')
    fit(traveler,position,state.life)
  })
  const card=$('arrival')
  const side=$('arrival-side')
  const bench=stops.find(stop=>stop.id==='detour')
  const beach=stops.find(stop=>stop.id==='fireworks')
  const umbrella=bench.road.junction
  const benchShows=$('bench-shows')
  let showing,requested
  const choices=progress.extras.map(id=>{
    const b=document.createElement('button')
    b.className='deck-button'
    b.addEventListener('click',()=>present(bench,id,false))
    benchShows.appendChild(b)
    return b
  })
  const lights=IslandTrails.footlights.map(({x,y},i)=>{
    const bulb=document.createElement('i')
    bulb.className='stage-bulb'
    bulb.style.left=x*100/size[0]+'%'
    bulb.style.top=y*100/size[1]+'%'
    bulb.style.width=2*100/size[0]+'%'
    bulb.style.height=2*100/size[1]+'%'
    plane.insertBefore(bulb,marker)
    return {bulb,id:i<program.length?program[i].id:'finale'}
  })
  side.addEventListener('click',()=>{
    if(position.id==='light')go(beach)
    else if(position.id==='escape')go(onward(position).next)
    else go(position===umbrella?bench:umbrella,position===bench)
  })
  function dismiss(returnFocus=false) {
    if(!card.hidden)IslandSound.queue(null)
    const restore=returnFocus || card.contains(document.activeElement) || invite.contains(document.activeElement)
    invite.hidden=true
    if(!programme.hidden)hours(false)
    $('explore').classList.remove('shore-open')
    card.hidden=true
    $('journey').hidden=false
    if (restore) $('onward').focus({preventScroll:true})
  }
  function arrive(stop) {
    IslandSound.fx('arrive')
    if(progress.treasures[stop.id])IslandAlbum.remember(stop.id)
    if(stop===beach)return welcome()
    present(stop,requested)
  }
  function present(stop,id,focus=true) {
    showing=stop===bench && progress.extras.includes(id)?id:stop.id
    const reel=theatre.preview(showing)
    const item=progress.treasures[stop.id]
    if(!reel && !item)return
    $('arrival-art').hidden=!reel
    $('arrival-item').hidden=!!reel
    if(!reel)$('arrival-item').src=controls.lifeArt(stop.id)
    benchShows.hidden=stop!==bench || choices.length<2
    card.classList.toggle('at-bench',!benchShows.hidden)
    if(stop===bench)choices.forEach((b,i)=>{
      const key=progress.extras[i]
      b.textContent=(progress.cleared(state,key)?'★ ':'')+theatre.preview(key).edition
      b.setAttribute('aria-pressed',String(key===showing))
      b.setAttribute('aria-label',b.textContent+' · '+theatre.preview(key).name)
    })
    side.hidden=stop!==umbrella && stop!==bench && stop.id!=='escape' && stop.id!=='light'
    side.textContent=stop.id==='light'?'去烟花滩 ›':stop.id==='escape'?'去'+onward(stop).next.name+' ›':stop===umbrella?'岔路 · 爱心长椅 ›':'‹ 返回赤伞'
    const blocked=reel && !progress.available(state,showing),done=reel && progress.cleared(state,showing)
    IslandSound.queue(reel && !blocked?showing:null)
    const remaining=progress.missing(state)
    $('arrival-title').textContent=reel?reel.name:stop.name
    const credit=reel?mapCredit(showing,reel):'自由探索'
    const status=blocked?'还差 '+remaining.length+' 张胶片，先去找'+theatre.preview(remaining[0].id).who:
      !reel && state.life.items.includes(item)?'已收藏':''
    $('arrival-cast').textContent=credit+(status?' · '+status:done?'  ✓':'')
    $('arrival-play').textContent=!reel?'去看看':blocked?'去补完':done?'重映':progress.unlocked(state,showing)?'进入':'开演'
    const art=$('arrival-art')
    art.dataset.stop=stop.id
    art.textContent=''
    if(stop===bench){
      for(const row of posterRows(reel,people)){
        const person=document.createElement('span')
        person.className='portrait'
        portrait(person,row,0,1)
        art.appendChild(person)
      }
    }
    card.classList.toggle('arrived-again',!!done)
    $('arrival-play').setAttribute('aria-label',$('arrival-play').textContent+' · '+$('arrival-title').textContent)
    art.style.setProperty('--cast-row',reel && reel.row || 0)
    $('journey').hidden=true
    card.hidden=false
    if(focus)$('arrival-play').focus({preventScroll:true})
  }
  $('arrival-play').addEventListener('click',()=>{
    if(card.hidden || !showing)return
    if(progress.treasures[showing])return visit(position)
    if(!progress.available(state,showing))return travelTo(progress.missing(state)[0].id)
    if(progress.premiere(state,showing,position.id))store()
    theatre.open(showing)
  })
  panel.addEventListener('close',()=>{
    if(visible() && !panel.open && !card.hidden && position.id===showing && progress.treasures[showing])present(position,showing,false)
  })
  $('theatre').addEventListener('close',()=>{
    if(!visible())return
    describe()
    if(!card.hidden)present(position,showing,false)
  })
  $('arrival-hide').addEventListener('click',()=>dismiss(true))
  const clamp = (x,min,max) => Math.max(min,Math.min(x,max))
  let position = stops[0], target = null, gesture = null
  const dockRoad=position.road,lakeRoad=stops.find(stop=>stop.id==='lake').road
  let scale = 1, x = 0, y = 0, follow = true, full = false
  let campusFrame=null, campusSite=null
  const stage=$('explore').parentElement
  let lastWidth=0, lastHeight=0
  let frame = 0, last = 0, traveled = 0, path, returning = false
  let ridingRight=false
  const visible = () => !$('explore').hidden
  const invite=$('shore-invite'),fire=$('shore-start'),programme=$('shore-program')
  function hours(expanded=!programme.hidden){
    const picking=state.night && expanded
    programme.hidden=!picking
    fire.hidden=picking
    invite.classList.toggle('picking',picking)
    fire.setAttribute('aria-expanded',String(picking))
    $('shore-hide').setAttribute('aria-label',picking?'收起烟花选择栏':'收起烟花提示')
    $('shore-hours').textContent=state.night?'今晚营业中 · 共八幕':'入夜后营业 · 切换夜景即可放烟花'
    fire.textContent=state.night?'放烟花':'切换夜景'
  }
  function focusChoice(button=programme.querySelector('[aria-pressed="true"]')){
    button.focus({preventScroll:true})
    // 仅滚动选幕列表，避免手动横屏时把整张地图一起推走。
    const left=button.offsetLeft,right=left+button.offsetWidth
    if(left<programme.scrollLeft)programme.scrollLeft=left
    else if(right>programme.scrollLeft+programme.clientWidth)programme.scrollLeft=right-programme.clientWidth
  }
  function welcome(){
    hours()
    invite.hidden=false
    $('explore').classList.add('shore-open')
    $('journey').hidden=true
    if(programme.hidden)fire.focus({preventScroll:true})
    else focusChoice()
  }
  const show=createShoreShow(stage,view,plane,beach,()=>({x,y,scale}),()=>{
    plane.style.transformOrigin=''
    camera(x,y)
    view.style.backgroundSize=64*scale+'px '+64*scale+'px'
    if(visible())welcome()
  })
  function foldProgramme(){
    if(invite.hidden || programme.hidden)return false
    hours(false)
    fire.focus({preventScroll:true})
    return true
  }
  function playFireworks(index){
    if(invite.hidden || programme.hidden || !state.night || position!==beach || target || show.active)return
    gesture=null
    invite.hidden=true
    show.start(state.still,index)
    IslandAlbum.remember('fireworks')
    return true
  }
  programme.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return
    const step=event.key==='ArrowRight'?1:-1
    const entries=Array.from(programme.children),current=entries.indexOf(event.target)
    if(current<0)return
    event.preventDefault()
    focusChoice(entries[(current+step+entries.length)%entries.length])
  })
  $('shore-hide').addEventListener('click',()=>{if(!foldProgramme())dismiss(true)})
  fire.addEventListener('click',()=>{
    if(invite.hidden || position!==beach || target || show.active)return
    if(!state.night)return controls.night()
    show.populate(programme,playFireworks)
    hours(true)
    focusChoice()
  })
  // 木牌跟随栈桥，直接阅读，不增加路网节点或触发到站。
  notice.addEventListener('click',event=>{
    if(event.detail===0 && !panel.open && !show.active)controls.guide()
  })
  notice.addEventListener('focus',()=>{
    if(gesture || full || target || panel.open)return
    const dock=stops[0]
    view.scrollTop=view.scrollLeft=0
    const left=x+notice.offsetLeft,top=y+notice.offsetTop
    if(left>42 && left<view.clientWidth-42 && top>=0 && top<=view.clientHeight-44)return
    follow=false
    camera(view.clientWidth/2-dock.x*scale,view.clientHeight/2-dock.y*scale)
  })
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
    // 相册只露出一侧的地图，取景点可移出平常拖拽的中心边界。
    x=campusFrame ? Math.round(left) : axis(left,w,35,size[0]-35)
    y=campusFrame ? Math.round(top) : axis(top,h,30,size[1]-32)
    plane.style.transform='translate3d('+x+'px,'+y+'px,0)'
    view.style.backgroundPosition=x+'px '+y+'px'
  }
  function center() {
    const w=view.clientWidth,h=view.clientHeight
    if (campusFrame) {
      camera(campusFrame.x-campusSite.x*scale,campusFrame.y-campusSite.y*scale)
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
  function draw(column,dx=0) {
    player.classList.toggle('wear-cap',state.life.helmet)
    player.classList.toggle('on-bike',state.life.ride)
    // 从其他地点回看相册时只改变画面，关闭后恢复旅人的真实落点。
    const at=campusSite || position
    player.style.left=Math.round(at.x*scale)+'px'
    player.style.top=Math.round(at.y*scale)+'px'
    const unit=Number(player.dataset.scale)
    if(state.life.ride){
      const pose=ridingPose(target && !state.still?traveled:0,scale,unit,dx,ridingRight)
      ridingRight=pose.right
      player.classList.toggle('ride-right',ridingRight)
      player.style.setProperty('--ride-row',traveler.row)
      player.style.setProperty('--ride-frame',pose.frame)
    }
    const poseColumn=state.life.helmet && column>=10?column-9:column
    player.style.backgroundPosition=(-poseColumn*33*unit)+'px '+(-traveler.row*44*unit)+'px'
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
    campusFrame=campusSite ? campusCamera(w,h,IslandViewport.current.landscape) : null
    if (campusFrame) {
      scale=campusFrame.scale
      const place=$('campus-place')
      place.style.left=campusFrame.x+'px'
      place.style.top=campusFrame.y+'px'
    }
    plane.style.width=size[0]*scale+'px'
    plane.style.height=size[1]*scale+'px'
    // 右侧避开人物和码头名牌，上沿留出北舞路牌的触区。
    const dock=stops[0]
    const {dx,dy,reach,pin}=dockNotice(scale,full,w,h)
    notice.style.left=Math.round(dock.x*scale+dx)+'px'
    notice.style.top=Math.round(dock.y*scale+dy)+'px'
    notice.style.setProperty('--reach',reach+'px')
    notice.style.setProperty('--pin',pin+'px')
    notice.classList.toggle('link-up',pin>22)
    view.style.backgroundSize=64*scale+'px '+64*scale+'px'
    view.classList.toggle('mini',full)
    view.classList.toggle('named',full && scale>=1.55)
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
    if(show.active)show.resize()
  }
  function mode(all) {
    full=all
    follow=!full
    layout()
  }
  function mapCredit(id,reel) {
    return reel.edition+' · '+(id==='finale'?FinaleRules.anniversary.stage:reel.who)
  }
  function describe() {
    for(const {bulb,id} of lights)bulb.classList.toggle('lit',progress.cleared(state,id))
    const {next,returning:away}=onward(position)
    $('here').textContent=target ? '前往'+(target.name || '路口') : position.name || (away?'林荫小径':'岛上小路')
    $('directions').textContent=target ? '沿路行走中 · 可重新选点' : away ? '沿小径原路返回' : '点地面行走 · 拖动看地图'
    if(state.life.ride)$('directions').textContent=state.life.helmet?'全岛巡逻中':'骑车兜风中 · 点地面骑行'
    const reel=!target && !away && theatre.preview(next.id)
    $('next-cast').textContent=reel ? mapCredit(next.id,reel) : ''
    $('next-stop').textContent=target ? '停在这里' : (away?'返回':next.s<position.s?'回到':'去')+(next.name || '主路')
    signs.forEach((b,i) => {
      const stop=stops[i]
      b.classList.toggle('upcoming',stop===next && !target && !away)
      b.classList.toggle('current',position===stop && !target)
      b.classList.toggle('selected',stop===target)
      const ids=stop===bench?progress.extras:[stop.id]
      const playable=!!theatre.preview(stop.id)
      const done=playable && ids.every(id=>progress.cleared(state,id))
      const visited=ids.some(id=>progress.unlocked(state,id))
      b.classList.toggle('found',!playable && state.life.items.includes(progress.treasures[stop.id]))
      b.classList.toggle('screened',visited && !done)
      b.classList.toggle('finished',done)
      b.classList.toggle('unseen',playable && !visited && progress.available(state,stop.id))
      b.setAttribute('aria-label','前往'+stop.name+(done?'，已通关':visited?'，已探索':''))
    })
  }
  function mark() {
    marker.hidden=false
    marker.style.left=target.x*scale+'px'
    marker.style.top=target.y*scale+'px'
  }
  function stop() {
    cancelAnimationFrame(frame)
    IslandSound.queue(null)
    target=null
    marker.hidden=true
    draw(0)
    describe()
  }
  function tick(now) {
    if (!target) return
    if (!document.hidden && !panel.open && !$('theatre').open && !gesture) {
      const dt=last ? Math.min(50,now-last) : 0
      traveled+=dt*Math.max(.092,path.length/5200)*(state.life.ride?1.3:1)
      if (traveled>=path.length || state.still) {
        const reached=target
        position=reached
        stop()
        // 从小径返回只停在岔口，不触发主路地点的收集或弹窗。
        if (reached.name && !returning) arrive(reached)
        return
      }
      const oldX=position.x
      position=path.sample(traveled)
      const boardwalk=position.road===lakeRoad || (position.road===dockRoad && position.s<dockRoad.vertices[1].s)
      if(!state.life.ride)IslandSound.fx(boardwalk?'wood':position.road.junction?'grass':'step')
      draw(state.life.ride?0:10+Math.floor(traveled/5)%4,position.x-oldX)
    }
    last=now
    frame=requestAnimationFrame(tick)
  }
  function travelTo(id){
    const stop=stops.find(v=>v.id===progress.locationFor(id))
    if(stop)go(stop,false,id)
  }
  function go(point,backToRoad=false,id) {
    if (!visible() || panel.open || $('theatre').open || show.active) return
    if(!backToRoad && point.road===beach.road && point.s>=beach.s-10)point=beach
    dismiss()
    cancelAnimationFrame(frame)
    target=point
    requested=id
    returning=backToRoad
    const destination=id || point.id
    IslandSound.queue(!backToRoad && destination && progress.available(state,destination)?destination:null)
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
      notice:event.target===notice,stop:stops[signs.indexOf(event.target)]}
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
    const {drag,stop,notice:readNotice}=gesture
    gesture=null
    if(drag)return
    if(readNotice)controls.guide()
    else if(stop)go(stop)
    else pick(event)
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
    frameCampus(site) {
      campusSite=site
      stage.classList.toggle('campus-view',!!site)
      if (!visible()) return
      mode(false)
      if (!site && !panel.open) $('onward').focus({preventScroll:true})
    },
    enter() {
      mode(IslandViewport.current.landscape && view.clientWidth>=900 && view.clientHeight>=710)
      describe()
    },
    travelTo,
    reset() {
      show.end()
      traveler=resolveIslandTraveler(people,state.traveler)
      showTraveler()
      ridingRight=returning=false
      traveled=last=0
      player.classList.remove('ride-right')
      gesture=null
      cancelAnimationFrame(frame)
      target=null
      marker.hidden=true
      dismiss()
      position=stops[0]
      requested=showing=null
      describe()
      if(visible())mode(false)
    },
    rejoin(id) {
      // 直接从剧场回岛也定位在该片的地标，不代替玩家触发到站收集。
      gesture=null
      position=stops.find(stop=>stop.id===progress.locationFor(id)) || position
      dismiss()
      mode(false)
      stop()
      if(position.name && theatre.preview(id))present(position,id)
      else $('onward').focus({preventScroll:true})
    },
    endShow(){return show.end() || foldProgramme()},
    leave() { show.end(); gesture=null; dismiss(); stop() },
    refresh(){hours();describe();if(visible())draw(0)}
  }
}
if (typeof module!=='undefined') module.exports={resolveIslandTraveler,ridingPose,dockNotice}
