'use strict'
function curtainRecordState(muted,level,playing){
  if(muted)return {label:'已静音',hint:'先打开声音，再来听唱片吧。',disabled:true,playing:false}
  if(!level)return {label:'音乐 0%',hint:'请到设置中调高背景音乐音量。',disabled:true,playing:false}
  return {label:playing?'停唱片':'放唱片',hint:'',disabled:false,playing:!!playing}
}
function curtainLeavePrompt(s,action){
  if(!s || s.done || s.free || !['walk','gate','dance','bow'].includes(s.phase))return null
  const label={exit:'退出本关',menu:'返回选片',restart:'重新开始'}[action]
  const count=s.taken.length
  return {label,question:label+'？',warning:(count?'已捡到 '+count+' 件道具。':'')+
    '本局收集和演出进度将丢失，已解锁的收藏会保留。'}
}
if(typeof module!=='undefined')module.exports={curtainRecordState,curtainLeavePrompt}

function createCurtainView({film,canvas,desk,stats,mission,cue,objects,note,element,paint,render,start,state,rewards}) {
  const R=CurtainRules
  const sounds={record:'./assets/curtain/record.wav',final:'./assets/curtain/final.wav',clap:'./assets/curtain/clap.wav',
    jump:'./assets/curtain/skirt.wav',cloth:'./assets/curtain/cloth.wav',bell:'./assets/lantern/ding.wav',paper:'./assets/lantern/page.wav'}
  const audio={},held=new Map()
  const loadTrack=IslandSound.library('curtain',audio,sounds,'record')
  const closetHelp='点舞台再谢幕。选一个位置，再选要摆的物件。'
  const top=film.querySelector('.reel-top'),title=film.querySelector('#reel-title')
  let tools,pass,roomLabel,hideLabel,beats
  let active=null,frame=0,last=0,music=true,points=[],poseButtons=[]
  const leave=document.getElementById('curtain-leave')
  let discard=null
  // 直接保留本局对象，确认期间冻结巡灯、跳跃和谢幕拍点。
  function confirmLeave(action,proceed){
    const prompt=curtainLeavePrompt(active,action)
    if(!prompt)return proceed()
    if(leave.open)return
    cancelAnimationFrame(frame)
    reset()
    silence()
    discard=proceed
    set(document.getElementById('curtain-question'),prompt.question)
    set(document.getElementById('curtain-warning'),prompt.warning)
    set(document.getElementById('curtain-discard'),prompt.label)
    leave.showModal()
  }
  function resume(){
    discard=null
    leave.close()
    if(!active || !film.open)return
    play('record')
    if(!active.poster && ['walk','dance','bow'].includes(active.phase))frame=requestAnimationFrame(tick)
  }
  leave.addEventListener('cancel',event=>{event.preventDefault();resume()})
  document.getElementById('curtain-continue').addEventListener('click',resume)
  document.getElementById('curtain-discard').addEventListener('click',()=>{
    const proceed=discard
    discard=null
    leave.close()
    if(proceed)proceed()
  })
  function recordState(){
    return curtainRecordState(IslandSound.muted,IslandSound.level('music'),audio.record && !audio.record.paused)
  }
  function recordLabel(){
    const b=document.getElementById('record-toggle')
    if(!b)return
    const {label,hint,disabled,playing}=recordState()
    b.disabled=disabled
    b.title=hint
    b.setAttribute('aria-label',hint?'唱片，'+hint:label)
    b.classList.toggle('playing',playing)
    set(b,label)
  }
  function silence(){
    Object.keys(audio).forEach(k=>audio[k].pause())
  }
  function play(k){
    if(!k || !active || leave.open || document.hidden || typeof Audio==='undefined')return
    if(!IslandSound.level(k==='record'||k==='final'?'music':'fx') || (k==='record' && !music))return
    try{
      const a=loadTrack(k)
      if(k==='record'){
        if(!a.paused)return
        a.loop=true;IslandSound.volume(a,'music',.32)
        a.onplaying=a.onpause=recordLabel
        if(audio.final)audio.final.pause()
      }else{a.currentTime=0;IslandSound.volume(a,k==='final'?'music':'fx',.65)}
      const pending=a.play()
      if(pending)pending.catch(recordLabel)
    }catch(error){/* 静音容器仍可看拍点。 */}
  }
  function reset(){
    held.clear();last=0
    if(active){active.held=false;active.buffer=0;active.moving=false}
  }
  function stop(){
    discard=null
    if(leave.open)leave.close()
    reset();cancelAnimationFrame(frame);silence();active=null
    clearFrame()
    points=[];poseButtons=[]
  }
  window.addEventListener('blur',reset)
  window.addEventListener('islandlayout',reset)
  document.addEventListener('visibilitychange',()=>{
    reset()
    if(document.hidden)silence()
    else if(active && !active.done && active.phase!=='intro')play('record')
  })
  function button(parent,label,fn,c=''){
    const b=element('button',parent,c,label)
    b.addEventListener('click',fn)
    return b
  }
  function set(el,str){if(el.textContent!==str)el.textContent=str}
  function sound(s){
    if(s.sound==='final' && audio.record)audio.record.pause()
    if(s.sound)play(s.sound)
    s.sound=''
  }
  function change(){
    reset()
    film.scrollTop=desk.parentNode.parentNode.scrollTop=desk.parentNode.scrollTop=0
    if(!active.done){
      film.classList.remove('collected')
      document.getElementById('replay').hidden=false
    }
    render()
  }
  function press(key){
    const s=active
    if(!s)return
    if(key==='music' || key==='gram'){
      const {disabled,hint}=recordState()
      if(disabled){
        if(s.phase==='closet')set(cue,hint)
        else {s.tip=hint;s.say=3}
        return
      }
    }
    if(key==='music'){
      music=!audio.record || audio.record.paused
      if(music)play('record')
      else if(audio.record)audio.record.pause()
      recordLabel()
      return
    }
    if(key==='gram'){
      if(audio.record){audio.record.pause();audio.record.currentTime=0}
      music=true;play('record');recordLabel()
      s.tip='把唱针轻轻放回最外圈。';s.say=2;return
    }
    if(key==='letter'){
      s.letterOpen=!s.letterOpen
      if(s.letterOpen)rewards.read('letter')
      play('paper');change();return
    }
    const before=s.phase,poster=s.poster
    if(key==='dance'){
      if(audio.record)audio.record.currentTime=0
      if(audio.final)audio.final.pause()
      if(audio.clap)audio.clap.pause()
    }
    if(key==='begin'||key==='dance'||key==='return')play('record')
    R.act(s,key);sound(s)
    if(s.phase!==before || poster!==s.poster || s.phase==='closet')change()
    else update(s)
  }
  function command(label,key,c=''){return button(desk,label,()=>press(key),c)}
  function clearFrame(){
    if(tools)tools.remove()
    tools=pass=roomLabel=hideLabel=beats=null
    delete film.dataset.curtain
    film.classList.remove('curtain-live','curtain-run','curtain-stage','curtain-small')
  }
  function compact(){
    const view=IslandViewport.current
    if(active)film.classList.toggle('curtain-small',view.width<820 || view.height<430)
  }
  window.addEventListener('islandlayout',compact)
  function frameFor(s){
    clearFrame()
    const phase=s.letterOpen?'letter':s.poster?'poster':s.done?'end':s.phase
    const stage=phase==='dance'||phase==='bow',live=stage||phase==='walk'
    if(stage || phase==='gate')IslandAlbum.remember('curtain')
    film.dataset.curtain=phase
    film.classList.toggle('curtain-live',live)
    film.classList.toggle('curtain-run',phase==='walk')
    film.classList.toggle('curtain-stage',stage)
    compact()
    stats.textContent=mission.textContent=cue.textContent=''
    title.textContent=stage?'谢幕时刻':'幕布大冒险'
    canvas.setAttribute('aria-label','柳如烟 · '+(phase==='walk'?R.rooms[R.room(s)]:'舞台中央'))
    if(live){
      tools=element('div',top,'curtain-tools')
      top.insertBefore(tools,top.querySelector('.rotate-view'))
    }
    toolbar(s)
  }
  function toolbar(s){
    note.textContent=''
    const host=tools||note
    const mute=button(host,IslandSound.muted?'开启声音':'静音',e=>{
      IslandSound.toggle()
      if(IslandSound.muted)silence()
      else if(!s.done)play('record')
      set(e.currentTarget,IslandSound.muted?'开启声音':'静音')
      if(s.phase==='closet')set(cue,closetHelp)
      recordLabel()
    })
    mute.className='curtain-mute'
    button(host,'放唱片',()=>press('music'),'curtain-record').id='record-toggle'
    recordLabel()
    if(tools){
      const restart=button(host,'↻',()=>confirmLeave('restart',()=>start('curtain')),'curtain-restart')
      restart.title='重新开始';restart.setAttribute('aria-label',restart.title)
    }
  }
  function point(label,key,x,y,w,h){
    const b=button(objects,'',()=>press(key),'curtain-point')
    b.setAttribute('aria-label',label);b.title=label
    b.style.width=w*100/192+'%';b.style.height=h*100/108+'%';b.style.top=y*100/108+'%'
    points.push({b,x,key})
  }
  function positions(s){
    for(const p of points){
      const x=p.x-(s.phase==='walk'&&!s.poster?curtainLens(s):0)
      p.b.hidden=x<5 || x>187 || (p.key==='lip' && !s.free && !R.count(s,2))
      p.b.style.left=(100*x/192)+'%'
    }
  }
  function down(id,key){
    if(!active || active.phase!=='walk'||active.poster)return
    if(key==='hide')return press(key)
    held.set(id,key)
    if(key==='jump')press('jump')
  }
  function pad(key,label){
    const b=element('button',desk,key,label)
    if(key==='jump')curtainIcon(element('canvas',b,''),'jump')
    if(key!=='hide')b.setAttribute('aria-label',key==='jump'?label:key==='left'?'向左':'向右')
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      e.preventDefault();b.setPointerCapture(e.pointerId);down(e.pointerId,key)
    })
    for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>held.delete(e.pointerId))
    b.addEventListener('contextmenu',e=>e.preventDefault())
    // 触屏双指时不一定派发 click。躲藏和跳跃在按下时处理，键盘仍能单独激活。
    b.addEventListener('click',e=>{
      if((e.detail===0 || !window.PointerEvent) && (key==='jump'||key==='hide'))press(key)
    })
    return b
  }
  film.addEventListener('keydown',e=>{
    if(!active||e.ctrlKey||e.altKey||e.metaKey)return
    if(active.phase==='dance' && /^[1-4]$/.test(e.key)){
      if(!e.repeat)press('pose:'+(Number(e.key)-1))
      return
    }
    if(active.phase!=='walk'||active.poster)return
    const key={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',Space:'jump',KeyE:'hide'}[e.code]
    if(!key)return
    e.preventDefault()
    if(!e.repeat){if(key==='hide')press(key);else down(e.code,key)}
  })
  film.addEventListener('keyup',e=>held.delete(e.code))
  // 只在首次呈现或拾取新物件时更新票根。切换页面时按本局记录还原，不重复播放打孔。
  function ticket(s){
    const strip=element('span',stats,'curtain-pass')
    for(let i=0;i<6;i++)element('i',strip,'')
    const reads=['戏票','剧本','随身物'].map((name,i)=>{
      const part=element('span',stats,'curtain-count')
      if(i)curtainIcon(element('canvas',part,''),i===1?'page':'case')
      part.title=name
      return element('b',part,'')
    })
    pass={strip,reads,total:-1}
    collect(s)
  }
  function collect(s){
    if(!pass || pass.total===s.taken.length)return
    const {strip,reads,total}=pass
    const n=R.count(s,0),pages=R.count(s,1)
    pass.total=s.taken.length
    Array.from(strip.children).forEach((hole,i)=>{
      if(i<n && !hole.classList.contains('cut')){
        hole.classList.add('cut')
        if(total!==-1)hole.classList.add('punch')
      }
    })
    strip.classList.toggle('full',n===6)
    const values=[n+'/6',pages+'/3',(s.taken.length-n-pages)+'/3']
    reads.forEach((b,i)=>{
      set(b,values[i]);b.parentNode.setAttribute('aria-label',b.parentNode.title+' '+values[i])
    })
  }
  function dancePanel(s){
    const info=element('span',stats,'curtain-score')
    element('span',info,'','谢幕')
    const progress=element('b',info,'')
    const bulbs=element('span',info,'curtain-bulbs')
    for(const name of R.actions)element('i',bulbs,'').title=name
    const streak=element('span',mission,'')
    const prompt=element('b',mission,'')
    beats={progress,bulbs,streak,prompt}
    poseButtons=R.actions.map((name,i)=>{
      const b=command(name,'pose:'+i)
      curtainIcon(element('canvas',b,''),i)
      element('small',b,'',String(i+1))
      return b
    })
    if(s.phase==='bow')poseButtons.forEach(b=>{b.disabled=true})
  }
  function update(s){
    positions(s)
    if(s.phase==='walk' && !s.poster){
      const area=R.room(s)
      collect(s)
      if(roomLabel.textContent!==R.rooms[area]){
        set(roomLabel,R.rooms[area])
        canvas.setAttribute('aria-label','柳如烟 · '+R.rooms[area])
      }
      set(mission,s.hidden?'藏身中':s.free?'自由探班':['长按跳高','跳取剧本','躲开追光','向右上台'][area])
      set(cue,s.say?s.tip:s.hidden?'再按一次幕布就能出来。':s.free?'点红幕藏身，或回舞台换装。':[
        R.count(s,2)?'点化妆台放回口红，补个妆。':'向右走，跳起来拿高处的剧本。',
        '衣架上有一页剧本，留意飘过的羽毛。',
        '靠近红幕按「躲藏」，等灯光扫过再出来。',
        '跳过箱子。落幕时可以稍等片刻。'
      ][area])
      set(hideLabel,s.hidden?'出来':'躲藏')
    }else if(beats){
      const bow=s.phase==='bow',on=R.cue(s)
      set(beats.progress,s.step+'/4')
      set(beats.streak,'连对 '+s.streak)
      set(beats.prompt,bow?'礼成':(on?'现在点':'预备')+' · '+R.actions[s.step])
      set(cue,bow?'谢谢各位！':s.say?s.tip:'金色亮起时点按，错过可等下一拍。')
      poseButtons.forEach((b,i)=>{
        beats.bulbs.children[i].classList.toggle('lit',i<s.step)
        b.classList.toggle('played',i<s.step)
        b.classList.toggle('ready',i===s.step)
        b.classList.toggle('on',i===s.step && on)
      })
    }
    paint(s)
  }
  function tick(now){
    const s=active
    if(!s || !film.open || leave.open)return
    if(!document.hidden){
      const keys=Array.from(held.values())
      s.held=keys.includes('jump')
      const dir=Number(keys.includes('right'))-Number(keys.includes('left'))
      s.moving=dir!==0
      const old=s.phase
      R.tick(s,last?(now-last)/1000:0,dir);last=now
      sound(s)
      if(s.phase!==old){change();return}
      update(s)
    }
    frame=requestAnimationFrame(tick)
  }
  function closet(s){
    stats.textContent='自由探班 · '+['白天','黄昏','夜晚'][s.day]
    mission.textContent='今晚穿哪一身？'
    cue.textContent=closetHelp
    command('再谢幕','dance','major closet-route');command('逛后台','return','closet-route')
    const groups=[['原装','青瓷','紫罗兰'],['无披肩','月白','绯红'],['无头饰','红花','翠玉']]
    groups.forEach((names,i)=>command(['旗袍','披肩','头饰'][i]+' · '+names[s.style[i]],'style:'+i))
    command('换时辰','day');command(s.lit?'关灯':'开灯','lights');command(s.hidden?'出来':'藏身','hide')
    command('布置位置 · '+['左外','左内','右内','右外'][s.slot]+'  ›','slot:'+((s.slot+1)%4),'wide')
    R.furniture.forEach((name,i)=>command(name,'place:'+i))
    point('谢幕','dance',96,53,70,80)
    for(const x of [16,176])point('幕布','hide',x,50,30,92)
    point('留声机','music',[35,60,132,157][s.slots.indexOf(3)],70,18,29)
  }
  function letter(s){
    stats.textContent='局中人 · 收官留念'
    mission.textContent='柳如烟的信'
    cue.textContent=''
    curtainLetter(desk)
    command('收好信件','letter','major wide')
  }
  function show(s){
    const entering=active!==s
    active=s;points=[];poseButtons=[];cancelAnimationFrame(frame)
    if(entering && s.free)play('record')
    s.still=state.still
    frameFor(s)
    if(s.letterOpen){letter(s);return}
    if(s.phase==='intro'){
      ticket(s)
      mission.textContent='柳如烟特别公演'
      cue.textContent='穿过四间后台，找回戏票和剧本。每拾一张票，入场券就打一个孔。'
      command('提起裙摆，出发','begin','wide major')
      if(state.films.includes('curtain'))button(desk,'自由探班',()=>start('curtain',true),'wide')
      if(state.curtain)command('读信 · 柳如烟的信','letter','wide')
      element('span',note,'curtain-keys','方向键移动 · 空格跳 · E 躲藏')
    }else if(s.poster){
      element('div',objects,'stage-poster','今夜特别公演  ·  柳如烟')
      mission.textContent='特别公演 · 柳如烟'
      stats.textContent='镜后藏着一张旧海报'
      cue.textContent='你也来听今晚的戏吗？'
      command('收起海报','poster','wide major')
    }else if(s.phase==='walk'){
      desk.className='curtain-pad'
      roomLabel=element('span',stats,'curtain-room')
      if(s.free)button(stats,'回舞台',()=>press('closet'),'curtain-return')
      else ticket(s)
      pad('left','←');pad('right','→')
      const hide=pad('hide','')
      curtainIcon(element('canvas',hide,''),'hide')
      hideLabel=element('span',hide,'','躲藏')
      pad('jump','跳跃')
      point('化妆镜','mirror',53,39,44,40);point('放回口红','lip',53,74,48,23)
      point('留声机','gram',123,51,30,32)
      R.covers.forEach(x=>point('红幕布','hide:'+x,x,48,28,82))
    }else if(s.phase==='gate'){
      ticket(s);mission.textContent='候场 · 准备登台'
      const found=R.items.slice(2).map((name,i)=>(R.count(s,i+2)?'✓':'○')+name).join('  ')
      cue.textContent=found+'。'+(R.complete(s)?'连对四拍可读信，收齐全部物件还有特别谢幕。':'随时可以上台。集齐戏票和剧本，再连对四拍可读信。')
      command('登台谢幕','dance','wide major')
      if(R.missing(s)>=0)command('补找 · '+R.items[R.props[R.missing(s)][2]],'find')
      command('返回后台','return')
    }else if(s.phase==='dance'||s.phase==='bow')dancePanel(s)
    else if(s.phase==='closet')closet(s)
    update(s)
    if(!s.poster && ['walk','dance','bow'].includes(s.phase))frame=requestAnimationFrame(tick)
  }
  function report(s){
    cancelAnimationFrame(frame);points=[];active=s;frameFor(s)
    if(s.letterOpen){desk.textContent='';letter(s);return}
    ticket(s)
    mission.textContent=s.secret?'隐藏谢幕 · 下一场故事':s.perfect?'十年，二十年，我会一直演下去。':'掌声响起 · 谢幕礼成'
    cue.textContent=s.secret?'十年，二十年，我会一直演下去。谢幕不是结束，而是下一场故事的开始。':s.perfect?'给台下的你，留了一封信。':'谢谢各位，这一场戏，我演得很尽兴。'
    command('再谢幕','dance')
    button(desk,'自由探班',()=>start('curtain',true))
    if(state.curtain)command('剧情档案 · 柳如烟的信','letter','wide')
    else element('div',desk,'wide',R.complete(s)?'再谢幕连对四拍可读信。':'重玩集齐六票三页，连对四拍可读信。')
    point('再谢幕','dance',96,54,192,108);positions(s)
  }
  function back(){
    if(!active || (!active.letterOpen && !active.poster))return false
    press(active.letterOpen?'letter':'poster')
    return true
  }
  return {show,report,stop,back,confirmLeave}
}
