'use strict'
// 用安全区内的逻辑尺寸。优先保留五个 44px 触点，再给手账插图分配高度。
function detourFit({width,height,landscape,compact}){
  if(landscape && !compact)return null
  const aside=!landscape && height<=640
  // 横屏宿主上下占位较大时，把标题移到左栏，右栏不必缩小棋格。
  const split=landscape && height<325 && width>=560
  const budget=landscape?height-(split?36:80):aside?height-288:height-254
  const maxBoard=landscape?Math.min(364,width-238):Math.min(364,width-16)
  // 边框与内边距各侧共 6px，四道棋缝各 3px。棋格取整以保持像素对齐。
  const desired=landscape || aside?budget:budget*.74
  const cell=Math.max(44,Math.floor((Math.min(maxBoard,desired)-24)/5))
  const board=cell*5+24
  const artHeight=landscape?Math.max(74,height-230):aside?82:Math.max(72,budget-board)
  const art=Math.floor((artHeight-20)*16/9)+12
  return {board,art,aside,split}
}
if(typeof module!=='undefined')module.exports={detourFit}

function createDetourView({film,canvas,stats,mission,desk,cue,note,element,state,store,toMap}){
  const {chapters,tokens,ready,earn,finish}=DetourRules
  const {deal}=HeartRules
  const panel=desk.parentNode,screen=panel.parentNode
  let sheet,run,board,puzzle,frame,fresh
  function layout(){
    const fit=puzzle && detourFit(IslandViewport.current)
    film.classList.toggle('detour-fit',!!fit)
    film.classList.toggle('detour-aside-art',!!fit && fit.aside)
    film.classList.toggle('detour-split',!!fit && fit.split)
    if(fit){
      film.style.setProperty('--board-size',fit.board+'px')
      film.style.setProperty('--art-size',fit.art+'px')
    }else{
      film.style.removeProperty('--board-size')
      film.style.removeProperty('--art-size')
    }
  }
  window.addEventListener('islandlayout',()=>{if(puzzle)layout()})
  function release(){if(puzzle)puzzle.release()}
  function stop(){
    release()
    cancelAnimationFrame(frame)
    if(puzzle){puzzle.stop();puzzle=null;layout()}
    film.classList.remove('heart-match','heart-play','detour-story','detour-index','closing-frame')
    delete film.dataset.season
  }
  function reset(heading,title,body,help){
    stop()
    film.classList.add('heart-play')
    film.scrollTop=screen.scrollTop=panel.scrollTop=0
    stats.textContent=heading
    mission.textContent=title
    desk.className='detour-actions'
    desk.textContent=''
    cue.textContent=body
    note.textContent=document.getElementById('storage-message').hidden?help:'存储不可用，手账仅在本次打开时保留。'
  }
  function button(label,fn,cls=''){
    const b=element('button',desk,cls,label)
    b.addEventListener('click',fn)
    return b
  }
  function save(next){
    run=next
    if(state.detour.seen<chapters.length){
      fresh=run.seen===chapters.length
      if(run.seen>state.detour.seen)collectionNotice('番外手账',chapters[run.seen-1].title)
      state.detour=run
      store()
    }
  }
  function paint(i,t){
    DetourArt.draw(canvas,sheet,i,t)
  }
  function heading(i){
    const c=chapters[i]
    return '0'+(i+1)+'  /  '+c.season+' · '+c.where
  }
  function resume(){
    if(run.seen===chapters.length)return album()
    grid()
  }
  function story(i,review){
    if(i===1)IslandAlbum.remember('detour')
    IslandSound.fx(review?'page':'stamp')
    const c=chapters[i]
    reset(heading(i),c.title,c.before,'一页手账 · '+(i+1)+' / '+chapters.length)
    film.dataset.season=c.season
    film.classList.add('detour-story')
    canvas.setAttribute('aria-label',c.where+' · '+c.title)
    paint(i,0)
    const act=button(c.action,()=>{
      if(!review){save(finish(run));board=deal()}
      act.disabled=true
      const duration=i===7?2300:1300
      const start=performance.now()
      function animate(now){
        const p=state.still?1:Math.max(0,Math.min(1,(now-start)/duration))
        paint(i,p)
        if(p<1){frame=requestAnimationFrame(animate);return}
        canvas.setAttribute('aria-label',c.detail)
        cue.textContent=c.after
        element('span',cue,'detour-aside',c.detail)
        desk.textContent=''
        const last=run.seen===chapters.length
        const again=button('再看一次',()=>story(i,true))
        const next=button(review || last?'看手账':'下一关 · '+chapters[run.seen].title,review?album:resume,'major')
        next.focus({preventScroll:true})
        if(!review && !last)again.textContent='重温这一幕'
      }
      animate(start)
    },'major wide')
    act.focus({preventScroll:true})
    if(review)button('回手账',album,'wide')
  }
  function album(){
    const n=state.detour.seen,complete=run.seen===chapters.length
    reset('陆筱杉 × 黎雯  /  已读 '+n+' 幕','她们的四季手账',
      complete?'从前要多坐三站，现在一起回家。':'翻开读过的一页，或继续沿着这条路走。',
      '手账按本机进度保存。重玩保留已读故事。')
    paint(n?n-1:0,n?1:0)
    film.classList.add('detour-index')
    canvas.setAttribute('aria-label','四季手账 · '+(n?chapters[n-1].detail:chapters[0].where))
    const pages=element('div',desk,'detour-pages wide')
    chapters.forEach((c,i)=>{
      const page=element('button',pages,'detour-page',(i+1)+' · '+(i<n?c.title:c.season+' · 待续'))
      page.addEventListener('click',()=>story(i,true))
      page.dataset.season=c.season
      page.disabled=i>=n
    })
    if(complete){
      showClosing(film,fresh)
      fresh=false
      button('从春天重玩',()=>{run=DetourRules.read();board=deal();grid()},'result-retry')
      button('回到地图',toMap,'result-map')
    }else button(ready(run)?'返回已过关页面':'继续本关',resume,'major wide')
  }
  function grid(){
    const i=run.seen,c=chapters[i]
    reset(heading(i),'第 '+(i+1)+' 关 · '+c.title,'',
      '消除计步，连消加分。双目标达标可翻页。')
    film.dataset.season=c.season
    film.classList.add('heart-match')
    canvas.setAttribute('aria-label',c.where+' · '+c.title)
    paint(i,0)
    puzzle=storyBoard({element,button,screen,cue,state,index:i,bonus:c.bonus,tokens,board,run,
      album,albumLabel:'手账 '+state.detour.seen+'/'+chapters.length,
      icon(parent,k){
        const image=element('canvas',parent,'heart-icon')
        image.width=image.height=27
        image.setAttribute('aria-hidden','true')
        DetourArt.icon(image.getContext('2d'),k)
      },
      advance(move){
        board=move.board
        save(earn(run,move.rounds))
        return run
      },
      openStory(){story(i,false)}
    })
    layout()
  }
  function show(people){
    fresh=false
    sheet=people
    run=state.detour
    board=deal()
    resume()
  }
  return {show,stop,release}
}
