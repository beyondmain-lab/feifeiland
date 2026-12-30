'use strict'
// 标牌避开物件主体，点击区从标牌延伸至实物。坐标以 192 × 108 为单位。
function lanternTarget(area,index,y){
  const gap=[[24,23,24,20],[21,23,24],[22,20,19],[22,26,21],[26,28,22]][area][index]
  const top=Math.max(20,y-gap)
  return {top,height:Math.min(96,y+9)-top}
}
// 顶栏的返回键、叉号和系统取消共用同一层级。
function lanternDismiss(mode,scenery=false){
  if(mode==='scenery' || (mode==='explore' && scenery))return {key:'back',label:'返回游府'}
  if(mode==='book')return {key:'back',label:'合上线索册'}
  if(['make','guess','array','wish'].includes(mode))return {key:'back',label:'返回场景'}
  return null
}
if(typeof module!=='undefined')module.exports={lanternTarget,lanternDismiss}

function createLanternView({film,canvas,objects,stats,mission,desk,cue,action,element,paint,state,start,render}) {
  const rules=LanternRules
  const {places,steps,riddles,symbols,wishes,lit}=rules
  const bar=film.querySelector('.reel-top')
  const close=bar.querySelector('#reel-close'),exitLabel=close.title
  function labelClose(label){
    close.title=label
    close.setAttribute('aria-label',label)
  }
  const head=element('div',bar,'lamp-head')
  bar.insertBefore(head,bar.querySelector('.rotate-view'))
  const dock=element('div',document.getElementById('screening'),'lamp-dock')
  head.hidden=dock.hidden=true
  const driftTime=2700
  let receipt
  const audioFiles={night:'./assets/lantern/night.wav',page:'./assets/lantern/page.wav',
    ding:'./assets/lantern/ding.wav',river:'./assets/lantern/river.wav',final:'./assets/lantern/final.wav'}
  const tracks={}
  const loadTrack=IslandSound.library('lantern',tracks,audioFiles,'night')
  let active=false,frame=0,finishBell=0
  function play(key) {
    if(!active || document.hidden || typeof Audio==='undefined')return
    if(!IslandSound.level(key==='night'||key==='final'?'music':'fx'))return
    try {
      const track=loadTrack(key)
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
    if(active)labelClose(exitLabel)
    if(active)desk.textContent=objects.textContent=''
    delete film.dataset.lamp
    film.classList.remove('lamp-guided')
    head.hidden=dock.hidden=true
    head.textContent=dock.textContent=''
    cue.classList.remove('lotus-frame')
    clearTimeout(receipt)
    active=false;silence();cancelAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)silence()
    else if(active)play('night')
  })
  function icon(parent,key){
    const art=element('canvas',parent,'lamp-icon')
    art.setAttribute('aria-hidden','true')
    lanternIllustration(art,key)
    parent.insertBefore(art,parent.firstChild)
  }
  function toolbar(s,mode,title,line){
    active=true
    film.dataset.lamp=mode
    film.classList.toggle('lamp-guided',['explore','make','guess','array'].includes(mode))
    head.textContent=dock.textContent=''
    head.hidden=false
    dock.hidden=mode==='intro' || mode==='book' || s.done
    cue.classList.remove('lotus-frame')
    const inner=lanternDismiss(mode)
    labelClose(inner?inner.label:exitLabel)
    if(inner && mode!=='scenery')action(inner.key,mode==='book'?inner.label:'‹ 返回','lamp-return',head)
    const label=element('div',head,'lamp-heading')
    icon(label,'lamp')
    element('strong',label,'',title)
    element('small',label,'',line)
    function tool(text,cls,fn){
      const el=element('button',head,cls)
      el.setAttribute('aria-label',text)
      el.title=text
      el.addEventListener('click',fn)
      return el
    }
    const sound=tool('静音','lamp-audio',()=>{
      IslandSound.toggle();soundState()
      if(IslandSound.muted)silence()
      else play('night')
    })
    function soundState(){
      sound.setAttribute('aria-pressed',String(IslandSound.muted))
      sound.title=IslandSound.muted?'开启声音':'静音'
    }
    soundState()
    if(!s.done && mode!=='book')tool('重新开始','lamp-reset',()=>start('lantern'))
    if(!dock.hidden){
      const b=action('book','线索册 '+s.pages.length+'/5','lamp-book',dock)
      icon(b,'scroll')
    }
  }
  function mark(key,label,x,y,cls='') {
    const el=action(key,'','lamp-spot '+cls,objects)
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
    if(s.extra || s.scenery)return
    const nav=element('nav',dock,'lamp-route')
    nav.setAttribute('aria-label','萧府各处')
    dock.insertBefore(nav,dock.firstChild)
    rules.route.forEach(i=>{
      const b=action('go:'+i,['制灯坊','灯楼','庭院','藏书阁','河边'][i],'',nav)
      b.title=places[i].name
      if(i===s.area){
        b.setAttribute('aria-current','page')
        icon(b,'lamp')
      }
      if(!s.free && rules.completed(s,i))b.classList.add('found')
      if(!s.free && rules.destination(s)===i)b.classList.add('target')
    })
  }
  function explore(s) {
    const p=places[s.area],target=rules.destination(s)
    const line=target===s.area?rules.goal(s).replace(' · '+p.name+' · ',' · '):'探访 · '+(s.pages.includes(s.area)?'已寻得残页':'寻找残页')
    toolbar(s,'explore',s.extra?'萧情手记':p.name,line)
    navigate(s)
    // 文字与实物是同一个按钮。标签高度按各个图元的最高点调整。
    p.objects.forEach((name,i)=>{
      const [x,y]=lanternSpots[s.area][i]
      const seen=s.seen.includes(s.area+'-'+i)
      const {top,height}=lanternTarget(s.area,i,y)
      const b=mark('inspect:'+i,name+(seen?'，已查看':''),x,top,'inspect'+(seen?' seen':''))
      if(i===s.hintTarget){
        b.classList.add('hinted')
        b.setAttribute('aria-label',name+'，提示物件')
      }
      b.style.height=height*100/108+'%'
      element('span',b,'lamp-tag',name)
    })
    function forward(key,label){
      const b=action(key,label,'lamp-forward',dock)
      dock.insertBefore(b,dock.querySelector('.lamp-book'))
    }
    if(s.extra && s.note)forward('pass','接过小灯')
    if(target!==s.area)forward('go:'+target,'去'+places[target].name+' ›')
    for(const [key,label] of [['make','依图制灯'],['guess','猜灯谜'],['array','布祈福灯阵'],['wish','写愿放灯']]){
      if(rules.unlock(s,key))forward(key,label+' ›')
    }
    if(target===s.area && !s.note && (s.extra || !s.pages.includes(s.area))){
      const help=action('hint','提示','lamp-hint',dock)
      help.title='标出要找的物件'
      icon(help,'hint')
      dock.insertBefore(help,dock.querySelector('.lamp-book'))
    }
  }
  function book(s) {
    toolbar(s,'book','萧府灯俗志','线索册')
    canvas.setAttribute('aria-label','摊开的灯俗志')
    const pages=rules.route.slice()
    if(s.note)pages.push(5)
    const names=['制灯图','祭灯记','迎灯记','布灯诗','放灯记','萧情手记']
    const index=pages.indexOf(s.bookPage),empty=!s.pages.length
    const left=element('div',objects,'lamp-leaf')
    element('strong',left,'','萧府灯俗志')
    element('small',left,'',empty?'上元夜':s.bookPage===5?'番外':places[s.bookPage].name+' · 第'+(index+1)+'页')
    const drawing=element('div',left,'lamp-print')
    icon(drawing,empty?'locked':s.bookPage)
    element('span',left,'','已寻得  '+s.pages.length+' / 5  页')
    icon(element('div',left,'lamp-hills'),'hills')
    element('div',left,'lamp-ribbon')
    const right=element('div',objects,'lamp-leaf lamp-text')
    element('strong',right,'',empty?'待寻访':names[s.bookPage])
    const record=s.bookPage===5?rules.journal:places[s.bookPage].record
    const text=record.replace(/^.*? · /,'')
    if(s.bookPage===3 && !empty){
      const parts=text.split('。')
      element('div',right,'lamp-poem',parts[0].replace(/，/g,'，\n')+'。')
      element('small',right,'',parts[1]+'。')
    }else element('div',right,'lamp-prose',empty?'先看看制灯坊的灯纸吧。找到的残页会自动收入册中。':text)
    element('span',right,'lamp-seal','萧')
    for(const i of pages){
      const available=i===5 || s.pages.includes(i)
      const b=pick('page:'+i,names[i],available && s.bookPage===i)
      b.disabled=!available
      if(!available)b.title='尚未寻得'
    }
    cue.textContent=''
  }
  function wishForm(s) {
    toolbar(s,'wish','河灯寄愿',s.free?'自在游府':'第五站 · 写愿放灯')
    cue.textContent=''
    const writer=element('div',desk,'lamp-writer')
    const roll=element('div',writer,'lamp-roll')
    element('strong',roll,'','写下你的心愿')
    const count=element('span',roll,'lamp-count')
    count.id='wish-count';count.setAttribute('aria-live','polite')
    const input=element('input',roll,'lamp-input')
    input.type='text';input.value=s.draft;input.autocomplete='off'
    input.setAttribute('aria-label','写在莲花灯上的心愿')
    input.setAttribute('aria-describedby','wish-count')
    const presets=element('select',writer,'lamp-presets')
    presets.setAttribute('aria-label','换一句祝福')
    element('option',presets,'','换一句祝福…').disabled=true
    wishes.forEach((w,i)=>element('option',presets,'',i===0?'恢复默认祝福':w).value=w)
    presets.selectedIndex=0
    const send=action('release','放 河 灯','major lamp-send')
    send.setAttribute('aria-label',s.free?'放河灯':'放河灯，完成灯会')
    icon(send,'lotus')
    let composing=false
    function update(){
      s.draft=input.value
      const text=rules.wishText(s.draft)
      const n=Array.from(s.draft.trim()).length
      send.disabled=composing || !text
      count.textContent=(text?'仅本局可见  ':n>rules.wishLimit?'请缩短心愿  ':'请写下心愿  ')+n+' / '+rules.wishLimit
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
    if(s.mode==='book')return book(s)
    if(s.mode==='wish')return wishForm(s)
    if(s.mode==='make'){
      toolbar(s,'make','依图制灯','制灯坊 · '+s.stage+' / 5')
      mission.textContent=s.stage?'第 '+(s.stage+1)+' 步':'选一件材料，扎起灯骨'
      for(const i of [2,0,3,1,4]){
        const b=action('step:'+i,steps[i])
        b.disabled=i<s.stage
        icon(b,i===4?'fire':'supply'+i)
      }
      if(s.tip===places[0].record)cue.textContent='按制灯图的顺序点选材料，可翻线索册查看。'
    }else if(s.mode==='guess'){
      toolbar(s,'guess','灯楼猜谜','已点亮 '+s.solved.length+' / 3')
      mission.textContent=riddles[s.riddle][0]
      riddleColumns.forEach((x,i)=>{
        const ok=s.solved.includes(i)
        const el=mark('riddle:'+i,'灯谜'+(i+1),x,51,'lamp-riddle')
        el.setAttribute('aria-pressed',String(i===s.riddle))
        el.disabled=ok
      })
      ;[2,0,1].forEach((i,column)=>{
        const el=mark('answer:'+i,riddles[i][1],riddleColumns[column],88,'lamp-answer')
        element('span',el,'lamp-tag',riddles[i][1])
      })
    }else if(s.mode==='array'){
      toolbar(s,'array','祈福灯阵','从左到右 · '+s.placed.length+' / 5')
      mission.textContent=places[3].record.split(' · ')[1].split('。')[0]+'。'
      for(const i of [0,2,1,3,4]){
        const b=action('symbol:'+i,symbols[i]+'灯')
        b.disabled=s.placed.includes(i)
      }
      s.placed.forEach((v,i)=>{
        const label=element('span',objects,'lamp-symbol',symbols[v])
        label.style.left=arrayColumns[i]*100/192+'%'
      })
      cue.textContent=s.tip===places[3].record?'按诗中图案出现的顺序，从左到右点亮五盏灯。':s.tip.split('。')[0]+'。'
    }
  }
  function free(s) {
    toolbar(s,s.scenery?'scenery':'free',places[s.area].name,'自在游府 · '+rules.times[s.day])
    navigate(s)
    const backdrop=s.area===2?0:s.area===4?1:-1
    if(state.festival.includes(backdrop)) {
      if(s.scenery){
        action('back','返回游府')
        cue.textContent='';dock.hidden=true;return
      }
      button('赏景',()=>{cancelAnimationFrame(frame);s.scenery=true;render()})
    }
    if(s.area===0){
      action('make','再制一盏','major')
      action('paper','灯纸 · '+rules.papers[s.paper])
    }
    if(s.area===2) {
      const tools=['提灯走动','挂花灯','挂愿牌','取下']
      tools.forEach((t,i)=>pick('tool:'+i,t,i===s.tool))
      lanternSlots.forEach((x,i)=>mark('slot:'+i,tools[s.tool]+' · 第'+(i+1)+'处',x,s.tool===0?77:46,'lamp-slot'))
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
    cue.textContent=''
  }
  function show(s) {
    stats.textContent=mission.textContent=''
    canvas.setAttribute('aria-label','萧府 · '+places[s.area].name)
    if(s.mode==='intro'){
      toolbar(s,'intro','萧府灯俗志','萧情 · 上元夜')
      mission.textContent='给归人留一盏灯'
      action('begin','前往制灯坊','major wide')
      if(state.festival.includes(1) && !state.festival.includes(2))button('番外 · 萧情手记',()=>start('lantern','extra'))
      if(state.festival.length)button('自在游府',()=>start('lantern',true))
      state.festival.forEach(i=>button('回看 · '+rules.endings[i][0],()=>start('lantern',false,i),''))
    }else if(s.mode!=='explore')puzzles(s)
    else if(s.free)free(s)
    else explore(s)
  }
  function motion(s,from) {
    cancelAnimationFrame(frame)
    const water=s.sound==='river',rise=s.sound==='ding' && s.area===2 && lit(s) && !s.free
    if(state.still || (!water && !rise && !s.dim && from===s.walker))return
    const begin=performance.now()
    const duration=water?driftTime:rise?850:s.dim?240:Math.abs(from-s.walker)*330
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
    const [title,words,rewards]=rules.endings[s.ending]
    toolbar(s,'end',title,'已收录片段 '+state.festival.length+' / 3')
    const toggle=element('button',head,'lamp-receipt')
    function expand(on){
      film.dataset.lamp=on?'end':'watch'
      toggle.textContent=on?'赏灯':'结算'
      toggle.setAttribute('aria-expanded',String(on))
    }
    toggle.addEventListener('click',()=>{
      clearTimeout(receipt)
      expand(film.dataset.lamp==='watch')
    })
    const flowing=s.sound==='river' && !state.still
    expand(!flowing)
    if(flowing)receipt=setTimeout(()=>expand(true),driftTime)
    stats.textContent=document.getElementById('storage-message').hidden?'':'存储不可用，仅本次打开有效。'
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
