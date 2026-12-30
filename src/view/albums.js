// 只保存到访照片键，翻页、昼夜预览与人物开关留在本次会话。
const IslandAlbum = (() => {
  'use strict'
  const $ = selector => document.querySelector(selector)
  const panel = $('#panel')
  const tabs = Array.from(document.querySelectorAll('#album-tabs button'))
  const pages = tabs.map(tab=>tab.dataset.album)
  const strip = $('#thumbnails')
  const frame = $('#scene-frame')
  const painting = $('#scene-paint'),blank=$('#travel-blank')
  const cast=$('#travel-cast'),time=$('#travel-time')
  let paintScene,state,store,revision=0,withPeople=true,night=false,notice,expiry
  function connect(paint,game,save){
    paintScene=paint;state=game;store=save
    resetTravel()
  }
  function resetTravel(){
    state.travel=islandSceneList.restore(allTravel,state,ReelRules.progress,HeartRules.goal)
    position.scenes=0
    withPeople=true
    night=state.night
    if(notice)notice.remove()
  }
  function remember(key){
    const photo=albums.scenes.find(item=>item.key===key)
    if(!photo || state.travel.includes(key))return
    state.travel.push(key)
    store()
    clearTimeout(expiry)
    if(notice)notice.remove()
    notice=document.createElement('div')
    notice.className='travel-notice'
    notice.setAttribute('role','status')
    const print=document.createElement('canvas')
    print.width=96;print.height=54
    notice.append(print,'新照片已收录 · '+photo.name)
    const host=panel.open?panel:$('#theatre').open?$('#theatre'):$('.stage')
    host.append(notice)
    renderScene(print,photo,undefined,true,state.night)
    expiry=setTimeout(()=>notice.remove(),2100)
  }
  const zoom = $('#zoom')
  const actor = $('#actor')
  const portrait = $('#actor .portrait')
  const motions = $('#motions')
  const pause = $('#motion-pause')
  const sheet = './assets/pixel/characters/motion.png'
  const albums = {
    scenes: [
      { name:'像素电影厂', image:'./assets/pixel/scenes/studio.png' },
      { name:'穗禾的云上森林', image:'./assets/pixel/scenes/forest.png' },
      { name:'枯河', id:'duel', image:'./assets/pixel/scenes/river.png' },
      { name:'荒城', id:'duel', image:'./assets/pixel/scenes/city.png' },
      { name:'魔神大殿', id:'duel', image:'./assets/pixel/scenes/palace.png' }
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
  const images=new Map()
  function imageFor(path){
    if(!images.has(path))images.set(path,new Promise((resolve,reject)=>{
      const image=new Image()
      image.onload=()=>resolve(image)
      image.onerror=()=>{images.delete(path);reject(Error('取景未载入'))}
      image.src=path
    }))
    return images.get(path)
  }
  async function islandPhoto(canvas,item,castOn,dark){
    const tea=Number.isInteger(item.room),fire=item.key==='fireworks'
    const path=tea && !castOn?'./assets/island/tea-empty.png':dark && item.night?item.night:item.image
    const background=await imageFor(path)
    canvas.width=tea?208:480
    canvas.height=tea?120:270
    const g=canvas.getContext('2d')
    g.imageSmoothingEnabled=false
    if(tea){
      if(castOn)g.drawImage(background,0,0)
      else g.drawImage(background,dark?208:0,item.room*120,208,120,0,0,208,120)
      return
    }
    g.drawImage(background,0,0,480,270)
    if(fire){
      const sky=document.createElement('canvas'),acts=ShorePatterns.create()
      const shot=ShoreSky.moment(acts,0,true,4)
      ShoreSky.renderer(sky,true)(acts[shot.index],shot.index,shot.t,1,0,480,156,0,0,true)
      g.drawImage(sky,0,0,480,156)
    }
    if(!castOn)return
    const sheetImage=await imageFor(sheet)
    const coast=fire || item.key==='cape'
    const [x,y,z,pose]=coast?[402,242,2,17]:[275,198,3,item.key==='dance'?7:item.key==='lake'?19:0]
    g.fillStyle='#41263165';g.fillRect(x-9*z,y,18*z,2*z)
    g.drawImage(sheetImage,pose*33,people[0].row*44,33,44,x-16*z,y-38*z,33*z,44*z)
    if(fire)g.drawImage(await imageFor('./assets/island/travel-cat.png'),428,211)
  }
  // 滚入缩略条时再画。只保存小尺寸像素，不从画布读回图片。
  async function renderScene(canvas,item,token,people=true,dark=false){
    const temp=document.createElement('canvas')
    try{
      if(item.id)await paintScene(temp,item,people)
      else await islandPhoto(temp,item,people,dark)
      if((token!==undefined && token!==revision) || !canvas.isConnected)return
      if(canvas===painting){
        canvas.width=temp.width
        canvas.height=temp.height
      }
      const g=canvas.getContext('2d')
      g.imageSmoothingEnabled=false
      g.drawImage(temp,0,0,canvas.width,canvas.height)
      if(canvas===painting)centerScene()
    }catch(error){
      if((token!==undefined && token!==revision) || !canvas.isConnected)return
      console.warn('场景未载入',item.name,error)
      const g=canvas.getContext('2d')
      g.fillStyle='#ffeed1'
      g.font='16px sans-serif'
      g.textAlign='center'
      g.fillText('翻页重试',canvas.width/2,canvas.height/2)
    }
  }
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting && entry.target.isConnected){
      observer.unobserve(entry.target)
      const canvas=entry.target
      renderScene(canvas,albums.scenes[canvas.dataset.scene])
    }
  },{root:strip,rootMargin:'120px'})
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
  cast.addEventListener('click',()=>{withPeople=!withPeople;show(position.scenes)})
  time.addEventListener('click',()=>{night=!night;show(position.scenes)})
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
      const item=items[i]
      revision++
      const locked=!state.travel.includes(item.key)
      if(locked && enlarged)setZoom(false)
      zoom.hidden=painting.hidden=cast.hidden=locked
      time.hidden=locked || !item.night
      time.textContent=night?'看白天':'看夜景'
      cast.textContent=withPeople?'看纯景':'看人物'
      const collected=items.filter(photo=>state.travel.includes(photo.key)).length
      $('#travel-count').textContent='已收录 '+collected+' / '+items.length
      $('#scene-preview').disabled=locked
      blank.hidden=!locked
      $('#travel-hint').textContent=item.hint
      const label=item.group+' · '+item.name
      $('#item-title').textContent=label
      $('#scene-preview').setAttribute('aria-label',locked?'等待留影，'+item.hint:(enlarged?'缩小':'放大')+label)
      if(!locked){
        painting.setAttribute('aria-label',label)
        painting.getContext('2d').clearRect(0,0,painting.width,painting.height)
        renderScene(painting,item,revision,withPeople,night)
      }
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
    button.title = item.group?item.group+' · '+item.name:item.name
    button.setAttribute('aria-label', button.title)
    if (item.key && !state.travel.includes(item.key)) {
      button.className='unvisited'
      button.textContent='✧ '+String(index+1).padStart(2,'0')
      button.setAttribute('aria-label',button.title+'，等待留影')
    } else if(item.key){
      const mini=document.createElement('canvas')
      mini.width=192
      mini.height=108
      mini.dataset.scene=index
      button.append(mini)
      if(observer)observer.observe(mini)
      else renderScene(mini,item)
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
    $('#travel-tools').hidden=next!=='scenes'
    if(next==='scenes')night=state.night
    revision++
    if(observer)observer.disconnect()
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
  // 选片预览有独立的后备静帧，不参与相册缩略图和翻页。
  const posterScenes=albums.scenes.concat([
    { image:'./assets/pixel/scenes/office.png' },
    { image:'./assets/pixel/scenes/corridor.png' },
    { image:'./assets/pixel/scenes/garden.png' },
    { image:'./assets/pixel/scenes/stage.png' }
  ])
  const sources=islandSceneList(albums.scenes,LanternRules,CurtainRules,NeonRules,HuoRules,HeartRules,DetourRules)
  // 旧照片仍保存在完整目录，翻页、提示和数量只用本期可见项。
  const allTravel=islandSceneList.travel(sources)
  albums.scenes=allTravel.filter(photo=>ReelRules.progress.listed(photo.id))
  return { people, draw, clips, scenes:albums.scenes, posterScenes, select, connect, remember, resetTravel }
})()
