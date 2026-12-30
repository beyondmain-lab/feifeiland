'use strict'
function createDetourView({film,canvas,stats,mission,desk,cue,note,element,state,store,toMap}){
  const {chapters,tokens,ready,earn,finish}=DetourRules
  const {deal}=HeartRules
  const panel=desk.parentNode,screen=panel.parentNode
  let sheet,run,board,puzzle,frame,fresh
  function release(){if(puzzle)puzzle.release()}
  function stop(){
    release()
    cancelAnimationFrame(frame)
    if(puzzle){puzzle.stop();puzzle=null}
    film.classList.remove('heart-match','heart-play','detour-story','closing-frame')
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
    canvas.setAttribute('aria-label','四季手账 · '+(n?chapters[n-1].detail:chapters[0].where))
    chapters.forEach((c,i)=>{
      const page=button((i+1)+' · '+(i<n?c.title:c.season+' · 待续'),()=>story(i,true),'detour-page')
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
      '有效交换算一步，连消多得分。步数与积分都达标即可翻开新一页。')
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
