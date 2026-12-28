'use strict'
// 一帧内手指可能越过多条弦，按经过的先后顺序检查滑音。
function crossedStrings(from,to){
  const lanes=[]
  for(let i=1;i<=Math.abs(to-from);i++)lanes.push(from+Math.sign(to-from)*i)
  return lanes
}
if(typeof module!=='undefined')module.exports={crossedStrings}
function createQinView({film,canvas,art,objects,stats,mission,desk,cue,note,element,state,store,count,toMap,focusScreen,opening}){
  const Q=QinScore, keys=['KeyD','KeyF','KeyJ','KeyK']
  const names=['初见','远行','归梦'], strings=[62,64,66,69]
  const pointers=new Map()
  const voices=new Set()
  let current,ctx,sample,bus,delay,frame,origin,clock,offset,mode,sign
  function clearSound(){
    for(const source of voices)source.stop()
    voices.clear()
    if(bus)bus.disconnect()
    if(delay)delay.disconnect()
    delay=bus=null
  }
  function sound(){
    clearSound()
    if(!ctx){
      const Audio=window.AudioContext || window.webkitAudioContext
      if(!Audio)return
      ctx=new Audio()
      const raw=atob(QinTone.replace(/-/g,'+').replace(/_/g,'/'))
      sample=ctx.createBuffer(1,raw.length/2,16000)
      const data=sample.getChannelData(0)
      for(let i=0;i<data.length;i++){
        const v=raw.charCodeAt(2*i)+raw.charCodeAt(2*i+1)*256
        data[i]=(v>=32768?v-65536:v)/32768
      }
    }
    bus=ctx.createGain()
    bus.gain.value=.63*IslandSound.level('music')
    const limiter=ctx.createDynamicsCompressor()
    limiter.threshold.value=-10
    bus.connect(limiter)
    limiter.connect(ctx.destination)
    delay=ctx.createDelay()
    delay.delayTime.value=Q.unit*.75
    const echo=ctx.createGain()
    echo.gain.value=.16
    bus.connect(delay);delay.connect(echo);echo.connect(limiter)
    if(ctx.state!=='running')return ctx.resume()
  }
  function pluck(pitch,volume,when){
    if(!bus)return
    const at=when===undefined?ctx.currentTime:when
    const src=ctx.createBufferSource(),gain=ctx.createGain()
    src.buffer=sample
    src.playbackRate.value=Math.pow(2,(pitch-60)/12)
    gain.gain.setValueAtTime(volume,at)
    gain.gain.exponentialRampToValueAtTime(volume*.01,at+(volume<.6?1.65:3.6))
    src.connect(gain);gain.connect(bus)
    src.onended=()=>voices.delete(src)
    src.start(at);src.stop(at+3.7)
    voices.add(src)
  }
  function now(){
    return clock?ctx.currentTime:performance.now()/1000
  }
  function stop(){
    film.classList.remove('qin-live','closing-frame')
    current=null;mode=''
    pointers.clear()
    cancelAnimationFrame(frame)
    clearSound()
    if(ctx){
      if(ctx.close)ctx.close().catch(()=>{})
      ctx=sample=null
    }
  }
  function button(title,fn,cls=''){
    const b=element('button',desk,cls,title)
    b.addEventListener('click',fn)
    return b
  }
  function panel(){
    film.classList.remove('qin-live','closing-frame')
    desk.className=''
    desk.textContent=objects.textContent=''
    desk.parentNode.scrollTop=0
    focusScreen()
  }
  function legend(){
    cue.textContent=''
    for(const [mark,name] of [['●','轻点'],['┃','按到尾端'],['➜','顺箭头滑向邻弦']]){
      const hint=element('span',cue,'qin-hint')
      element('b',hint,'',mark).setAttribute('aria-hidden','true')
      element('span',hint,'',name)
    }
    element('span',cue,'qin-pair','双音同时按下')
  }
  function volume(){
    const b=button('',()=>{
      IslandSound.toggle()
      if(bus)bus.gain.value=.63*IslandSound.level('music')
      update()
    })
    function update(){
      b.textContent=IslandSound.muted?'开启声音':'静音'
      b.setAttribute('aria-pressed',String(IslandSound.muted))
    }
    update()
  }
  function paint(s,t=s?s.t:0){
    QinArt.draw(canvas,art.people,s,t,state.still,!!(state.qin && state.qin.full))
  }
  function show(){
    stop()
    panel()
    mode='intro'
    const since=performance.now()
    let lastPaint=-Infinity
    function idle(now){
      if(mode!=='intro' || !film.open)return
      if(now-lastPaint>=45){
        paint(null,(now-since)/1000)
        lastPaint=now
      }
      if(!state.still)frame=requestAnimationFrame(idle)
    }
    idle(since)
    stats.textContent='原创曲  ·  01:30  /  四弦'
    mission.textContent='花落弦上，等你拨响。'
    legend()
    note.textContent=state.qin?'最佳准确率 '+state.qin.score/10+'%'+(state.qin.full?'  ·  花雨已解锁':'  ·  全连可见花雨'):'跟随伴奏，漏音也可以弹到曲终。'
    button('开始演奏',()=>begin(false),'major wide')
    button('自由拨弦',()=>begin(true))
    volume()
    opening.show('qin')
  }
  function begin(free){
    opening.hide()
    cancelAnimationFrame(frame)
    current=Object.assign(Q.fresh(),{free,lights:[-2,-2,-2,-2],t:0})
    if(free)current.notes=[]
    offset=0
    resume()
  }
  function pause(){
    if(mode!=='playing' && mode!=='starting')return
    const at=mode==='starting'?offset:Math.max(offset,now()-origin)
    mode='pause'
    const s=current
    cancelAnimationFrame(frame)
    clearSound()
    pointers.clear()
    offset=Q.rewindHeld(s,at)
    s.t=offset
    s.lights.fill(-2)
    panel()
    paint(s)
    mission.textContent='已暂停'
    cue.textContent=s.free?'可以继续自由弹奏。':'继续时会预留一秒准备。'
    button('继续演奏',resume,'major wide').focus({preventScroll:true})
    button('回到曲目',show)
    volume()
  }
  async function resume(){
    const s=current
    mode='starting'
    panel()
    mission.textContent='正在调弦…'
    const pending=button('无声继续',()=>{clearSound();run(false)},'wide')
    function run(withAudio){
      if(current!==s || mode!=='starting' || !pending.isConnected || !film.open)return
      clock=withAudio
      mode='playing'
      origin=now()-offset+(s.free || !offset?0:1)
      s.t=now()-origin
      panel()
      film.classList.add('qin-live')
      const area=element('div',objects,'qin-keys')
      keys.forEach((key,i)=>{
        const b=element('button',area,'',key.slice(-1))
        b.setAttribute('aria-label','第'+(i+1)+'弦 '+key.slice(-1))
        b.addEventListener('click',e=>{
          if(!e.detail && mode==='playing'){
            strike(i,'assist')
            lift('assist')
          }
        })
      })
      area.addEventListener('contextmenu',e=>e.preventDefault())
      area.addEventListener('pointerdown',e=>{
        if(e.button!==0)return
        e.preventDefault()
        area.setPointerCapture(e.pointerId)
        strike(lane(e),e.pointerId)
      })
      function track(e){
        if(mode!=='playing' || !pointers.has(e.pointerId))return
        const i=lane(e)
        if(pointers.get(e.pointerId)!==i)move(e.pointerId,i)
      }
      area.addEventListener('pointermove',track)
      // 部分手机只在抬手时送达最后坐标，先结算跨弦，再松手。
      area.addEventListener('pointerup',e=>{track(e);lift(e.pointerId)})
      for(const name of ['lostpointercapture','pointercancel'])
        area.addEventListener(name,e=>{if(pointers.has(e.pointerId))pause()})
      sign=element('span',objects,'qin-sign')
      button(s.free?'回到曲目':'暂停',s.free?show:pause,'major')
      if(withAudio)volume()
      if(s.free)cue.textContent='轻触琴弦，或在四弦间滑动。'
      else legend()
      note.textContent=withAudio?'D F J K 拨弦 · 箭头按住再按邻键 · P 暂停':'当前为无声演奏，可按画面提示完成。'
      if(!withAudio)element('span',cue,'qin-pair','无声演奏')
      mission.textContent=s.free?'随心而奏':'等花瓣落在金线上'
      if(s.free)stats.textContent='自由拨弦  /  不计分'
      if(!s.free && withAudio){
        for(const n of Q.backing)if(n.at>=offset)pluck(n.pitch,n.volume,origin+n.at)
        if(!offset)for(let i=1;i<=3;i++)pluck(74,.23,origin+Q.lead-2*Q.unit*i)
      }
      tick()
    }
    try{await sound()}catch(error){
      if(s===current && pending.isConnected)clearSound()
    }
    if(s===current && pending.isConnected)run(!!bus && ctx.state==='running')
  }
  function lane(e){
    const x=IslandViewport.canvasX(canvas.getBoundingClientRect(),e.clientX,e.clientY,IslandViewport.current.turned)
    return Math.max(0,Math.min(3,Math.floor((x-24)/36)))
  }
  function ring(i,pitch,t){
    if(pitch===null)return
    current.lights[i]=t+.2
    pluck(pitch,.9)
  }
  function strike(i,id){
    const s=current
    if(mode!=='playing' || pointers.has(id))return
    const t=now()-origin
    pointers.set(id,i)
    if(typeof id==='string' && !s.free){
      for(const owner of pointers.keys()){
        if(owner===id || typeof owner!=='string')continue
        const pitch=Q.glide(s,owner,i,t)
        if(pitch!==null)return ring(i,pitch,t)
      }
    }
    ring(i,s.free?strings[i]:Q.press(s,i,t,id),t)
  }
  function move(id,i){
    const t=now()-origin
    const from=pointers.get(id)
    pointers.set(id,i)
    for(const lane of crossedStrings(from,i)){
      ring(lane,current.free?strings[lane]:Q.glide(current,id,lane,t),t)
    }
  }
  function lift(id){
    if(pointers.delete(id) && mode==='playing')Q.release(current,id,now()-origin)
  }
  film.addEventListener('keydown',e=>{
    if(!film.open || !current || e.altKey || e.metaKey || e.ctrlKey)return
    if(e.code==='KeyP' && !e.repeat){
      if(mode==='pause')resume()
      else pause()
    }
    const i=keys.indexOf(e.code)
    if(i>=0 && mode==='playing'){
      e.preventDefault()
      if(!e.repeat)strike(i,e.code)
    }
  })
  window.addEventListener('keyup',e=>lift(e.code))
  function tick(){
    const s=current
    if(!film.open || mode!=='playing')return
    if(clock && ctx.state!=='running'){pause();return}
    s.t=now()-origin
    if(!s.free){
      Q.advance(s,s.t)
      if(s.t>=Q.end){finish(s);return}
      const part=names[Math.min(2,Math.max(0,Math.floor((s.t-Q.lead)/(40*Q.unit))))]
      const label=part+'  /  '+Math.max(0,Math.ceil(Q.end-s.t))+' 秒'
      if(stats.textContent!==label)stats.textContent=label
      const line=s.combo+' 连击  ·  '+s.perfect+' 绝妙'
      if(mission.textContent!==line)mission.textContent=line
    }
    const msg=s.free?'':s.t<offset?'准备':s.t<Q.lead-.5?String(Math.ceil((Q.lead-.5-s.t)/(2*Q.unit))):s.until>s.t?s.feedback:''
    sign.hidden=!msg
    if(sign.textContent!==msg)sign.textContent=msg
    paint(s)
    frame=requestAnimationFrame(tick)
  }
  function finish(s){
    const result=Q.result(s), old=state.qin
    state.qin={score:Math.max(result.score,old?old.score:0),full:result.full || !!(old && old.full)}
    if(!old || state.qin.score!==old.score || state.qin.full!==old.full)store()
    stop();panel()
    mode='done'
    count()
    if(!old)IslandSound.fx('stamp')
    showClosing(film,!old)
    stats.textContent='准确率 '+result.score/10+'%  ·  最长连击 '+s.best
    mission.textContent=result.title+(result.full?'  ·  全连花雨':'')
    cue.textContent='绝妙 '+s.perfect+'   清音 '+s.good+'   失弦 '+s.miss
    note.textContent='最佳准确率 '+state.qin.score/10+'%'+(document.getElementById('storage-message').hidden?'':'（仅本次有效）')
    button('自由拨弦',()=>begin(true),'wide')
    button('再奏一曲',()=>begin(false),'result-retry')
    button('回到地图',toMap,'result-map').focus({preventScroll:true})
    const first=performance.now()
    function ending(){
      const t=(performance.now()-first)/1000
      paint(null,t)
      if(!state.still && t<5)frame=requestAnimationFrame(ending)
    }
    ending()
  }
  return {show,stop,pause}
}
