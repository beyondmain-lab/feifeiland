// 只在用户首次操作后发声。设置由首页随原存档读写，不改变玩法的计时或判定。
const IslandSound=(()=>{
  'use strict'
  const island='./assets/sound/island.wav',date='./assets/sound/date.wav'
  const music={home:island,map:island,menu:island,finale:island,cover:'./assets/sound/office.wav',
    cloud:'./assets/sound/cloud.wav',duel:'./assets/sound/battle.wav',escape:'./assets/sound/tower.wav',
    kiss:date,date,detour:date}
  function read(saved){
    const value=saved || {}
    const prefs={music:70,fx:85,sea:45,muted:value.muted===true}
    for(const key of ['music','fx','sea']){
      if(Number.isFinite(value[key]))prefs[key]=Math.max(0,Math.min(100,Math.round(value[key])))
    }
    return prefs
  }
  let settings=read(),save,ctx,master,surf,background,backgroundPath,unlocked=false,place='home'
  const voices=new Set(),recent=new Map(),clips=new Map()
  const level=channel=>settings.muted?0:settings[channel]/100
  // 预取和播放共用同一实例。独立关卡仍自行管理暂停、循环、音量和短音。
  function createMusicLoader(allowed,create=()=>new Audio(),later=setTimeout,cancel=clearTimeout){
    const custom=new Map()
    let timer
    function track(cache,key,path){
      if(!cache[key] || cache[key].error){
        const audio=create()
        audio.preload='auto'
        audio.src=path
        cache[key]=audio
      }
      return cache[key]
    }
    const shared=Object.create(null)
    function song(path){return track(shared,path,path)}
    function register(id,prepare){custom.set(id,prepare)}
    function library(id,cache,files,theme){
      const ready=()=>song(files[theme])
      register(id,ready)
      return key=>{
        if(key===theme)cache[key]=ready()
        else track(cache,key,files[key])
        return cache[key]
      }
    }
    function prepare(id){
      cancel(timer)
      if(!id || !allowed())return
      try{
        if(music[id])song(music[id])
        else if(custom.has(id))custom.get(id)()
      }catch(error){/* 宿主可能只允许在手势中创建播放器，播放时再试。 */}
    }
    function queue(id,delay=180){
      cancel(timer)
      if(id && allowed())timer=later(()=>prepare(id),delay)
    }
    return {song,register,library,prepare,queue}
  }
  const loader=createMusicLoader(()=>level('music')>0 && !document.hidden)
  // 由同一个映射决定切场时保留或暂停哪首曲子，带独立播放器的关卡自行接管。
  function mix(id,prefs,enabled){
    const active=enabled && !prefs.muted
    return {
      track:active && prefs.music ? music[id] || null : null,
      sea:active && (id==='home' || id==='map') ? prefs.sea/100 : 0,
      fx:active ? prefs.fx/100 : 0
    }
  }
  function volume(track,channel,amount){
    const value=amount*level(channel)
    track.muted=!value
    track.volume=value
  }
  // 按两次起浪的时间差排程，首页和地图之间切换时沿用同一轮等待。
  function sea(engine,random=Math.random,defer){
    const gain=engine.createGain()
    gain.gain.value=0
    gain.connect(engine.destination)
    let source,timer
    function schedule(previous){
      const start=Math.max(engine.currentTime,previous+20+15*random())
      const rate=engine.sampleRate
      const buf=engine.createBuffer(1,Math.round(rate*(4+2*random())),rate)
      const data=buf.getChannelData(0)
      let low=0
      for(let i=0;i<data.length;i++){
        const swell=Math.sin(Math.PI*i/(data.length-1))**2
        low+=.08*(random()*2-1-low)
        data[i]=low*.32*.6*swell
      }
      source=engine.createBufferSource()
      source.buffer=buf
      source.connect(gain)
      source.onended=()=>schedule(start)
      source.start(start)
    }
    // 起浪至少在 20 秒后，把十几万次采样计算移出首次手势，同一轮仍从进入时计时。
    const entered=engine.currentTime
    if(defer)timer=defer(()=>{
      try{schedule(entered)}catch(error){/* 等待期间宿主可能关闭了音频设备。 */}
    },1000)
    else schedule(entered)
    return {gain,stop(){
      clearTimeout(timer)
      if(source){
        source.onended=null
        source.stop()
      }
      gain.disconnect()
    }}
  }
  let pendant
  function stopPendant(){
    if(pendant)pendant.pause()
  }
  function love(){
    if(!level('fx') || document.hidden || typeof Audio==='undefined')return
    try{
      if(!pendant)pendant=new Audio('./assets/sound/pendant.wav')
      volume(pendant,'fx',.96)
      pendant.currentTime=0
      const playing=pendant.play()
      if(playing)playing.catch(()=>{})
    }catch(error){/* 宿主拒绝播放时保留文字和爱心。 */}
  }
  function sync(){
    const {track:path,sea:shore,fx:effects}=mix(place,settings,unlocked && !document.hidden)
    try{
      if(background && (backgroundPath!==path || background.error)){
        background.pause()
        background=null
      }
      if(path && typeof Audio!=='undefined'){
        background=loader.song(path)
        backgroundPath=path
        background.loop=true
        volume(background,'music',.40)
        if(background.paused){
          const pending=background.play()
          if(pending)pending.catch(()=>{})
        }
      }
    }catch(error){/* 被宿主拒绝时下次手势重试。 */}
    if(!ctx)return
    try{
      master.gain.value=effects
      if(shore){
        if(!surf)surf=sea(ctx,Math.random,setTimeout)
        surf.gain.gain.setTargetAtTime(shore,ctx.currentTime,.08)
      }else if(surf){
        surf.stop()
        surf=null
      }
    }catch(error){/* 环境声不可用时保留本地配乐。 */}
  }
  // 琴台复用首次手势解锁的时钟。各声部只断开自己的节点。
  function engine(){
    const AudioEngine=window.AudioContext || window.webkitAudioContext
    if((!ctx || ctx.state==='closed') && AudioEngine){
      ctx=new AudioEngine()
      master=ctx.createGain()
      master.gain.value=level('fx')
      master.connect(ctx.destination)
    }
    return ctx
  }
  function unlock(){
    unlocked=true
    if(settings.muted || document.hidden)return
    try{
      engine()
      if(ctx && ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch(error){/* 不阻止控件响应。 */}
    sync()
  }
  function clear(){
    stopPendant()
    for(const src of voices){
      try{src.stop()}catch(error){/* 宿主已终止该短音。 */}
    }
    voices.clear()
    recent.clear()
  }
  function scene(id){
    clear()
    // 其余片目保留原有的场内开关，也写入同一静音偏好。
    document.getElementById('reel-sound').hidden=!music[id] || id==='home' || id==='map'
    place=id
    loader.prepare(id)
    sync()
  }
  // 各层分别定义起始频率、结束频率、秒数、幅度、延时、噪声占比。
  const sounds={
    tap:[[670,410,.065,.06]],back:[[510,260,.10,.06]],
    page:[[490,130,.21,.075,0,1],[900,250,.1,.035,.09,1]],
    reel:[[160,70,.14,.10,0,.6],[210,80,.1,.09,.1,.5],[220,85,.10,.075,.21,.6]],
    arrive:[[650,780,.18,.09],[975,975,.27,.07,.10]],
    stamp:[[145,48,.14,.19,0,.5],[880,880,.24,.08,.09],[1320,1320,.38,.07,.18]],
    step:[[145,46,.095,.055,0,.42]],wood:[[220,105,.13,.056,0,.15],[410,120,.08,.023,.026,.46]],
    grass:[[210,90,.115,.065,0,.92]],
    jump:[[255,850,.17,.075]],land:[[175,56,.13,.09,0,.22]],
    wind:[[390,950,.42,.08,0,.97]],feather:[[1000,1250,.18,.08],[1500,1500,.27,.055,.085]],
    crunch:[[350,50,.1,.14,0,.93],[290,65,.09,.13,.085,.88],[150,80,.07,.085,.17,.92]],
    cup:[[1860,1850,.32,.06],[2750,2730,.18,.035,.045]],
    horn:[[441,425,.22,.12],[549,520,.21,.09],[441,425,.2,.12,.21]],
    purr:[[94,68,.47,.085,0,.19],[80,115,.34,.055,.2,.14]],
    drawer:[[100,330,.26,.09,0,.74],[172,65,.11,.11,.18,.28]],
    key:[[450,130,.05,.095,0,.55],[600,220,.06,.07,.085,.44]],
    pop:[[460,820,.09,.075]],miss:[[260,130,.12,.06]],
    sword:[[820,170,.15,.11,0,.97],[1350,420,.18,.035]],
    hit:[[135,43,.15,.17,0,.44],[1570,740,.075,.055]],
    guard:[[1420,1360,.18,.08],[2120,2050,.2,.055,0,.15]],
    fan:[[250,1450,.25,.10,0,.85],[1100,190,.26,.075,.17,.82]],
    field:[[86,260,.6,.13],[620,210,.53,.064,.04,.55]],
    finish:[[175,39,.65,.18,0,.4],[1850,250,.45,.1,.1,.8],[115,48,.4,.14,.27]],
    heart:[[92,53,.2,.14],[109,62,.2,.12,.14]],
    warning:[[590,560,.14,.08],[590,560,.12,.16,.16]],
    match:[[600,930,.13,.085],[910,1220,.17,.06,.06]]
  }
  const gap={step:305,wood:305,grass:305,heart:760,hit:80,sword:85}
  // 每种音色只构造一次，连消用播放速率升调。频繁移动时不在每帧重新分配采样。
  function clip(layer){
    if(clips.has(layer))return clips.get(layer)
    const [from,to,length,amp,delay=0,noise=0]=layer
    const rate=ctx.sampleRate,buf=ctx.createBuffer(1,Math.ceil(rate*length),rate)
    const data=buf.getChannelData(0)
    let phase=0,soft=0
    for(let i=0;i<data.length;i++){
      const t=i/data.length
      phase+=2*Math.PI*(from+(to-from)*t)/rate
      soft=.54*soft+.46*(Math.random()*2-1)
      data[i]=amp*Math.min(1,i/(rate*.004))*(1-t)**2*((1-noise)*Math.sin(phase)+noise*soft)
    }
    const part={buf,delay}
    clips.set(layer,part)
    return part
  }
  function fx(key,step=0){
    if(!ctx || ctx.state!=='running' || !master || !level('fx') || document.hidden || !sounds[key])return
    const now=performance.now()
    if(recent.has(key) && now-recent.get(key)<(gap[key] || 42))return
    recent.set(key,now)
    try{
      for(const layer of sounds[key]){
        const {buf,delay}=clip(layer)
        const src=ctx.createBufferSource()
        src.playbackRate.value=1+Math.min(step,5)*.09
        src.buffer=buf;src.connect(master)
        src.onended=()=>voices.delete(src)
        src.start(ctx.currentTime+delay)
        voices.add(src)
      }
    }catch(error){/* 短音失败不影响下一次操作。 */}
  }
  function reflectMute(){
    document.getElementById('audio-muted').checked=settings.muted
    document.getElementById('settings').classList.toggle('is-muted',settings.muted)
    for(const button of document.querySelectorAll('#reel-sound, #cape-sound')){
      button.setAttribute('aria-pressed',String(settings.muted))
      button.title=settings.muted?'开启声音':'全部静音'
    }
  }
  function toggle(){
    settings.muted=!settings.muted
    reflectMute()
    loader.prepare(place)
    if(settings.muted){clear();sync()}
    else unlock()
    save()
  }
  const channels=['music','fx','sea']
  function reflectVolume(slider){
    slider.style.setProperty('--level',slider.value+'%')
    slider.nextElementSibling.textContent=slider.value+'%'
  }
  function reset(prefs){
    clear()
    // 恢复默认音量时不突然发声，和首次打开一样等待下一次操作。
    unlocked=false
    settings=prefs
    sync()
    reflectMute()
    for(const channel of channels){
      const slider=document.getElementById('audio-'+channel)
      slider.value=settings[channel]
      reflectVolume(slider)
    }
  }
  function init(prefs,store){
    save=store
    reset(prefs)
    loader.queue(place,0)
    const mute=document.getElementById('audio-muted')
    for(const button of document.querySelectorAll('#reel-sound, #cape-sound'))button.addEventListener('click',toggle)
    mute.addEventListener('change',toggle)
    for(const channel of channels){
      const slider=document.getElementById('audio-'+channel)
      slider.addEventListener('input',()=>{
        settings[channel]=Number(slider.value)
        reflectVolume(slider)
        sync()
      })
      slider.addEventListener('change',()=>{if(channel==='fx')fx('arrive');save()})
    }
    for(const type of ['pointerdown','keydown','click'])document.addEventListener(type,e=>{
      if(!e.repeat && (!unlocked || !ctx || ctx.state!=='running' || (background && (background.paused || background.error))))unlock()
    },true)
    document.addEventListener('click',e=>{
      const button=e.target.closest('button')
      if(!button || button.disabled || button.closest('#tea, #screening, #reel-sound, #cape-sound, #reel-close, #reel-back'))return
      if(button.closest('#panel') && !button.matches('.close'))fx('page')
      else fx(button.matches('.close,#home')?'back':'tap')
    },true)
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)clear()
      loader.prepare(document.hidden?null:place)
      sync()
    })
  }
  return {read,mix,sea,init,reset,scene,level,volume,toggle,fx,love,stopPendant,engine,
    queue:loader.queue,library:loader.library,registerMusic:(id,fn)=>loader.register(id,()=>fn(ctx)),createMusicLoader,
    get muted(){return settings.muted}}
})()
if(typeof module!=='undefined')module.exports=IslandSound
