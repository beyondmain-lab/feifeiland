'use strict'
function createNeonView({film,canvas,objects,stats,mission,desk,cue,note,element,paint,state,render,store,count,toMap}){
  const R=NeonRules
  const sounds={jazz:'./assets/neon/jazz.wav',shutter:'./assets/neon/shutter.wav',pearls:'./assets/neon/pearls.wav',cloth:'./assets/curtain/cloth.wav'}
  const tracks={}
  const loadTrack=IslandSound.library('neon',tracks,sounds,'jazz')
  const swatches={0:['#a9233f','#19614f','#ddf0f0','#edba67','#80a6df','#8ab2ab'],
    3:['#c32438','#aa5f68','#dc552c','#da2d68','#f39dc7','#da8b82']}
  let active=null,timer=0,frame=0
  function pause(){Object.keys(tracks).forEach(k=>tracks[k].pause())}
  function play(key){
    if(!active || document.hidden || typeof Audio==='undefined')return
    if(!IslandSound.level(key==='jazz'?'music':'fx'))return
    try{
      const a=loadTrack(key)
      if(key==='jazz'){
        if(!a.paused)return
        IslandSound.volume(a,'music',.36);a.loop=true
      }else{a.currentTime=0;IslandSound.volume(a,'fx',.57)}
      const pending=a.play()
      if(pending)pending.catch(()=>{})
    }catch(error){/* 无音频的宿主仍支持试穿和收藏。 */}
  }
  function cancel(){clearTimeout(timer);cancelAnimationFrame(frame)}
  function stop(){cancel();active=null;pause();film.classList.remove('neon-themes')}
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pause()
    else if(active && tracks.jazz)play('jazz')
  })
  function animate(action){
    cancel()
    const s=active
    if(!s||state.still)return
    if(!action){
      if(s.mode==='dress')timer=setTimeout(()=>animate('blink'),3400)
      return
    }
    const start=performance.now()
    const duration={turn:1180,ear:850,bag:810,fan:1500,blink:140,flash:300}[action]
    function tick(now){
      if(!film.open||active!==s)return
      const t=Math.max(0,(now-start)/duration)
      if(t>=1){paint(s);animate();return}
      paint(s,{action,t,blink:action==='blink',flash:action==='flash' && t<.28})
      frame=requestAnimationFrame(tick)
    }
    tick(start)
  }
  function button(parent,label,key,cls='',selected){
    const b=element('button',parent,cls,label)
    b.dataset.neon=key
    if(selected!==undefined)b.setAttribute('aria-pressed',String(selected))
    b.addEventListener('click',()=>press(key))
    return b
  }
  function exportImage(){
    const s=active
    try{
      const out=document.createElement('canvas')
      out.width=1536;out.height=864
      drawNeon(out,s)
      const url=out.toDataURL('image/png')
      if(url.length<50)throw Error('PNG')
      const img=element('img',objects,'neon-export')
      img.alt='肖宝丽 · 海报原图';img.src=url
      const trigger=desk.querySelector('[data-neon="export"]')
      const link=element('a',trigger.parentNode,trigger.classList.contains('wide')?'neon-file wide':'neon-file','下载 PNG')
      const filename=['肖宝丽',s.mode==='bonus'?'自有光芒':R.formats[R.current(s).format],Date.now()].join('-')
      link.href=url;link.download=[filename,'png'].join('.')
      cue.textContent='可长按图片或点下载。若容器限制保存，仍可在衣橱相册回看。'
      trigger.parentNode.replaceChild(link,trigger)
      link.focus()
    }catch(error){cue.textContent='这里无法导出图片，已收藏的海报仍可回看。'}
  }
  function press(key){
    const s=active
    if(!s)return
    const [a,n]=key.split(':'),i=Number(n)
    if(a==='mute'){
      IslandSound.toggle()
      if(IslandSound.muted)pause();else play('jazz')
      note.querySelector('[data-neon="mute"]').textContent=IslandSound.muted?'开声音':'静音'
      return
    }
    play('jazz')
    if(a==='export'){exportImage();return}
    if(a==='move'){
      if(n==='flash')play('shutter')
      if(n==='ear')play('pearls')
      animate(n);return
    }
    const old=s.mode,tab=s.tab
    const wasHidden=R.hidden(s.book)
    const newLook=a==='save' && s.theme>=0 && !s.book.looks[s.theme]
    const write=R.act(s,s.book,key)
    if(s.mode==='dress' && s.look.wear[5]===0)IslandAlbum.remember('neon')
    s.justSaved=a==='save' && write && R.cleared(s.book)
    s.firstPrint=s.justSaved && !state.films.includes('neon')
    if(write){
      if(R.cleared(s.book) && !state.films.includes('neon')){
        state.films.push('neon');count()
        IslandSound.fx('stamp')
        s.tip+=' · 胶片 '+ReelRules.filmNumber('neon')+' 和自由搭配已解锁'
      }
      if(!wasHidden && R.hidden(s.book))s.tip+=' · 「自有光芒」已开放'
      s.badge=!!s.book.looks[4];store()
      if(newLook)collectionNotice('衣橱相册',R.themes[s.theme],null,{book:'霓虹衣橱',filmId:s.firstPrint?'neon':null})
      else if(s.firstPrint)filmNotice('neon')
    }
    let motion=''
    if(a==='pick'){
      play(tab===2?'pearls':'cloth')
      if(tab===2 && (i===2||i===5))motion='ear'
      if(tab===4 && i===2)motion='bag'
      if(tab===4 && i===1 && s.book.looks[2])motion='fan'
    }
    if(a==='shoot' && s.mode==='edit'){play('shutter');motion='flash'}
    if(a==='save' && write)play('pearls')
    if(s.mode!==old || a==='tab' || a==='shoot'){
      film.scrollTop=0
      document.getElementById('reel-desk').scrollTop=0
    }
    render()
    // 小屏的衣橱与外层剧场独立滚动。让拍照反馈留在眼前，选项从头展示。
    if(s.suggested){
      film.scrollTop=film.scrollHeight
      document.getElementById('reel-desk').scrollTop=0
    }
    if(motion)animate(motion)
    const focusKey=a==='remove' && s.confirm?'page:'+s.index:key
    const focus=film.querySelector('[data-neon="'+focusKey+'"]')
    if(focus && !focus.disabled)focus.focus({preventScroll:true})
  }
  function group(list,key,current,cls){
    const box=element('div',desk,'neon-grid wide '+cls)
    list.forEach((name,i)=>button(box,name,key+':'+i,'',i===current))
    return box
  }
  function wardrobe(s){
    desk.classList.add('neon-wardrobe')
    const book=s.book,free=s.theme<0,look=s.look
    const need=R.checklist(s)
    const marks=need.filter(t=>t.ok).length
    stats.textContent=free?'自由搭配  /  '+R.times[look.time]:'本期主题   '+marks+' / '+need.length
    mission.textContent=free?'我的霓虹衣橱':R.themes[s.theme]
    const tabs=group(R.names,'tab',s.tab,'tabs')
    Array.from(tabs.children).forEach((b,i)=>{
      const tasks=need.filter(t=>t.tab===i)
      if(!tasks.length)return
      const matched=tasks.every(t=>t.ok)
      b.classList.add(matched?'tailored':'requested')
      b.setAttribute('aria-label',R.names[i]+(matched?'，已搭配':'，主题需要'))
    })
    const hand=s.tab===4
    if(hand){
      look.hands.forEach((k,i)=>button(desk,(i?'画面右':'画面左')+' · '+R.options[4][k],'side:'+i,'',i===s.side))
    }
    R.options[s.tab].forEach((name,i)=>{
      const discovered=s.tab===2 && book.seen.includes(i)
      const b=button(desk,(discovered?'✓ ':'')+name,'pick:'+i,'neon-item',i===(hand?look.hands[s.side]:look.wear[s.tab]))
      if(s.suggested && s.suggested.includes(i)){
        b.classList.add('neon-suggested')
        b.setAttribute('aria-label',name+'，推荐搭配')
      }
      if(swatches[s.tab]){
        const dot=element('span',b,'neon-dot');dot.style.background=swatches[s.tab][i]
        b.insertBefore(dot,b.firstChild)
      }
    })
    const row=element('div',desk,'neon-moves wide')
    button(row,'转身','move:turn')
    if(look.wear[2]===2 || look.wear[2]===5)button(row,'理耳坠','move:ear')
    if(look.hands.includes(2))button(row,'提包','move:bag')
    if(look.hands.includes(1) && book.looks[2])button(row,'扇风','move:fan')
    if(look.hands.includes(4)){
      const left=look.hands[0]===4
      const cam=button(objects,'','move:flash','neon-camera')
      cam.setAttribute('aria-label','按下手中的相机')
      cam.style.left=(96+(left?-neonGrip.x:neonGrip.x))*100/192+'%'
      cam.style.top=neonGrip.y*100/108+'%'
      button(row,'闪光','move:flash')
    }
    if(free)button(row,'换时辰','time')
    if(free && R.hidden(book) && !book.looks[4])button(desk,'隐藏主题 · 自有光芒','theme:4','wide major')
    cue.textContent=s.tip || (free?'自由选衣，也可以试试不同的光线。':marks===need.length?'造型就绪，拍一张吧。':'')
    if(!free){
      const hints=element('details',cue,'neon-hints')
      const view=IslandViewport.current
      hints.open=s.hintsOpen===undefined ? view.landscape && !view.compact : s.hintsOpen
      hints.addEventListener('toggle',()=>{if(hints.isConnected)s.hintsOpen=hints.open})
      element('summary',hints,'','搭配提示 · 点选切换分类')
      const list=element('div',hints,'neon-tasks')
      need.forEach(t=>button(list,(t.ok?'✓ ':'')+t.label,'tab:'+t.tab,t.ok?'matched':''))
    }
    button(note,'主题','themes')
    button(note,'相册 '+book.photos.length,'album').disabled=!book.photos.length
    if(s.suggested)element('span',note,'neon-reminder',s.tip).setAttribute('aria-hidden','true')
    button(note,'拍照','shoot','neon-primary').classList.toggle('neon-ready',!free && marks===need.length)
  }
  function themes(s){
    const b=s.book
    stats.textContent='衣橱手册  ·  首饰 '+b.seen.length+' / 5'
    mission.textContent='选择本期主题'
    R.themes.forEach((name,i)=>{
      const locked=i===4&&!R.hidden(b)
      const el=button(desk,(b.looks[i]?'✓  ':locked?'未解锁  ':'')+name,'theme:'+i,'wide neon-theme')
      element('small',el,'',R.rewards[i])
      el.disabled=locked
    })
    button(desk,'自由搭配','theme:-1','wide major').disabled=!R.cleared(b)
    if(b.looks[4])button(note,'珍藏 · 自有光芒','bonus')
    const missing=R.options[2].filter((_,i)=>i>0&&!b.seen.includes(i))
    cue.textContent=R.hidden(b)?'五个主题都已开放。点已完成主题可再穿上收藏的造型。':
      '完成前四个主题开启自由搭配。再试戴全部首饰，解锁「自有光芒」。'+(missing.length?'还差'+missing.join('、')+'。':'首饰已集齐。')
    button(note,'返回衣橱','dress','neon-primary')
  }
  function edit(s){
    stats.textContent='暗房  /  海报预览'
    mission.textContent='给照片选个版式'
    group(R.formats,'format',s.format,'formats')
    element('strong',desk,'wide','题字')
    group(R.captions,'caption',s.caption,'titles')
    element('strong',desk,'wide','海报边框')
    const strip=element('div',desk,'neon-moves wide')
    R.frames.forEach((name,i)=>{
      if(s.book.looks[i]||s.theme===i)button(strip,name,'frame:'+i,'',s.frame===i)
    })
    cue.textContent=s.tip||'保存到相册后，这套造型就收好了。'
    button(note,'重拍','dress')
    if(s.book.photos.length>=R.limit)button(note,'管理相册','album')
    button(note,'保存到相册','save','neon-primary')
  }
  function album(s){
    const book=s.book,p=book.photos[s.index]
    desk.classList.add('neon-album')
    stats.textContent='衣橱相册   '+(s.index+1)+' / '+book.photos.length
    mission.textContent=p.theme<0?'自由写真':R.themes[p.theme]
    button(desk,'‹ 上一张','page:'+(s.index-1)).disabled=s.index===0
    button(desk,'下一张 ›','page:'+(s.index+1)).disabled=s.index===book.photos.length-1
    const tools=element('div',desk,'neon-tools wide')
    if(R.cleared(book))button(tools,'穿上这套','wear')
    if(book.looks[4])button(tools,'查看隐藏海报','bonus')
    button(tools,'导出图片','export')
    const actions=element('div',desk,'neon-actions wide')
    if(s.confirm){
      // 连点原位置或继续按回车只会取消，确认移到另一侧。
      button(actions,'取消移除','page:'+s.index)
      button(actions,'确认移除这张海报','remove')
    }else{
      button(actions,'移除这张','remove')
      const next=book.looks.findIndex((o,i)=>!o&&(i<4||R.hidden(book)))
      if(next>=0)button(actions,'下一主题 · '+R.themes[next],'theme:'+next,'major')
      else if(!R.hidden(book))button(actions,'试戴剩余首饰','theme:-1','major')
      else button(actions,'自由搭配','theme:-1','major')
    }
    cue.textContent=s.confirm?'移除后无法恢复这张海报。':
      (s.tip||R.formats[p.format]+' · '+R.frames[p.frame]+'边框')+
      (document.getElementById('storage-message').hidden?'':'。当前环境只在本次打开期间保留。')
    button(note,'主题','themes')
    if(R.cleared(book) && !s.confirm)element('button',note,'result-map','回到地图').addEventListener('click',toMap)
    button(note,'回衣橱','dress','neon-primary')
  }
  function bonus(s){
    stats.textContent='珍藏特刊  /  09'
    mission.textContent='自有光芒'
    cue.textContent='专属头像框已佩戴。随时可以从主题页重看这张海报。'
    button(desk,'导出图片','export','wide major')
    if(s.book.photos.length)button(desk,'衣橱相册','album','wide')
    button(note,'主题','themes')
    button(note,'回衣橱','dress','neon-primary')
  }
  function show(s){
    film.classList.toggle('neon-themes',s.mode==='themes' && !s.justSaved)
    if(s.mode==='dress' && s.look.wear[5]===0)IslandAlbum.remember('neon')
    active=s;cancel()
    document.getElementById('replay').hidden=true
    note.textContent=''
    button(note,IslandSound.muted?'开声音':'静音','mute')
    const draw={dress:wardrobe,edit,album,themes,bonus}
    if(s.justSaved){
      showClosing(film,s.firstPrint)
      stats.textContent=R.formats[R.current(s).format]
      mission.textContent='这张海报，留作纪念'
      cue.textContent=s.tip
      element('button',desk,'wide','打开衣橱相册 · '+s.book.photos.length+' 张').addEventListener('click',()=>{
        s.justSaved=false
        film.scrollTop=desk.parentNode.scrollTop=0
        render()
      })
      button(desk,'再搭一套','theme:-1','result-retry')
      element('button',desk,'result-map','回到地图').addEventListener('click',toMap)
    }else draw[s.mode](s)
    const look=R.current(s).look
    canvas.setAttribute('aria-label','肖宝丽 · '+look.wear.map((v,i)=>i===4?look.hands.map(k=>R.options[4][k]).join('、'):R.options[i][v]).join(' · '))
    animate()
  }
  function back(){
    if(!active || active.mode==='dress' || active.justSaved)return false
    press(active.confirm?'page:'+active.index:'dress')
    return true
  }
  return {show,stop,back}
}
