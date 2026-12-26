'use strict'
function createHuoView({film,canvas,stats,mission,desk,cue,note,element,paint,render}){
  const rules=HuoRules
  let current,frame,last,drag,buttons,sound,muted=false
  const keys=new Set()
  function stop(){
    cancelAnimationFrame(frame)
    keys.clear()
    current=drag=buttons=null
    film.classList.remove('huo-play')
    mission.classList.remove('huo-danger')
    if(sound && sound.close)Promise.resolve(sound.close()).catch(()=>{})
    sound=null
  }
  // 短促的噪声脉冲，宿主禁用声音时仍可玩。
  function shot(hit){
    if(muted)return
    try{
      const Audio=window.AudioContext || window.webkitAudioContext
      if(!Audio)return
      if(!sound)sound=new Audio()
      if(sound.state==='suspended')sound.resume().catch(()=>{})
      const clip=sound.createBuffer(1,Math.floor(sound.sampleRate*.18),sound.sampleRate)
      const samples=clip.getChannelData(0)
      for(let i=0;i<samples.length;i++){
        const t=i/sound.sampleRate
        samples[i]=.28*(Math.random()-.5)*Math.exp(-35*t)+(hit ? .08*Math.sin(t*7540)*Math.exp(-16*t):0)
      }
      const src=sound.createBufferSource()
      src.buffer=clip;src.connect(sound.destination);src.start()
    }catch(e){muted=true}
  }
  function button(key,label,cls=''){
    const b=element('button',desk,cls,label)
    b.addEventListener('click',()=>command(key))
    buttons[key]=b
    return b
  }
  function command(key){
    const s=current
    if(!s || !film.open)return
    if(key==='mute'){muted=!muted;sync(s);return}
    const before=s.phase,shots=s.shots
    rules.act(s,key)
    if(key==='fire' && shots!==s.shots)shot(s.result.hit)
    if(before!==s.phase)render()
    else if(s.phase==='play')sync(s)
  }
  function pause(){
    if(current && current.phase==='play')command('pause')
  }
  function text(el,value){
    if(el.textContent!==value)el.textContent=value
  }
  function sync(s){
    const scene=rules.chapters[s.chapter], left=scene.period-s.age
    const danger=s.chapter && left<2 && !s.covered && !s.easy
    text(stats,scene.name+'  '+s.hits+'/'+scene.goal+'  ·  '+(s.easy || !s.chapter?s.score+' 分':'♥'.repeat(s.hp)))
    text(mission,s.covered?'已掩护 · 等待警讯解除':danger?'警讯！击破或掩护':s.slow?'执棋 · '+Math.ceil(s.slow)+' 秒':
      ['击中红靶','击碎移动信号灯','只打实心红菱'][s.chapter])
    mission.classList.toggle('huo-danger',!!danger)
    text(buttons.scope,s.scope?'收镜':'开镜 ×2')
    text(buttons.cover,s.covered?'起身':'掩护')
    buttons.cover.disabled=!s.chapter || s.easy
    buttons.scope.disabled=buttons.fire.disabled=s.covered
    text(buttons.fire,s.reload?'换弹中':'射击 · '+s.ammo)
    text(buttons.focus,s.slow?'落子无悔':'执棋 '+s.stones+'/3')
    buttons.focus.disabled=s.stones<3 || !!s.slow
    text(buttons.mute,muted?'音效关':'音效开')
    text(cue,s.scope?'拖动镜头，点镜内或按射击。':s.tip || (s.easy?'自动掩护已开启。':'三连中可发动执棋，放慢时间。'))
  }
  function update(now){
    const s=current
    if(!s || !film.open || s.phase!=='play')return
    const dt=last?Math.min(.1,(now-last)/1000):0
    last=now
    const speed=dt*(s.scope?45:92)
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    if(keys.size)rules.aim(s,s.aim.x+axis('ArrowRight','ArrowLeft')*speed,s.aim.y+axis('ArrowDown','ArrowUp')*speed)
    rules.tick(s,dt)
    if(s.phase!=='play'){render();return}
    sync(s);paint(s)
    frame=requestAnimationFrame(update)
  }
  function score(records){
    const t=rules.totals(records)
    return t.rank+' 级 · '+t.score+' 分 · 命中 '+t.accuracy+'% · 最佳 '+t.best+' 连中 · '+Math.ceil(t.elapsed)+' 秒'
  }
  function report(s){
    stop()
    cue.textContent=score(s.records)
    canvas.setAttribute('aria-label','破晓，霍染带着密函归来。')
  }
  function show(s){
    cancelAnimationFrame(frame)
    keys.clear()
    last=0;drag=null;current=s;buttons={}
    film.classList.toggle('huo-play',s.phase==='play')
    mission.classList.remove('huo-danger')
    desk.parentNode.scrollTop=0
    const chapter=rules.chapters[s.chapter]
    stats.textContent='霍家密令   /   0'+(s.chapter+1)
    canvas.setAttribute('aria-label','霍染 · '+chapter.name+' · '+chapter.order)
    note.textContent='点按射击 · 拖动瞄准 · 右键开镜 · 空格掩护 · Q 执棋 · P 暂停'
    let active
    if(s.phase==='brief'){
      stats.textContent='云城  /  霍家密令'
      mission.textContent='午夜之前，取回密函。'
      cue.textContent='霍染「'+s.tip+'」'
      element('div',desk,'huo-route wide',rules.chapters.map(c=>c.name).join('  ›  '))
      active=button('start','接令 · 出发','major')
      button('easy','休闲 · 自动掩护')
    }else if(s.phase==='pause'){
      mission.textContent='行动暂停'
      cue.textContent=chapter.order
      active=button('pause','继续行动','major wide')
      note.textContent='方向键瞄准 · J 射击 · E 开镜 · R 换弹 · 空格掩护 · Q 执棋 · P 继续'
    }else if(s.phase==='lost'){
      mission.textContent='行踪暴露'
      cue.textContent='已完成的任务保留。看到红圈就及时掩护。'
      active=button('retry','重试本幕','major wide')
    }else if(s.phase==='clear'){
      stats.textContent=chapter.name+' · 完成'
      mission.textContent=s.tip
      cue.textContent=rules.chapters[s.chapter+1].order
      element('div',desk,'huo-route wide',score([s.records[s.chapter]]))
      active=button('next','前往'+rules.chapters[s.chapter+1].name,'major wide')
    }else{
      active=button('fire','射击','major')
      button('scope','开镜');button('cover','掩护');button('focus','执棋')
      button('reload','换弹');button('pause','暂停');button('mute','音效开','wide')
      sync(s)
      frame=requestAnimationFrame(update)
    }
    active.focus({preventScroll:true})
  }
  function playing(){
    return current && film.open && current.phase==='play'
  }
  function point(e){
    const rect=canvas.getBoundingClientRect(), turned=IslandViewport.current.turned
    const p=IslandViewport.point(rect,e.clientX,e.clientY,turned)
    return {x:p.x*192/(turned?rect.height:rect.width),y:p.y*108/(turned?rect.width:rect.height)}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!playing() || !e.isPrimary)return
    if(e.button===2){command('scope');return}
    if(e.button!==0)return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,start:point(e),origin:current.aim,moved:false}
    if(!current.scope)rules.aim(current,drag.start.x,drag.start.y)
  })
  canvas.addEventListener('pointermove',e=>{
    if(!playing() || !e.isPrimary)return
    const p=point(e)
    if(drag && drag.id===e.pointerId){
      const dx=p.x-drag.start.x,dy=p.y-drag.start.y
      if(Math.hypot(dx,dy)>3)drag.moved=true
      if(!current.scope)rules.aim(current,p.x,p.y)
      else if(drag.moved)rules.aim(current,drag.origin.x-dx/2,drag.origin.y-dy/2)
    }else if(!current.scope && e.pointerType==='mouse')rules.aim(current,p.x,p.y)
  })
  canvas.addEventListener('pointerup',e=>{
    if(!playing() || !drag || drag.id!==e.pointerId)return
    const moved=drag.moved
    drag=null
    if(moved)return
    const p=point(e),world=rules.project(current,p.x,p.y)
    if(!world)return
    rules.aim(current,world.x,world.y)
    command('fire')
  })
  for(const event of ['pointercancel','lostpointercapture'])
    canvas.addEventListener(event,e=>{if(drag && drag.id===e.pointerId)drag=null})
  canvas.addEventListener('contextmenu',e=>{if(playing())e.preventDefault()})
  film.addEventListener('keydown',e=>{
    if(!current || !film.open || e.altKey || e.metaKey || e.ctrlKey)return
    if(!playing() && !(current.phase==='pause' && e.code==='KeyP'))return
    if(e.code.startsWith('Arrow')){e.preventDefault();keys.add(e.code);return}
    const key={KeyJ:'fire',KeyR:'reload',KeyE:'scope',KeyQ:'focus',Space:'cover',KeyP:'pause'}[e.code]
    if(key){e.preventDefault();if(!e.repeat)command(key)}
  })
  film.addEventListener('keyup',e=>keys.delete(e.code))
  return {show,report,stop,pause}
}
