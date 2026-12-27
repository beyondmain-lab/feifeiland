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
  const state = { night: false, still: matchMedia('(prefers-reduced-motion: reduce)').matches, found: [], films:[], fan:null, festival:[], curtain:false }
  state.neon=NeonRules.read()
  state.heart=HeartRules.read()
  state.detour=DetourRules.read()
  state.finale=false
  let platform
  let canWrite = false
  let pending = Promise.resolve()
  function storageUnavailable() {
    canWrite = false
    $('#storage-message').hidden = false
    $('#settings .note').hidden = true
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
    }
    canWrite = true
  } catch (error) { storageUnavailable() }
  // 异步写入按操作顺序完成，读写失败后保留本次会话，避免覆盖旧记录。
  function store() {
    if (!canWrite) return
    const snapshot = JSON.stringify(state)
    pending = pending.then(() => canWrite && platform.write(key, snapshot)).catch(storageUnavailable)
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
    dock:['./assets/island/boat.png','沿金色小路去编辑部。两侧的小路通往北舞附中和北京电影学院。'],
    academy:['./assets/island/academy.png','2013 年，王一菲考入北京电影学院表演学院。场记板上的数字，记着这一年的开场。'],
    dance:['./assets/island/dance.png','王一菲曾就读北京舞蹈学院附中歌舞系。窗边的舞鞋还系着一对蝴蝶结。'],
    lake:['./assets/island/boat.png','栈台到这里就结束了。坐下来，看风把湖面吹出一道道波纹。'],
    shop:['./assets/pixel/scenes/shop.png','一盘刚出炉的仙豆糕摆在窗边。咬开薄薄的外皮，里面还是糯叽叽的。']
  }
  const rewards=createKeepsakes(state,store)
  const theatre = createTheatre(state,store,rewards,id=>{
    explore(true)
    map.rejoin(id)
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
    if (!previews[stop.id]) return
    const [image,text] = previews[stop.id]
    if (stop.id==='academy' || stop.id==='dance') return campus(stop,image,text)
    $('#keepsake').src = image
    $('#caption').textContent = text
    $('#next').textContent = '回到地图'
    afterMemory = () => panel.close()
    openPanel('memory',stop.name)
  }, {openPanel,store})

  // 每次落座重新开始，点心和对白不进入存档。
  const replies = {
    cake: ['咔嚓！这一口全是豆沙。','四四方方的，像颗小像素！','再来一块？我留了一半给你。'],
    mochi: ['糯叽叽的，拉——好长！','唔，脸颊也变成糯米团了。'],
    orange: ['剥好啦！第一瓣给你。','嗯？这瓣橘子长得像月亮。'],
    hat: ['嗷呜！小恐龙探头。','嘘，帽子里藏着一块仙豆糕。'],
    cup: ['叮！为了今天的好心情，碰杯！','给你续一杯，慢慢喝呀。'],
    cat: ['喵～它把爪爪搭上来了。','呼噜噜……小猫发动机开啦！']
  }
  const teaPop = $('#tea-pop')
  const teaLine = $('#tea-line')
  const turns = {}
  function openTea(stop) {
    for (const key of Object.keys(replies)) turns[key] = 0
    teaPop.textContent = ''
    teaLine.textContent = '来啦！今天喂我吃点什么呀？'
    openPanel('tea',stop.name)
  }
  for (const button of document.querySelectorAll('#tea button[data-tea]')) {
    button.addEventListener('click', () => {
      const key = button.dataset.tea
      IslandSound.fx(({cup:'cup',cat:'purr',hat:'jump',mochi:'pop'})[key] || 'crunch')
      const lines = replies[key]
      teaLine.textContent = lines[turns[key]++ % lines.length]
      teaPop.textContent = ''
      teaPop.dataset.reaction = key
      const effect = document.createElement('span')
      effect.dataset.icon = key==='cup' ? '♨' : '♥'
      teaPop.appendChild(effect)
    })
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
    panel.classList.toggle('book-open',id==='book')
    panel.classList.toggle('travelers-open',id==='travelers')
    panel.classList.toggle('tea-open',id==='tea')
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
    openPanel('book','纪念档案')
  }
  let afterMemory
  $('#next').addEventListener('click', () => afterMemory())
  for (const id of ['#start','#go']) $(id).addEventListener('click', () => explore(true))
  $('#home').addEventListener('click', () => explore(false))
  for (const id of ['#collection','#archives']) $(id).addEventListener('click', archive)
  for (const id of ['#prefs','#map-prefs']) $(id).addEventListener('click', () => openPanel('settings','设置'))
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
