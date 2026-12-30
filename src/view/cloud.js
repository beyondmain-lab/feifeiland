'use strict'
// 小扇按本局拾取数量开合，左右扇区分别使用两根白羽的原始位置。
function cloudOpening(count){
  return [.06,.37,.68,1][count]
}
function cloudReport(s,first){
  const count=s.taken.length
  return {
    play:first && !s.review && !s.still,
    title:first?'新收藏 · 角色珍藏':'已收藏 · 角色珍藏',
    feathers:count===3?'三羽齐聚':count?'拾羽 '+count+' / 3':'素绢扇'
  }
}
if(typeof module!=='undefined')module.exports={cloudOpening,cloudReport}

function createCloudView({film,canvas,stats,mission,desk,cue,held,element,press,start,rewards}){
  const {feathers,platforms,camera}=ReelRules
  let ui=null,ending=null,animation=0
  function release(){
    if(ui)ui.release()
  }
  function stop(){
    release()
    if(ui){
      ui.fan.remove()
      ui.restart.remove()
      stats.removeAttribute('aria-label')
      stats.removeAttribute('role')
      ui=null
    }
    cancelAnimationFrame(animation)
    if(ending)ending.remove()
    ending=null
    film.classList.remove('cloud-run','cloud-end')
  }
  function pixel(parent,cls,w,h){
    const c=element('canvas',parent,cls)
    c.width=w;c.height=h
    c.setAttribute('aria-hidden','true')
    return c
  }
  function mark(parent,cls,rows){
    const c=pixel(parent,cls,rows[0].length,rows.length)
    reelBrush(c.getContext('2d')).glyph(0,0,rows,{w:'#fffce9',a:'#acf5f0',g:'#ffd285'})
  }
  function show(s){
    film.classList.add('cloud-run')
    const title=film.querySelector('#reel-title'),sound=film.querySelector('#reel-sound')
    const fan=pixel(title.parentNode,'cloud-fan',64,52)
    title.parentNode.insertBefore(fan,title)
    const restart=element('button',sound.parentNode,'cloud-restart','重开')
    sound.parentNode.insertBefore(restart,sound)
    restart.addEventListener('click',()=>start('cloud'))
    stats.textContent=mission.textContent=''
    stats.setAttribute('role','img')
    const mist=['........wwww........','......ww....ww......','.....w........w.....',
      '...ww.....ww...ww...','..w......w..w....w..','.w......w..ww.....w.',
      '.w.......ww.......w.','..wwwwwwwwwwwwwwww..']
    mark(stats,'cloud-mist',mist)
    const step=element('span',stats,'cloud-step')
    const slots=feathers.map((f,i)=>{
      const c=pixel(stats,'cloud-slot',14,16)
      const g=c.getContext('2d')
      createCloudPainter(g,reelBrush(g)).plume(7,9,i)
      return c
    })
    const g=fan.getContext('2d')
    const draw=createCloudPainter(g,reelBrush(g)).fan
    canvas.setAttribute('aria-label','穗禾 · 向右到扇架。点云朵跳跃，或用方向键配合空格，长按跳高并滑翔，松开降落。')
    const stick=element('div',desk,'cloud-stick')
    element('span',stick,'cloud-left')
    const knob=element('span',stick,'cloud-knob')
    mark(knob,'cloud-mist',mist)
    element('span',stick,'cloud-right')
    const release=bindHorizontalStick(stick,held,()=>{s.aim=null})
    const jump=element('button',desk,'cloud-jump')
    mark(jump,'cloud-wings',['......w......','.....www.....','....wwaww....','...wwaaaww...',
      '..wwaa.aaww..','.wwaa...aaww.','..aa.....aa..','.............','wwww.....wwww',
      '.aaaww.wwaaa.','...aaawaaa...','.....awa.....','......a......'])
    const jumpLabel=element('span',jump,'','跳跃')
    jump.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      e.preventDefault()
      jump.setPointerCapture(e.pointerId)
      held.set(e.pointerId,'jump')
      s.aim=null
      press('jump')
    })
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      jump.addEventListener(event,e=>held.delete(e.pointerId))
    jump.addEventListener('contextmenu',e=>e.preventDefault())
    jump.addEventListener('click',e=>{if(e.detail===0)press('jump')})
    ui={fan,g,draw,step,slots,restart,stick,jump,jumpLabel,release,count:-1,open:0}
    update(s)
  }
  function update(s){
    const u=ui,n=s.taken.length
    if(u.stepIndex!==s.step || u.count!==n){
      const stage=ReelRules.stretches.filter(area=>s.step>=area.start).pop()
      u.stepIndex=s.step
      u.step.textContent=(s.step+1)+' / '+platforms.length
      stats.setAttribute('aria-label',stage.name+'，云桥 '+u.step.textContent+'，拾羽 '+n+' / '+feathers.length)
      if(u.stage!==stage){
        u.stage=stage
        film.querySelector('#reel-title').textContent=stage.name
      }
    }
    if(u.gliding!==s.gliding){
      u.gliding=s.gliding
      u.jumpLabel.textContent=s.gliding?'滑翔':'跳跃'
    }
    if(u.count!==n){
      u.slots.forEach((c,i)=>c.classList.toggle('found',s.taken.includes(feathers[i].cloud)))
      u.from=u.open
      u.target=cloudOpening(n)
      u.since=s.time
      u.count=n
    }
    if(u.open!==u.target){
      const t=s.still || !n?1:Math.min(1,(s.time-u.since)/.32)
      u.open=t===1?u.target:u.from+(u.target-u.from)*t
      u.g.clearRect(0,0,64,52)
      u.draw(32,34,s.taken,u.open,0)
    }
    const x=s.x-camera(s.x)
    u.stick.classList.toggle('near',x<37 && s.y>78)
    u.jump.classList.toggle('near',x>155 && s.y>75)
    const glowing=ReelRules.ferryReady(s.ground,s.time)
    const ready=glowing && ReelRules.cloudAt(s.ground+1,s.time)[0]-s.x<=58
    u.jump.classList.toggle('wind-ready',ready)
    const tip=ready?'向右长按跳跃！':glowing?'走到蓝云右半边再跳':s.tip || cloudHint(s)
    if(cue.textContent!==tip)cue.textContent=tip
  }
  function cloudHint(s){
    if(s.time<4)return '长按跳高，继续按住滑翔'
    if(s.ground<0)return ''
    if(ReelRules.fading.includes(s.ground))return '云要散了，起跳！'
    if(ReelRules.ferries.includes(s.ground))return '等蓝云靠右，云沿亮金再跳'
    if(ReelRules.ferries.includes(s.ground+1))return '等蓝云靠近，先跳上去'
    if(ReelRules.highJumps.includes(s.ground))return '踩住青色气流，向右长按跳高'
    if(ReelRules.currents.includes(s.ground))return '借风长按跳高'
    if(s.ground===ReelRules.stretches[1].start)return '蓝云会左右飘动'
    if(s.ground===ReelRules.fading[0]-1)return '粉云落脚后会消散'
    if(s.ground===ReelRules.stretches[2].start)return '松开跳跃，落在云上'
    return ''
  }

  // 云海铺满窗口，扇架、人物与扇面作为透明前景等比缩放。
  function souvenir(s,first,paint,toMap,bonus){
    const report=cloudReport(s,first)
    film.classList.add('cloud-end')
    ending=element('div',film,'cloud-finale')
    const sky=pixel(ending,'cloud-sky',192,108)
    paint(Object.assign({},s,{scenery:true}))
    const bg=sky.getContext('2d')
    bg.imageSmoothingEnabled=false
    bg.drawImage(canvas,0,0,192,108)
    const stage=element('div',ending,'fan-farewell')
    const heading=element('div',stage,'fan-heading')
    const strip=element('button',heading,'film-number','菲光胶片 '+ReelRules.filmNumber('cloud')+(first?' · 银幕足迹 ›':' · 查看 ›'))
    strip.dataset.filmCard='cloud'
    element('h2',heading,'','穗羽扇，完成！')
    const line=element('div',heading,'fan-total')
    feathers.forEach((f,i)=>{
      if(!s.taken.includes(f.cloud))return
      const feather=pixel(line,'',14,16),g=feather.getContext('2d')
      createCloudPainter(g,reelBrush(g)).plume(7,9,i)
      feather.style.animationDelay=i*.28+'s'
    })
    element('span',line,'',report.feathers)
    line.setAttribute('aria-label',s.taken.length?'拾得'+feathers.filter(f=>s.taken.includes(f.cloud)).map(f=>f.name+'羽').join('、'):'素绢扇')
    const actor=pixel(stage,'fan-figure',384,216)
    const figure=actor.getContext('2d')
    const foreground=Object.assign({},s,{cutout:true})
    function renderAt(t){
      paint(foreground,t)
      figure.clearRect(0,0,384,216)
      figure.drawImage(canvas,0,0,384,216)
    }
    const prize=element('div',ending,'fan-prize')
    // 相片和操作栏在同一张纸上，分别响应点击和键盘焦点。
    const sheet=element('div',prize,'fan-keepsake')
    sheet.tabIndex=-1
    sheet.setAttribute('role','group')
    sheet.setAttribute('aria-label','穗禾 · 杀青纪念，'+report.title)
    const card=element('button',sheet,'fan-card')
    const original=keepsakeItems.find(item=>item.id==='cloud')
    card.setAttribute('aria-label','查看穗禾的拍立得、幕后照和云海')
    element('strong',card,'',bonus?'新收藏 · '+(first?'拍立得与幕后照':'幕后照'):report.title)
    const image=element('img',card,'')
    image.src=original.src
    image.alt=original.alt
    element('b',card,'','穗禾 · 杀青纪念')
    element('small',card,'',!document.getElementById('storage-message').hidden?'仅本次打开有效':
      '小岛纪念册 › 角色珍藏')
    for(let i=0;i<2;i++){
      const trim=reelBrush(pixel(card,'',18,48).getContext('2d'))
      trim.glyph(0,0,['....aaaaaa........','...aa....aa.......','...a..aa..a.......',
        '......aaa.aaaaaa..','..aa..a........aa.','...aaaaaaaaaaaaa..'],{a:'#93c3dd'})
      trim.glyph(1,28,['..t.............','..tt............','t.ttt.t.........',
        'tt.ttttt........','.ttgggttt.......','.tggggggtt......','..tggbbggt......',
        '...tgbbbgt......','....tgbbgt......','.....tggtt......','......tttt......',
        '.......ttt..tt..','.........tttt...','..........tt....','...........tt...'],
      {t:'#38948f',g:'#f2b552',b:'#29588e'})
    }
    const actions=element('div',sheet,'fan-actions')
    element('button',actions,'result-retry','再玩一次').addEventListener('click',()=>start('cloud'))
    const back=element('button',actions,'result-map','回到地图')
    back.addEventListener('click',toMap)
    const skyBack=element('button',ending,'sky-return','返回穗羽扇')
    skyBack.hidden=true
    skyBack.addEventListener('click',()=>{
      stage.hidden=prize.hidden=false
      skyBack.hidden=true
      card.focus({preventScroll:true})
    })
    let rolling=report.play
    const skip=element('button',stage,'fan-skip','跳过')
    function complete(){
      const skipping=document.activeElement===skip
      cancelAnimationFrame(animation)
      rolling=false
      ending.classList.remove('unfolding')
      skip.hidden=true
      renderAt(3.2)
      if(skipping)sheet.focus({preventScroll:true})
    }
    skip.addEventListener('click',complete)
    card.addEventListener('click',()=>{
      if(rolling)complete()
      rewards.open('cloud',()=>{
        stage.hidden=prize.hidden=true
        skyBack.hidden=false
        skyBack.focus({preventScroll:true})
      })
    })
    if(rolling){
      ending.classList.add('unfolding')
      const begin=performance.now()
      function unfold(now){
        if(!ending || !film.open)return
        const t=(now-begin)/1000
        if(t>=3.2)return complete()
        renderAt(t)
        animation=requestAnimationFrame(unfold)
      }
      unfold(begin)
    }else complete()
    const focus=rolling?skip:sheet
    focus.focus({preventScroll:true})
  }
  return {show,update,stop,release,souvenir}
}
