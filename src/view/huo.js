'use strict'
// 同一主键随枪械状态和屏息进度变换，休闲模式省去手动开镜与掩护。
function huoControls(s,steady){
  const left=s.easy?null:['scope','peek','cover'][s.chapter]
  const hidden=left==='cover' && s.covered
  const breathing=left==='cover' && s.holding
  const side=left==='scope'?(s.scope?'收镜':'开镜'):
    left==='peek'?(s.covered?'按住探身':'松开躲避'):left==='cover'?(hidden?'起身':'掩护'):''
  const fire=s.reload?'换弹中':s.bolt?'拉栓':hidden?'掩护中':
    breathing && steady<1?'屏息':s.holding?'松手射击':'射击'
  return {left,side,fire,breathing,blocked:!!s.reload || hidden}
}
// 画布直接取落点。射击键只取相对位移，开镜后两种拖动均按二倍镜换算。
function huoAimPoint(drag,p,scope){
  if(!scope && !drag.relative)return p
  const gain=scope ? .5 : 1
  return {x:drag.origin.x+(p.x-drag.start.x)*gain,y:drag.origin.y+(p.y-drag.start.y)*gain}
}
if(typeof module!=='undefined')module.exports={huoControls,huoAimPoint}

function createHuoView({film,canvas,stats,mission,desk,cue,note,element,paint,render,start}){
  const rules=HuoRules
  let current,frame,last,drag,buttons,sound,peek,trigger,hud
  const keys=new Set()
  function reset(){
    cancelAnimationFrame(frame)
    if(hud){hud.nav.remove();hud=null}
    keys.clear()
    drag=peek=trigger=null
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
    if(key!=='fire' && key!=='peek')b.addEventListener('click',()=>command(key))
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
    if(key==='cover' && s.chapter===2 && !s.easy)trigger=drag=null
    rules.act(s,key)
    if(key==='start'||key==='easy'||key==='hold')effect()
    if(s.shots>shots)effect(s.result.hit?'hit':'miss')
    else if((key==='reload' && bolt && !s.bolt) || (!reloading && s.reload))effect('bolt')
    if(before!==s.phase){
      if(s.phase==='clear' && !s.still){
        sync(s)
        // 保留顶栏到最后一帧，暂停计时与触控。
        cancelAnimationFrame(frame)
        keys.clear()
        drag=peek=trigger=null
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
          paint(end)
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
      const b=button(key,'')
      b.className='huo-key'
      const icon=element('span',b,'huo-glyph')
      icon.setAttribute('aria-hidden','true')
      const label=element('span',b,'huo-label')
      return {b,icon,label}
    }
    const {left}=huoControls(s,rules.steady(s))
    const side=left?pad(left):null
    if(side)side.b.classList.add('huo-side')
    if(left==='peek')bindPeek(side.b)
    const focus=pad('focus')
    for(let i=0;i<3;i++)element('i',focus.icon,'')
    const fire=pad('fire')
    bindFire(fire.b)
    hud={nav,goal,life,rounds,count,hint,gauge,side,focus,fire}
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
    const {goal,life,rounds,count,hint,gauge,side,focus,fire}=hud
    text(goal,s.hits+' / '+scene.goal)
    const hearts=!s.easy && s.chapter>0
    text(life,hearts?'♥'.repeat(s.hp)+'♡'.repeat(3-s.hp):s.score+' 分')
    life.classList.toggle('hearts',hearts)
    text(count,s.ammo+' / '+rounds.length)
    rounds.forEach((el,i)=>el.classList.toggle('spent',i>=s.ammo))
    const guide=s.easy?['点射红靶','点射信号灯','点射实心红菱'][s.chapter]:
      ['按住瞄准，松手开枪','松开退回掩体','按住红菱，等金环收紧'][s.chapter]
    text(hint,s.reload?'正在换弹':s.bolt?'点按或左滑拉栓':danger?(dock(s)?'警讯！松开躲避':'警讯！击破或掩护'):
      s.covered?(dock(s)?'按住探身，或直接点灯':'已掩护，等警讯解除'):
      controls.breathing?(steady===1?'已屏息，松手射击':'稳住准星…'):
      s.holding?'松手射击':s.scope?'按住镜内微调':guide)
    mission.classList.toggle('huo-danger',!!danger)
    if(!gauge.hidden)progress(gauge,s.age/scene.period)
    text(fire.label,controls.fire)
    disable(fire.b,controls.blocked)
    fire.b.classList.toggle('huo-bolt',s.bolt)
    fire.b.classList.toggle('huo-pressed',s.holding)
    fire.b.classList.toggle('huo-breath',controls.breathing)
    if(controls.breathing)progress(fire.b,steady)
    if(side){
      text(side.label,controls.side)
      const on=controls.left==='scope'?s.scope:dock(s)?!s.covered:s.covered
      side.b.classList.toggle('huo-pressed',on)
      if(controls.left==='scope')disable(side.b,!!(s.holding || s.reload || s.bolt))
    }
    text(focus.label,s.slow?Math.ceil(s.slow)+'s':'执棋')
    for(let i=0;i<3;i++)focus.icon.children[i].classList.toggle('lit',i<s.stones)
    disable(focus.b,s.stones<3 || !!s.slow)
    focus.b.classList.toggle('huo-slow',!!s.slow)
    const title=s.slow?'执棋生效中':'执棋 '+s.stones+' / 3'
    if(focus.b.getAttribute('aria-label')!==title)focus.b.setAttribute('aria-label',title)
    text(buttons.mute,IslandSound.muted?'开声音':'静音')
    text(cue,s.flash?s.tip:s.slow?'落子，无悔。':s.scope && s.holding?'拖动微调':'')
  }
  function update(now){
    const s=current
    if(!playing())return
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
    reset()
    current=s;buttons={}
    film.classList.toggle('huo-play',s.phase==='play')
    mission.classList.remove('huo-danger')
    desk.parentNode.scrollTop=film.scrollTop=0
    const chapter=rules.chapters[s.chapter]
    stats.textContent='霍家密令   /   0'+(s.chapter+1)
    canvas.setAttribute('aria-label','霍染 · '+chapter.name+' · '+chapter.order)
    note.textContent='方向键瞄准 · 按住 J 松手射击 · R 拉栓或换弹 · 空格探身或掩护 · Q 执棋 · P 暂停'
    let active
    if(s.phase==='brief'){
      stats.textContent='云城  /  霍家密令'
      mission.textContent='午夜之前，取回密函。'
      cue.textContent=chapter.order
      element('div',desk,'huo-route wide',rules.chapters.map(c=>c.name).join('  ›  '))
      active=button('start','接令 · 出发','major')
      button('easy','休闲 · 单指点射')
    }else if(s.phase==='pause'){
      mission.textContent='行动暂停'
      cue.textContent=s.easy?'直接点射，自动拉栓和掩护。':chapter.order
      active=button('pause','继续行动','major wide')
    }else if(s.phase==='lost'){
      mission.textContent='行踪暴露'
      cue.textContent='前一幕已保留。红圈合拢前退回掩体。'
      active=button('retry','重试本幕','major wide')
    }else if(s.phase==='clear'){
      stats.textContent=chapter.name+' · 完成'
      mission.textContent=s.tip
      cue.textContent=s.easy?'单指点射，自动掩护。':rules.chapters[s.chapter+1].order
      element('div',desk,'huo-route wide',score([s.records[s.chapter]]))
      active=button('next','前往'+rules.chapters[s.chapter+1].name,'major wide')
    }else{
      mount(s,chapter)
      active=buttons.fire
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
  function raise(id){
    if(!playing() || !dock(current) || peek!=null)return
    peek=id;command('peek')
  }
  function duck(id){
    if(peek!==id)return
    peek=null
    if(trigger!=null){trigger=drag=null}
    if(playing())command('hide')
  }
  function pull(id){
    if(!playing() || trigger!=null)return
    const s=current
    if(s.bolt)return
    if(dock(s) && peek==null)command('peek')
    command('hold')
    if(s.holding)trigger=id
    else if(dock(s) && peek==null)command('hide')
  }
  function letGo(id,cancel=false){
    if(!playing() || trigger!==id)return
    trigger=null
    command(cancel?'cancel':'release')
    if(!playing() || !dock(current))return
    if(peek==null)command('hide')
    else if(cancel)command('peek')
  }
  function bindPeek(b){
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0 || peek!=null)return
      e.preventDefault();b.setPointerCapture(e.pointerId);raise(e.pointerId)
    })
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      b.addEventListener(event,e=>duck(e.pointerId))
    b.addEventListener('contextmenu',e=>e.preventDefault())
  }
  function bindFire(b){
    let bolt=null
    b.addEventListener('pointerdown',e=>{
      if(!playing() || e.button!==0 || trigger!=null || bolt!=null)return
      e.preventDefault();b.setPointerCapture(e.pointerId)
      if(current.bolt)bolt={id:e.pointerId,x:e.clientX,y:e.clientY}
      else{
        pull(e.pointerId)
        if(trigger===e.pointerId)drag={id:e.pointerId,start:point(e),origin:current.aim,relative:true}
      }
    })
    b.addEventListener('pointermove',e=>{if(playing())track(e)})
    b.addEventListener('pointerup',e=>{
      if(bolt && bolt.id===e.pointerId){
        const d=IslandViewport.delta(e.clientX-bolt.x,e.clientY-bolt.y,IslandViewport.current.turned)
        bolt=null
        if(Math.abs(d.y)<34 && d.x<14)command('reload')
      }else if(playing() && drag && drag.id===e.pointerId)endDrag(e)
    })
    for(const event of ['pointercancel','lostpointercapture'])
      b.addEventListener(event,e=>{
        if(bolt && bolt.id===e.pointerId)bolt=null
        if(drag && drag.id===e.pointerId)drag=null
        letGo(e.pointerId,true)
      })
    b.addEventListener('contextmenu',e=>e.preventDefault())
    b.addEventListener('click',e=>{
      if(e.detail!==0 || !playing())return
      if(current.bolt)command('reload')
      else{pull('button');letGo('button')}
    })
  }
  function track(e){
    if(!drag || drag.id!==e.pointerId)return
    const p=point(e)
    const aim=huoAimPoint(drag,p,current.scope)
    rules.aim(current,aim.x,aim.y)
    drag.start=p;drag.origin=current.aim
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!playing() || drag || trigger!=null)return
    if(e.button===2){command('scope');return}
    if(e.button!==0 || current.bolt)return
    e.preventDefault()
    const p=point(e)
    const world=rules.project(current,p.x,p.y)
    if(!world)return
    rules.aim(current,world.x,world.y)
    pull(e.pointerId)
    if(trigger!==e.pointerId)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,start:p,origin:current.aim}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!playing())return
    if(drag)track(e)
    else if(!current.scope && e.pointerType==='mouse'){
      const p=point(e)
      rules.aim(current,p.x,p.y)
    }
  })
  function endDrag(e){
    track(e)
    // 竖屏的射击键位于画布下方，按钮拖动以整个操作区为界。
    const rect=(drag.relative?film.querySelector('#screening'):canvas).getBoundingClientRect()
    drag=null
    letGo(e.pointerId,e.clientX<rect.left || e.clientY<rect.top || e.clientX>rect.right || e.clientY>rect.bottom)
  }
  canvas.addEventListener('pointerup',e=>{
    if(playing() && drag && drag.id===e.pointerId)endDrag(e)
  })
  for(const event of ['pointercancel','lostpointercapture'])
    canvas.addEventListener(event,e=>{
      if(drag && drag.id===e.pointerId){drag=null;letGo(e.pointerId,true)}
    })
  canvas.addEventListener('contextmenu',e=>{if(playing())e.preventDefault()})
  film.addEventListener('keydown',e=>{
    if(!current || !film.open || e.altKey || e.metaKey || e.ctrlKey)return
    if(!playing() && !(current.phase==='pause' && e.code==='KeyP'))return
    if(e.code.startsWith('Arrow')){e.preventDefault();keys.add(e.code);return}
    const key={KeyJ:'hold',KeyR:'reload',KeyE:'scope',KeyQ:'focus',Space:'cover',KeyP:'pause'}[e.code]
    if(!key)return
    e.preventDefault()
    if(e.repeat)return
    if(key==='hold')pull('key')
    else if(key==='cover' && dock(current))raise('space')
    else command(key)
  })
  film.addEventListener('keyup',e=>{
    keys.delete(e.code)
    if(e.code==='Space')duck('space')
    if(e.code==='KeyJ')letGo('key')
  })
  return {show,report,stop,pause}
}
