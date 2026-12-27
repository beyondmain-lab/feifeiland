'use strict'

// 预览和相册只共用图集、帧序与时长，不共用正在播放的动作。
function createPortraitPreview(draw, active) {
  const {blink,breathe,sway,walk,turn,jump}=IslandAlbum.clips
  const idle=[[0,1300],...blink,...breathe,...sway]
  const fitting=idle.concat(idle,walk,idle,turn)
  let timer, sequence, index, loop
  function stop() {
    clearTimeout(timer)
    sequence=null
  }
  function advance() {
    if(!active() || document.hidden || !sequence)return
    if(index>=sequence.length){sequence=loop;index=0}
    const [frame,ms]=sequence[index++]
    draw(frame)
    timer=setTimeout(advance,ms)
  }
  function show(tryOn=false, entering=false) {
    stop()
    if(!active())return
    draw(0)
    if(document.documentElement.classList.contains('still'))return
    loop=tryOn?fitting:idle
    sequence=entering?turn:loop
    index=0
    advance()
  }
  document.addEventListener('visibilitychange',()=>{
    clearTimeout(timer)
    if(!document.hidden)advance()
  })
  return {show,stop,jump(){
    if(!sequence || sequence===jump)return
    clearTimeout(timer)
    sequence=jump
    index=0
    advance()
  }}
}

// 按逻辑窗口分页，手动转向仍以转向后的容器宽度计算。
function travelerPage(total, selected, width) {
  const size=Math.max(1,Math.min(9,Math.floor(width/61)))
  const first=Math.floor(selected/size)*size
  return {size,first,last:Math.min(total,first+size),pages:Math.ceil(total/size)}
}
function createFittingRoom(panel, onApply) {
  const {people,draw}=IslandAlbum
  const $=id=>document.getElementById(id)
  const room=$('fitting'), land=room.querySelector('img'), actor=$('try-actor')
  const options=$('cast-options'), confirm=$('cast-apply')
  let selected,current,location,scale,page
  let gear
  function dress(){
    const model=actor.firstElementChild
    model.classList.toggle('wear-cap',gear.helmet)
    model.classList.toggle('on-bike',gear.ride)
    model.style.setProperty('--ride-row',people[selected].row)
    $('gear-cap').setAttribute('aria-pressed',String(gear.helmet))
    $('gear-bike').setAttribute('aria-pressed',String(gear.ride))
    $('gear-cap').textContent=gear.helmet?'摘下头盔':'戴保安头盔'
    $('gear-bike').textContent=gear.ride?'换步行':'骑车'
    $('try-hint').textContent=gear.helmet && gear.ride?'全岛巡逻中':actor.disabled?people[selected].name:'点一下，跳一跳'
  }
  $('gear-cap').addEventListener('click',()=>{gear.helmet=!gear.helmet;choose(selected)})
  $('gear-bike').addEventListener('click',()=>{gear.ride=!gear.ride;layout()})
  const active=()=>panel.open && panel.classList.contains('travelers-open')
  const preview=createPortraitPreview(frame=>draw(actor.firstElementChild,people[selected].row,frame,scale),active)
  function choose(index,entering=false) {
    const previous=page
    selected=index
    const {landscape,compact}=IslandViewport.current
    const spread=landscape && !compact
    page=travelerPage(people.length,index,spread?9*61:options.clientWidth)
    if(!previous || previous.first!==page.first || previous.size!==page.size) {
      options.textContent=''
      for(let i=page.first;i<page.last;i++){
        const button=document.createElement('button')
        const cell=document.createElement('span')
        cell.className='portrait'
        cell.setAttribute('aria-hidden','true')
        const unit=Math.floor(Math.min((options.clientHeight/(spread?3:1)-32)/44,
          options.clientWidth/(spread?3:page.size)/33))
        draw(cell,people[i].row,0,Math.max(1,Math.min(4,unit)))
        button.append(cell,people[i].name)
        button.addEventListener('click',()=>choose(i,i!==selected))
        options.append(button)
      }
    }
    Array.from(options.children).forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(page.first+i===index))
    })
    const person=people[index]
    confirm.textContent=person===current?'继续漫游':'换成'+person.name
    $('cast-page').textContent=(1+page.first/page.size)+' / '+page.pages
    actor.disabled=gear.ride || gear.helmet || person.first===true || document.documentElement.classList.contains('still')
    dress()
    actor.setAttribute('aria-label',person.name+(actor.disabled?'':'，点击跳跃'))
    if(actor.disabled) {
      preview.stop()
      draw(actor.firstElementChild,person.row,0,scale)
    } else preview.show(true,entering)
  }
  function layout() {
    if(!active() || !location)return
    const w=room.clientWidth,h=room.clientHeight
    // 骑行按完整车身和含头盔的总高度预留空间。
    scale=Math.max(1,Math.min(13,Math.floor(Math.min((h-38)/(gear.ride?52:38),w/(gear.ride?45:33)))))
    const unit=Math.max(3,Math.round(scale*.8))
    const feet=Math.round(h-34)
    land.style.width=IslandTrails.size[0]*unit+'px'
    land.style.left=Math.round(w/2-location.x*unit)+'px'
    land.style.top=Math.round(feet-location.y*unit)+'px'
    actor.style.top=feet-38*scale+'px'
    page=null
    choose(selected)
  }
  function move(direction){
    const first=(page.first/page.size+direction+page.pages)%page.pages*page.size
    choose(Math.min(first+selected-page.first,people.length-1),true)
  }
  $('cast-prev').addEventListener('click',()=>move(-1))
  $('cast-next').addEventListener('click',()=>move(1))
  options.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return
    event.preventDefault()
    choose((selected+(event.key==='ArrowLeft'?-1:1)+people.length)%people.length,true)
    options.children[selected-page.first].focus({preventScroll:true})
  })
  actor.addEventListener('click',preview.jump)
  confirm.addEventListener('click',()=>{
    onApply(people[selected],gear)
    panel.close()
  })
  panel.addEventListener('close',()=>{if(!panel.open){preview.stop();location=null}})
  window.addEventListener('islandlayout',layout)
  return (person,point,life)=>{
    gear={helmet:life.helmet,ride:life.ride}
    $('gear-cap').hidden=!life.items.includes('helmet')
    $('gear-bike').hidden=!life.items.includes('bike')
    current=person
    location=point
    selected=people.indexOf(person)
    layout()
    options.children[selected-page.first].focus({preventScroll:true})
  }
}

// 以原场景文件名关联相册，不依赖相册的显示次序。
const billScenes={
  cover:'editor',cloud:'forest',lantern:'garden',curtain:'stage',hongluan:'shop',
  neon:'bedroom',duel:'river',qin:'corridor',escape:'city',
  kiss:'office',date:'study',detour:'studio'
}
// 192 × 108 原画上的脚点，取各场景的云台、台阶或地面。
const billFeet={editor:94,forest:57,garden:86,stage:83,shop:91,bedroom:90,river:94,corridor:94,city:95,office:91,study:94,studio:93}
// 片单与片头按同一份场景索引和剧场角色画海报，不另存截图。
function posterScene(id,scenes=IslandAlbum.scenes){
  if(id==='finale')return './assets/island/cape-wide1.png'
  return scenes.find(item=>item.image.split('/').pop().split('.')[0]===billScenes[id]).image
}
function posterRows(reel,people=IslandAlbum.people){
  if(reel.row!=null)return [reel.row]
  return reel.who.split(' × ').map(name=>people.find(person=>person.name===name).row)
}
function posterArt(host,id,reel){
  const land=document.createElement('img')
  land.alt=''
  land.src=posterScene(id)
  host.textContent=''
  host.appendChild(land)
  const rows=posterRows(reel)
  const cast=document.createElement('span')
  cast.className='poster-people'
  for(const row of rows){
    const person=document.createElement('span')
    person.style.setProperty('--row',row)
    cast.appendChild(person)
  }
  host.appendChild(cast)
}
function createBill({film,state,program,titles,extras,start,element,finale,rewards,peopleFile,previewFilm}) {
  const $=id=>document.getElementById(id)
  const {draw}=IslandAlbum
  const tabs=$('bill-tabs'),strip=$('bill-strip'),cast=$('bill-cast'),scene=$('bill-scene')
  const info=$('bill-info'),play=$('bill-play'),fan=$('bill-fan')
  const progress=ReelRules.progress,reward=$('bill-reward')
  const shelf=$('posters'),grid=$('bill-grid'),mode=$('bill-mode')
  const years=program.map(item=>item.id)
  const groups=[years,progress.extras,['finale']]
  const last=groups.map(ids=>ids[0])
  let group,selected,scale
  const active=()=>film.open && film.dataset.reel==='menu'
  function castRows(id){
    if(id==='finale')return []
    return posterRows(previewFilm(id))
  }
  function status(id){
    if(!progress.available(state,id))return '还需通过 '+progress.missing(state).length+' 个年份'
    if(!progress.unlocked(state,id))return '待探索 · '+IslandTrails.stops.find(v=>v.id===progress.locationFor(id)).name
    if(id==='finale')return state.finale?'已点亮 · 可回看':'十段回忆'
    if(id==='qin')return '胶片 '+ReelRules.filmNumber(id)+(state.qin?' · 最佳 '+state.qin.score/10+'%'+(state.qin.full?' · 全连':''):' · 特演')
    if(extras[id]){
      const count=id==='detour'?state.detour.seen:id==='kiss'?state.heart.scenes:state.heart.gifts.filter(n=>n===HeartRules.goal).length
      const total=(id==='detour'?DetourRules.chapters:id==='kiss'?HeartRules.places:HeartRules.dates).length
      return count+' / '+total
    }
    return '胶片 '+ReelRules.filmNumber(id)+(state.films.includes(id)?' · 已收藏':' · 已解锁')
  }
  const preview=createPortraitPreview(frame=>{
    Array.from(cast.children).forEach(cell=>draw(cell,Number(cell.dataset.row),frame,scale))
  },active)
  function center(){
    const button=strip.querySelector('[aria-pressed="true"]')
    if(button)strip.scrollLeft=button.offsetLeft+(button.offsetWidth-strip.clientWidth)/2
  }
  function layout(){
    if(!active() || !selected || !grid.hidden)return
    center()
    if(!cast.children.length)return
    const stacked=!IslandViewport.current.landscape
    const w=scene.clientWidth,h=scene.clientHeight
    const foot=stacked?info.offsetTop-16:Math.round(h*(selected==='cloud' ? .53 : .65))
    const anchor=billFeet[billScenes[selected]]
    const unit=Math.max(w/192,foot/anchor,(h*(stacked ? .64 : .77)-foot)/(108-anchor))
    const image=scene.querySelector('img')
    image.style.width=Math.ceil(unit*192)+'px'
    image.style.height=Math.ceil(unit*108)+'px'
    const left=w*(stacked ? .5 : .58)-unit*111
    image.style.left=Math.round(Math.max(w-unit*192,Math.min(0,left)))+'px'
    image.style.top=Math.round(foot-unit*anchor)+'px'
    cast.style.top=foot+'px'
    const height=foot-(stacked?94:tabs.offsetHeight)
    const width=w*(stacked ? .86 : .41)
    scale=Math.max(1,Math.min(18,Math.floor(Math.min(height/29,width/(cast.children.length*27)))))
    preview.show()
  }
  function updateRecord(id){
    const done=progress.cleared(state,id)
    const detail=(done && rewards.preview(id)) || status(id)
    $('bill-record').textContent=(done?'★ 已通关 · ':'')+detail
  }
  function choose(id){
    selected=last[group]=id
    const [who,name,kind]=titles[id] || extras[id]
    const year=program.find(item=>item.id===id)
    $('bill-year').textContent=year?year.year:group===1?'番外':'终章'
    $('bill-title').textContent=name
    $('bill-title').classList.toggle('long-title',name.length>5)
    $('bill-kind').textContent=who+(id==='finale'?'':' · '+kind)
    const locked=!progress.unlocked(state,id),done=progress.cleared(state,id)
    scene.classList.toggle('bill-locked',locked)
    updateRecord(id)
    play.textContent=locked?'前往地图':done?'再次体验':'开始体验'
    play.setAttribute('aria-label',play.textContent+' · '+name)
    const prize=keepsakeItems.find(item=>item.film===id && rewards.has(item.id))
    reward.hidden=!prize || id==='cloud'
    reward.dataset.item=prize?prize.id:''
    fan.hidden=id!=='cloud' || ReelRules.cloudKeepsake(state.films,state.fan)===null
    if(!fan.hidden)fan.textContent=rewards.has('behind')?'查看穗羽扇、拍立得与幕后照':'查看穗羽扇与拍立得'
    preview.stop()
    cast.textContent=''
    const ending=id==='finale'
    scene.classList.toggle('ending',ending)
    scene.querySelector('img').hidden=ending
    scene.querySelector('canvas').hidden=!ending
    if(ending)finale.poster(scene.querySelector('canvas'),peopleFile)
    else {
      scene.querySelector('img').src=posterScene(id)
      for(const row of castRows(id))element('span',cast,'portrait').dataset.row=row
    }
    Array.from(strip.children).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)))
    layout()
  }
  function show(id){
    group=groups.findIndex(ids=>ids.includes(id))
    grid.textContent=''
    grid.dataset.group=['years','extras','finale'][group]
    for(const key of groups[group]){
      const reel=previewFilm(key)
      const card=element('button',grid,'program-card')
      card.dataset.opening=key
      card.dataset.id=key
      card.classList.toggle('awaiting',!progress.unlocked(state,key))
      const scene=element('span',card,'program-art')
      scene.setAttribute('aria-hidden','true')
      posterArt(scene,key,reel)
      const text=element('span',card,'program-name')
      element('small',text,'',reel.edition+(group===0?'  ·  '+reel.who:''))
      element('strong',text,'',reel.name)
      const guide=progress.unlocked(state,key)?(progress.cleared(state,key)?'★ 已通关':'已开演'):status(key)
      element('span',text,'program-state',guide)
      card.addEventListener('click',()=>{
        last[group]=selected=key
        start(key)
      })
    }
    Array.from(tabs.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(group===i)))
    strip.textContent=''
    strip.hidden=group===2
    strip.classList.toggle('extras',group===1)
    for(const key of group===2?[]:groups[group]){
      const [who,title]=titles[key] || extras[key]
      const b=element('button',strip,'bill-thumb')
      b.dataset.id=key
      const locked=!progress.unlocked(state,key),done=progress.cleared(state,key)
      b.classList.toggle('bill-locked',locked)
      b.setAttribute('aria-label',[who,title,done?'已通关':locked?'未解锁':'已解锁',status(key)].join(' '))
      const shot=element('span',b,'bill-shot')
      shot.setAttribute('aria-hidden','true')
      element('img',shot,'').src=posterScene(key)
      for(const row of castRows(key))draw(element('span',shot,'portrait'),row,0,2)
      if(done)element('span',shot,'bill-stamp','★')
      else if(locked)element('span',shot,'bill-lock')
      element('span',b,'',group===1?title:who)
      if(!group)element('small',b,'',String(program.find(item=>item.id===key).year))
      b.addEventListener('click',()=>choose(key))
    }
    choose(id)
  }
  function setGrid(enabled){
    grid.hidden=!enabled
    shelf.classList.toggle('grid-mode',enabled)
    mode.textContent=enabled?'片目详情':'海报总览'
    if(enabled)preview.stop()
  }
  function focus(){
    const choice=grid.hidden?play:grid.querySelector('[data-id="'+selected+'"]')
    choice.focus({preventScroll:true})
    if(!grid.hidden && (choice.offsetTop<grid.scrollTop || choice.offsetTop+choice.offsetHeight>grid.scrollTop+grid.clientHeight)){
      grid.scrollTop=choice.offsetTop
    }
  }
  mode.addEventListener('click',()=>{
    setGrid(grid.hidden)
    choose(selected)
    focus()
  })
  Array.from(tabs.children).forEach((tab,i)=>tab.addEventListener('click',()=>show(last[i])))
  strip.addEventListener('keydown',event=>{
    if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return
    event.preventDefault()
    const list=groups[group],index=(list.indexOf(selected)+(event.key==='ArrowLeft'?-1:1)+list.length)%list.length
    choose(list[index])
    strip.children[index].focus({preventScroll:true})
  })
  play.addEventListener('click',()=>start(selected))
  fan.addEventListener('click',()=>start('cloud',true))
  reward.addEventListener('click',()=>{
    rewards.open(reward.dataset.item)
    updateRecord(selected)
  })
  window.addEventListener('islandlayout',layout)
  return {show:id=>{setGrid(true);show(id || selected || years[0])},layout,focus,stop:preview.stop,status}
}
if(typeof module!=='undefined')module.exports={travelerPage,billScenes,billFeet,posterScene,posterRows}
