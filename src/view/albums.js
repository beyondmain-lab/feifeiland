// 相册仅保留本次打开页面的翻页位置，不读写纪念物存档。
const IslandAlbum = (() => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const panel = $('#panel')
  const tabs = Array.from(document.querySelectorAll('#album-tabs button'))
  const pages = tabs.map(tab=>tab.dataset.album)
  const strip = $('#thumbnails')
  const frame = $('#scene-frame')
  const zoom = $('#zoom')
  const actor = $('#actor')
  const portrait = $('#actor .portrait')
  const motions = $('#motions')
  const pause = $('#motion-pause')
  const sheet = './assets/pixel/characters/motion.png'
  const albums = {
    scenes: [
      { name:'像素电影厂', image:'./assets/pixel/scenes/studio.png' },
      { name:'韩雪的办公室', image:'./assets/pixel/scenes/office.png' },
      { name:'时尚编辑部', image:'./assets/pixel/scenes/editor.png' },
      { name:'穗禾的云上森林', image:'./assets/pixel/scenes/forest.png' },
      { name:'深宅卧房', image:'./assets/pixel/scenes/bedroom.png' },
      { name:'月下回廊', image:'./assets/pixel/scenes/corridor.png' },
      { name:'午夜书房', image:'./assets/pixel/scenes/study.png' },
      { name:'花园与宅门', image:'./assets/pixel/scenes/garden.png' },
      { name:'枯河', image:'./assets/pixel/scenes/river.png' },
      { name:'荒城', image:'./assets/pixel/scenes/city.png' },
      { name:'魔神大殿', image:'./assets/pixel/scenes/palace.png' },
      { name:'陆筱杉的小小包店', image:'./assets/pixel/scenes/shop.png' },
      { name:'十周年舞台', image:'./assets/pixel/scenes/stage.png' }
    ],
    people: [
      { name:'姒婴', paper:'#efa38c', sway:'发梢' },
      { name:'霍染', paper:'#a5d7c5', sway:'耳坠' },
      { name:'穗禾', paper:'#efbad3', sway:'耳坠' },
      { name:'韩雪', paper:'#a9d5ed', sway:'发梢' },
      { name:'阮苏', paper:'#efd1a0', sway:'卷发' },
      { name:'知鹤', paper:'#9abed4', sway:'流苏' },
      { name:'林兮', paper:'#efb3b6', sway:'双辫' },
      { name:'卿瑶', paper:'#cbbce6', sway:'坠绳' },
      { name:'肖宝丽', paper:'#efbd98', sway:'发梢' },
      { name:'柳如烟', paper:'#a9d8be', sway:'发梢' },
      { name:'郑异', paper:'#afccd8', sway:'鬓发' },
      { name:'路云溪', paper:'#a3c5df', sway:'发带' },
      { name:'乌潋紫', paper:'#dbb4bb', sway:'长发' },
      { name:'黎雯', paper:'#dfbe9d', sway:'卷发' },
      { name:'红鸾', paper:'#baa6d2', sway:'耳坠' },
      { name:'林茹', paper:'#e5b49c', sway:'发梢' },
      { name:'琴姬', paper:'#93c1d4', sway:'耳坠' },
      { name:'迦耶', paper:'#e6a5a0', sway:'金饰' },
      { name:'王一菲', paper:'#a7d9d1', sway:'恐龙帽', first:true },
      { name:'幽璃', paper:'#c8b8dd', sway:'金穗' },
      { name:'杨心遥', paper:'#b5d9c1', sway:'鬓发' },
      { name:'萧情', paper:'#abc4db', sway:'发梢' },
      { name:'连清', paper:'#ecc69b', sway:'卷发' },
      { name:'陆筱杉', paper:'#f1ba96', sway:'短发' },
      { name:'徐小慧', paper:'#e7c99f', sway:'侧辫' },
      { name:'朝颜', paper:'#8dc4c5', sway:'鬓卷' },
      { name:'龙芷', paper:'#aaaed3', sway:'双绺' }
    ]
  }
  // 先记录图集行号，再调整相册顺序。缩略图和动作始终读取同一行。
  const people = albums.people
  people.forEach((person,row) => { person.row = row })
  const first = people.findIndex(person => person.first)
  if (first > 0) people.unshift(people.splice(first,1)[0])
  const position = { scenes:0, people:0 }
  let category = pages[0]
  let enlarged = false

  // 每帧 33 × 44，每行一位角色。图集包含跳跃位移，换帧时保持落点不动。
  // [图集列, 毫秒]。单项立刻展示动作，连播共用同一套节奏。
  const clips = {
    blink: [[1,105],[2,140],[1,105],[0,1050]],
    breathe: [[3,660],[0,800]],
    sway: [[4,480],[0,820]],
    jump: [[5,125],[6,105],[7,155],[8,110],[9,130],[0,940]],
    walk: [[10,170],[11,140],[12,170],[13,140],[10,170],[11,140],[12,170],[13,140],[0,240]],
    turn: [[14,150],[15,160],[16,135],[17,225],[18,135],[19,160],[20,150],[0,540]]
  }
  clips.all = clips.blink.concat(clips.breathe, clips.sway, clips.jump, clips.walk, clips.turn)
  const poses = ['原画','半闭眼','闭眼','呼吸','轻摆','蓄力','离地','最高点','回落','着地',
    '左步','左换步','右步','右换步','右前','右侧','右后','背面','左后','左侧','左前']
  let motion
  let step
  let paused = false
  let timer
  let jumping = false
  function draw(cell, row, column, scale) {
    cell.style.width = 33 * scale + 'px'
    cell.style.height = 44 * scale + 'px'
    cell.style.backgroundImage = 'url("' + sheet + '")'
    cell.style.backgroundPosition = (-33 * scale * column) + 'px ' + (-44 * scale * row) + 'px'
  }
  function stop() {
    clearTimeout(timer)
  }
  function advance() {
    step++
    if (step === clips[jumping ? 'jump' : motion].length) {
      jumping = false
      step = 0
    }
    renderMotion()
  }
  function renderMotion() {
    stop()
    if (!panel.open || category !== 'people' || document.hidden) return
    const still = document.documentElement.classList.contains('still')
    const manual = paused || still
    const person = albums.people[position.people]
    const scale = Math.max(1, Math.floor(Math.min(actor.clientWidth / 33, (actor.clientHeight - 26) / 44)))
    const [column, duration] = clips[jumping ? 'jump' : motion][step]
    draw(portrait, person.row, column, scale)
    pause.hidden = still
    pause.textContent = paused ? '继续' : '暂停'
    const pose = column === 4 ? person.sway + '轻摆' : poses[column]
    const hint = manual ? pose + ' · 点人物看下一帧' : '点一下，跳一跳'
    $('#actor-hint').textContent = hint
    actor.setAttribute('aria-label', person.name + '，' + hint)
    if (!manual) timer = setTimeout(advance, duration)
  }
  function chooseMotion(key) {
    motion = key
    jumping = false
    // 连播从站立原画开始。单项预览保留暂停状态，便于逐帧对比角色。
    step = key === 'all' ? clips.all.length - 1 : 0
    for (const button of motions.children) {
      button.setAttribute('aria-pressed', String(button.dataset.motion === key))
    }
    renderMotion()
  }
  for (const button of motions.children) {
    button.addEventListener('click', () => chooseMotion(button.dataset.motion))
  }
  pause.addEventListener('click', () => {
    paused = !paused
    renderMotion()
  })
  actor.addEventListener('click', () => {
    if (paused || document.documentElement.classList.contains('still')) return advance()
    if (jumping) return
    jumping = true
    step = 0
    renderMotion()
  })

  function centerSelection() {
    const selected = strip.children[position[category]]
    if (!selected || enlarged) return
    strip.scrollLeft = selected.offsetLeft + (selected.offsetWidth - strip.clientWidth) / 2
    strip.scrollTop = selected.offsetTop + (selected.offsetHeight - strip.clientHeight) / 2
  }
  function centerScene() {
    frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2
    frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2
  }
  $('#scene-art').addEventListener('load', centerScene)
  function setZoom(active) {
    enlarged = active
    panel.classList.toggle('enlarged', active)
    zoom.textContent = active ? '缩小' : '放大'
    zoom.setAttribute('aria-pressed', String(active))
    $('#scene-preview').setAttribute('aria-label', active ? '缩小场景' : '放大场景')
    panel.scrollTop = 0
    centerScene()
    centerSelection()
  }
  for (const button of [zoom, $('#scene-preview')]) {
    button.addEventListener('click', () => setZoom(!enlarged))
  }
  panel.addEventListener('cancel', event => {
    if (!enlarged) return
    event.preventDefault()
    setZoom(false)
  })

  function show(index) {
    stop()
    const items = albums[category]
    const i = (index + items.length) % items.length
    position[category] = i
    $('#item-title').textContent = items[i].name
    $('#item-number').textContent = (i + 1) + ' / ' + items.length
    for (let n = 0; n < items.length; n++) {
      strip.children[n].setAttribute('aria-pressed', String(n === i))
    }
    if (category === 'scenes') {
      $('#scene-art').src = items[i].image
      $('#scene-art').alt = items[i].name
      centerScene()
    } else {
      actor.style.setProperty('--paper',items[i].paper)
      $('#motions [data-motion="sway"]').textContent = items[i].sway
      if (!motion) chooseMotion('all')
      else renderMotion()
    }
    centerSelection()
  }
  function thumbnail(item, index) {
    const button = document.createElement('button')
    button.type = 'button'
    button.title = item.name
    button.setAttribute('aria-label', item.name)
    if (item.image) {
      const img = new Image()
      img.src = item.image
      img.alt = ''
      button.append(img)
    } else {
      const cell = document.createElement('span')
      cell.className = 'portrait'
      draw(cell, item.row, 0, 1)
      button.append(cell, item.name)
    }
    button.addEventListener('click', () => show(index))
    return button
  }
  function select(next) {
    // 纪念册每次打开都会重建内容，即使停在同一页也要刷新可见页。
    if (category === next && albums[next]) return
    stop()
    if (enlarged) setZoom(false)
    category = next
    panel.dataset.archive = next
    const items = albums[next]
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.album === next))
    const page=pages.indexOf(next)
    $('#leaf-count').textContent=(page+1)+' / '+pages.length
    const content=$('#book-pages')
    content.hidden=true
    for(const leaf of content.children){
      leaf.hidden=leaf.dataset.page!==next
      if(!leaf.hidden)content.hidden=false
    }
    panel.classList.toggle('album-open', !!items)
    $('#keepsakes').hidden = next !== 'keepsakes'
    $('#album').hidden = !items
    frame.hidden = zoom.hidden = next !== 'scenes'
    actor.hidden = motions.hidden = next !== 'people'
    pause.hidden = true
    $('#album').classList.toggle('people-open', next === 'people')
    if (next === 'people') {
      paused = false
      motion = null
      $('#motions [data-motion="all"]').textContent =
        document.documentElement.classList.contains('still') ? '全部' : '连播'
    }
    strip.textContent = ''
    panel.scrollTop = 0
    centerTab()
    if (!items) return
    items.forEach((item, i) => strip.append(thumbnail(item, i)))
    show(position[next])
  }

  function centerTab(){
    const host=$('#album-tabs'),tab=tabs[pages.indexOf(category)]
    host.scrollLeft=tab.offsetLeft+(tab.offsetWidth-host.clientWidth)/2
  }
  function flip(delta){select(pages[(pages.indexOf(category)+delta+pages.length)%pages.length])}
  $('#leaf-prev').addEventListener('click',()=>flip(-1))
  $('#leaf-next').addEventListener('click',()=>flip(1))
  window.addEventListener('islandlayout',centerTab)
  for (const tab of tabs) tab.addEventListener('click', () => select(tab.dataset.album))
  $('#previous-item').addEventListener('click', () => show(position[category] - 1))
  $('#next-item').addEventListener('click', () => show(position[category] + 1))
  panel.addEventListener('keydown', event => {
    if (!albums[category] || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const direction = event.key === 'ArrowLeft' ? -1 : 1
    if (motions.contains(event.target)) {
      const buttons = Array.from(motions.children)
      const next = buttons[(buttons.indexOf(event.target) + direction + buttons.length) % buttons.length]
      chooseMotion(next.dataset.motion)
      next.focus()
      return
    }
    show(position[category] + direction)
    if (strip.contains(event.target)) strip.children[position[category]].focus()
  })
  panel.addEventListener('close', () => {
    if (category !== pages[0]) select(pages[0])
  })
  function refresh() {
    if (!albums[category]) return
    stop()
    if (category === 'people') renderMotion()
    if (enlarged) centerScene()
    centerSelection()
  }
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('islandlayout', refresh)
  // 地图共享相册排序、图集行号和原画绘制，翻页与播放状态仍由相册独立管理。
  return { people, draw, clips, scenes:albums.scenes, select }
})()
