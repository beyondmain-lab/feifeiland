(async () => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const root = document.documentElement
  const stage = $('.stage')
  const panel = $('#panel')
  IslandViewport.init()
  const places = [
    { id: 'light', title: '引航灯', image: './assets/island/lighthouse.png', text: '白塔的灯转过海面，照亮了一行小字。\n「晚一点回来也没关系。」' },
    { id: 'square', title: '旧胶片', image: './assets/island/projector.png', text: '胶片里只有几秒的夏天。风吹动了窗帘，镜头外有人笑出了声。' },
    { id: 'field', title: '向日葵', image: './assets/island/flowers.png', text: '栈道旁夹着一枚压平的花瓣。背面写着，明年花开时，再来这里见。' }
  ]
  const key = 'feifeiland.island-demo.v1'
  const state = { night: false, still: matchMedia('(prefers-reduced-motion: reduce)').matches, found: [], films:[], fan:null, festival:[], curtain:false }
  state.neon=NeonRules.read()
  state.heart=HeartRules.read()
  state.detour=DetourRules.read()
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
      state.night = saved.night === true
      state.films = ReelRules.collection(saved.films)
      state.neon=NeonRules.read(saved.neon)
      state.heart=HeartRules.read(saved.heart)
      state.detour=DetourRules.read(saved.detour)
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

  // 同一组位置在小屏仍保持稳定，避免每次切换场景时闪烁跳位。
  for (let i = 0; i < 60; i++) {
    const star = document.createElement('i')
    star.style.left = ((i*73.51+3)%100) + '%'
    star.style.top = ((i*43.17+7)%100) + '%'
    star.style.setProperty('--s', (i%3+2) + 'px')
    star.style.setProperty('--period', (2+i%4) + 's')
    star.style.setProperty('--delay', (-i*.57) + 's')
    if (i%3 === 0) star.className = 'cross'
    $('#sparkles').append(star)
  }

  // 旧存档的三件纪念物保留原顺序，不把路线顺序当作存档编号。
  const previews = {
    dock:['./assets/island/boat.png','船已经靠岸。沿着金色小路往西走，第一站是向日葵田。'],
    studio:['./assets/pixel/scenes/studio.png','场记板靠在门边，下一场戏还没开拍。往北走就能看见深宅的屋檐。'],
    house:['./assets/pixel/scenes/corridor.png','廊下的灯笼亮了。沿北岸往西，远处的舞台也亮起了一圈灯。'],
    stage:['./assets/pixel/scenes/stage.png','走到北岸了。舞台面朝大海，回头还能沿原路去逛逛。'],
    forest:['./assets/pixel/scenes/forest.png','薄雾停在树梢，像一小片落下来的云。沿小径走回去就是灯塔。'],
    lake:['./assets/island/boat.png','栈台到这里就结束了。坐下来，看风把湖面吹出一道道波纹。'],
    shop:['./assets/pixel/scenes/shop.png','小铺的橱窗里陈列着一排彩色手袋，门边的风铃轻轻响了一声。']
  }
  const theatre = createTheatre(state,store)
  const map = createIslandMap(state, places, stop => {
    theatre.link(stop.id)
    const i = places.findIndex(place => place.id === stop.id)
    if (i>=0) return memory(i,false)
    const [image,text] = previews[stop.id]
    $('#keepsake').src = image
    $('#caption').textContent = text
    $('#next').textContent = '回到地图'
    afterMemory = () => panel.close()
    openPanel('memory',stop.name)
  })
  function explore(active) {
    if (panel.open) panel.close()
    if (stage.classList.contains('exploring') === active) return
    if (!active) map.leave()
    stage.classList.toggle('exploring',active)
    $('#map-prefs').hidden = $('#explore').hidden = !active
    if (active) map.enter()
    ;(active ? $('#onward') : $('#start')).focus({preventScroll:true})
  }
  function openPanel(id,heading) {
    for (const section of panel.querySelectorAll('section')) section.hidden = section.id !== id
    $('#heading').textContent = heading
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
    $('.close').focus({preventScroll:true})
  }
  function archive() {
    const n = state.found.length
    $('#count').textContent = '已收集 ' + n + ' / ' + places.length
    $('#cards').textContent = ''
    places.forEach((place,i) => {
      const card = document.createElement('button')
      const art = new Image()
      art.src = place.image
      art.alt = ''
      card.disabled = !state.found.includes(i)
      card.append(art,card.disabled ? '未发现' : place.title)
      card.addEventListener('click', () => memory(i,true))
      $('#cards').append(card)
    })
    $('#guide').textContent = n === places.length ? '选一件纪念物，重温岛上的片刻。' : '探访向日葵田、岬角灯塔和放映广场，留下三份纪念。'
    $('#go').textContent = stage.classList.contains('exploring') ? '回到岛上' : '去岛上看看'
    openPanel('book','纪念档案')
  }
  let afterMemory
  $('#next').addEventListener('click', () => afterMemory())
  function memory(i,fromBook) {
    const place = places[i]
    if (fromBook) theatre.link(null)
    if (!state.found.includes(i)) {
      state.found.push(i)
      map.refresh()
      store()
    }
    $('#keepsake').src = place.image
    $('#caption').textContent = place.text
    $('#next').textContent = fromBook ? '查看纪念档案' : '回到地图'
    afterMemory = fromBook ? archive : () => panel.close()
    openPanel('memory',place.title)
  }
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
  if (location.hash==='#theatre') theatre.open()
  if (location.hash==='#editor') theatre.open('cover')
  if (location.hash==='#lantern') theatre.open('lantern')
  if (location.hash==='#curtain') theatre.open('curtain')
  if (location.hash==='#huo') theatre.open('escape')
  if (location.hash==='#siying') theatre.open('duel')
  if (location.hash==='#yunxi') theatre.open('yunxi')
  if (location.hash==='#neon') theatre.open('neon')
  if (location.hash==='#qin') theatre.open('qin')
  if (location.hash==='#cloud') theatre.open('cloud')
})()
