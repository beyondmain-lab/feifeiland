function createTheatre(state,store) {
  'use strict'
  const $=id=>document.getElementById(id)
  const {ids,fresh,act,fly,orders,colors,handles,charms,patrol,waves}=ReelRules
  const titles={
    cover:['韩雪','今天也想准时下班','时尚编辑部',null,'studio',3],
    cloud:['穗禾','穗羽扇','云桥跑酷',null,'forest',2,'穗羽扇，完成！'],
    lantern:['萧情','萧府灯俗志','民俗探秘',null,'lake',21,'灯会重明'],
    curtain:['柳如烟','幕布大冒险','潜行 · 谢幕',null,'stage',9,'谢幕礼成'],
    yunxi:['路云溪','山路偶遇','林间短叙',null,'field',11,ReelRules.encounter.leave.line],
    neon:['肖宝丽','霓虹衣橱','换装 · 写真',null,'light',8,'封面已收藏'],
    escape:['霍染','深宅破晓','密室 · 潜行','bedroom','house',1,'天快亮了。她亲手打开了那扇门。'],
    duel:['姒婴','赤伞破阵','横版格斗','river','square',0,'伞收起时，天边还留着一线光。'],
    bag:['陆筱杉','海边小包店','手作 · 接单','shop','shop',null,'小店打烊，三个包包各自装着一份心愿。']
  }
  const files={
    people:'./assets/pixel/characters/motion.png',heart:'./assets/island/heart-orange.png',
    bedroom:'./assets/pixel/scenes/bedroom.png',
    corridor:'./assets/pixel/scenes/corridor.png',river:'./assets/pixel/scenes/river.png',
    city:'./assets/pixel/scenes/city.png',palace:'./assets/pixel/scenes/palace.png',
    shop:'./assets/pixel/scenes/shop.png'
  }
  const film=$('theatre'), canvas=$('film-art'), shelf=$('posters'), desk=$('commands')
  const extras={kiss:['陆筱杉 × 黎雯','偷偷心动','长按 · 偷吻'],date:['陆筱杉 × 黎雯','今天约会去','三消 · 约会']}
  const objects=$('objects'), mission=$('mission'), cue=$('cue'), stats=$('reel-stats')
  const art={}, {paint,pins}=createReelPainter(canvas,art)
  let loading, session, frame=0, last=0, effect=0, linked
  const held=new Map()
  const heart=createHeartView({film,canvas,stats,mission,desk,cue,note:$('reel-note'),element,state,store,menu})
  const editor=createEditorView({canvas,objects,stats,mission,desk,cue,note:$('reel-note'),action,element,press})
  const lantern=createLanternView({film,canvas,objects,stats,mission,desk,cue,note:$('reel-note'),action,element,paint,state,start,render})
  const curtain=createCurtainView({film,canvas,objects,stats,mission,desk,cue,note:$('reel-note'),element,paint,state,start,render})
  const neon=createNeonView({film,canvas,objects,stats,mission,desk,cue,note:$('reel-note'),element,paint,state,render,store,count})
  const siying=createSiyingView({film,canvas,stats,mission,desk,cue,note:$('reel-note'),element,paint,state,start,render})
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
    })))
    return loading
  }
  function element(tag,parent,cls,text) {
    const el=document.createElement(tag)
    el.className=cls
    el.textContent=text || ''
    parent.appendChild(el)
    return el
  }
  function cleanup() {
    heart.stop()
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
    $('film-count').textContent='胶片 '+state.films.length+' / '+ids.length
  }
  function menu() {
    cleanup()
    film.classList.remove('collected')
    count()
    film.dataset.reel='menu'
    layout()
    shelf.hidden=false
    $('screening').hidden=$('reel-back').hidden=$('replay').hidden=true
    $('reel-title').textContent='角色剧场'
    $('reel-kicker').textContent='FEIFEILAND CINEMA'
    $('reel-note').textContent=state.films.length===ids.length?'胶片已收齐，随时可以重映。':'任选一幕，完成后收藏一张菲光胶片。'
    shelf.textContent=''
    ids.forEach((id,i)=>{
      const [who,name,kind,pic,,row]=titles[id]
      const b=element('button',shelf,'poster')
      const shot=element('span',b,'still-frame')
      if(id==='cover' || id==='cloud' || id==='lantern' || id==='curtain' || id==='yunxi' || id==='neon') {
        const preview=element('canvas',shot,'editor-poster')
        preview.width=384;preview.height=216
        const portrait=new Image()
        portrait.onload=()=>{
          if(id==='cover')drawEditor(preview,portrait,fresh('cover'))
          else if(id==='neon')drawNeon(preview,fresh(id))
          else if(id==='curtain' || id==='yunxi')createReelPainter(preview,{people:portrait}).paint(fresh(id))
          else if(id==='lantern'){
            const poster=fresh('lantern')
            poster.done=true;poster.ending=0
            createReelPainter(preview,{people:portrait}).paint(poster)
          }else {
            const cover=fresh('cloud')
            cover.done=true
            cover.taken=ReelRules.feathers.filter(f=>!state.fan || state.fan.includes(f.key)).map(f=>f.cloud)
            createReelPainter(preview,{people:portrait}).paint(cover)
          }
        }
        portrait.src=files.people
      } else element('img',shot,'').src=files[pic]
      if(pic && row!==null) {
        const face=element('i',shot,'cast-photo')
        face.style.backgroundPosition='0 '+(-row*88)+'px'
      }
      const caption=element('span',b,'film-label')
      element('small',caption,'',who+' · '+kind)
      element('strong',caption,'',name)
      element('span',shot,'reel-no','0'+(i+1))
      if (state.films.includes(id)) element('span',shot,'stamped','已收藏')
      b.addEventListener('click',()=>start(id))
    })
    element('strong',shelf,'heart-heading','恋爱番外  ·  陆筱杉 × 黎雯')
    const portrait=new Image()
    const covers=[]
    for(const id of Object.keys(extras)){
      const [,name,kind]=extras[id]
      const b=element('button',shelf,'poster heart-poster')
      const shot=element('span',b,'still-frame')
      const preview=element('canvas',shot,'editor-poster')
      preview.width=384;preview.height=216
      covers.push(()=>HeartArt.draw(preview,portrait,id==='kiss'?4:8,id==='kiss'?1:.72))
      const caption=element('span',b,'film-label')
      const count=id==='kiss'?state.heart.scenes:state.heart.gifts.filter(n=>n===HeartRules.goal).length
      element('small',caption,'',kind+'  ·  '+count+'/'+(id==='kiss'?HeartRules.places:HeartRules.dates).length)
      element('strong',caption,'',name)
      b.addEventListener('click',()=>start(id))
    }
    portrait.onload=()=>covers.forEach(draw=>draw())
    portrait.src=files.people
    if(state.fan!==null) {
      const collection=element('button',shelf,'fan-gallery','穗羽扇 · 查看收藏  '+state.fan.length+' / 3')
      collection.addEventListener('click',()=>start('cloud',true))
    }
    film.scrollTop=0
    if (film.open) shelf.firstChild.focus({preventScroll:true})
  }
  function open(id) {
    menu()
    film.showModal()
    if (id) start(id)
  }
  function link(place) {
    linked=ids.find(id=>titles[id][4]===place)
    $('local-reel').hidden=!linked
    if (linked) $('local-reel').textContent='开演 · '+titles[linked][1]
  }
  $('showtime').addEventListener('click',()=>open())
  $('local-reel').addEventListener('click',()=>{
    $('panel').close()
    open(linked)
  })
  $('reel-close').addEventListener('click',()=>film.close())
  $('reel-back').addEventListener('click',menu)
  $('replay').addEventListener('click',()=>{if (session) start(session.id)})
  film.addEventListener('close',()=>{if (!film.open) cleanup()})
  async function start(id,review=false,ending=-1) {
    cleanup()
    film.classList.remove('collected')
    const s=session=extras[id]?{id}:fresh(id)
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
      if(review) {
        s.review=s.done=true
        s.taken=ReelRules.feathers.filter(f=>state.fan.includes(f.key)).map(f=>f.cloud)
      }
    }
    const [who,name,kind]=extras[id] || titles[id]
    film.dataset.reel=id
    layout()
    $('reel-title').textContent=name
    $('reel-kicker').textContent=who+'   /   '+kind
    $('screening').hidden=$('reel-back').hidden=$('replay').hidden=false
    shelf.hidden=true
    $('reel-note').textContent=id==='cloud'?'左右移动，长按跳得更高。也可点云朵跳跃，或用方向键和空格。':'返回选片会结束本局，已收藏的胶片保留。'
    desk.textContent=objects.textContent=stats.textContent=cue.textContent=''
    mission.textContent='装入胶片…'
    resetReelCanvas(canvas)
    canvas.setAttribute('aria-label',who+' · '+name)
    film.scrollTop=$('reel-desk').scrollTop=0
    $('reel-back').focus({preventScroll:true})
    try {await preload()} catch(error) {
      loading=null
      if (session===s) mission.textContent='场景未能载入，请点重新开始。'
      return
    }
    if (session!==s || !film.open) return
    s.ready=true
    if(extras[id])return heart.show(id,art.people)
    render()
    if (id==='cloud' && !s.done) frame=requestAnimationFrame(animate)
  }
  function press(key) {
    const s=session
    if (!s || !s.ready || s.done) return
    const from=s.walker
    const oldMode=s.mode
    if(s.id==='lantern')lantern.before()
    act(s,key)
    if(s.id==='lantern'){
      if(s.done)s.skin=s.ending===1?2:s.ending===0?1:0
      if(s.mode!==oldMode || key.startsWith('go:'))film.scrollTop=$('reel-desk').scrollTop=0
      render()
      lantern.after(s,from)
      return
    }
    if(s.id==='yunxi' || s.id==='cover' && (key==='next' || key==='desk')) {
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
  function spot(key,name,x,y,found=false) {
    const b=action(key,found?'✓':'+','prop'+(found?' inspected':''),objects)
    b.title=name
    b.setAttribute('aria-label',name)
    b.style.left=100*x/192+'%'
    b.style.top=100*y/108+'%'
    return b
  }
  function yunxi(s) {
    const row=ReelRules.encounter[s.scene]
    const parting=s.scene==='wish'
    stats.textContent=s.done?'路云溪 · 菲光胶片已收藏':parting?'你 · 再送她一句话':'路云溪'
    mission.textContent=row.line
    cue.textContent=s.blessing?'你说：「'+s.blessing+'」':s.scene==='taste'?'她接过糕点，小口咬了一下。':''
    if(!s.done)$('reel-note').textContent=s.scene==='name'?'她停下脚步，回过头来。':'莽荒森林 · 山道旁'
    row.choices.forEach(([label],i)=>action(s.scene+':'+i,label,row.choices.length===1?'wide major':'wide'))
    cancelAnimationFrame(frame)
    if(state.still)return
    const begin=performance.now()
    let prev=-1
    function move(now){
      if(session!==s || !film.open)return
      const tick=Math.floor((now-begin)/100)
      if(tick!==prev){paint(s,tick);prev=tick}
      if(!s.done || tick<34)frame=requestAnimationFrame(move)
    }
    frame=requestAnimationFrame(move)
  }
  function cover(s) {
    editor.render(s)
    editorMotion(s)
  }
  function escape(s) {
    if(s.phase==='room') {
      stats.textContent='第一幕  /  卧房'
      mission.textContent='找到转动座钟的东西和开锁时辰。'
      spot('note','枕下纸条',28,49,s.note);spot('key','妆镜底座',151,59,s.key);spot('clock','座钟',109,31)
      action('note',s.note?'字条 ✓':'看枕下')
      action('key',s.key?'铜扣 ✓':'看妆镜')
      action('clock','检查座钟','major wide')
    } else if (s.phase==='clock') {
      stats.textContent='铜扣嵌合  /  '+s.hour+' 点'
      mission.textContent=s.note?'字条写着「子夜十二点，暗格方启」。':'还记得卧房里时辰的提示吗？'
      action('earlier','− 一小时');action('later','＋ 一小时')
      action('look','回卧房');action('open','转动铜扣','major')
    } else {
      const lit=patrol[s.turn%patrol.length]
      stats.textContent='第二幕  /  回廊 '+s.step+' / 5'
      mission.textContent=lit?'灯光扫过前方，屏风后有暗处。':'灯光转向远处，前方是暗处。'
      const track=element('div',desk,'lights wide')
      for(let i=0;i<4;i++) element('span',track,patrol[(s.turn+i)%patrol.length]?'lit':'',i===0?'现在':'＋'+i)
      action('wait','藏身');action('step','前进','major')
      $('reel-note').textContent='巡灯预告：金色有光，蓝色安全。每次行动过去一拍。'
    }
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
  function bag(s) {
    const order=orders[s.order]
    const [c,h,k]=order.parts
    stats.textContent='订单 '+(s.order+1)+' / 3  ·  '+s.coins+' 枚金币'
    mission.textContent=colors[c]+'布料 · '+handles[h]+' · '+charms[k]
    spot('pet','给小狗铺一张布垫',21,55,s.pet)
    if(s.phase==='cut') {
      const [color,handle,charm]=s.parts
      action('fabric','布料 · '+colors[color])
      action('handle',handles[handle])
      action('charm','挂件 · '+charms[charm])
      action('sew','开始缝制','major')
      cue.textContent=order.note+' '+(s.tip || '点按钮更换材料。')
    } else if(s.phase==='sew') {
      pins.forEach(([x,y],i)=>{
        const b=spot('pin'+i,'第 '+(i+1)+' 针',x,y,i<s.needle)
        if(i===s.needle) b.classList.add('glow')
        if(i>=s.needle) b.textContent=i+1
      })
      mission.textContent='点包上的针脚，按 1 至 4 缝完一圈。'
      action('pin'+s.needle,'缝第 '+(s.needle+1)+' 针','wide')
    } else action('sell','交付成品  ＋'+order.price+' 金币','major wide')
  }
  function resetInput() {
    heart.release()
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
    const landing=ReelRules.platforms.find(([a,b])=>x>=a && x<=b)
    s.aim=landing ? Math.max(landing[0]+3,Math.min(landing[1]-3,x)) : x
    press('jump')
  })
  function cloud(s) {
    mission.textContent='向右到扇架 · 长按跳高'
    canvas.setAttribute('aria-label','云桥上依次有白羽、金羽、白羽。向右跳过风团，抵达扇架即可通关。')
    desk.className='cloud-pad'
    for (const [key,label] of [['left','◀'],['right','▶'],['jump','跳跃']]) {
      const b=element('button',desk,key==='jump'?'major':'',label)
      b.setAttribute('aria-label',{left:'向左',right:'向右',jump:'跳跃'}[key])
      b.addEventListener('pointerdown',e=>{
        if (e.button!==0) return
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        held.set(e.pointerId,key)
        s.aim=null
        if (key==='jump') press('jump')
      })
      for (const event of ['pointerup','pointercancel','lostpointercapture'])
        b.addEventListener(event,e=>held.delete(e.pointerId))
      b.addEventListener('contextmenu',e=>e.preventDefault())
      if (key==='jump') b.addEventListener('click',e=>{if (e.detail===0) press('jump')})
    }
    cloudStats(s)
  }
  function cloudStats(s) {
    const value=ReelRules.feathers.map(f=>(s.taken.includes(f.cloud)?'✓':'○')+f.name).join('  ')+'  ·  '+(s.check+1)+' / '+ReelRules.platforms.length
    if (value!==stats.textContent) stats.textContent=value
    if (cue.textContent!==s.tip) cue.textContent=s.tip
  }
  function keyboard(e) {
    if (!film.open || !session || session.id!=='cloud' || session.done || !session.ready) return
    const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',KeyA:'left',KeyD:'right',Space:'jump'}[e.code]
    if (!key || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    if (e.type==='keyup') held.delete(e.code)
    else if (!e.repeat) {
      held.set(e.code,key)
      session.aim=null
      if (key==='jump') press('jump')
    }
  }
  film.addEventListener('keydown',keyboard)
  film.addEventListener('keyup',keyboard)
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
    let dir=Number(keys.includes('right'))-Number(keys.includes('left'))
    const dt=last?(now-last)/1000:0
    last=now
    if(s.aim!=null) {
      if(Math.abs(s.aim-s.x)<=Math.max(1,Math.min(.1,dt)*ReelRules.speed)) s.aim=null
      else dir=Math.sign(s.aim-s.x)
    }
    if(!document.hidden) {
      s.moving=!!dir && !state.still
      fly(s,dir,dt,keys.includes('jump') || s.aim!=null)
      if(s.ground>=0 && !s.buffer && s.aim!=null) {
        const [start,end]=ReelRules.platforms[s.ground]
        if(s.aim<start || s.aim>end) s.aim=null
      }
      if(s.done) {render();return}
      paint(s)
      cloudStats(s)
    }
    frame=requestAnimationFrame(animate)
  }
  function fanReport(s) {
    const latest=ReelRules.feathers.filter(f=>s.taken.includes(f.cloud)).map(f=>f.name)
    const name=latest.length===3?'完整穗羽扇':latest.length===2 && latest[0]===latest[1]?'双白羽扇':
      latest.length?latest.join('、')+'羽扇':'素绢扇'
    stats.textContent=(s.review?'收藏回看':'菲光胶片 02')+'  ·  '+name
    cue.textContent='已解锁云海背景。'+(latest.length===3?'三羽齐聚！':'单局集齐三根羽毛可得完整扇。')
    if(!s.review && state.fan.length>latest.length)cue.textContent+='已保留此前的收藏。'
    canvas.setAttribute('aria-label','穗禾在云海上展开'+name)
    const scene=element('button',desk,'wide','看云海')
    function show() {
      cancelAnimationFrame(frame)
      scene.textContent=s.scenery?'看穗羽扇':'看云海'
      canvas.setAttribute('aria-label',s.scenery?'云海背景':'穗禾在云海上展开'+name)
      paint(s)
    }
    scene.addEventListener('click',()=>{s.scenery=!s.scenery;show()})
    if(s.still){show();return}
    const startAt=performance.now()
    function unfold(now) {
      if(session!==s || !film.open)return
      const t=Math.max(0,(now-startAt)/1000)
      paint(s,t)
      if(t<3.2)frame=requestAnimationFrame(unfold)
    }
    unfold(startAt)
  }
  function finish(s) {
    held.clear()
    const first=!state.films.includes(s.id)
    if (first) state.films.push(s.id)
    const previous=state.fan
    if(s.id==='cloud' && !s.review)state.fan=ReelRules.bestFan(previous,ReelRules.fanColors(s.taken))
    const earned=s.id==='lantern'?LanternRules.memories(s).filter(i=>!state.festival.includes(i)):[]
    if(earned.length)state.festival.push(...earned)
    const letter=s.id==='curtain' && s.perfect && !state.curtain
    if(letter)state.curtain=true
    const record=s.id==='duel' && s.fight && !s.fight.rush && (!state.siyingBest || s.fight.elapsed<state.siyingBest)
    if(record)state.siyingBest=s.fight.elapsed
    if(first || previous!==state.fan || earned.length || letter || record)store()
    count()
    film.classList.add('collected')
    if(s.id!=='cloud')element('span',objects,'film-stamp','菲光胶片  0'+(ids.indexOf(s.id)+1))
    $('replay').hidden=true
    stats.textContent=first?'菲光胶片 · 已收藏':'重映结束 · 已收藏'
    mission.textContent=s.id==='cover'?'今日工作日报':s.id==='bag' && s.pet?'小店打烊，窗边多了一位毛茸茸的常客。':titles[s.id][6]
    cue.textContent=s.id==='bag'?'今日收入 '+s.coins+' 枚金币。':''
    const more=ids.find(id=>!state.films.includes(id))
    const again=element('button',desk,'','再玩一次')
    again.addEventListener('click',()=>start(s.id))
    const next=element('button',desk,'major',more?'下一幕':'回选片')
    next.addEventListener('click',()=>more?start(more):menu())
    $('reel-note').textContent=!$('storage-message').hidden?'存储不可用，仅本次打开有效。':
      more?'还可以体验「'+titles[more][1]+'」。':'这一辑的菲光胶片都收齐了。'
    if(s.id==='cover')editor.report(s)
    if(s.id==='cloud')fanReport(s)
    if(s.id==='lantern')lantern.report(s)
    if(s.id==='curtain')curtain.report(s)
    if(s.id==='duel' && s.fight)siying.report(s)
    if(s.id==='yunxi'){
      yunxi(s)
      again.textContent='再次相遇'
    }
    if(next.isConnected)next.focus({preventScroll:true})
  }
  function render() {
    const s=session
    if(s.id==='cover')clearTimeout(idle)
    const focused=document.activeElement
    const old=focused && focused.dataset.action
    desk.className=''
    desk.textContent=objects.textContent=''
    cue.textContent=s.tip
    paint(s)
    if(s.done) {finish(s);return}
    const drawPanel={cover,escape,cloud,duel,bag,yunxi,neon:neon.show,lantern:lantern.show,curtain:curtain.show}
    drawPanel[s.id](s)
    if(old) {
      if(s.id==='lantern' && s.mode==='wish'){
        if(matchMedia('(pointer:fine)').matches)desk.querySelector('input').focus({preventScroll:true})
        return
      }
      const b=film.querySelector('[data-action="'+old+'"]') || desk.querySelector('button')
      if(b) b.focus({preventScroll:true})
    }
  }
  return {open,link}
}
