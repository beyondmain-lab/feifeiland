'use strict'
function createLanternView({film,canvas,objects,stats,mission,desk,cue,note,action,element,paint,state,start,render}) {
  const rules=LanternRules
  const {places,steps,riddles,symbols,wishes,lit}=rules
  const nav=element('nav',document.getElementById('screening'),'lantern-nav')
  nav.setAttribute('aria-label','萧府各处')
  nav.hidden=true
  const audioFiles={night:'./assets/lantern/night.wav',page:'./assets/lantern/page.wav',
    ding:'./assets/lantern/ding.wav',river:'./assets/lantern/river.wav',final:'./assets/lantern/final.wav'}
  const tracks={}
  let muted=false,active=false,frame=0,finishBell=0
  function play(key) {
    if(!active || muted || document.hidden || typeof Audio==='undefined')return
    try {
      const track=tracks[key] || (tracks[key]=new Audio(audioFiles[key]))
      if(key==='night') {
        if(!track.paused)return
        track.loop=true;track.volume=.36
      }else {track.currentTime=0;track.volume=.68}
      const pending=track.play()
      if(pending)pending.catch(()=>{})
    }catch(error){/* 容器不允许声音时仍可完成所有操作。 */}
  }
  function silence(){
    clearTimeout(finishBell)
    Object.keys(tracks).forEach(k=>tracks[k].pause())
  }
  function stop(){
    active=false;nav.hidden=true;silence();cancelAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)silence()
    else if(active)play('night')
  })
  function soundButton(s) {
    note.textContent=''
    const b=element('button',note,'lamp-audio',muted?'开启声音':'静音')
    b.addEventListener('click',()=>{
      muted=!muted;b.textContent=muted?'开启声音':'静音'
      if(muted)silence()
      else play('night')
    })
    element('span',note,'',s.free?'自在游府 · 布置仅本次保留':s.done?'结局已收录 '+state.festival.length+' / 3':'萧府灯俗志  ·  '+s.pages.length+' / 5')
  }
  function mark(key,label,x,y,checked=false) {
    const el=action(key,'','lamp-spot'+(checked?' seen':''),objects)
    el.setAttribute('aria-label',label);el.title=label
    el.style.left=x*100/192+'%';el.style.top=y*100/108+'%'
    return el
  }
  function pick(key,label,on) {
    const b=action(key,label)
    b.setAttribute('aria-pressed',String(on))
    return b
  }
  function button(label,fn,cls='wide') {
    const b=element('button',desk,cls,label)
    b.addEventListener('click',fn)
    return b
  }
  function navigate(s) {
    nav.textContent=''
    nav.hidden=s.mode==='intro'||s.done
    if(nav.hidden)return
    places.forEach((p,i)=>{
      const b=action('go:'+i,['制灯坊','灯楼','庭院','藏书阁','河边'][i],'',nav)
      b.title=p.name
      if(i===s.area && s.mode!=='book')b.setAttribute('aria-current','page')
      if(s.pages.includes(i) && !s.free)b.classList.add('found')
    })
    const book=action('book','灯俗志','',nav)
    if(s.mode==='book')book.setAttribute('aria-current','page')
  }
  function explore(s) {
    const p=places[s.area]
    mission.textContent=p.name
    p.objects.forEach((name,i)=>{
      const [x,y]=lanternSpots[s.area][i]
      const seen=s.seen.includes(s.area+'-'+i) && !(s.area===3 && i===1 && lit(s) && !s.note)
      mark('inspect:'+i,name,x,y,seen)
      action('inspect:'+i,(seen?'✓ ':'')+name)
    })
    if(s.area===2 && lit(s)){
      if(s.note)action('pass','接过小灯','wide major')
      action('light','点亮祈福灯','wide major')
      mark('light','点亮祈福灯',91,64)
    }
    for(const [key,label] of [['make','依图制灯'],['guess','猜灯谜'],['array','布祈福灯阵'],['wish','写祝福 · 放河灯']]){
      if(rules.unlock(s,key))action(key,label+'  ›','wide major')
    }
    action('hint','提示')
  }
  function puzzles(s) {
    if(s.mode==='book'){
      mission.textContent='萧府灯俗志'
      cue.textContent=s.bookPage===5?rules.journal:s.pages.length?places[s.bookPage].record:'还没有入册的残页。试试翻看制灯坊的灯纸。'
      places.forEach((p,i)=>{
        const b=pick('page:'+i,s.pages.includes(i)?p.name:'未寻得',s.bookPage===i && s.pages.includes(i))
        b.disabled=!s.pages.includes(i)
      })
      if(s.note)pick('page:5','萧情手记',s.bookPage===5)
    }else if(s.mode==='make'){
      mission.textContent='制灯图 · '+s.stage+' / 5'
      for(const i of [2,0,3,1,4]){
        const b=action('step:'+i,(i<s.stage?'✓ ':'')+steps[i])
        b.disabled=i<s.stage
      }
      if(s.stage>0)stats.textContent='已完成 · '+steps.slice(0,s.stage).join('、')
    }else if(s.mode==='guess'){
      stats.textContent='灯谜 · '+s.solved.length+' / 3'
      mission.textContent=riddles[s.riddle][0]
      for(let i=0;i<3;i++) {
        const ok=s.solved.includes(i)
        const el=mark('riddle:'+i,'灯谜'+(i+1),55+i*41,46,ok)
        el.disabled=ok
      }
      ;[2,0,1].forEach((i,column)=>{
        action('answer:'+i,riddles[i][1])
        mark('answer:'+i,riddles[i][1],55+column*41,86).classList.add('answer')
      })
    }else if(s.mode==='array'){
      mission.textContent='月照水面，花随风起，星落灯前。'
      stats.textContent='从左到右 · '+s.placed.length+' / 5'
      for(const i of [0,2,1,3,4])action('symbol:'+i,symbols[i]+'灯').disabled=s.placed.includes(i)
      s.placed.forEach((v,i)=>{
        const label=element('span',objects,'lamp-symbol',symbols[v])
        label.style.left=(44+i*26)*100/192+'%'
      })
    }else if(s.mode==='wish'){
      mission.textContent='写在莲心的祝福'
      wishes.forEach((w,i)=>action('release:'+i,w,'wide'))
    }
    action('back',s.mode==='book'?'合上灯俗志':'返回场景','wide')
  }
  function free(s) {
    mission.textContent=places[s.area].name
    stats.textContent='自在游府 · '+rules.times[s.day]
    const backdrop=s.area===2?0:s.area===4?1:-1
    if(state.festival.includes(backdrop)) {
      button(s.scenery?'返回游府':'赏景 · '+(backdrop===0?'灯会庭院':'河灯夜景'),()=>{
        cancelAnimationFrame(frame);s.scenery=!s.scenery;render()
      })
      if(s.scenery){cue.textContent='静赏片刻。';return}
    }
    if(s.area===0){
      action('make','再制一盏','major')
      action('paper','灯纸 · '+rules.papers[s.paper])
    }
    if(s.area===2) {
      const tools=['提灯走动','挂花灯','挂愿牌','取下']
      tools.forEach((t,i)=>pick('tool:'+i,t,i===s.tool))
      lanternSlots.forEach((x,i)=>mark('slot:'+i,tools[s.tool]+' · 第'+(i+1)+'处',x,s.tool===0?83:46))
      action('paper','灯纸 · '+rules.papers[s.paper])
    }
    if(s.area===4)action('wish','放一盏河灯','major wide')
    if(s.area===3)action('book','翻阅灯俗志','wide')
    if(s.area!==0 && s.area!==3)action('day','换时辰')
    const skins=[0]
    if(state.festival.includes(0))skins.push(1)
    if(state.festival.includes(1))skins.push(2)
    if(skins.length>1)button('衣装 · '+['原装','制灯师','祈福灯'][s.skin],()=>{
      s.skin=skins[(skins.indexOf(s.skin)+1)%skins.length];render()
    })
  }
  function show(s) {
    active=true
    cue.classList.toggle('lotus-frame',s.free && state.festival.includes(1))
    soundButton(s);navigate(s)
    canvas.setAttribute('aria-label','萧府 · '+places[s.area].name)
    stats.textContent=rules.goal(s)
    if(s.mode==='intro'){
      stats.textContent='上元夜 · 萧府'
      mission.textContent='“萧府的灯会，是为了给归人留一盏灯。”'
      action('begin','翻开旧册  ›','major wide')
      if(state.festival.length)button('自在游府  ›',()=>start('lantern',true))
      state.festival.forEach(i=>button('回看 · '+rules.endings[i][0],()=>start('lantern',false,i)))
    }else if(s.mode!=='explore')puzzles(s)
    else if(s.free)free(s)
    else explore(s)
  }
  function motion(s,from) {
    cancelAnimationFrame(frame)
    const water=s.sound==='river',rise=s.sound==='ding' && s.area===2 && lit(s) && !s.free
    if(state.still || (!water && !rise && !s.dim && from===s.walker))return
    const begin=performance.now()
    const duration=water?2700:rise?850:s.dim?240:Math.abs(from-s.walker)*330
    function tick(now) {
      if(!active || !film.open)return
      const t=Math.min(1,Math.max(0,(now-begin)/duration))
      if(t===1){paint(s);return}
      if(s.dim)paint(s,{dim:true})
      else if(rise)paint(s,{rise:19*(1-t)})
      else if(water)paint(s,{flow:t})
      else paint(s,{walkX:lanternSlots[from]+(lanternSlots[s.walker]-lanternSlots[from])*t})
      frame=requestAnimationFrame(tick)
    }
    tick(begin)
  }
  function before(){cancelAnimationFrame(frame);clearTimeout(finishBell);play('night')}
  function after(s,from) {
    if(s.sound)play(s.sound)
    if(s.sound==='river' && s.done)finishBell=setTimeout(()=>play('final'),1800)
    motion(s,from)
  }
  function report(s) {
    active=true;nav.hidden=true;soundButton(s)
    const [title,words,rewards]=rules.endings[s.ending]
    stats.textContent='菲光胶片 03 · '+(s.review?'回看':'已收藏')
    mission.textContent='《'+title+'》'
    cue.textContent=words
    const badge=element('div',desk,'lamp-award wide',rewards)
    desk.insertBefore(badge,desk.firstChild)
    if(!s.review)button('继续寻访',()=>{
      before();rules.resume(s);film.classList.remove('collected')
      document.getElementById('replay').hidden=false
      render()
    },'')
    button('自在游府',()=>start('lantern',true),s.review?'wide':'')
    cue.classList.toggle('lotus-frame',s.ending===1)
    if(s.review)after(s,s.walker)
  }
  return {show,stop,before,after,report}
}
