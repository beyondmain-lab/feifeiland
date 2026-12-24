(async () => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const root = document.documentElement
  const stage = $('.stage')
  const panel = $('#panel')
  const places = [
    { name: '灯塔', title: '引航灯', image: './assets/island/lighthouse.png', text: '白塔的灯转过海面，照亮了一行小字。\n「晚一点回来也没关系。」' },
    { name: '放映机', title: '旧胶片', image: './assets/island/projector.png', text: '胶片里只有几秒的夏天。风吹动了窗帘，镜头外有人笑出了声。' },
    { name: '花田', title: '向日葵', image: './assets/island/flowers.png', text: '栈道旁夹着一枚压平的花瓣。背面写着，明年花开时，再来这里见。' }
  ]
  const key = 'feifeiland.island-demo.v1'
  const state = { night: false, still: matchMedia('(prefers-reduced-motion: reduce)').matches, found: [] }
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

  const pins = [...document.querySelectorAll('.pin')]
  function updateIsland() {
    pins.forEach((pin,i) => {
      const found = state.found.includes(i)
      pin.classList.toggle('found',found)
      pin.setAttribute('aria-label', (found ? '重温' : '探访') + places[i].name)
    })
    const n = state.found.length
    $('#hint').textContent = n < places.length
      ? '点亮岛上的标记　' + n + ' / ' + places.length
      : '岛上的纪念物收集齐了！'
  }
  function explore(active) {
    if (panel.open) panel.close()
    stage.classList.toggle('exploring',active)
    $('#hint').hidden = $('#spots').hidden = $('#explore').hidden = !active
    updateIsland()
    const first = pins.find((_,i) => !state.found.includes(i)) || pins[0]
    ;(active ? first : $('#start')).focus({preventScroll:true})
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
    $('#guide').textContent = n === places.length ? '选一件纪念物，重温岛上的片刻。' : '探访灯塔、放映机与花田，留下三份纪念。'
    $('#go').textContent = stage.classList.contains('exploring') ? '回到岛上' : '去岛上看看'
    openPanel('book','纪念档案')
  }
  let afterMemory
  $('#next').addEventListener('click', () => afterMemory())
  function memory(i,fromBook) {
    const place = places[i]
    if (!state.found.includes(i)) {
      state.found.push(i)
      updateIsland()
      store()
    }
    $('#keepsake').src = place.image
    $('#caption').textContent = place.text
    const showBook = fromBook || state.found.length === places.length
    $('#next').textContent = showBook ? '查看纪念档案' : '继续探索'
    afterMemory = showBook ? archive : () => panel.close()
    openPanel('memory',place.title)
  }
  pins.forEach(pin => pin.addEventListener('click', () => memory(Number(pin.dataset.place),false)))
  for (const id of ['#start','#go']) $(id).addEventListener('click', () => explore(true))
  $('#home').addEventListener('click', () => explore(false))
  for (const id of ['#collection','#archives']) $(id).addEventListener('click', archive)
  $('#prefs').addEventListener('click', () => openPanel('settings','设置'))
  $('.close').addEventListener('click', () => panel.close())
  panel.addEventListener('click',event => {
    if (event.target !== panel) return
    const b = panel.getBoundingClientRect()
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) panel.close()
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.open && stage.classList.contains('exploring')) explore(false)
  })
})()
