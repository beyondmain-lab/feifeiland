// 纪念册只读取剧场记录。生活物品使用独立存档，不经过开演和通关入口。
function createIslandLife(state,store,map,theatre,openPanel,campus,readLetter){
  'use strict'
  const $=id=>document.getElementById(id)
  const {progress}=ReelRules
  const panel=$('panel'),pages=$('book-pages'),line=$('life-line'),prop=$('life-prop')
  const radioHint='【自行去某云听】'
  const scenes={
    dock:['码头保安亭','./assets/island/life-dock.png','欢迎登岛！请出示你的好心情。'],
    shop:['海边小铺','./assets/island/life-shop.png','窗边有刚出炉的仙豆糕，门口停着一辆小黑车。'],
    dance:['北舞附中','./assets/island/life-dance.png','把杆旁边，谁把舞鞋的丝带系成了蝴蝶结？'],
    academy:['北京电影学院','./assets/island/life-academy.png','镜头对准校门，就差一声开拍了。'],
    lake:['湖畔栈台 · 海边电台','./assets/island/life-lake.png','王一菲《安全岛》'+radioHint+'，可先收藏黑胶。'],
    light:['海风下午茶','./assets/island/tea-day.png','恐龙帽里藏着一块仙豆糕。'],
    studio:['树影手工房','./assets/island/tea-studio-day.png','点一下挂件，听听它说什么。']
  }
  const goods={
    helmet:['保安头盔','./assets/island/life-helmet.png'],
    bike:['摩托电动车','./assets/island/life-bike.png'],
    shoes:['舞鞋','./assets/island/life-shoes.png'],
    board:['场记板','./assets/island/life-board.png'],
    hat:['恐龙帽','./assets/island/life-hat.png'],
    vinyl:['《安全岛》黑胶','./assets/island/life-vinyl.png'],
    pendant:['奥特曼项链','./assets/island/life-shine.png']
  }
  const owned=id=>state.life.items.includes(id)
  function collect(id){
    if(!progress.collectLife(state.life,id))return false
    map.refresh()
    store()
    return true
  }
  function replay(){
    const first=collect('pendant')
    IslandSound.love()
    return 'I LOVE U ♥'+(first?'　项链已收藏！':'')+(IslandSound.level('fx')?'':'　静音中')
  }
  function add(host,tag,label,click){
    const node=document.createElement(tag)
    if(label)node.textContent=label
    if(click)node.addEventListener('click',click)
    host.appendChild(node)
    return node
  }
  function visit(site,fromBook=false){
    const [title,image,welcome]=scenes[site],id=progress.treasures[site]
    const [name,src]=goods[id],view=$('life-view'),actions=$('life-actions')
    const actor=$('life-actor')
    actor.style.setProperty('--ride-row',IslandAlbum.people.find(person=>person.name==='王一菲').row)
    let turns=0
    $('life').dataset.site=view.dataset.site=site
    $('life').dataset.origin=fromBook?'book':'map'
    view.className=''
    $('life-background').src=image
    actor.hidden=site==='studio'||site==='light'
    prop.firstElementChild.src=src
    $('life-name').textContent=name
    actions.textContent=''
    line.textContent=welcome
    const action=(text,fn)=>add(actions,'button',text,fn)
    const primary=action('',()=>use())
    add(primary,'img').src=src
    primary.firstElementChild.alt=''
    const label=add(primary,'span')
    const ride=site==='shop'
    const guard=site==='dock'
    function update(first=false){
      const helmet=state.life.helmet
      view.classList.toggle('capped',helmet)
      view.classList.toggle('riding',ride && state.life.ride)
      $('life-state').textContent=first?'新收录 · 百宝箱':owned(id)?'✓ 已收藏':'待收藏'
      $('life-state').classList.toggle('owned',owned(id))
      label.textContent=guard?(helmet?'敬礼':'戴上头盔'):ride?(state.life.ride?'下车':'骑车兜风'):
        ({dance:'系好丝带',academy:'打板',lake:owned(id)?'转动唱片':'收藏唱片',studio:'再听一次',light:'摸摸恐龙帽'})[site]
      prop.setAttribute('aria-label',name+' · '+label.textContent)
    }
    function use(){
      if(site==='studio'){line.textContent=replay();pulse('hearts');return}
      const first=progress.collectLife(state.life,id)
      let text
      if(guard){
        if(state.life.helmet){
          pulse('saluting')
          text='安保已就位！'
        }else{
          state.life.helmet=true
          text='头盔戴好啦！再点一下敬礼。'
        }
      }else if(ride){
        state.life.ride=!state.life.ride
        text=state.life.ride?'出发！沿着岛上的小路兜一圈。':'车停好啦，接下来步行。'
      }else{
        pulse(site==='lake'?'spin':'skip')
        text={dance:['鞋带系好。五、六、七、八！','踮起脚，转一圈，正好踩在拍子上。'][turns%2],
          academy:'小岛日记，第 '+(turns+1)+' 条，开拍！',lake:'唱针落下了。王一菲《安全岛》'+radioHint,
          light:'嗷呜！小恐龙探头。'}[site]
      }
      turns++
      if((guard||ride) && state.life.ride && state.life.helmet)text+='　全岛巡逻中'
      line.textContent=text
      IslandSound.fx(first?'stamp':site==='academy'?'drawer':'pop')
      if(first||guard||ride){store();map.refresh()}
      update(first)
    }
    function pulse(name){
      view.classList.remove('saluting','hearts','spin','skip')
      void view.offsetWidth
      view.classList.add(name)
    }
    prop.onclick=use
    if(guard)action('查看值班簿',()=>{line.textContent='沿金色小路去编辑部，岔口两边是北舞附中和北京电影学院。'})
    if(ride){
      action('按喇叭',()=>{IslandSound.fx('horn');line.textContent='嘀嘀——小熊也要搭便车。'})
      action('摸摸小熊',()=>{pulse('hearts');line.textContent='小熊坐稳了，抱紧车把！'})
    }
    if(site==='lake')action('戴上耳机',event=>{
      const on=view.classList.toggle('listening')
      event.currentTarget.textContent=on?'摘下耳机':'戴上耳机'
      line.textContent=(on?'戴好耳机，听一首《安全岛》':'摘下耳机。')+radioHint
    })
    if(site==='academy'||site==='dance')action('校园相册',()=>campus(site,()=>visit(site,fromBook))).className='life-album'
    $('life-back').textContent=fromBook?'返回百宝箱':'返回地图'
    $('life-back').onclick=()=>{IslandSound.stopPendant();if(fromBook)book('box');else panel.close()}
    update()
    openPanel('life',title)
  }
  panel.addEventListener('close',IslandSound.stopPendant)
  panel.addEventListener('cancel',event=>{
    if(!panel.classList.contains('life-open') || $('life').dataset.origin!=='book')return
    event.preventDefault()
    IslandSound.stopPendant()
    book('box')
  })
  function page(key,title){
    const leaf=add(pages,'div')
    leaf.dataset.page=key
    leaf.hidden=true
    add(leaf,'h3',title)
    const grid=add(leaf,'div')
    grid.className='leaf-grid'
    return grid
  }
  function book(start='films'){
    pages.textContent=''
    const films=page('films','银幕足迹　·　胶片 '+progress.filmCount(state))
    const letter=add(films.previousElementSibling,'button','写给登岛的你',readLetter)
    letter.id='letter-open'
    letter.setAttribute('aria-controls','welcome-letter')
    for(const {id} of progress.filmRoll){
      const reel=theatre.preview(id),cleared=progress.cleared(state,id)
      const opened=progress.unlocked(state,id)
      const card=add(films,'button','',()=>{
        if(cleared)return theatre.cards.inspect(id,true)
        panel.close()
        theatre.open(id)
      })
      const action=cleared?'查看胶片':opened?'进入片头':'前往地图'
      card.setAttribute('aria-label',reel.edition+' · '+reel.who+' · '+reel.name+'，'+action)
      if(cleared)card.setAttribute('aria-haspopup','dialog')
      theatre.cards.thumbnail(add(card,'canvas'),id)
      card.classList.toggle('developed',cleared)
      card.classList.toggle('visited',opened && !cleared)
      add(card,'small',reel.who)
      add(card,'span',action+' ›')
    }
    if(progress.cleared(state,'finale') && (state.finaleTicket || state.finalePhoto)){
      const prints=add(films.parentNode,'div')
      prints.className='anniversary-prints'
      if(state.finaleTicket){
        const ticket=add(prints,'button','',()=>{panel.close();theatre.open('finale','ticket')})
        add(ticket,'strong','✦ 十年归途 · 纪念票根')
        add(ticket,'small',state.finaleTicket.name+'　·　查看与保存')
      }
      if(state.finalePhoto){
        const photo=add(prints,'button','',()=>{panel.close();theatre.open('finale','photo')})
        add(photo,'strong','✦ 十年归途 · 全员合照')
        add(photo,'small','查看与保存')
      }
    }
    const box=page('box','肥菲的百宝箱　·　'+state.life.items.length+' / '+Object.keys(goods).length)
    for(const [site,id] of Object.entries(progress.treasures)){
      const card=add(box,'button','',()=>visit(site,true))
      card.disabled=!owned(id)
      if(card.disabled){
        add(card,'b','？')
        add(card,'span',id==='pendant'?'未发现':scenes[site][0])
      }else{
        const art=add(card,'img')
        art.src=goods[id][1];art.alt=''
        add(card,'strong',goods[id][0])
      }
    }
    const schools=page('schools','校园时光　·　翻开相册')
    for(const site of ['dance','academy']){
      const card=add(schools,'button','',()=>campus(site,()=>book('schools')))
      const cover=add(card,'img')
      cover.src=campusPhotos[site][campusPhotos[site].length-1][1]
      cover.alt=''
      add(card,'strong',scenes[site][0]+'　·　'+campusPhotos[site].length+' 张')
    }
    const extras=page('extras','番外手账　·　重温已收藏的片段')
    const notes={
      kiss:HeartRules.places.slice(0,state.heart.scenes).map(a=>[a[0],a[4]]),
      date:HeartRules.dates.filter((a,i)=>state.heart.gifts[i]===HeartRules.goal).map(a=>[a[1],a[2]]),
      detour:DetourRules.chapters.slice(0,state.detour.seen).map(c=>[c.title,[c.before,c.after,c.detail].join('\n')])
    }
    for(const id of progress.extras){
      const column=add(extras,'article')
      const reel=theatre.preview(id)
      add(column,'small',reel.edition+' · '+notes[id].length+' 段')
      add(column,'strong',reel.name)
      if(!notes[id].length)add(column,'p','去爱心长椅，留下第一段回忆。')
      for(const [name,words] of notes[id]){
        const note=add(column,'details')
        add(note,'summary',name)
        add(note,'p',words)
      }
    }
    openPanel('book','小岛纪念册')
    IslandAlbum.select(start)
  }
  return {book,visit,collect,owned,replay,art:site=>goods[progress.treasures[site]][1]}
}
