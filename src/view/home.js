(async () => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const root = document.documentElement
  const stage = $('.stage')
  const panel = $('#panel')
  $('#anniversary-years').textContent=FinaleRules.anniversary.range
  const viewport=IslandViewport.init()
  const key = 'feifeiland.island-demo.v1'
  const {progress,program}=ReelRules
  const state={}
  function resetState(){
    progress.reset(state)
    state.still=matchMedia('(prefers-reduced-motion: reduce)').matches
    state.audio=IslandSound.read()
  }
  resetState()
  let platform
  let savedLetter
  let canWrite = false
  let pending = Promise.resolve()
  function storageUnavailable() {
    canWrite = false
    $('#storage-message').hidden = false
    $('#island-progress .note').hidden = true
  }
  // 存储受限时只保留这次打开页面期间的状态。
  try {
    platform = await window.islandPlatform.connect(insets => {
      for (const side of ['top','bottom','side']) root.style.setProperty('--' + side, insets[side] + 'px')
      viewport.refresh()
    })
    const saved = JSON.parse(await platform.read(key))
    if (saved) {
      state.seenRewards = saved.seenRewards
      state.travel=saved.travel
      state.audio = IslandSound.read(saved.audio)
      state.traveler = saved.traveler
      state.life = progress.readLife(saved.life)
      state.night = saved.night === true
      state.films = ReelRules.collection(saved.films)
      state.neon=NeonRules.read(saved.neon)
      state.heart=HeartRules.read(saved.heart)
      state.detour=DetourRules.read(saved.detour)
      state.finale=FinaleRules.read(saved.finale)
      if(state.finale)state.finaleTicket=FinaleRules.readTicket(saved.finaleTicket)
      if(state.finale)state.finalePhoto=FinaleRules.readPhoto(saved.finalePhoto,IslandAlbum.people.length)
      state.qin=QinScore.read(saved.qin)
      if(state.films.includes('duel') && Number.isSafeInteger(saved.siyingBest) && saved.siyingBest>0)state.siyingBest=saved.siyingBest
      if(state.films.includes('lantern'))state.festival=LanternRules.collection(saved.festival)
      state.curtain=state.films.includes('curtain') && saved.curtain===true
      if(state.films.includes('cloud')) state.fan=ReelRules.readFan(saved.fan)
      if (typeof saved.still === 'boolean') state.still = saved.still
      // 旧探访编号仅随存档保留，不再参与到站或解锁。
      if (Array.isArray(saved.found)) state.found = [0,1,2].filter(i => saved.found.includes(i))
      progress.restoreOpened(state,saved.opened)
      savedLetter=saved.letterReceived
    }
    canWrite = true
  } catch (error) { storageUnavailable() }
  // 异步写入按操作顺序完成，读写失败后保留本次会话，避免覆盖旧记录。
  function store() {
    stage.classList.toggle('anniversary',state.finale)
    if (!canWrite) return
    const snapshot = JSON.stringify(state)
    pending = pending.then(() => canWrite && platform.write(key, snapshot)).catch(storageUnavailable)
    return pending
  }

  IslandSound.init(state.audio,store)

  function applySettings() {
    stage.classList.toggle('anniversary',state.finale)
    for (const opt of ['night','still']) {
      root.classList.toggle(opt,state[opt])
      $('#' + opt).checked = state[opt]
    }
    const label = state.night ? '切换到白天' : '切换到夜晚'
    $('#time').title = label
    $('#time').setAttribute('aria-label',label)
  }
  function change(opt) {
    state[opt] = !state[opt]
    applySettings()
    if(opt==='night')map.refresh()
    store()
  }
  $('#time').addEventListener('click', () => change('night'))
  $('#night').addEventListener('change', () => change('night'))
  $('#still').addEventListener('change', () => change('still'))
  applySettings()

  const full = $('#fullscreen')
  full.hidden = !platform || !platform.fullscreen || !document.fullscreenEnabled || !root.requestFullscreen || !document.exitFullscreen
  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await root.requestFullscreen()
    } catch (error) { full.hidden = true }
  })
  document.addEventListener('fullscreenchange', () => {
    full.title = document.fullscreenElement ? '退出全屏' : '全屏'
    full.setAttribute('aria-label',full.title)
  })

  const previews = {
    academy:['./assets/island/academy.png','2013 年，王一菲考入北京电影学院表演学院。场记板上的数字，记着这一年的开场。'],
    dance:['./assets/island/dance.png','王一菲曾就读北京舞蹈学院附中歌舞系。窗边的舞鞋还系着一对蝴蝶结。'],
  }
  const rewards=createKeepsakes(state,store)
  const theatre = createTheatre(state,store,rewards,(id,travel)=>{
    explore(true)
    if(travel)map.travelTo(id)
    else map.rejoin(id)
  },()=>explore(false))
  IslandAlbum.connect(theatre.paintScene,state,store)
  // 相册已过滤失效照片键，再判断旧档是否需要首次来信。
  state.letterReceived=progress.receivedLetter(state,savedLetter)
  const campus=createCampusGallery(panel,openPanel,active=>map.frameCampus(active))
  const map = createIslandMap(state, theatre, stop => {
    if (stop.id==='light') return openTea(stop)
    if (stop.id==='academy' || stop.id==='dance') return life.visit(stop.id)
    if (progress.treasures[stop.id]) return life.visit(stop.id)
  }, {openPanel,store,guide:()=>readPost('guide'),lifeArt:site=>life.art(site),night:()=>{if(!state.night)change('night')}})

  // 每次落座重新开始，点心和对白不进入存档。
  const replies = {
    cake: ['咔嚓！这一口全是豆沙。','四四方方的，像颗小像素！','再来一块？我留了一半给你。'],
    mochi: ['糯叽叽的，拉——好长！','唔，脸颊也变成糯米团了。'],
    orange: ['剥好啦！第一瓣给你。','嗯？这瓣橘子长得像月亮。'],
    hat: ['嗷呜！小恐龙探头。','嘘，帽子里藏着一块仙豆糕。'],
    cup: ['叮！为了今天的好心情，碰杯！','给你续一杯，慢慢喝呀。'],
    cat: ['喵～它把爪爪搭上来了。','呼噜噜……小猫发动机开啦！'],
    berry: ['尝尝我做的草莓小蛋糕！','最后那颗草莓，归你啦。'],
    ice: ['巧克力味的！先吃一勺再聊。','再等一会儿，就得喝巧克力了。'],
    chat: ['云飘得好慢，今天也慢一点吧。','隔壁沙发上有位影评家，专挑有猫的片子。','想串条什么颜色的手链？去窗边挑挑吧。']
  }
  const life=createIslandLife(state,store,map,theatre,openPanel,(id,back)=>{
    const stop=IslandTrails.stops.find(place=>place.id===id)
    campus(stop,previews[id][0],previews[id][1],back)
  },()=>readPost('letter'))
  const teaHouse=createTeaHouse(panel,replies,life)
  function openTea(stop) {
    openPanel('tea',stop.name)
    teaHouse(state.night)
  }
  function explore(active,keepPanel=false) {
    if (panel.open && !keepPanel) panel.close()
    if (stage.classList.contains('exploring') === active) return
    if (!active) {
      hideTurnTip()
      map.leave()
    }
    stage.classList.toggle('exploring',active)
    IslandSound.scene(active?'map':'home')
    $('#map-theatre').hidden = $('#collection').hidden = $('#map-prefs').hidden = $('#explore').hidden = !active
    if (active) map.enter()
    if(!keepPanel)(active ? $('#onward') : $('#start')).focus({preventScroll:true})
  }
  function openPanel(id,heading) {
    clearCollectionNotices(panel)
    panel.classList.toggle('post-open',id==='island-post')
    panel.classList.toggle('prefs-open',id==='settings')
    panel.classList.toggle('log-open',id==='island-progress')
    stage.classList.toggle('prefs-active',id==='settings' || id==='island-progress')
    panel.classList.toggle('book-open',id==='book')
    panel.classList.toggle('travelers-open',id==='travelers')
    panel.classList.toggle('tea-open',id==='tea')
    panel.classList.toggle('life-open',id==='life')
    for (const section of panel.querySelectorAll('section')) section.hidden = section.id !== id
    $('#heading').textContent = heading
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
    $(id==='life'?'#life-back':'.close').focus({preventScroll:true})
  }
  function archive(page='films') {
    rewards.refresh()
    life.book(page)
  }
  // 入口决定返回位置；翻页只改变正在读的内容，不重新打开弹窗。
  const post=$('#island-post'),paper=$('#post-paper')
  const postTabs=Array.from($('#post-tabs').querySelectorAll('[role="tab"]'))
  const postPages={
    welcome:['welcome-letter','回到地图'],
    letter:['welcome-letter','放回纪念册'],
    guide:['play-guide','回到地图'],
    about:['about-island','返回设置']
  }
  const postOffsets=new Map()
  let activePage
  function readPost(source){
    post.dataset.source=source
    postOffsets.clear()
    activePage=null
    openPanel('island-post','菲来岛管理处')
    selectPost(postPages[source][0])
  }
  function selectPost(page){
    if(page===activePage)return
    if(activePage){
      postOffsets.set(activePage,paper.scrollTop)
      clearCollectionNotices(panel)
    }
    activePage=page
    for(const tab of postTabs){
      const id=tab.getAttribute('aria-controls'),selected=id===page
      document.getElementById(id).hidden=!selected
      tab.setAttribute('aria-selected',String(selected))
      tab.tabIndex=selected?0:-1
      if(selected)tab.focus({preventScroll:true})
    }
    const source=post.dataset.source
    const welcoming=source==='welcome' && page==='welcome-letter'
    $('#post-skip').hidden=!welcoming
    $('#post-done').textContent=welcoming?'收好信，去岛上看看':postPages[source][1]
    paper.scrollTop=postOffsets.get(page)||0
    // 从其他页签提前读信也算收到，单独打开设置或指南不算。
    if(page==='welcome-letter' && !state.letterReceived){
      state.letterReceived=true
      store()
      collectionNotice('银幕足迹','写给登岛的你')
    }
  }
  postTabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>selectPost(tab.getAttribute('aria-controls')))
    tab.addEventListener('keydown',event=>{
      if(event.altKey || event.ctrlKey || event.metaKey)return
      const count=postTabs.length
      let next
      switch(event.key){
        case 'ArrowLeft':next=(index+count-1)%count;break
        case 'ArrowRight':next=(index+1)%count;break
        case 'Home':next=0;break
        case 'End':next=count-1;break
        default:return
      }
      event.preventDefault()
      event.stopPropagation()
      selectPost(postTabs[next].getAttribute('aria-controls'))
    })
  })
  // 只在登岛入口邀请横屏。收信、跳过或关闭来信后才开始计时，不写入存档。
  const turnTip=$('#turn-tip'),turnButton=$('.top-actions .rotate-view')
  let turnTimer
  function hideTurnTip(){
    clearTimeout(turnTimer)
    turnTip.hidden=true
    turnButton.removeAttribute('aria-describedby')
    document.removeEventListener('pointerdown',hideTurnTip,true)
    document.removeEventListener('click',hideTurnTip,true)
    window.removeEventListener('islandlayout',placeTurnTip)
  }
  function placeTurnTip(){
    const {canTurn,landscape}=IslandViewport.current
    if(!canTurn || landscape || !root.classList.contains('narrow') || panel.open || !stage.classList.contains('exploring')){
      hideTurnTip()
      return
    }
    turnTip.style.left=turnButton.offsetLeft+'px'
  }
  function showTurnTip(){
    turnTip.hidden=false
    placeTurnTip()
    if(turnTip.hidden)return
    turnButton.setAttribute('aria-describedby','turn-tip')
    document.addEventListener('pointerdown',hideTurnTip,true)
    document.addEventListener('click',hideTurnTip,true)
    window.addEventListener('islandlayout',placeTurnTip)
    turnTimer=setTimeout(hideTurnTip,6000)
  }
  $('#start').addEventListener('click',()=>{
    explore(true)
    if(!state.letterReceived)readPost('welcome')
    if(panel.open)panel.addEventListener('close',showTurnTip,{once:true})
    else showTurnTip()
  })
  $('#about-open').addEventListener('click',()=>readPost('about'))
  $('#post-skip').addEventListener('click',dismissPanel)
  $('#post-done').addEventListener('click',dismissPanel)
  panel.addEventListener('cancel',event=>{
    if(post.hidden)return
    if(post.dataset.source==='letter'){
      event.preventDefault()
      openPanel('book','小岛纪念册')
      $('#letter-open').focus({preventScroll:true})
    }else if(post.dataset.source==='about'){
      event.preventDefault()
      openPanel('settings','小岛设置')
      $('#about-open').focus()
    }
  })
  $('#map-theatre').addEventListener('click',()=>theatre.open())
  $('#home').addEventListener('click', () => explore(false))
  for (const id of ['#collection','#archives']) $(id).addEventListener('click',()=>archive())
  for(const button of document.querySelectorAll('#progress-totals button')){
    button.addEventListener('click',()=>{
      archive(button.dataset.leaf)
      $('#album-tabs [aria-pressed="true"]').focus({preventScroll:true})
    })
  }
  function tally(id,count,total){
    const value=$('#progress-'+id)
    value.textContent=count+' / '+total
    const button=value.parentNode
    button.classList.toggle('started',count>0)
    button.classList.toggle('complete',count>0 && count===total)
    const tab=$('#album-tabs [data-album="'+button.dataset.leaf+'"]')
    button.title='查看'+tab.textContent
    button.setAttribute('aria-label',button.textContent+(count===total?'，已集齐':'')+'，'+button.title)
  }
  function totals(){
    $('#progress-coast').src=state.night?'./assets/island/cape-wide1.png':'./assets/island/cape-wide0.png'
    const stars=$('#progress-stars'), years=$('#progress-years')
    stars.textContent=years.textContent=''
    const remaining=progress.missing(state).length
    const roll=progress.filmRoll
    const done=roll.filter(({id})=>progress.cleared(state,id)).length
    for(const {id,film} of roll){
      const cleared=progress.cleared(state,id), opened=progress.unlocked(state,id)
      const star=document.createElement('i')
      if(cleared)star.className='lit'
      else if(opened)star.className='visited'
      const {edition,who,name}=theatre.preview(id)
      star.title=edition+' · '+who+' · '+name
      stars.append(star)
      const item=document.createElement('li')
      item.className=cleared?'cleared':opened?'opened':'locked'
      const status=cleared?'已通关':opened?'已开演':'未解锁'
      for(const part of [film,who+' · '+name,status]){
        const label=document.createElement('span')
        label.textContent=part
        item.append(label)
      }
      item.title=star.title+' · '+status
      item.setAttribute('aria-label',item.title)
      years.append(item)
    }
    $('#progress-open').setAttribute('aria-label','游戏进度，已收集胶片 '+progress.filmCount(state)+'，查看登岛手记')
    $('#progress-count').textContent=String(done).padStart(2,'0')+' / '+roll.length
    $('#progress-count').classList.toggle('complete',done===roll.length)
    $('#pref-count').textContent=progress.filmCount(state)
    const opened=program.filter(item=>progress.unlocked(state,item.id)).length
    const extras=progress.extras.filter(id=>progress.cleared(state,id)).length
    tally('opened',opened,program.length)
    tally('extras',extras,progress.extras.length)
    tally('rewards',rewards.unlocked().length,keepsakeItems.length)
    tally('box',state.life.items.length,Object.keys(progress.treasures).length)
    tally('scenes',IslandAlbum.scenes.filter(photo=>state.travel.includes(photo.key)).length,IslandAlbum.scenes.length)
    tally('notes',...progress.noteCount(state))
    tally('schools',progress.schools.filter(site=>progress.schoolOpen(state,site)).length,progress.schools.length)
    $('#progress-finale').textContent=remaining?'再收集 '+remaining+' 张胶片，开启终章《十年归途》':
      progress.cleared(state,'finale')?'《十年归途》已通关，可再次回看':'星光舞台已点亮，去北岸开启《十年归途》'
  }
  const resetCheck=$('#reset-check')
  function backToSettings(){
    openPanel('settings','小岛设置')
    $('#progress-open').focus()
  }
  function showSettings(){
    $('#reset-result').textContent=''
    totals()
    openPanel('settings','小岛设置')
  }
  for (const id of ['#prefs','#map-prefs']) $(id).addEventListener('click',showSettings)
  $('#progress-open').addEventListener('click',()=>{
    openPanel('island-progress','登岛手记')
    $('#progress-back').focus({preventScroll:true})
  })
  $('#progress-back').addEventListener('click',backToSettings)
  panel.addEventListener('cancel',event=>{
    if(!panel.classList.contains('log-open'))return
    event.preventDefault()
    backToSettings()
  })
  panel.addEventListener('close',()=>{
    if(!panel.open)clearCollectionNotices(panel)
    if(!panel.open)stage.classList.remove('prefs-active')
  })
  $('#reset-request').addEventListener('click',()=>{
    $('#reset-result').textContent=''
    resetCheck.showModal()
    $('#reset-cancel').focus()
  })
  $('#reset-cancel').addEventListener('click',()=>resetCheck.close())
  $('#reset-accept').addEventListener('click',async()=>{
    if(!resetCheck.open)return
    resetCheck.close()
    resetState()
    IslandSound.reset(state.audio)
    applySettings()
    viewport.reset()
    if(document.fullscreenElement===root && document.exitFullscreen){
      document.exitFullscreen().catch(()=>{}) // 宿主可能不允许退出全屏，不影响本地存档。
    }
    IslandAlbum.resetTravel()
    rewards.cancel()
    rewards.refresh()
    theatre.reset()
    map.reset()
    explore(false,true)
    totals()
    $('#reset-request').focus()
    $('#reset-result').textContent='正在保存…'
    await store()
    $('#reset-result').textContent=canWrite?'已全部重置。关闭手记后，可重新登岛。':'仅本次重置，设备存档未更新。'
  })
  // 与 Esc 共用内部页面的返回逻辑，先退出放大、照片总览或进度页。
  function dismissPanel(){
    if(!panel.open)return
    if(panel.requestClose)panel.requestClose()
    else if(panel.dispatchEvent(new Event('cancel',{cancelable:true})))panel.close()
  }
  $('.close').addEventListener('click',dismissPanel)
  panel.addEventListener('click',event => {
    if (event.target !== panel) return
    const b = panel.getBoundingClientRect()
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dismissPanel()
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.open && !$('#theatre').open && stage.classList.contains('exploring')){
      if(!map.endShow())explore(false)
    }
  })
  if (location.hash==='#map' || location.hash==='#tea') explore(true)
  if (location.hash==='#map') showTurnTip()
  if (location.hash==='#book') archive()
  if (location.hash==='#settings') showSettings()
  // 预览不触发地点收集。
  if (location.hash==='#academy') {
    explore(true)
    life.visit('academy')
    // 直达不会经过地图的到站回调。只留影，场记板仍由玩家打板收取。
    IslandAlbum.remember('academy')
  }
  if (location.hash==='#tea') openTea(IslandTrails.stops.find(stop => stop.id==='light'))
  if (location.hash==='#theatre') theatre.open()
  if (location.hash==='#finale') theatre.open('finale')
  if (location.hash==='#editor') theatre.open('cover')
  if (location.hash==='#lantern') theatre.open('lantern')
  if (location.hash==='#curtain') theatre.open('curtain')
  if (location.hash==='#huo') theatre.open('escape')
  if (location.hash==='#siying') theatre.open('duel')
  if (location.hash==='#hongluan' || location.hash==='#yunxi') theatre.open('hongluan')
  if (location.hash==='#neon') theatre.open('neon')
  if (location.hash==='#qin') theatre.open('qin')
  if (location.hash==='#cloud') theatre.open('cloud')
})()
