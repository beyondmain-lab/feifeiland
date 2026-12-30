function createTheatre(state,store,rewards,onMap,onHome) {
  'use strict'
  const $=id=>document.getElementById(id)
  const {program,progress,fresh,act,fly,waves}=ReelRules
  const titles={
    finale:['像素菲',FinaleRules.title,FinaleRules.anniversary.edition,null,18],
    cover:['韩雪','今天也想准时下班','时尚编辑部',null,3],
    cloud:['穗禾','穗羽扇','云桥跑酷',null,2,'穗羽扇，完成！'],
    lantern:['萧情','萧府灯俗志','民俗探秘',null,21,'灯会重明'],
    curtain:['柳如烟','幕布大冒险','潜行 · 谢幕',null,9,'谢幕礼成'],
    hongluan:['红鸾','红鸾的桃花糕','桃林食铺',null,14,'尝尝吧，这是我用桃花做的味道。'],
    neon:['肖宝丽','霓虹衣橱','换装 · 写真',null,8,'封面已收藏'],
    duel:['姒婴','赤伞破阵','横版格斗','river',0,'伞收起时，天边还留着一线光。'],
    qin:['琴姬','一弦一菲','古琴 · 音游',null,16],
    escape:['霍染','云城狙影','密令 · 射击',null,1,'密函已收回。霍染「这一局，我赢了。」']
  }
  const files={
    people:'./assets/pixel/characters/motion.png',heart:'./assets/island/heart-orange.png',
    river:'./assets/pixel/scenes/river.png',
    city:'./assets/pixel/scenes/city.png',palace:'./assets/pixel/scenes/palace.png',
  }
  const film=$('theatre'), canvas=$('film-art'), shelf=$('posters'), desk=$('commands')
  const extras={kiss:['陆筱杉 × 黎雯','偷偷心动','长按 · 偷吻'],date:['陆筱杉 × 黎雯','今天约会去','三消 · 约会'],
    detour:['陆筱杉 × 黎雯','顺路而已','三消 · 都市小剧场']}
  const objects=$('objects'), mission=$('mission'), cue=$('cue'), stats=$('reel-stats')
  const art={}, {paint,cloudOpening}=createReelPainter(canvas,art)
  const opening=createOpening({film,canvas,desk,preview,detail:id=>bill.status(id),state})
  const finale=createFinaleView({film,canvas,stats,mission,desk,cue,note:$('reel-note'),element,state,store,toMap,opening,
    preview,count,toHome:()=>{film.close();onHome()}})
  const bill=createBill({film,state,program,extras,start:launch,element,rewards,previewFilm:preview,preload,paintPoster})
  const cards=createFilmCards({state,preview,open,preload,paint:paintCard})
  film.addEventListener('click',event=>{
    const link=event.target.closest('[data-film-card]')
    if(link)cards.inspect(link.dataset.filmCard)
  })
  let loading, session, frame=0, last=0, effect=0
  const held=new Map()
  const bridge=createCloudView({film,canvas,stats,mission,desk,cue,held,element,press,start,rewards})
  const peach=createPeachView({film,canvas,objects,stats,mission,desk,cue,note:$('reel-note'),element,paint,render})
  const detour=createDetourView({film,canvas,stats,mission,desk,cue,note:$('reel-note'),element,state,store,toMap})
  const heart=createHeartView({film,canvas,stats,mission,desk,cue,note:$('reel-note'),element,state,store,toMap})
  const qin=createQinView({film,canvas,art,objects,stats,mission,desk,cue,note:$('reel-note'),element,state,store,count,toMap,focusScreen,opening})
  const huo=createHuoView({film,canvas,stats,mission,desk,cue,note:$('reel-note'),element,render,start})
  const editor=createEditorView({canvas,objects,stats,mission,desk,cue,note:$('reel-note'),action,element,press})
  const lantern=createLanternView({film,canvas,objects,stats,mission,desk,cue,note:$('reel-note'),action,element,paint,state,start,render})
  const curtain=createCurtainView({film,canvas,objects,stats,mission,desk,cue,note:$('reel-note'),element,paint,state,start,render,rewards})
  const neon=createNeonView({film,canvas,objects,stats,mission,desk,cue,note:$('reel-note'),element,paint,state,render,store,count,toMap})
  const siying=createSiyingView({film,canvas,stats,mission,desk,cue,note:$('reel-note'),element,paint,state,start,render,rewards})
  let idle
  function editorMotion(s) {
    clearTimeout(idle)
    if(!s.desk || s.done || state.still) return
    const beats=[[1,90],[2,100],[1,80],[0,2900],[3,440],[0,3000],[4,1500],[0,3200]]
    let i=0
    function pulse() {
      if(s!==session || !film.open) return
      const [pose,ms]=beats[i++%beats.length]
      if(!document.hidden)paint(s,pose)
      idle=setTimeout(pulse,ms)
    }
    idle=setTimeout(()=>{
      if(s!==session || !film.open) return
      s.reaction=''
      paint(s)
      idle=setTimeout(pulse,1900)
    },s.reaction?1500:600)
  }
  let previous=IslandViewport.current
  function layout() {
    const view=IslandViewport.current
    film.classList.toggle('wide-play',!!session && view.compact)
    if (previous.turned!==view.turned || previous.landscape!==view.landscape) {
      resetInput()
      film.scrollTop=$('reel-desk').scrollTop=0
    }
    previous=view
  }
  window.addEventListener('islandlayout',layout)
  function preload() {
    if (!loading) loading=Promise.all(Object.keys(files).map(k=>new Promise((resolve,reject)=>{
      const image=new Image()
      image.onload=()=>{art[k]=image;resolve()}
      image.onerror=reject
      image.src=files[k]
    }))).catch(error=>{loading=null;throw error})
    return loading
  }
  // 片单从全新的关卡状态取景。只画一帧，不创建关卡控制器、计时器或音轨。
  function paintPoster(target,id){
    target.width=384
    target.height=216
    if(id==='qin'){
      resetReelCanvas(target)
      return QinArt.draw(target,art.people,null,0,true,!!(state.qin && state.qin.full))
    }
    if(id==='finale')return finale.poster(target,art.people)
    const s=extras[id]?{id}:fresh(id)
    s.still=true
    if(id==='duel')s.fight={mode:'title',number:0,taken:0}
    drawEntrance(target,createReelPainter(target,art),s)
  }
  // 只画相册指定的一帧。所有角色、镜头和道具均使用独立快照。
  async function paintScene(target,{id,index},withPeople=true){
    await preload()
    target.width=384
    target.height=216
    const sheet=withPeople?art.people:null
    if(id==='kiss'||id==='date')return HeartArt.draw(target,sheet,index+(id==='kiss'?0:5),.6)
    if(id==='detour')return DetourArt.draw(target,sheet,index,1)
    if(id==='escape'){
      const s=Object.assign(fresh(id),{phase:'play',chapter:index,still:true})
      const g=resetReelCanvas(target)
      createHuoField(g)(s,HuoRules.view(192,108),false)
      if(sheet)g.drawImage(sheet,14*33,44,33,44,14,19,66,88)
      return
    }
    if(id==='qin'){
      resetReelCanvas(target)
      return QinArt.draw(target,sheet,null,0,true)
    }
    if(id==='finale')return drawFinaleCast(target,sheet,finaleRows(IslandAlbum.people),3,false)
    const s=fresh(id)
    s.still=true
    s.scenery=!withPeople
    if(id==='cover' && withPeople)Object.assign(s,{reaction:'eat',snacks:['keys']})
    if(id==='duel')s.fight={mode:index===2?'won':'title',scenery:s.scenery}
    if(id==='cloud'){
      if(index===2){
        s.done=true
        s.taken=ReelRules.feathers.filter(f=>(state.fan || []).includes(f.key)).map(f=>f.cloud)
      }
      const ground=[0,Math.floor(ReelRules.platforms.length/2),ReelRules.platforms.length-1][index]
      const [a,b,y]=ReelRules.platforms[ground]
      Object.assign(s,{ground,x:(a+b)/2,y})
    }
    if(id==='lantern')Object.assign(s,{area:index,mode:'explore',free:true,flow:1})
    if(id==='curtain')Object.assign(s,{phase:'bow',poseTime:1,pose:3})
    if(id==='neon'){
      s.look.hands=[1,0]
      s.look.wear[5]=index
      s.look.time=NeonRules.lighting[index]
    }
    createReelPainter(target,art).paint(s)
  }
  // 只用独立画布和新快照，不改变正在结算的关卡、进度或相机。
  function paintCard(target,id,coast){
    if(id==='finale')return drawCurtainCall(target,art.people,coast)
    if(id==='cloud'){
      const s=fresh(id)
      s.done=true
      const best=ReelRules.cloudKeepsake(state.films,state.fan) || []
      s.taken=ReelRules.feathers.filter(f=>best.includes(f.key)).map(f=>f.cloud)
      return createReelPainter(target,art).paint(s,3.2)
    }
    paintPoster(target,id)
  }
  function drawEntrance(target,painter,s){
    if(s.id==='cloud')return painter.cloudOpening()
    if(s.id==='detour')return DetourArt.draw(target,art.people,0,1)
    if(extras[s.id])return HeartArt.draw(target,art.people,s.id==='kiss'?0:5,.6)
    painter.paint(s)
  }
  function element(tag,parent,cls,text) {
    const el=document.createElement(tag)
    el.className=cls
    el.textContent=text || ''
    if(tag==='button' && el.classList.contains('result-retry')){
      el.prepend($('result-retry-icon').content.cloneNode(true))
    }
    parent.appendChild(el)
    return el
  }
  // 重绘会移除触发切换的按钮，焦点落到页面后剧场就收不到方向键等快捷键。
  function focusScreen() {
    if (film.open && session && !film.contains(document.activeElement)) {
      $('screening').focus({preventScroll:true})
    }
  }
  function cleanup() {
    clearCollectionNotices(film)
    film.classList.remove('closing-frame')
    opening.hide()
    rewards.cancel()
    bridge.stop()
    bill.stop()
    finale.stop()
    qin.stop()
    heart.stop()
    peach.stop()
    detour.stop()
    huo.stop()
    lantern.stop()
    curtain.stop()
    neon.stop()
    siying.stop()
    clearTimeout(idle)
    cancelAnimationFrame(frame)
    held.clear()
    last=effect=0
    session=null
  }
  function count() {
    $('film-count').textContent='胶片 '+progress.filmCount(state)
  }
  function menu() {
    const previousId=session && session.id
    cleanup()
    film.classList.remove('collected')
    count()
    film.dataset.reel='menu'
    if(film.open){
      IslandSound.scene('menu')
      IslandSound.fx('back')
    }
    layout()
    shelf.hidden=false
    $('screening').hidden=$('reel-back').hidden=$('replay').hidden=true
    $('reel-title').textContent='角色剧场'
    $('reel-kicker').textContent='FEIFEILAND CINEMA'
    $('reel-note').textContent='在地图上开演解锁，已通关片目可再次体验。'
    bill.show(previousId)
    film.scrollTop=0
    if(film.open)bill.focus()
  }
  function open(id,entry) {
    if(!progress.listed(id))return
    if(id && !progress.unlocked(state,id))return onMap(id,true)
    menu()
    film.showModal()
    if(id==='finale' && entry==='ticket' && state.finaleTicket)start(id,'ticket')
    else if(id==='finale' && entry==='photo' && state.finalePhoto)start(id,'photo')
    else if (id) launch(id)
    else {
      IslandSound.scene('menu')
      IslandSound.fx('reel')
      bill.layout()
      bill.focus()
    }
  }
  // 主线与终章共用收藏编号，番外沿用各自固定的期号。
  function preview(id) {
    const item=progress.filmRoll.find(entry=>entry.id===id)
    if(!item && !progress.extras.includes(id))return null
    const [who,name,kind,,row]=titles[id] || extras[id]
    const edition=item?'胶片 '+item.film:progress.extraEditions[id]
    return {who,name,row,edition,kind}
  }
  $('showtime').addEventListener('click',()=>open())
  function dismiss(event){
    const guide=$('opening-guide')
    if(!$('opening').hidden && guide.open){
      event.preventDefault()
      guide.open=false
      guide.querySelector('summary').focus({preventScroll:true})
      return
    }
    const inner=session && session.id==='lantern' && lanternDismiss(session.mode,session.scenery)
    if(inner){
      event.preventDefault()
      press(inner.key)
    }else if(session && session.ready && (
      (session.id==='curtain' && curtain.back()) || (session.id==='neon' && neon.back())
    )){
      event.preventDefault()
      focusScreen()
    }else if(session && session.id==='curtain'){
      event.preventDefault()
      curtain.confirmLeave('exit',()=>film.close())
    }else if(event.type==='click')film.close()
  }
  $('reel-close').addEventListener('click',dismiss)
  film.addEventListener('cancel',dismiss)
  $('reel-back').addEventListener('click',()=>curtain.confirmLeave('menu',menu))
  $('replay').addEventListener('click',()=>{if(session)curtain.confirmLeave('restart',()=>start(session.id))})
  film.addEventListener('close',()=>{
    if(film.open)return
    cleanup()
    IslandSound.scene($('explore').hidden?'home':'map')
    IslandSound.fx('back')
  })
  // 只有地图和片单进入片头。局内重玩、看云海和已解锁模式延续各片原来的路径。
  function launch(id,review=false) {
    return start(id,review,-1,!review)
  }
  async function start(id,review=false,ending=-1,entering=false) {
    // 选片和快捷入口只导航。首演登记只由地图上的开演按钮执行。
    if(!progress.unlocked(state,id)){
      film.close()
      onMap(id,true)
      return
    }
    cleanup()
    film.classList.remove('collected')
    const s=session=(extras[id] || id==='qin' || id==='finale')?{id}:fresh(id)
    if(id==='escape' || id==='hongluan')s.still=state.still
    if(id==='neon')Object.assign(s,NeonRules.open(state.neon),{book:state.neon,badge:!!state.neon.looks[4]})
    if(id==='duel'){
      s.still=state.still
      s.fight=review && state.siyingBest?SiyingRules.newRun(true):{mode:'title',number:0,taken:0}
    }
    if(id==='curtain' && review && state.films.includes(id))Object.assign(s,CurtainRules.visit())
    if(id==='lantern'){
      if(review==='extra' && state.festival.includes(1))Object.assign(s,LanternRules.epilogue())
      if(review===true && state.festival.length)Object.assign(s,LanternRules.freeVisit(state.festival))
      if(state.festival.includes(ending))Object.assign(s,{done:true,review:true,mode:'end',ending,
        sound:ending===1?'river':'final',skin:ending===1?2:ending===0?1:0})
    }
    if(id==='cloud') {
      s.still=state.still
      const saved=ReelRules.cloudKeepsake(state.films,state.fan)
      if(review && saved!==null) {
        s.review=s.done=true
        s.taken=ReelRules.feathers.filter(f=>saved.includes(f.key)).map(f=>f.cloud)
      }
    }
    const [who,name,kind]=extras[id] || titles[id]
    film.dataset.reel=id
    IslandSound.scene(id)
    IslandSound.fx('reel')
    layout()
    $('reel-title').textContent=name
    $('reel-kicker').textContent=who+'   /   '+kind
    $('screening').hidden=$('reel-back').hidden=$('replay').hidden=false
    shelf.hidden=true
    $('reel-note').textContent=id==='cloud'?'左右移动，长按跳高并滑翔，松开降落。遇宽沟等蓝云靠右亮金，遇高台踩青色气流起跳。也可点云朵跳跃，或用方向键和空格。':'返回选片会结束本局，已收藏的胶片保留。'
    desk.textContent=objects.textContent=stats.textContent=cue.textContent=''
    mission.textContent='装入胶片…'
    resetReelCanvas(canvas)
    canvas.setAttribute('aria-label',who+' · '+name)
    film.scrollTop=$('screening').scrollTop=$('reel-desk').scrollTop=0
    $('screening').focus({preventScroll:true})
    try {await preload()} catch(error) {
      loading=null
      if (session===s) mission.textContent='场景未能载入，请点重新开始。'
      return
    }
    if (session!==s || !film.open) return
    if(id==='finale')return review==='ticket'||review==='photo'?finale.show(art.people,review):finale.show(art.people)
    if(id==='qin')return qin.show()
    function begin(){
      if(session!==s || !film.open)return
      opening.hide()
      s.ready=true
      if(id==='detour')return detour.show(art.people)
      if(extras[id])return heart.show(id,art.people)
      if(['cover','cloud','hongluan'].includes(id))IslandAlbum.remember(id)
      render()
      if(id==='cloud' && !s.done)frame=requestAnimationFrame(animate)
    }
    if(entering && opening.direct(id)){
      drawEntrance(canvas,{paint,cloudOpening},s)
      return opening.show(id,begin)
    }
    begin()
  }
  function press(key) {
    const s=session
    if (!s || !s.ready || s.done) return
    const from=s.walker
    const oldMode=s.mode
    if(s.id==='lantern')lantern.before()
    const paired=s.id==='cover' && s.sorted.length+s.tested.length
    act(s,key)
    if(s.id==='cover'){
      let sound='tap'
      if(s.reaction==='eat')sound='crunch'
      else if(s.reaction==='drawer' || s.reaction==='cup')sound=s.reaction
      else if(s.reaction==='found')sound='arrive'
      else if(key==='next')sound=s.step===4?'stamp':'page'
      else if(key==='pc' || key.startsWith('style:'))sound='key'
      else if(key.startsWith('move:') || key.startsWith('drop:')){
        sound=paired===s.sorted.length+s.tested.length?'miss':s.step===1?'key':'pop'
      }
      IslandSound.fx(sound)
    }
    if(s.id==='duel')IslandSound.fx(s.hit?'hit':({sword:'sword',umbrella:'fan',evade:'wind',burst:'field'})[key])
    if(s.id==='lantern'){
      if(s.done)s.skin=s.ending===1?2:s.ending===0?1:0
      if(s.mode!==oldMode || key.startsWith('go:'))film.scrollTop=$('reel-desk').scrollTop=0
      render()
      // 切换层级后焦点离开叉号，避免再次按回车误退出剧场。
      if(oldMode!==s.mode && s.mode==='book')film.querySelector('.lamp-return').focus({preventScroll:true})
      else if(oldMode==='book' && s.mode!=='book')film.querySelector('.lamp-book').focus({preventScroll:true})
      else if(key==='back')$('screening').focus({preventScroll:true})
      lantern.after(s,from)
      return
    }
    if(s.id==='cover' && (key==='next' || key==='desk')) {
      film.scrollTop=$('reel-desk').scrollTop=0
    }
    if (s.id==='cloud') return
    if (s.id==='duel' && !state.still && !s.done) {
      cancelAnimationFrame(frame)
      effect=performance.now()+350
      frame=requestAnimationFrame(animate)
    }
    render()
  }
  function action(key,text,cls='',parent=desk) {
    const b=element('button',parent,cls,text)
    b.dataset.action=key
    b.addEventListener('click',()=>press(key))
    return b
  }
  function cover(s) {
    editor.render(s)
    editorMotion(s)
  }
  function duel(s) {
    if(s.fight){siying.show(s);return}
    const pattern=waves[s.wave], attack=pattern[s.turn%pattern.length]
    stats.textContent=['枯河','荒城','大殿'][s.wave]+' · 体力 '+s.hp+' / 4 · 魔气 '+s.enemy
    if(!s.hp) {
      mission.textContent='先歇口气，调整招式。'
      action('retry','重试本幕','major wide')
      return
    }
    mission.textContent='敌方将用「'+attack+'」'
    action('sword','细剑 · 斩近身');action('umbrella','赤伞 · 返飞焰')
    action('evade','闪身 · 避重击')
    action('burst','旱魃 '+s.energy+'/3','major').disabled=s.energy<3
    $('reel-note').textContent='每回合选一招。应对成功蓄力，旱魃可破三层魔气。'
  }
  function resetInput() {
    bridge.release()
    qin.pause()
    huo.pause()
    heart.release()
    detour.release()
    held.clear()
    last=0
    if (session && session.id==='cloud') {session.buffer=0;session.lift=0;session.aim=null}
  }
  // 单指或鼠标可直接指定水平方向的落点，仍使用同一套跳跃高度与碰撞规则。
  canvas.addEventListener('click',e=>{
    const s=session
    if(!s || s.id!=='cloud' || !s.ready || s.done || s.ground<0) return
    const b=canvas.getBoundingClientRect()
    const x=ReelRules.camera(s.x)+IslandViewport.canvasX(b,e.clientX,e.clientY,IslandViewport.current.turned)
    s.aim=ReelRules.cloudAim(s,x)
    if(s.aim)press('jump')
  })
  function keyboard(e) {
    if (!film.open || !session || session.id!=='cloud' || session.done || !session.ready) return
    const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',KeyA:'left',KeyD:'right',Space:'jump'}[e.code]
    if (!key || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    if (!e.repeat) {
      held.set(e.code,key)
      session.aim=null
      if (key==='jump') press('jump')
    }
  }
  film.addEventListener('keydown',keyboard)
  // 按下方向键后再按修饰键，也要释放原来的方向或跳跃。
  film.addEventListener('keyup',e=>held.delete(e.code))
  window.addEventListener('blur',resetInput)
  document.addEventListener('visibilitychange',resetInput)
  function animate(now) {
    const s=session
    if(!s || !film.open || s.done) return
    if (s.id==='duel') {
      const fx=Math.max(0,(effect-now)/350)
      paint(s,Math.min(1,fx))
      if(fx) frame=requestAnimationFrame(animate)
      return
    }
    const keys=Array.from(held.values())
    const dir=Number(keys.includes('right'))-Number(keys.includes('left'))
    const dt=last?(now-last)/1000:0
    last=now
    if(!document.hidden) {
      s.moving=!!(dir || s.aim) && !state.still
      const {ground,vy,gust,peacockAt}=s,feathers=s.taken.length
      fly(s,dir,dt,keys.includes('jump'))
      if(s.vy<0 && vy>=0)IslandSound.fx('jump')
      if(ground<0 && s.ground>=0)IslandSound.fx('land')
      if(s.gust>gust)IslandSound.fx('wind')
      if(peacockAt===null && s.peacockAt!==null)IslandSound.fx('fan')
      if(s.taken.length>feathers)IslandSound.fx('feather',feathers)
      if(s.done)IslandSound.fx('fan')
      if(s.done) {render();return}
      paint(s)
      bridge.update(s)
    }
    frame=requestAnimationFrame(animate)
  }
  function toMap(){
    if(!session || !film.open)return
    const id=session.id
    film.close()
    onMap(id)
  }
  function finish(s) {
    if(s.id==='cloud')bridge.stop()
    held.clear()
    const before=rewards.unlocked()
    const first=!state.films.includes(s.id)
    if (first) {
      state.films.push(s.id)
      IslandSound.fx('stamp')
    }
    const previous=state.fan
    if(s.id==='cloud' && !s.review)state.fan=ReelRules.bestFan(previous,ReelRules.fanColors(s.taken))
    if(s.id==='cloud')IslandAlbum.remember('fan')
    const earned=s.id==='lantern'?LanternRules.memories(s).filter(i=>!state.festival.includes(i)):[]
    if(earned.length)state.festival.push(...earned)
    const letter=s.id==='curtain' && s.perfect && !state.curtain
    if(letter)state.curtain=true
    const record=s.id==='duel' && s.fight && !s.fight.rush && (!state.siyingBest || s.fight.elapsed<state.siyingBest)
    if(record)state.siyingBest=s.fight.elapsed
    if(first || previous!==state.fan || earned.length || letter || record)store()
    count()
    film.classList.add('collected')
    if(s.id==='cloud'){
      bridge.souvenir(s,first,paint,toMap,!before.includes('behind') && rewards.has('behind'))
      return
    }
    if(s.id!=='lantern' && !s.letterOpen)showClosing(film,first)
    // 样刊可切换盖章，赏灯模式会自行收起印章。
    if(s.id==='lantern'){
      const stamp=element('button',objects,'film-stamp',closingLabel(s.id,first)+' ›')
      stamp.dataset.filmCard=s.id
    }
    if(s.id==='cover')element('span',objects,'film-stamp','菲光胶片  '+ReelRules.filmNumber(s.id))
    $('replay').hidden=true
    stats.textContent=''
    mission.textContent=s.id==='cover'?'今日工作日报':titles[s.id][5]
    cue.textContent=''
    const again=element('button',desk,'result-retry',s.id==='hongluan'?'重新制作':'再玩一次')
    again.addEventListener('click',()=>start(s.id))
    const next=element('button',desk,'result-map','回到地图')
    next.addEventListener('click',toMap)
    $('reel-note').textContent=!$('storage-message').hidden?'存储不可用，仅本次打开有效。':''
    if(s.id==='escape')huo.report(s)
    if(s.id==='cover')editor.report(s)
    if(s.id==='lantern')lantern.report(s)
    if(s.id==='curtain')curtain.report(s)
    if(s.id==='duel' && s.fight)siying.report(s)
    if(s.id==='hongluan')peach.draw(s)
    if(next.isConnected && next.getClientRects().length)next.focus({preventScroll:true})
    if(earned.length){
      const names=earned.map(i=>LanternRules.endings[i][0]).join('、')
      collectionNotice('回看',names,null,{book:'萧府灯俗志',filmId:first?s.id:null})
    }else if(!s.review)rewards.celebrate(before,0,first?s.id:null)
  }
  function render() {
    film.classList.remove('closing-frame')
    const s=session
    if(s.id==='cover')clearTimeout(idle)
    const focused=document.activeElement
    const old=focused && focused.dataset.action
    opening.hide()
    desk.className=''
    desk.textContent=objects.textContent=''
    cue.textContent=s.tip
    paint(s)
    if(s.done) {finish(s);focusScreen();return}
    if(s.id==='lantern' && s.mode==='explore'){
      if(s.area===2)IslandAlbum.remember('yard')
      if(s.area===4)IslandAlbum.remember('lotus')
    }
    if(s.id==='escape' && s.chapter===1 && s.phase==='play')IslandAlbum.remember('escape')
    if(s.id==='duel' && (!s.fight || s.fight.mode==='play')){
      const area=s.fight?s.fight.number:s.wave
      if(area===0)IslandAlbum.remember('duel')
      if(area===2)IslandAlbum.remember('palace')
    }
    const drawPanel={cover,escape:huo.show,cloud:bridge.show,duel,hongluan:peach.draw,neon:neon.show,lantern:lantern.show,curtain:curtain.show}
    drawPanel[s.id](s)
    if(opening.isIntro(s))return opening.show(s.id)
    if(old) {
      if(s.id==='lantern' && s.mode==='wish'){
        if(matchMedia('(pointer:fine)').matches)desk.querySelector('input').focus({preventScroll:true})
        return
      }
      const b=film.querySelector('[data-action="'+old+'"]') || desk.querySelector('button')
      if(b) b.focus({preventScroll:true})
    }
    focusScreen()
  }
  return {open,preview,cards,paintScene,reset(){bill.reset();count()}}
}
