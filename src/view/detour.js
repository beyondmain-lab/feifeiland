'use strict'
function createDetourView({film,canvas,stats,mission,desk,cue,note,element,state,store,toMap}){
  const {chapters,tokens,step,ready,earn,finish}=DetourRules
  const {deal,hint,adjacent,swap,size}=HeartRules
  const panel=desk.parentNode,screen=panel.parentNode
  let sheet,run,board,drag,puzzle,timer,frame
  function release(){drag=null}
  function stop(){
    release()
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    if(puzzle){puzzle.remove();puzzle=null}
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
    if(run.seen>state.detour.seen || run.points>state.detour.points){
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
    if(ready(run))return story(run.seen,false)
    grid()
  }
  function story(i,review){
    IslandSound.fx(review?'page':'stamp')
    const c=chapters[i]
    reset(heading(i),c.title,c.before,'一页手账 · '+(i+1)+' / '+chapters.length)
    film.dataset.season=c.season
    film.classList.add('detour-story')
    canvas.setAttribute('aria-label',c.where+' · '+c.title)
    paint(i,0)
    const act=button(c.action,()=>{
      if(!review)save(finish(run))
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
        const next=button(review || last?'看手账':ready(run)?'继续故事':'继续三消',review?album:resume,'major')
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
      film.classList.add('closing-frame')
      button('从春天重玩',()=>{run=DetourRules.read();board=deal();grid()},'result-retry')
      button('回到地图',toMap,'result-map')
    }else button(ready(run)?'继续看故事':'继续三消',resume,'major wide')
  }
  function grid(){
    const i=run.seen,c=chapters[i]
    reset(heading(i),c.title,'滑动或依次点相邻两格，横竖连成三个。','每消一格积一分，主题棋子双倍。连消多出的分数带去下一幕。')
    film.dataset.season=c.season
    film.classList.add('heart-match')
    canvas.setAttribute('aria-label',c.where+' · '+c.title)
    paint(i,0)
    puzzle=element('div',screen,'heart-puzzle')
    const label=element('div',puzzle,'detour-target')
    const bonus=element('canvas',label,'heart-icon')
    bonus.width=bonus.height=27
    DetourArt.icon(bonus.getContext('2d'),c.bonus)
    element('span',label,'',tokens[c.bonus]+' ×2')
    const total=element('strong',label,'')
    const meter=element('progress',puzzle,'heart-meter')
    meter.max=step;meter.setAttribute('aria-label','本幕积分')
    function progress(){
      meter.value=Math.min(step,run.points-i*step)
      total.textContent=meter.value+' / '+step
    }
    progress()
    const tiles=element('div',puzzle,'heart-board')
    const cells=[]
    let selected=-1,busy=false
    function draw(values,hit=[]){
      cells.forEach((cell,j)=>{
        const k=values[j]
        cell.className=hit.includes(j)?'pop':''
        cell.setAttribute('aria-pressed',String(j===selected))
        if(cell.dataset.kind===String(k))return
        cell.dataset.kind=k
        cell.setAttribute('aria-label',(Math.floor(j/size)+1)+'行'+(j%size+1)+'列 '+tokens[k])
        const g=cell.firstChild.getContext('2d')
        g.clearRect(0,0,27,27)
        DetourArt.icon(g,k)
      })
    }
    function choose(j){
      if(busy)return
      const a=selected
      selected=-1
      if(!adjacent(a,j)){
        selected=j===a?-1:j
        IslandSound.fx('pop')
        draw(board)
        cue.textContent=selected<0?'已取消选择。':'选中了'+tokens[board[j]]+'，再选相邻的一格。'
        return
      }
      const move=swap(board,a,j,tokens.map(()=>0))
      if(!move){
        IslandSound.fx('miss')
        draw(board)
        cue.textContent='还连不成三个，换一对试试。'
        return
      }
      busy=true
      const before=run.points
      save(earn(run,move.rounds))
      board=move.board
      progress()
      cue.textContent=(move.rounds.length>1?move.rounds.length+' 连消 · ':'')+'本次 +'+(run.points-before)+(move.redeal?'，已自动换盘。':' 分')
      function settle(j){
        const round=move.rounds[j]
        if(round)IslandSound.fx('match',j)
        if(!state.still && round){
          draw(round.board,round.hit)
          timer=setTimeout(()=>settle(j+1),200)
        }else if(ready(run))resume()
        else{draw(board);busy=false}
      }
      settle(0)
    }
    for(let j=0;j<board.length;j++){
      const cell=element('button',tiles,'')
      const image=element('canvas',cell,'heart-icon')
      image.width=image.height=27
      image.setAttribute('aria-hidden','true')
      cells.push(cell)
      cell.addEventListener('click',e=>{if(e.detail===0)choose(j)})
      cell.addEventListener('pointerdown',e=>{
        if(busy || !e.isPrimary || e.button!==0)return
        e.preventDefault()
        cell.setPointerCapture(e.pointerId)
        drag={id:e.pointerId,x:e.clientX,y:e.clientY}
      })
      cell.addEventListener('pointerup',e=>{
        if(!drag || drag.id!==e.pointerId)return
        const d=IslandViewport.delta(e.clientX-drag.x,e.clientY-drag.y,IslandViewport.current.turned)
        release()
        if(Math.max(Math.abs(d.x),Math.abs(d.y))<12)return choose(j)
        const b=j+(Math.abs(d.x)>Math.abs(d.y)?Math.sign(d.x):size*Math.sign(d.y))
        if(adjacent(j,b)){selected=j;choose(b)}
      })
      for(const name of ['pointercancel','lostpointercapture'])
        cell.addEventListener(name,e=>{if(drag && e.pointerId===drag.id)release()})
    }
    tiles.addEventListener('contextmenu',e=>e.preventDefault())
    draw(board)
    button('提示',()=>{
      if(busy)return
      selected=-1
      draw(board)
      for(const j of hint(board))cells[j].classList.add('suggest')
      cue.textContent='交换两个金框中的棋子。'
    })
    button('手账 '+state.detour.seen+'/'+chapters.length,()=>{if(!busy)album()})
  }
  function show(people){
    sheet=people
    run=state.detour
    board=deal()
    resume()
  }
  return {show,stop,release}
}
