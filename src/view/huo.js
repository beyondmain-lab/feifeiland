'use strict'
// 按键与准星分离。开镜、收镜和射击都是显式操作。
function huoControls(s,steady){
  const side=s.easy || !s.chapter?'':s.chapter===1?(s.covered?'探身':'躲避'):(s.covered?'起身':'掩护')
  const hidden=s.chapter===2 && s.covered
  const breathing=s.chapter===2 && s.scope
  return {side,breathing,scope:s.scope?'收镜':'瞄准',
    fire:s.reload?'换弹中':s.bolt?'拉栓':'射击',
    blocked:!!s.reload || hidden || !s.bolt && (!s.scope || !!s.cool),
    lockScope:!!(s.reload || s.bolt || s.cool || hidden),
    steady:breathing && steady===1}
}
function huoFieldPoint(p,rect,turned,view){
  // p 已转为画面方向，手动横屏时还需对调物理宽高。
  return {x:p.x*2*view.cx/(turned?rect.height:rect.width),y:p.y*2*view.cy/(turned?rect.width:rect.height)}
}
function huoAimPoint(drag,p,zoom){
  // 镜头跟随拖动方向。按相邻采样计算，抵达边缘后能立即反拖。
  return {x:drag.origin.x+(p.x-drag.start.x)/zoom,y:drag.origin.y+(p.y-drag.start.y)/zoom}
}
// 杆帽跟手，中心一小段只挪杆帽。按径向距离加速，斜推和直推共用速度上限。
function huoStickVector(dx,dy,radius){
  const length=Math.hypot(dx,dy)
  if(!length || radius<=0)return {x:0,y:0,power:0}
  const reach=Math.min(length/radius,1)
  const travel=Math.max(0,(reach-.14)/.86)
  return {x:dx/length*reach,y:dy/length*reach,power:travel*(.5+.5*travel)}
}
function huoStickStep(aim,stick,dt,zoom){
  const speed=112*dt*stick.power/zoom
  const scale=speed/(Math.hypot(stick.x,stick.y)||1)
  return {x:aim.x+stick.x*scale,y:aim.y+stick.y*scale}
}
if(typeof module!=='undefined')module.exports={huoControls,huoAimPoint,huoFieldPoint,huoStickVector,huoStickStep}

function createHuoView({film,canvas,stats,mission,desk,cue,note,element,render,start}){
  const rules=HuoRules
  let current,frame,last,drag,buttons,sound,hud,view,stick
  // 作战画布独立适配视口，不改变剧场共享画布的尺寸、裁剪区或变换。
  const field=document.createElement('canvas')
  field.className='huo-field'
  field.setAttribute('role','img')
  const paintField=createHuoField(field.getContext('2d'))
  function measure(){
    if(!hud || !field.isConnected)return
    const width=field.clientWidth,height=field.clientHeight
    if(!width || !height)return
    const next=rules.view(width,height)
    if(view && next.cx===view.cx && next.cy===view.cy)return
    view=next
    releaseAim()
    field.width=view.cx*4;field.height=view.cy*4
  }
  window.addEventListener('islandlayout',measure)
  const keys=new Set()
  function releaseAim(){
    drag=null
    if(!stick)return
    const {base,cap,id}=stick
    stick=null
    cap.style.transform=''
    base.classList.remove('engaged')
    if(base.hasPointerCapture(id))base.releasePointerCapture(id)
  }
  function mountStick(){
    const base=element('div',desk,'huo-stick')
    const cap=element('span',base,'huo-knob')
    base.setAttribute('role','group')
    base.setAttribute('aria-label','瞄准摇杆，推向目标移镜，松开停止。也可使用方向键。')
    function move(e){
      if(!stick || stick.base!==base || stick.id!==e.pointerId)return
      const r=base.getBoundingClientRect()
      const d=IslandViewport.delta(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,IslandViewport.current.turned)
      const v=huoStickVector(d.x,d.y,r.width*.4)
      stick.vector=v
      cap.style.transform='translate('+v.x*75+'%,'+v.y*75+'%)'
    }
    base.addEventListener('pointerdown',e=>{
      if(!playing() || e.button!==0 || stick || drag)return
      e.preventDefault()
      base.setPointerCapture(e.pointerId)
      stick={base,cap,id:e.pointerId}
      base.classList.add('engaged')
      move(e)
    })
    base.addEventListener('pointermove',move)
    for(const name of ['pointerup','pointercancel','lostpointercapture'])base.addEventListener(name,e=>{
      if(stick && stick.base===base && stick.id===e.pointerId)releaseAim()
    })
    base.addEventListener('contextmenu',e=>e.preventDefault())
  }
  function reset(){
    cancelAnimationFrame(frame)
    releaseAim()
    if(hud){hud.nav.remove();hud=null}
    keys.clear()
    field.remove()
    view=null
    last=0
  }
  function silence(){
    if(sound && sound.close)Promise.resolve(sound.close()).catch(()=>{})
    sound=null
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
  function stop(){
    reset()
    current=buttons=null
    film.classList.remove('huo-play')
    mission.classList.remove('huo-danger')
    silence()
  }
  // 瞬态噪声、低频回响和金属余音，均由本地生成。首个按下事件解锁声音。
  function audio(){
    if(document.hidden || !IslandSound.level('fx'))return
    const Audio=window.AudioContext || window.webkitAudioContext
    if(!Audio)return
    if(!sound)sound=new Audio()
    if(sound.state==='suspended')sound.resume().catch(()=>{})
    return sound
  }
  function effect(kind){
    try{
      const ctx=audio()
      if(!ctx || !kind)return
      const shot=kind==='hit' || kind==='miss'
      const clip=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*(shot ? .46 : .27)),ctx.sampleRate)
      const samples=clip.getChannelData(0)
      for(let i=0;i<samples.length;i++){
        const t=i/ctx.sampleRate,noise=Math.random()*2-1
        if(shot){
          samples[i]=(.36*noise+.19*Math.sin(530*t))*Math.exp(-28*t)
          if(t>.11)samples[i]+=.06*noise*Math.exp(-17*(t-.11))
          if(kind==='hit' && t>.055)samples[i]+=.075*Math.sin(7800*t)*Math.exp(-19*(t-.055))
        }else{
          const d=t<.13?t:t-.13
          samples[i]=(.12*noise+.08*Math.sin(3900*d))*Math.exp(-85*d)
          if(t>.13)samples[i]+=.04*Math.sin(12200*d)*Math.exp(-26*d)
        }
      }
      const src=ctx.createBufferSource()
      const gain=ctx.createGain()
      gain.gain.value=IslandSound.level('fx')
      src.buffer=clip;src.connect(gain);gain.connect(ctx.destination);src.start()
    }catch(e){/* 无音频时仍可射击。 */}
  }
  function button(key,label,cls='',parent=desk){
    const b=element('button',parent,cls,label)
    b.dataset.huo=key
    buttons[key]=b
    function activate(){
      if(!current || b.disabled)return
      if(key==='fire' && current.bolt)command('reload')
      else if(key==='peek' && !current.covered)command('hide')
      else command(key)
    }
    // 左手按住摇杆时，右手触点不一定产生 click。保留键盘和辅助功能的点击。
    if(cls==='huo-key' && window.PointerEvent){
      b.addEventListener('pointerdown',e=>{
        if(e.button!==0 || !playing() || b.disabled)return
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        activate()
      })
      b.addEventListener('click',e=>{if(e.detail===0)activate()})
      b.addEventListener('contextmenu',e=>e.preventDefault())
    }else b.addEventListener('click',activate)
    return b
  }
  function command(key){
    const s=current
    if(!s || !film.open || s.done || (s.phase==='clear' && key!=='next'))return
    if(key==='mute'){
      IslandSound.toggle()
      if(IslandSound.muted)silence()
      else effect()
      sync(s);return
    }
    const before=s.phase,shots=s.shots,bolt=s.bolt,reloading=s.reload
    // 另一只手操作时继续按相邻坐标移镜，松开原触点也不再算一次镜外轻点。
    if(drag)drag.outside=false
    rules.act(s,key)
    if(key==='start'||key==='easy'||key==='scope')effect()
    if(s.shots>shots)effect(s.result.hit?'hit':'miss')
    else if((key==='reload' && bolt && !s.bolt) || (!reloading && s.reload))effect('bolt')
    if(before!==s.phase){
      if(s.phase==='clear' && !s.still){
        sync(s)
        // 保留顶栏到最后一帧，暂停计时与触控。
        cancelAnimationFrame(frame)
        keys.clear()
        releaseAim()
        // 只重绘命中反馈，不推进本幕计时或提前显示结算。
        const impactAt=performance.now()
        const end=Object.assign({},s,{done:false,reload:0})
        text(hud.hint,s.tip)
        function impact(now){
          if(current!==s || !film.open)return
          const dt=(now-impactAt)/1000
          if(dt>=.46){s.flash=s.eject=0;render();return}
          end.flash=Math.max(0,s.flash-dt)
          end.eject=Math.max(0,s.eject-dt)
          paintField(end,view)
          frame=requestAnimationFrame(impact)
        }
        impact(impactAt)
      }else render()
    }else if(s.phase==='play')sync(s)
  }
  function pause(){
    if(playing())command('pause')
  }
  function text(el,value){
    if(el.textContent!==value)el.textContent=value
  }
  function dock(s){return s.chapter===1 && !s.easy}
  // 只在换幕时装配操作层。重绘数值时保留按钮本身和指针捕获。
  function mount(s,chapter){
    const soundButton=film.querySelector('#reel-sound')
    const nav=element('div',soundButton.parentNode,'huo-nav')
    soundButton.parentNode.insertBefore(nav,soundButton)
    element('span',nav,'huo-scene',chapter.name)
    button('pause','暂停','',nav)
    const restart=element('button',nav,'huo-restart','重开')
    restart.addEventListener('click',()=>start('escape'))
    button('mute','静音','',nav)
    stats.textContent=mission.textContent=''
    const group=element('div',stats,'huo-status')
    element('span',group,'huo-face').setAttribute('aria-hidden','true')
    const row=element('div',group,'')
    element('span',row,'',['试枪','截获信号','取回密函'][s.chapter])
    const goal=element('span',row,'huo-goal')
    const life=element('span',row,'huo-life')
    const ammo=element('div',stats,'huo-ammo')
    const rounds=[]
    for(let i=0;i<5;i++)rounds.push(element('i',ammo,''))
    const count=element('span',ammo,'')
    const hint=element('span',mission,'')
    const gauge=element('span',mission,'huo-gauge')
    gauge.hidden=!s.chapter || s.easy
    function pad(key){
      const b=button(key,'','huo-key')
      const icon=element('span',b,'huo-glyph')
      icon.setAttribute('aria-hidden','true')
      const label=element('span',b,'huo-label')
      return {b,icon,label}
    }
    mountStick()
    const side=s.easy || !s.chapter?null:pad(dock(s)?'peek':'cover')
    if(side)side.b.classList.add('huo-side')
    const focus=pad('focus')
    for(let i=0;i<3;i++)element('i',focus.icon,'')
    const scope=pad('scope'),fire=pad('fire')
    hud={nav,goal,life,rounds,count,hint,gauge,side,focus,scope,fire}
    field.setAttribute('aria-label',canvas.getAttribute('aria-label'))
    canvas.parentNode.appendChild(field)
    measure()
  }
  function progress(el,n){
    const fill=Math.round(100*Math.max(0,Math.min(1,n)))+'%'
    if(el.style.getPropertyValue('--fill')!==fill)el.style.setProperty('--fill',fill)
  }
  function disable(b,value){
    if(b.disabled===value)return
    // 换弹、掩护和执棋冷却期间，键盘焦点不能跟着按钮丢失。
    if(value && document.activeElement===b)film.querySelector('#screening').focus({preventScroll:true})
    b.disabled=value
  }
  function sync(s){
    const scene=rules.chapters[s.chapter], left=scene.period-s.age
    const danger=s.chapter && left<2 && !s.covered && !s.easy
    const steady=rules.steady(s),controls=huoControls(s,steady)
    const {goal,life,rounds,count,hint,gauge,side,focus,scope,fire}=hud
    text(goal,s.hits+' / '+scene.goal)
    const hearts=!s.easy && s.chapter>0
    text(life,hearts?'♥'.repeat(s.hp)+'♡'.repeat(3-s.hp):s.score+' 分')
    life.classList.toggle('hearts',hearts)
    text(count,s.ammo+' / '+rounds.length)
    rounds.forEach((el,i)=>el.classList.toggle('spent',i>=s.ammo))
    const guide=['红靶','信号灯','实心红菱'][s.chapter]
    text(hint,s.reload?'换弹中…':s.bolt?'点拉栓，准备下一发':danger?(dock(s)?'警讯将至 · 点躲避':'警讯将至 · 点掩护'):
      s.covered && !dock(s)?'已掩护 · 等警讯消退':
      s.scope?(controls.breathing?(controls.steady?'已屏息 · 点射击':'金环收紧后更稳'):'微调准星 · 点射击'):
      dock(s) && s.covered?'找信号灯 · 瞄准时探身':'找'+guide+' · 点瞄准')
    mission.classList.toggle('huo-danger',!!danger)
    if(!gauge.hidden)progress(gauge,s.age/scene.period)
    text(scope.label,controls.scope)
    if(scope.b.getAttribute('aria-pressed')!==String(s.scope))scope.b.setAttribute('aria-pressed',String(s.scope))
    disable(scope.b,controls.lockScope)
    text(fire.label,controls.fire)
    disable(fire.b,controls.blocked)
    fire.b.classList.toggle('huo-bolt',s.bolt)
    fire.b.classList.toggle('huo-breath',controls.breathing)
    if(controls.breathing)progress(fire.b,steady)
    if(side){
      text(side.label,controls.side)
      side.b.classList.toggle('huo-pressed',dock(s)?!s.covered:s.covered)
      disable(side.b,dock(s) && !!s.reload)
    }
    text(focus.label,s.slow?Math.ceil(s.slow)+'s':'执棋')
    for(let i=0;i<3;i++)focus.icon.children[i].classList.toggle('lit',i<s.stones)
    disable(focus.b,s.stones<3 || !!s.slow)
    focus.b.classList.toggle('huo-slow',!!s.slow)
    const title=s.slow?'执棋生效中':'执棋 '+s.stones+' / 3'
    if(focus.b.getAttribute('aria-label')!==title)focus.b.setAttribute('aria-label',title)
    text(buttons.mute,IslandSound.muted?'开声音':'静音')
    text(cue,s.flash?s.tip:s.slow?'落子，无悔。':'')
  }
  function update(now){
    const s=current
    if(!playing())return
    const dt=last?Math.min(.1,(now-last)/1000):0
    last=now
    const speed=dt*(s.scope?45:92)
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    if(stick && stick.vector.power){
      const p=huoStickStep(s.aim,stick.vector,dt,s.scope?rules.zoom:1)
      rules.aim(s,p.x,p.y)
    }else if(keys.size)rules.aim(s,s.aim.x+axis('ArrowRight','ArrowLeft')*speed,s.aim.y+axis('ArrowDown','ArrowUp')*speed)
    rules.tick(s,dt)
    if(s.phase!=='play'){render();return}
    sync(s)
    if(!view)measure()
    if(view)paintField(s,view)
    frame=requestAnimationFrame(update)
  }
  function score(records){
    const t=rules.totals(records)
    return t.rank+' 级 · '+t.score+' 分 · 命中 '+t.accuracy+'% · 最佳 '+t.best+' 连中 · '+Math.ceil(t.elapsed)+' 秒'
  }
  function report(s){
    stop()
    mission.textContent='密函已收回'
    stats.textContent='霍染「这一局，我赢了。」'
    cue.textContent=score(s.records)
    canvas.setAttribute('aria-label','破晓，霍染带着密函归来。')
  }
  function show(s){
    reset()
    current=s;buttons={}
    film.classList.toggle('huo-play',s.phase==='play')
    mission.classList.remove('huo-danger')
    desk.parentNode.scrollTop=film.scrollTop=0
    const chapter=rules.chapters[s.chapter]
    stats.textContent='霍家密令   /   0'+(s.chapter+1)
    canvas.setAttribute('aria-label','霍染 · '+chapter.name+' · '+chapter.order)
    note.textContent='左摇杆轻推微调、推远加速、松手即停。也可拖动画面或按方向键移镜。E / 右键开关镜 · J 射击 · R 拉栓或换弹 · 空格掩护 · Q 执棋 · P 暂停'
    let active
    if(s.phase==='brief'){
      stats.textContent='云城  /  霍家密令'
      mission.textContent='午夜之前，取回密函。'
      cue.textContent=chapter.order
      element('div',desk,'huo-route wide',rules.chapters.map(c=>c.name).join('  ›  '))
      active=button('start','接令 · 出发','major')
      button('easy','休闲 · 自动掩护')
    }else if(s.phase==='pause'){
      mission.textContent='行动暂停'
      cue.textContent=s.easy?'推摇杆或拖动找目标，点瞄准再点射击。自动拉栓和掩护。':chapter.order
      active=button('pause','继续行动','major wide')
    }else if(s.phase==='lost'){
      mission.textContent='行踪暴露'
      cue.textContent='前一幕已保留。红圈合拢前退回掩体。'
      active=button('retry','重试本幕','major wide')
    }else if(s.phase==='clear'){
      stats.textContent=chapter.name+' · 完成'
      mission.textContent=s.tip
      cue.textContent=s.easy?'推摇杆或拖动找目标，瞄准后点射击。':rules.chapters[s.chapter+1].order
      element('div',desk,'huo-route wide',score([s.records[s.chapter]]))
      active=button('next','前往'+rules.chapters[s.chapter+1].name,'major wide')
    }else{
      mount(s,chapter)
      active=buttons.scope
      sync(s)
      frame=requestAnimationFrame(update)
    }
    if(active.disabled)active=film.querySelector('#screening')
    active.focus({preventScroll:true})
  }
  function playing(){
    return current && film.open && current.phase==='play'
  }
  function point(e){
    const rect=field.getBoundingClientRect(),turned=IslandViewport.current.turned
    const p=IslandViewport.point(rect,e.clientX,e.clientY,turned)
    return huoFieldPoint(p,rect,turned,view)
  }
  field.addEventListener('pointerdown',e=>{
    if(!playing() || !view || drag)return
    e.preventDefault()
    if(e.button===2){command('scope');return}
    if(e.button!==0 || stick)return
    field.setPointerCapture(e.pointerId)
    const p=point(e)
    drag={id:e.pointerId,start:p,x:e.clientX,y:e.clientY,moved:false,
      outside:current.scope && !rules.project(current,p.x,p.y,view)}
  })
  function track(e){
    if(!playing() || !drag || drag.id!==e.pointerId)return
    if(!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
    drag.moved=true
    const p=point(e)
    const aim=huoAimPoint({start:drag.start,origin:current.aim},p,current.scope?rules.zoom:1)
    rules.aim(current,aim.x,aim.y)
    drag.start=p
  }
  field.addEventListener('pointermove',track)
  field.addEventListener('pointerup',e=>{
    if(!playing() || !drag || drag.id!==e.pointerId)return
    track(e)
    const close=drag.outside && !drag.moved && current.scope
    drag=null
    if(close)command('cancel')
  })
  for(const event of ['pointercancel','lostpointercapture'])
    field.addEventListener(event,e=>{if(drag && drag.id===e.pointerId)drag=null})
  field.addEventListener('contextmenu',e=>e.preventDefault())
  film.addEventListener('keydown',e=>{
    if(!current || !film.open || e.altKey || e.metaKey || e.ctrlKey)return
    if(!playing() && !(current.phase==='pause' && e.code==='KeyP'))return
    if(e.code.startsWith('Arrow')){e.preventDefault();keys.add(e.code);return}
    const key={KeyJ:'fire',KeyR:'reload',KeyE:'scope',KeyQ:'focus',Space:'cover',KeyP:'pause'}[e.code]
    if(!key)return
    e.preventDefault()
    if(e.repeat)return
    if(key==='cover' && dock(current))command(current.covered?'peek':'hide')
    else command(key)
  })
  film.addEventListener('keyup',e=>keys.delete(e.code))
  return {show,report,stop,pause}
}
