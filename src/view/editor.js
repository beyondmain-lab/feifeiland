'use strict'
// 有些触屏会合并移动事件，抬手时也要核对位移和屏幕方向。
function editorGesture(start,x,y,view){
  if(start.view.turned!==view.turned || start.view.landscape!==view.landscape)return 'cancel'
  return start.tag || Math.hypot(x-start.x,y-start.y)>=6?'drag':'tap'
}
if(typeof module!=='undefined')module.exports={editorGesture}

// 所有道具使用真实按钮，触屏、鼠标和键盘都能用两次点选完成配对。
function createEditorView({canvas,objects,stats,mission,desk,cue,note,action,element,press}) {
  const {finds,tasks,styles,times,bins,shades,tones,tidy,complete,endings}=EditorRules
  // B 版手账的点阵图标。素材按工位热区键取图，与发现顺序无关。
  const patterns={
    journal:'.00000000000./0222222222220/0211111111120/0213344556620/0213344556620/0213344556620/0211111111120/0222222222220/0777777777770/.00000000000.',
    papers:'......00...../.....0330..../....03330..../....04330..../....04330..../...0000000.../...0616660.../...0666660.../..000000000../..071222770../..071222770../..077777770../...0000000...',
    zine:'..000000000../.01111111110./.01555555510./.01555115510./.01555115510./.01577555510./.01777755710./.01777777710./.01111111110./.01111111110./.00000000000.',
    cup:'.0000000000../.01666666660./.01666666660./.01633363360./.01633333360./.01663333660./.01666366660./.01666600000./.0166660100../.016666000.../.00000000....',
    drawer:'..00000000.../..011111120../.00111111220./.50177770000./.5011111110../.5017777710../.5011111110../.5017777110../.5011111110../.5000000000../.00000000....',
    clock:'...00000.../..0.....0../.0...0...0./0....0....0/0....0....0/0....00...0/0......0..0/0.........0/.0.......0./..0.....0../...00000...',
    zzz:'......33333/.........33/........33./.......33../......33333/33333....../...33....../..33......./.33......../33333......',
    bulb:'......0....../.0.........0./....00000..../...0.....0.../..0.......0../..0.......0../0.0.......0.0/..0.......0../...0.....0.../....0...0..../....00000..../............./.....000.....',
    heart:'.333...333./33333.33333/33333333333/33333333333/33333333333/.333333333./..3333333../...33333.../....333..../.....3.....',
    snack:'...00000.../..0111210../.011111110./01121112110/01111111110/01211121110/03111111130/.031121130./..0333330../...00000...'
  }
  function icon(parent,key) {
    const colors=key==='snack'?['#713345','#ffcb6c','#a05241','#d78853']:
      ['#643247','#fff3d7','#ffa6a8','#ce4162','#ff8f75','#71c4c1','#ffd47e','#9b576f']
    const rows=patterns[key].split('/')
    const image=element('canvas',parent,'editor-icon')
    image.setAttribute('aria-hidden','true')
    image.width=rows[0].length
    image.height=rows.length
    const g=image.getContext('2d')
    rows.forEach((row,y)=>Array.from(row).forEach((pixel,x)=>{
      if(pixel==='.')return
      g.fillStyle=colors[pixel]
      g.fillRect(x,y,1,1)
    }))
    return image
  }
  function zone(key,name,x,y,w,h) {
    const el=action(key,'','editor-zone',objects)
    el.style.left=(x-w/2)*100/384+'%'
    el.style.top=(y-h/2)*100/216+'%'
    el.style.width=w*100/384+'%'
    el.style.height=h*100/216+'%'
    el.setAttribute('aria-label',name)
    el.title=name
    return el
  }
  function draggable(el,i,label) {
    let held,skipClick=false
    function clear() {
      if(held && held.tag) held.tag.remove()
      if(held && held.over) held.over.classList.remove('receiving')
      held=null
    }
    function target(e) {
      const dest=document.elementFromPoint(e.clientX,e.clientY)
      return dest && objects.contains(dest) && dest.dataset.bin!==undefined ? dest:null
    }
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0) return
      skipClick=false
      held={id:e.pointerId,x:e.clientX,y:e.clientY,view:IslandViewport.current}
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove',e=>{
      if(!held || held.id!==e.pointerId) return
      const kind=editorGesture(held,e.clientX,e.clientY,IslandViewport.current)
      if(kind==='cancel'){skipClick=true;clear();return}
      if(kind==='tap')return
      if(!held.tag) held.tag=element('span',objects,'editor-token',label)
      const rect=canvas.getBoundingClientRect()
      const pos=IslandViewport.point(rect,e.clientX,e.clientY,held.view.turned)
      held.tag.style.left=pos.x+'px'
      held.tag.style.top=pos.y+'px'
      if(held.over) held.over.classList.remove('receiving')
      held.over=target(e)
      if(held.over) held.over.classList.add('receiving')
    })
    el.addEventListener('pointerup',e=>{
      if(!held || held.id!==e.pointerId) return
      const kind=editorGesture(held,e.clientX,e.clientY,IslandViewport.current)
      skipClick=kind!=='tap'
      const bin=kind==='drag' && target(e)
      clear()
      if(bin)press('move:'+i+':'+bin.dataset.bin)
    })
    el.addEventListener('click',e=>{
      if(skipClick && e.detail!==0)e.stopImmediatePropagation()
    },true)
    el.addEventListener('pointercancel',clear)
    el.addEventListener('lostpointercapture',clear)
  }
  function check(list,key,label,ok) {
    const row=element('span',list,ok?'tick yes':'tick')
    element('span',row,'editor-box',ok?'✓':'').setAttribute('aria-hidden','true')
    element('span',row,'',label)
    if(ok)element('span',row,'editor-sr','已找到')
    icon(row,key)
  }
  // 剧场切片时重写标题栏和底栏，不向其他关卡保留图标和对白。
  function stationery(s,words) {
    const bar=document.getElementById('reel-kicker')
    bar.textContent=''
    const clock=times[s.step]
    for(const [key,label,value] of [
      ['clock','时间',clock],['snack','已吃零食',s.snacks.length+'/'+EditorRules.snacks.length],['zzz','摸鱼次数',s.rests]
    ]){
      const badge=element('span',bar,'editor-badge')
      badge.lang='zh-CN'
      badge.title=label
      icon(badge,key)
      element('span',badge,'editor-sr',label)
      element('span',badge,'',String(value))
    }
    const title=document.getElementById('reel-title')
    if(!title.querySelector('canvas'))title.insertBefore(icon(title,'heart'),title.firstChild)
    note.textContent=''
    const line=element('span',note,'editor-line')
    // #cue 是剧场原有的读屏播报区，避免对白朗读两次。
    line.setAttribute('aria-hidden','true')
    element('b',line,'','韩雪')
    element('span',line,'',words)
  }
  function counter(s) {
    const progress=[[s.found,finds],[s.sorted,tidy],[s.tested,shades]][s.step]
    stats.textContent=''
    if(!progress){
      element('span',stats,'',s.step===4?'今日稿件  ✓':tasks[s.step])
      return
    }
    const [done,all]=progress
    element('span',stats,'',done.length+' / '+all.length)
    const meter=element('span',stats,'editor-meter')
    meter.setAttribute('aria-hidden','true')
    all.forEach((_,i)=>element('i',meter,i<done.length?'filled':''))
  }
  function office(s) {
    for(const [key,x,y,w,h,label] of editorSpots) {
      const el=zone(key,label,x,y,w,h)
      if(s.hint===key) el.classList.add('receiving')
      if(s.found.includes(key)) el.classList.add('checked')
    }
    mission.textContent=s.step===0?'找回《春日唇色》的素材':s.step===4?'稿件已交，准备下班！':'休息一下，工作会等你。'
    // 窄屏把零食选项放在清单之前，打开盒子就能看到。
    if(s.cake) {
      desk.scrollTop=0
      action('eat','吃仙豆糕')
      if(s.fun.includes('name'))action('keep','留给明天')
      else action('name','看看姓名贴')
    }
    if(!s.step) {
      if(!s.cake)desk.classList.add('editor-seeking')
      const list=element('div',desk,'editor-list wide')
      for(const [key,name] of finds)check(list,key,name,s.found.includes(key))
      if(!complete(s))icon(action('hint','给我提示','wide major'),'bulb')
      else action('next','整理桌面  ›','major wide')
    } else if(s.step===4) {
      action('next','拎包下班  ›','major wide')
    } else action('desk','继续'+tasks[s.step]+'  ›','major wide')
    if(s.kept)element('span',desk,'editor-help wide','仙豆糕留好啦！')
    else if(s.step>0 && !s.cake)element('span',desk,'editor-help wide','点点桌上的物件，或找韩雪摸鱼。')
  }
  function pair(s) {
    const sorting=s.step===1
    const used=sorting?s.sorted:s.tested
    mission.textContent=sorting?'把小物件收进对应位置':'把口红涂到同色名的卡片'
    for(let i=0;i<3;i++) {
      const label=sorting?bins[i]:tones[i][0]+'色卡'
      const dest=zone('drop:'+i,label,66+124*i,47,116,80)
      dest.dataset.bin=i
    }
    const items=sorting?tidy.map(t=>t[0]):shades.map(i=>tones[i][0]+'口红')
    items.forEach((name,i)=>{
      if(used.includes(i))return
      const el=zone('take:'+i,name,66+i%3*124,sorting?128+56*Math.floor(i/3):156,116,sorting?52:103)
      el.setAttribute('aria-pressed',String(s.choice===i))
      draggable(el,i,name)
    })
    if(complete(s))action('next',sorting?'去试色  ›':'开始排版  ›','major wide')
    else element('span',desk,'editor-help wide','拖到上方，或先点物件、再点位置。')
    action('desk','回工位摸鱼','wide')
    if(!complete(s))element('span',desk,'editor-help wide','选中后可换选，放错了也能再试。')
  }
  function layout(s) {
    mission.textContent='做一页自己的《春日唇色》'
    const options=['主色','版式','贴纸']
    styles.forEach((list,i)=>action('style:'+i,options[i]+' · '+list[s.design[i]]))
    action('desk','回工位')
    action('next','交稿  ✓','major wide')
    element('span',desk,'editor-help wide','下班后仍能翻看本局样刊。')
  }
  function render(s) {
    stationery(s,s.tip)
    counter(s)
    canvas.setAttribute('aria-label',s.desk?'韩雪的工位，可点选物品':tasks[s.step])
    if(s.desk)office(s)
    else if(s.step===3)layout(s)
    else pair(s)
  }
  function report(s) {
    const [title,words]=endings[s.ending]
    const message=note.textContent
    stationery(s,words)
    stats.textContent='今日工作日报'
    mission.textContent=title
    cue.textContent=words
    const result=element('div',desk,'editor-report wide')
    result.textContent='交稿 1 篇　整理 '+s.sorted.length+' 件　试色 '+s.tested.length+' 款\n零食 '+s.snacks.length+' 份　摸鱼 '+s.rests+' 次'
    desk.insertBefore(result,desk.firstChild)
    if(message)element('span',desk,'editor-help wide',message)
    canvas.setAttribute('aria-label','今日样刊，使用看样刊按钮隐藏胶片印章')
    const toggle=element('button',desk,'wide','看样刊')
    desk.insertBefore(toggle,result.nextSibling)
    toggle.addEventListener('click',()=>{
      const stamp=objects.querySelector('.film-stamp')
      stamp.hidden=!stamp.hidden
      toggle.textContent=stamp.hidden?'看盖章':'看样刊'
    })
  }
  return {render,report}
}
