'use strict'
function createSiyingView({film,canvas,stats,mission,cue,note,desk,element,paint,render,state,start,rewards}){
  const R=SiyingRules,held=new Map()
  const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',
    KeyJ:'sword',KeyZ:'sword',KeyK:'fan',KeyX:'fan',KeyL:'guard',KeyS:'guard',KeyU:'field',KeyV:'field',KeyF:'finish',KeyP:'pause'}
  let current=null,frame=0,last=0,carry=0,buttons={}
  let stick=null,releaseStick=null,nav=null,bars=null
  // 按键图标固定为 12 格，方向键镜像共用。只在建立面板或变招时绘制。
  const colors={w:'#fffae1',g:'#ffc45e',b:'#be723d',r:'#ec494e',d:'#932039',t:'#acffff',a:'#51b7c5'}
  const glyphs={
    left:[
      '............','.....w....g.','....ww...gg.','...wwg..ggb.',
      '..wwg..ggb..','.wwg..ggb...','.wgg..ggb...','..ggb..ggb..',
      '...ggb..ggb.','....gb...gb.','.....b....b.','............'
    ],
    guard:[
      '.....ww.....','...wwttww...','.wwttttttww.','.watattataw.',
      '.waaattaaat.','.waatwwtaat.','.taatwwtaat.','..taattaat..',
      '..taattaat..','...tatatt...','....taat....','.....tt.....'
    ],
    jump:[
      '.....ww.....','....wttw....','...wttttw...','..wttwwttw..',
      '...aa..aa...','ww...tt...ww','.ttwwttwwtt.','..attwwtta..',
      '...aawwaa...','.....tt.....','...a.aa.a...','............'
    ],
    sword:[
      '..........ww','.........wtw','........wta.','.......wta..',
      '......wta...','..g..wta....','..ggwta.....','...ggg......',
      '..gb.gg.....','.gb...g.....','wg.rr.......','..rd........'
    ],
    fan:[
      '.....gg.....','...rrwwrr...','..rgrrrrgr..','.rdrgrrgrdr.',
      '.rrdrggrdrr.','gddrgwwgrddg','grrrgwwgrrrg','.rrgrggrgrr.',
      '.rgrrrrrrgr.','..rdrggrdr..','...rrbbrr...','.....gg.....'
    ],
    field:[
      '......g.....','.....gg.....','....gwgr....','....gwwg..r.',
      '..r.gwwg.rr.','.rrggwwggrr.','.rggwggwgrr.','.rgwgrrgwgr.',
      '.rgggwwgggr.','..rggwwggr..','...rrggrr...','....rddr....'
    ],
    lock:[
      '............','....wwww....','...wg..gw...','...g....g...',
      '...g....g...','..wwwwwwww..','..gbbbbbbg..','..gbbwwbbg..',
      '..gbbwwbbg..','..gbbbbbbg..','..gggggggg..','............'
    ],
    finish:[
      '.....ww.....','.w...gg...w.','..wg.rr.gw..','...wgrrgw...',
      '...grwwrg...','wgrrwwwwrrgw','wgrrwwwwrrgw','...grwwrg...',
      '...wgrrgw...','..wg.rr.gw..','.w...gg...w.','.....ww.....'
    ]
  }
  function icon(b,key){
    const c=b.querySelector('canvas')
    if(c.dataset.skill===key)return
    c.dataset.skill=key
    const g=c.getContext('2d')
    g.clearRect(0,0,12,12)
    const rows=glyphs[key==='right'?'left':key]
    rows.forEach((row,y)=>Array.from(row).forEach((p,x)=>{
      if(p==='.')return
      g.fillStyle=colors[p]
      g.fillRect(key==='right'?11-x:x,y,1,1)
    }))
  }
  function release(){
    held.clear()
    if(releaseStick)releaseStick()
  }
  function stop(){
    cancelAnimationFrame(frame);release();current=null;last=carry=0
    if(nav){
      nav.remove()
      mission.classList.remove('sy-boss')
      stats.style.removeProperty('--recover')
    }
    stick=releaseStick=nav=bars=null;buttons={}
    film.classList.remove('siying-run')
  }
  function enter(s,rush){
    s.fight=R.newRun(rush);s.fight.armor=s.armor
    refresh()
  }
  function refresh(){
    const s=current
    stop()
    film.scrollTop=document.getElementById('reel-desk').scrollTop=0
    if(s.fight && s.fight.mode==='won')s.done=true
    render()
  }
  function attack(f,key){
    const {cut,hits,field,cool,vy,mode}=f
    R.action(f,key)
    if(mode!=='play')return
    if(f.cut>cut)IslandSound.fx('sword',f.chain)
    if(f.hits>hits)IslandSound.fx('hit')
    if(f.cool>cool)IslandSound.fx('fan')
    if(f.field>field)IslandSound.fx('field')
    if(f.vy>vy && key==='jump')IslandSound.fx('jump')
    if(f.mode==='finish')IslandSound.fx('finish')
  }
  function press(key){
    if(!current)return
    const f=current.fight,old=f.mode
    attack(f,key)
    if(f.mode!==old)refresh()
  }
  function pause(){
    if(current && current.fight.mode==='play')press('pause')
    release()
  }
  window.addEventListener('blur',pause)
  window.addEventListener('islandlayout',release)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  film.addEventListener('cancel',e=>{
    if(!current || !['play','pause'].includes(current.fight.mode))return
    e.preventDefault();press('pause')
  })
  function down(id,key){
    if(!current || current.fight.mode!=='play')return
    held.set(id,key)
    if(key!=='left' && key!=='right' && key!=='guard')press(key)
  }
  film.addEventListener('keydown',e=>{
    const key=keys[e.code]
    if(!current || !key || e.ctrlKey || e.altKey || e.metaKey)return
    if(!['play','pause'].includes(current.fight.mode))return
    if(current.fight.mode==='pause' && key!=='pause')return
    e.preventDefault()
    if(!e.repeat){
      if(key==='pause')press(key)
      else down(e.code,key)
    }
  })
  film.addEventListener('keyup',e=>held.delete(e.code))
  function button(text,fn,cls='',parent=desk){
    const b=element('button',parent,cls,text)
    b.addEventListener('click',fn)
    return b
  }
  function joystick(){
    const base=stick=element('div',desk,'sy-stick')
    for(const key of ['left','right']){
      const arrow=element('span',base,'sy-'+key)
      const c=element('canvas',arrow,'sy-icon')
      c.width=c.height=12
      c.setAttribute('aria-hidden','true')
      icon(arrow,key)
    }
    element('span',base,'sy-knob')
    releaseStick=bindHorizontalStick(base,held)
  }
  function pad(key,text){
    const b=buttons[key]=element('button',desk,'sy-'+key)
    b.setAttribute('aria-label',text)
    const c=element('canvas',b,'sy-icon')
    c.width=c.height=12
    c.setAttribute('aria-hidden','true')
    icon(b,key)
    element('span',b,'sy-label',text)
    if(key==='field'||key==='fan')element('span',b,'sy-meter').setAttribute('aria-hidden','true')
    if(key==='sword'){
      const chain=element('span',b,'sy-chain')
      chain.setAttribute('aria-hidden','true')
      for(let i=0;i<3;i++)element('i',chain,'')
    }
    const hint={guard:'S',field:'U',jump:'W',fan:'K',sword:'J'}
    element('kbd',b,'',hint[key]).setAttribute('aria-hidden','true')
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      e.preventDefault();b.setPointerCapture(e.pointerId)
      down(e.pointerId,key==='field' && R.ready(current.fight)?'finish':key)
    })
    for(const event of ['lostpointercapture','pointercancel','pointerup'])b.addEventListener(event,e=>held.delete(e.pointerId))
    b.addEventListener('contextmenu',e=>e.preventDefault())
    b.addEventListener('click',e=>{
      if(e.detail===0)press(key==='field' && R.ready(current.fight)?'finish':key)
    })
  }
  function set(el,text){if(el.textContent!==text)el.textContent=text}
  function meter(b,ratio,property='--fill'){
    const v=Math.round(100*Math.max(0,Math.min(1,ratio)))+'%'
    if(b.style.getPropertyValue(property)!==v)b.style.setProperty(property,v)
  }
  function mountHud(f){
    const sound=film.querySelector('#reel-sound')
    nav=element('div',sound.parentNode,'sy-nav')
    sound.parentNode.insertBefore(nav,sound)
    element('span',nav,'sy-chapter',R.chapters[f.number].name)
    button('暂停',()=>press('pause'),'sy-break',nav)
    button('重开',()=>start('duel'),'sy-restart',nav)
    stats.textContent=mission.textContent=''
    function panel(root,title){
      const row=element('span',root,'sy-row')
      const name=element('span',row,'',title),value=element('span',row,'')
      const track=element('span',root,'sy-track')
      return {name,value,track}
    }
    const hero=panel(stats,'姒婴'),target=panel(mission,'')
    const row=element('span',stats,'sy-row sy-energy')
    const energy=element('span',row,'sy-track')
    energy.style.setProperty('--cost',R.fieldCost+'%')
    bars={hero,target,energy,amount:element('span',row,'')}
  }
  function hud(f){
    const b=R.boss(f),finish=R.ready(f)
    const {hero,target,energy,amount}=bars
    set(hero.value,f.hp+' / 100')
    meter(hero.track,f.hp/100)
    meter(stats,(f.hp+f.red)/100,'--recover')
    meter(energy,f.energy/100)
    set(amount,'能量 '+f.energy)
    const facing=b && b.x<f.x-70?'‹ ':''
    const phase=b && f.number===2?' · 阶段 '+b.phase:''
    set(target.name,b?facing+R.names[b.type]+phase:'向右抵达金旗 ›')
    set(target.value,b?b.hp+' / '+R.life[b.type]:Math.floor(100*f.x/f.length)+'%')
    meter(target.track,b?b.hp/R.life[b.type]:f.x/f.length)
    mission.classList.toggle('sy-boss',!!b)
    set(hero.name,f.hits>1?'姒婴 · '+f.hits+' 连击':'姒婴')
    // 人物靠边时降低覆盖该侧的控件底色，保留命中区域。
    const camera=R.camera(f),x=f.x-camera
    stick.classList.toggle('sy-near',x<43 || f.enemies.some(e=>e.hp && e.x>=camera && e.x-camera<43))
    desk.classList.toggle('sy-near',x>141 || f.enemies.some(e=>e.hp && e.x-camera>141 && e.x-camera<192))
    const wind=f.enemies.find(e=>e.wind && Math.abs(e.x-f.x)<106)
    const warning={dive:'俯冲 · 跳跃',slash:'近斩 · 举伞',cleave:'重斩 · 跳跃',rush:'冲锋 · 跳跃',
      bolt:'飞焰 · 防御或弹反',spread:'散射 · 按住防御',claw:'利爪 · 赤伞反击',seal:'离开紫色印记',wave:'震波 · 跳跃'}
    set(cue,finish?'破绽已现，点「终结」':wind?warning[wind.move]:f.notice?f.tip:
      f.number?'连斩回血，能量满 60 可放领域。':'长按剑连击，见金色预警按伞。')
    set(buttons.fan.querySelector('.sy-label'),f.cool?(Math.ceil(f.cool/6)/10).toFixed(1)+'s':'赤伞')
    meter(buttons.fan,1-f.cool/R.fanCooldown)
    const label=finish?'终结':!f.number?'未觉醒':f.field?'领域中':'旱魃'
    set(buttons.field.querySelector('.sy-label'),label)
    set(buttons.field.querySelector('kbd'),finish?'F':'U')
    icon(buttons.field,finish?'finish':f.number?'field':'lock')
    meter(buttons.field,finish?1:!f.number?0:f.field?f.field/R.fieldDuration:f.energy/R.fieldCost)
    if(buttons.field.getAttribute('aria-label')!==label)buttons.field.setAttribute('aria-label',label)
    buttons.field.classList.toggle('lit',finish || !!f.number && !f.field && f.energy>=R.fieldCost)
    buttons.field.classList.toggle('sealed',!f.number)
    buttons.field.classList.toggle('finish',finish)
    buttons.fan.classList.toggle('parrying',!!f.parry)
    buttons.fan.classList.toggle('cool',!!f.cool)
    buttons.guard.classList.toggle('lit',f.guard)
    const step=f.chainLife?f.chain:0
    const dots=buttons.sword.querySelector('.sy-chain').children
    for(let i=0;i<3;i++)dots[i].classList.toggle('filled',i<step)
    const pressed=Array.from(held.values())
    for(const k of Object.keys(buttons))buttons[k].classList.toggle('held',pressed.includes(k))
  }
  function loop(now){
    if(!current||!film.open)return
    const s=current,f=s.fight,mode=f.mode
    carry+=last?Math.min(100,now-last):0;last=now
    const keys=Array.from(held.values())
    const dir=Number(keys.includes('right'))-Number(keys.includes('left'))
    while(carry>=1000/60){
      carry-=1000/60
      if(keys.includes('sword') && !f.cut)attack(f,'sword')
      const {hits,hp,guard,taken,energy}=f
      R.tick(f,dir,keys.includes('guard'))
      if(f.taken>taken)IslandSound.fx('arrive')
      if(f.guard && (!guard || f.energy>energy))IslandSound.fx('guard')
      else if(f.hp<hp || f.hits>hits)IslandSound.fx(f.parry?'guard':'hit')
      if(f.mode==='clear')IslandSound.fx('stamp')
      if(f.mode!==mode){refresh();return}
    }
    if(mode==='play')hud(f)
    paint(s)
    frame=requestAnimationFrame(loop)
  }
  function show(s){
    current=s
    const f=s.fight
    stats.textContent=R.chapters[f.number].name+' · 烬火 '+f.taken
    note.textContent='本次进度保留到返回选片。'
    canvas.setAttribute('aria-label','姒婴 · '+R.chapters[f.number].name)
    if(f.mode==='title'){
      stats.textContent='姒婴  /  三幕征途'
      mission.textContent='枯河起风，赤伞开阵。'
      cue.textContent='向右闯关。长按细剑连斩，按住防御挡飞焰，出招前一刻开伞可反击。'
      button('开始闯关',()=>enter(s,false),'major wide')
      if(state.siyingBest){
        button('首领连战',()=>enter(s,true))
        button(s.armor?'换回原装':'换旱魃战衣',()=>{s.armor=!s.armor;f.armor=s.armor;refresh()})
        stats.textContent='枯土焚天 · 最快 '+(state.siyingBest/60).toFixed(1)+' 秒'
      }
      button('回合练习',()=>{s.fight=null;refresh()},'wide')
      portrait()
      note.textContent='方向键移动 · 空格跳 · J 剑 · K 伞 · S 防御 · U 领域 · F 终结 · P 暂停'
      return
    }
    if(f.mode==='play'){
      film.classList.add('siying-run')
      desk.className='sy-pad';buttons={}
      mountHud(f);joystick()
      pad('guard','防御');pad('field','旱魃');pad('jump','跳跃');pad('fan','赤伞');pad('sword','细剑')
      note.textContent=''
      hud(f)
    }else if(f.mode==='finish'){
      mission.textContent='焚天裂地';cue.textContent='赤伞已开，魔气尽散。'
    }else{
      if(f.mode==='pause'){
        mission.textContent='暂歇片刻'
        cue.textContent='方向键移动，空格跳。J 连斩，K 飞伞，S 防御，U 领域，F 终结。也用左摇杆移动，右侧独立跳跃。'
        button('继续战斗',()=>press('pause'),'major wide')
      }else if(f.mode==='out'){
        mission.textContent='力竭 · 重整旗鼓'
        cue.textContent=f.post?'前方的灯还亮着。':'从本幕起点继续。'
        button(f.post?'回到检查点':'本幕再战',()=>press('retry'),'major wide')
      }else{
        mission.textContent=f.number?'城门已开':'已觉醒旱魃之力'
        cue.textContent=f.number?'魔神气血降到四分之一时，按「终结」收招。':'按住防御挡飞焰，能量达到 60 时展开领域。'
        button('进入'+R.chapters[f.number+1].name,()=>press('next'),'major wide')
      }
      button('回到开场',()=>start('duel'),'wide')
      return
    }
    frame=requestAnimationFrame(loop)
  }
  function portrait(withPhoto=false){
    if(!rewards.has('duel'))return
    const link=button('查看姒婴拍立得',()=>rewards.open('duel'),'wide')
    if(withPhoto){
      const image=document.createElement('img')
      image.alt=''
      image.src=keepsakeItems.find(item=>item.id==='duel').thumb
      link.classList.add('portrait-link')
      link.prepend(image)
    }
  }
  function report(s){
    const f=s.fight
    stats.textContent=f.rush?'首领连战 · 破阵':'纪念卡 · 枯土焚天'
    mission.textContent='赤伞收，归路明。'
    cue.textContent='用时 '+(f.elapsed/60).toFixed(1)+' 秒 · 击破 '+f.kills+' · 烬火 '+f.taken+' · 受伤 '+f.loss
    button('首领连战',()=>start('duel',true),'wide')
    portrait(true)
  }
  return {show,report,stop}
}
