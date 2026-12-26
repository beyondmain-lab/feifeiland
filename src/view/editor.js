'use strict'
// 所有道具使用真实按钮，触屏、鼠标和键盘都能用两次点选完成配对。
function createEditorView({canvas,objects,stats,mission,desk,cue,note,action,element,press}) {
  const {finds,tasks,styles,times,bins,shades,tones,tidy,complete,endings}=EditorRules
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
    let held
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
      held={id:e.pointerId,x:e.clientX,y:e.clientY,turned:IslandViewport.current.turned}
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove',e=>{
      if(!held || held.id!==e.pointerId) return
      if(held.turned!==IslandViewport.current.turned) {clear();return}
      if(!held.tag && Math.hypot(e.clientX-held.x,e.clientY-held.y)<6) return
      if(!held.tag) held.tag=element('span',objects,'editor-token',label)
      const rect=canvas.getBoundingClientRect()
      const pos=IslandViewport.point(rect,e.clientX,e.clientY,held.turned)
      held.tag.style.left=pos.x+'px'
      held.tag.style.top=pos.y+'px'
      if(held.over) held.over.classList.remove('receiving')
      held.over=target(e)
      if(held.over) held.over.classList.add('receiving')
    })
    el.addEventListener('pointerup',e=>{
      if(!held || held.id!==e.pointerId) return
      const bin=held.tag && target(e)
      clear()
      if(bin)press('move:'+i+':'+bin.dataset.bin)
    })
    el.addEventListener('pointercancel',clear)
    el.addEventListener('lostpointercapture',clear)
  }
  function check(label,ok) {
    element('span',desk,ok?'tick yes':'tick',(ok?'✓ ':'· ')+label)
  }
  function counter(s) {
    const n=s.step===0?s.found.length+' / 5':s.step===1?s.sorted.length+' / 6':
      s.step===2?s.tested.length+' / 3':''
    stats.textContent=times[s.step]+'  ·  '+tasks[s.step]+'  '+n
  }
  function office(s) {
    for(const [key,x,y,w,h,label] of editorSpots) {
      const el=zone(key,label,x,y,w,h)
      if(s.hint===key) el.classList.add('receiving')
      if(s.found.includes(key)) el.classList.add('checked')
    }
    mission.textContent=s.step===0?'找回《春日唇色》的素材':s.step===4?'稿件已交，准备下班！':'休息一下，工作会等你。'
    if(!s.step) {
      for(const [key,name] of finds)check(name,s.found.includes(key))
      if(!complete(s)) action('hint','给我提示','wide')
      else action('next','整理桌面  ›','major wide')
    } else if(s.step===4) {
      action('next','拎包下班  ›','major wide')
    } else action('desk','继续'+tasks[s.step]+'  ›','major wide')
    if(s.cake) {
      action('eat','吃仙豆糕')
      if(s.fun.includes('name'))action('keep','留给明天')
      else action('name','看看姓名贴')
    }
    note.textContent='零食 '+s.snacks.length+' / 5　摸鱼 '+s.rests+' 次　·　'+(s.kept?'仙豆糕留好啦！':'点点桌上的物件，或找韩雪摸鱼。')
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
    note.textContent='选中后可换选，放错了也能再试。'
  }
  function layout(s) {
    mission.textContent='做一页自己的《春日唇色》'
    const options=['主色','版式','贴纸']
    styles.forEach((list,i)=>action('style:'+i,options[i]+' · '+list[s.design[i]]))
    action('desk','回工位')
    action('next','交稿  ✓','major wide')
    note.textContent='选喜欢的搭配就好。下班后仍能翻看本局样刊。'
  }
  function render(s) {
    counter(s)
    canvas.setAttribute('aria-label',s.desk?'韩雪的工位，可点选物品':tasks[s.step])
    if(s.desk)office(s)
    else if(s.step===3)layout(s)
    else pair(s)
  }
  function report(s) {
    const [title,words]=endings[s.ending]
    stats.textContent='18:00  /  工作日报  ·  '+stats.textContent
    mission.textContent=title
    cue.textContent=words
    const result=element('div',desk,'editor-report wide')
    result.textContent='交稿 1 篇　整理 '+s.sorted.length+' 件　试色 '+s.tested.length+' 款\n零食 '+s.snacks.length+' 份　摸鱼 '+s.rests+' 次'
    desk.insertBefore(result,desk.firstChild)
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
