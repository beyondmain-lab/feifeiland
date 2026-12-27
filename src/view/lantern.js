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
  let active=false,frame=0,finishBell=0
  function play(key) {
    if(!active || IslandSound.muted || document.hidden || typeof Audio==='undefined')return
    try {
      const track=tracks[key] || (tracks[key]=new Audio(audioFiles[key]))
      if(key==='night') {
        if(!track.paused)return
        track.loop=true;IslandSound.volume(track,'music',.36)
      }else {track.currentTime=0;IslandSound.volume(track,key==='final'?'music':'fx',.68)}
      const pending=track.play()
      if(pending)pending.catch(()=>{})
    }catch(error){/* 容器不允许声音时仍可完成所有操作。 */}
  }
  function silence(){
    clearTimeout(finishBell)
    Object.keys(tracks).forEach(k=>tracks[k].pause())
  }
  function stop(){
    if(active)desk.textContent=objects.textContent=''
    active=false;nav.hidden=true;silence();cancelAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)silence()
    else if(active)play('night')
  })
  function soundButton(s) {
    note.textContent=''
    const b=element('button',note,'lamp-audio',IslandSound.muted?'开启声音':'静音')
    b.addEventListener('click',()=>{
      IslandSound.toggle();b.textContent=IslandSound.muted?'开启声音':'静音'
      if(IslandSound.muted)silence()
      else play('night')
    })
    if(!s.done && s.mode!=='intro'){
      action('book',s.mode==='book'?'合上线索册':'线索册 '+s.pages.length+'/5','lamp-book',note)
    }else element('span',note,'',s.done?'已收录片段 '+state.festival.length+' / 3':'萧府灯俗志')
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
    nav.hidden=s.extra || ['intro','book','wish'].includes(s.mode) || s.done
    if(nav.hidden)return
    rules.route.forEach(i=>{
      const b=action('go:'+i,['制灯坊','灯楼','庭院','藏书阁','河边'][i],'',nav)
      b.title=places[i].name
      if(i===s.area)b.setAttribute('aria-current','page')
      if(!s.free && rules.completed(s,i))b.classList.add('found')
      if(!s.free && rules.destination(s)===i)b.classList.add('target')
    })
  }
  function explore(s) {
    const p=places[s.area]
    const target=rules.destination(s)
    mission.textContent=s.pages.includes(s.area)?'残页已入册':'调查带金色标记的物件'
    if(s.extra)mission.textContent='藏书阁 · 萧情手记'
    else if(s.area===2 && lit(s))mission.textContent='灯会重明'
    else if(target!==s.area)mission.textContent='正在探访 · '+p.name
    if(s.extra && s.note)action('pass','接过小灯','wide major')
    if(target!==s.area)action('go:'+target,'前往'+places[target].name+'  ›','wide major')
    for(const [key,label] of [['make','依图制灯'],['guess','猜灯谜'],['array','布祈福灯阵'],['wish','写愿放灯']]){
      if(rules.unlock(s,key))action(key,label+'  ›','wide major')
    }
    p.objects.forEach((name,i)=>{
      const [x,y]=lanternSpots[s.area][i]
      const seen=s.seen.includes(s.area+'-'+i)
      mark('inspect:'+i,name,x,y,seen)
      action('inspect:'+i,(seen?'✓ ':'')+name)
    })
    if(target===s.area && !s.note && (s.extra || !s.pages.includes(s.area)))action('hint','提示')
  }
  function book(s) {
    stats.textContent='萧府灯俗志 · 线索册'
    mission.textContent='已寻得 '+s.pages.length+' / 5 页'
    canvas.setAttribute('aria-label','摊开的灯俗志')
    const entries=rules.route.filter(i=>s.pages.includes(i))
    if(s.note)entries.push(5)
    const names=['制灯图','祭灯记','迎灯记','布灯诗','放灯记','萧情手记']
    const index=entries.indexOf(s.bookPage)
    const page=element('div',objects,'lamp-page')
    element('strong',page,'',index<0?'待寻访':names[s.bookPage])
    const record=s.bookPage===5?rules.journal:places[s.bookPage].record
    element('span',page,'',index<0?'在各处找到残页，就能在这里重读。':record.replace(/^.*? · /,''))
    cue.textContent=index<0?'先看看制灯坊的灯纸吧。':'合上册子，接着做刚才的事吧。'
    if(entries.length>1){
      for(const [delta,label] of [[-1,'上一页'],[1,'下一页']]){
        const to=entries[index+delta]
        action('page:'+(to===undefined?s.bookPage:to),label).disabled=to===undefined
      }
    }
    for(const i of entries)pick('page:'+i,names[i],s.bookPage===i)
  }
  function wishForm(s) {
    mission.textContent='写下你的心愿'
    cue.textContent=s.free?'再放一盏灯，把心愿送向远方。':'这是最后一站啦。写好心愿，放灯就圆满了。'
    const input=element('input',desk,'lamp-input wide')
    input.type='text';input.value=s.draft;input.autocomplete='off'
    input.setAttribute('aria-label','写在莲花灯上的心愿')
    input.setAttribute('aria-describedby','wish-count')
    const count=element('span',desk,'lamp-count wide')
    count.id='wish-count';count.setAttribute('aria-live','polite')
    const preview=element('div',objects,'lamp-wish')
    const send=action('release',s.free?'放河灯':'放河灯 · 完成灯会','major wide')
    const presets=element('select',desk,'lamp-presets wide')
    presets.setAttribute('aria-label','换一句祝福')
    element('option',presets,'','换一句祝福…').disabled=true
    wishes.forEach((w,i)=>element('option',presets,'',i===0?'恢复默认祝福':w).value=w)
    presets.selectedIndex=0
    let composing=false
    function update(){
      s.draft=input.value
      const text=rules.wishText(s.draft)
      const n=Array.from(s.draft.trim()).length
      send.disabled=composing || !text
      count.textContent=(text?'仅本局可见  ':n>rules.wishLimit?'请缩短心愿  ':'请写下心愿  ')+n+' / '+rules.wishLimit
      preview.hidden=!text;preview.textContent=text
    }
    input.addEventListener('compositionstart',()=>{composing=true;update()})
    input.addEventListener('compositionend',()=>{composing=false;update()})
    input.addEventListener('input',update)
    presets.addEventListener('change',()=>{
      input.value=presets.value;presets.selectedIndex=0;update()
    })
    update()
  }
  function puzzles(s) {
    if(s.mode==='book'){
      book(s)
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
      wishForm(s)
    }
    action('back',s.mode==='book'?'合上 · 继续刚才的事':'返回场景','wide')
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
    if(s.area===4){
      if(s.wish)element('div',objects,'lamp-wish',s.wish)
      action('wish',s.wish?'再放一盏':'写愿放灯','major wide')
    }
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
      action('begin','前往制灯坊  ›','major wide')
      if(state.festival.includes(1) && !state.festival.includes(2))button('番外 · 萧情手记',()=>start('lantern','extra'))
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
    mission.textContent=(s.review?'':s.ending===1?'灯会圆满 · ':'番外 · ')+'《'+title+'》'
    if(s.wish)element('div',objects,'lamp-wish',s.wish)
    cue.textContent=words
    const badge=element('div',desk,'lamp-award wide',!s.review && s.ending===1?'已收录《灯会重明》《河灯寄愿》':rewards)
    desk.insertBefore(badge,desk.firstChild)
    if(s.ending===1)button('番外 · 萧情手记',()=>start('lantern','extra'))
    button('自在游府',()=>start('lantern',true))
    cue.classList.toggle('lotus-frame',s.ending===1)
    if(s.review)after(s,s.walker)
  }
  return {show,stop,before,after,report}
}
