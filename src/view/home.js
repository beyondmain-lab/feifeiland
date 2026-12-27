(async () => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const root = document.documentElement
  const stage = $('.stage')
  const panel = $('#panel')
  IslandViewport.init()
  const places = [
    { id: 'light', title: '引航灯', image: './assets/island/lighthouse.png', text: '白塔的灯转过海面，照亮了一行小字。\n「晚一点回来也没关系。」' },
    { id: 'curtain', title: '旧胶片', image: './assets/island/projector.png', text: '胶片里只有几秒的夏天。风吹动了窗帘，镜头外有人笑出了声。' },
    { id: 'cover', title: '向日葵', image: './assets/island/flowers.png', text: '栈道旁夹着一枚压平的花瓣。背面写着，明年花开时，再来这里见。' }
  ]
  const key = 'feifeiland.island-demo.v1'
  const {progress,program}=ReelRules
  const state = progress.reset({ night: false, still: matchMedia('(prefers-reduced-motion: reduce)').matches })
  let platform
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
    })
    const saved = JSON.parse(await platform.read(key))
    if (saved) {
      state.seenRewards = saved.seenRewards
      state.audio = saved.audio
      state.traveler = saved.traveler
      state.life = progress.readLife(saved.life)
      state.night = saved.night === true
      state.films = ReelRules.collection(saved.films)
      state.neon=NeonRules.read(saved.neon)
      state.heart=HeartRules.read(saved.heart)
      state.detour=DetourRules.read(saved.detour)
      state.finale=FinaleRules.read(saved.finale)
      state.qin=QinScore.read(saved.qin)
      if(state.films.includes('duel') && Number.isSafeInteger(saved.siyingBest) && saved.siyingBest>0)state.siyingBest=saved.siyingBest
      if(state.films.includes('lantern'))state.festival=LanternRules.collection(saved.festival)
      state.curtain=state.films.includes('curtain') && saved.curtain===true
      if(state.films.includes('cloud')) state.fan=ReelRules.readFan(saved.fan)
      if (typeof saved.still === 'boolean') state.still = saved.still
      if (Array.isArray(saved.found)) state.found = places.map((_,i) => i).filter(i => saved.found.includes(i))
      progress.restoreOpened(state,saved.opened)
    }
    canWrite = true
  } catch (error) { storageUnavailable() }
  // 异步写入按操作顺序完成，读写失败后保留本次会话，避免覆盖旧记录。
  function store() {
    if (!canWrite) return
    const snapshot = JSON.stringify(state)
    pending = pending.then(() => canWrite && platform.write(key, snapshot)).catch(storageUnavailable)
    return pending
  }

  state.audio = IslandSound.read(state.audio)
  IslandSound.init(state.audio,store)

  function applySettings() {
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

  // 旧存档的三件纪念物保留原顺序，不把路线顺序当作存档编号。
  const previews = {
    academy:['./assets/island/academy.png','2013 年，王一菲考入北京电影学院表演学院。场记板上的数字，记着这一年的开场。'],
    dance:['./assets/island/dance.png','王一菲曾就读北京舞蹈学院附中歌舞系。窗边的舞鞋还系着一对蝴蝶结。'],
  }
  const rewards=createKeepsakes(state,store)
  const theatre = createTheatre(state,store,rewards,(id,travel)=>{
    explore(true)
    if(travel)map.travelTo(id)
    else map.rejoin(id)
  })
  const campus=createCampusGallery(panel,openPanel,active=>map.frameCampus(active))
  const map = createIslandMap(state, places, theatre, stop => {
    const i = places.findIndex(place => place.id === stop.id)
    if (i>=0 && !state.found.includes(i)) {
      IslandSound.fx('stamp')
      state.found.push(i)
      map.refresh()
      store()
    }
    if (stop.id==='light') return openTea(stop)
    if (stop.id==='academy' || stop.id==='dance') return life.visit(stop.id)
    if (progress.treasures[stop.id]) return life.visit(stop.id)
  }, {openPanel,store})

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
  })
  const teaHouse=createTeaHouse(panel,replies,life)
  function openTea(stop) {
    teaHouse(state.night)
    openPanel('tea',stop.name)
  }
  function explore(active) {
    if (panel.open) panel.close()
    if (stage.classList.contains('exploring') === active) return
    if (!active) map.leave()
    stage.classList.toggle('exploring',active)
    IslandSound.scene(active?'map':'home')
    $('#collection').hidden = $('#map-prefs').hidden = $('#explore').hidden = !active
    if (active) map.enter()
    ;(active ? $('#onward') : $('#start')).focus({preventScroll:true})
  }
  function openPanel(id,heading) {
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
    $('.close').focus({preventScroll:true})
  }
  function archive() {
    rewards.refresh()
    const n = state.found.length
    $('#count').textContent = '已收集 ' + n + ' / ' + places.length
    $('#cards').textContent = ''
    const photos = [state.night ? './assets/island/cape-wide1.png' : './assets/island/cape-wide0.png',
      './assets/pixel/scenes/stage.png','./assets/pixel/scenes/editor.png']
    function read(index) {
      const place = places[index]
      $('#journal-photo').src = place ? photos[index] : photos[0]
      $('#journal-title').textContent = place ? place.title : '小岛的第一站'
      $('#journal-no').textContent = '0' + (index + 1) + ' / 0' + places.length
      $('#guide').textContent = place ? place.text : '探访时尚编辑部、肥肥茶话会和露天剧场，留下三份纪念。'
      Array.from($('#cards').children).forEach((card,i) => card.setAttribute('aria-pressed',String(i===index)))
    }
    places.forEach((place,i) => {
      const card = document.createElement('button')
      const art = new Image()
      art.src = place.image
      art.alt = ''
      card.disabled = !state.found.includes(i)
      card.append(art,card.disabled ? '未发现' : place.title)
      card.addEventListener('click', () => read(i))
      $('#cards').append(card)
    })
    read(places.findIndex((place,i) => state.found.includes(i)))
    $('#go').textContent = stage.classList.contains('exploring') ? '回到岛上' : '去岛上看看'
    life.book()
  }
  for (const id of ['#start','#go']) $(id).addEventListener('click', () => explore(true))
  $('#home').addEventListener('click', () => explore(false))
  for (const id of ['#collection','#archives']) $(id).addEventListener('click', archive)
  function totals(){
    const stars=$('#progress-stars'), years=$('#progress-years')
    stars.textContent=years.textContent=''
    const remaining=progress.missing(state).length
    const done=program.length-remaining
    for(const {id,year} of program){
      const cleared=progress.cleared(state,id), opened=progress.unlocked(state,id)
      const star=document.createElement('i')
      if(cleared)star.className='lit'
      stars.append(star)
      const item=document.createElement('li')
      item.className=cleared?'cleared':opened?'opened':'locked'
      item.textContent=String(year).slice(-2)
      item.title=year+' 年 · '+(cleared?'已通关':opened?'已开演，未通关':'未解锁')
      item.setAttribute('aria-label',item.title)
      years.append(item)
    }
    $('#progress-open').setAttribute('aria-label','游戏进度，已通关 '+done+' / '+program.length+' 个年份，查看登岛手记')
    $('#progress-count').textContent=String(done).padStart(2,'0')+' / '+String(program.length).padStart(2,'0')
    const opened=program.filter(item=>progress.unlocked(state,item.id)).length
    const extras=progress.extras.filter(id=>progress.cleared(state,id)).length
    $('#progress-opened').textContent=opened+' / '+program.length
    $('#progress-extras').textContent=extras+' / '+progress.extras.length
    $('#progress-rewards').textContent=rewards.unlocked().length+' / '+keepsakeItems.length
    $('#progress-finale').textContent=remaining?'再完成 '+remaining+' 个年份，开启终章《十年归途》':
      progress.cleared(state,'finale')?'《十年归途》已通关，可再次回看':'星光舞台已点亮，去北岸开启《十年归途》'
  }
  const resetCheck=$('#reset-check')
  function backToSettings(){
    openPanel('settings','设置')
    $('#progress-open').focus()
  }
  for (const id of ['#prefs','#map-prefs']) $(id).addEventListener('click', () => {
    $('#reset-result').textContent=''
    totals()
    openPanel('settings','设置')
  })
  $('#progress-open').addEventListener('click',()=>{
    $('#progress-coast').src=state.night?'./assets/island/cape-wide1.png':'./assets/island/cape-wide0.png'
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
    progress.reset(state)
    rewards.cancel()
    rewards.refresh()
    map.reset()
    totals()
    $('#reset-request').focus()
    $('#reset-result').textContent='正在保存…'
    await store()
    $('#reset-result').textContent=canWrite?'进度已清空，下一程从登岛码头开始。':'仅本次清空，设备存档未更新。'
  })
  $('.close').addEventListener('click', () => panel.close())
  panel.addEventListener('click',event => {
    if (event.target !== panel) return
    const b = panel.getBoundingClientRect()
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) panel.close()
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.open && !$('#theatre').open && stage.classList.contains('exploring')) explore(false)
  })
  if (location.hash==='#map' || location.hash==='#tea') explore(true)
  if (location.hash==='#book') archive()
  // 预览不触发地点收集。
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
