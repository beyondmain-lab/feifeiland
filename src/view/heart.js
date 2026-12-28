'use strict'
function createHeartView({film,canvas,stats,mission,desk,cue,note,element,state,store,toMap}){
  const {places,dates,goal}=HeartRules
  let people,frame,held,last,book,puzzle
  const panel=desk.parentNode
  function release(){
    held=null
    if(puzzle)puzzle.release()
    last=0
  }
  function stop(){
    release()
    cancelAnimationFrame(frame)
    if(puzzle){puzzle.stop();puzzle=null}
    film.classList.remove('heart-play','heart-match','heart-alert','closing-frame')
  }
  function reset(){
    stop()
    film.classList.add('heart-play')
    film.scrollTop=panel.scrollTop=panel.parentNode.scrollTop=0
    desk.className='heart-actions'
    desk.textContent=cue.textContent=''
  }
  function button(title,run,cls=''){
    const b=element('button',desk,cls,title)
    b.addEventListener('click',run)
    return b
  }
  function footer(text){
    note.textContent=document.getElementById('storage-message').hidden?text:'存储不可用，回忆仅本次打开有效。'
  }
  function draw(scene,near,phase,time){
    HeartArt.draw(canvas,people,scene,near,phase,state.still?0:time)
  }
  function memory(i,next){
    if(i===3)IslandAlbum.remember('date')
    IslandSound.fx('arrive')
    reset()
    const entry=dates[i]
    stats.textContent='约会留影  /  '+entry[0]
    mission.textContent=entry[1]
    cue.textContent=entry[2]
    canvas.setAttribute('aria-label','陆筱杉和黎雯 · '+entry[1])
    footer('已收入约会簿，随时可以回看。')
    const b=button(next.label,next.run,'major wide')
    b.focus({preventScroll:true})
    const begin=performance.now()
    const end=[.6,.9,.78,.94,1][i]
    function play(now){
      const t=state.still?2:Math.max(0,(now-begin)/1000)
      const near=Math.min(1,t*1.35)*end
      draw(i+5,near,'quiet',t)
      if(t<2)frame=requestAnimationFrame(play)
    }
    play(begin)
  }
  function kiss(index){
    if(index===4)IslandAlbum.remember('kiss')
    reset()
    const s=HeartRules.scene(index)
    const [place,warning,visit,flustered,words]=places[index]
    const final=index===places.length-1
    stats.textContent='第 '+(index+1)+' 幕  /  '+place
    mission.textContent=final?'这一圈，只剩我们两个。':'没人在看，长按亲吻'
    footer(final?'在最高处，给彼此一个吻。':'看到预警就松手，等人离开再继续。')
    const meter=element('progress',desk,'wide heart-meter')
    meter.max=1;meter.value=0;meter.setAttribute('aria-label','心动值')
    const b=element('button',desk,'major wide heart-hold','长按亲吻  ·  0%')
    cue.textContent=final?'黎雯：筱杉，往我这边坐一点。':'按住按钮或空格。被撞见只会掉一点心动值。'
    const replay=element('div',desk,'wide heart-recall')
    places.forEach(([name],i)=>{
      const link=element('button',replay,'',name)
      link.disabled=i>book.scenes
      link.setAttribute('aria-current',String(index===i))
      link.addEventListener('click',()=>kiss(i))
    })
    let started=false,pose=''
    function down(key){
      if(held!=null || s.complete)return
      held=key
      if(!started){
        started=true
        frame=requestAnimationFrame(update)
      }
    }
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0 || !e.isPrimary)return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      down(e.pointerId)
    })
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      b.addEventListener(event,e=>{if(held===e.pointerId)held=null})
    b.addEventListener('contextmenu',e=>e.preventDefault())
    b.addEventListener('keydown',e=>{
      if(e.code!=='Space' && e.code!=='Enter')return
      e.preventDefault()
      if(!e.repeat)down(e.code)
    })
    b.addEventListener('keyup',e=>{if(held===e.code)held=null})
    b.addEventListener('blur',()=>{if(typeof held==='string')release()})
    b.focus({preventScroll:true})
    canvas.setAttribute('aria-label','陆筱杉和黎雯 · '+place)
    draw(index,0)
    function update(now){
      if(!film.open)return
      const phase=s.phase
      if(!document.hidden)HeartRules.tick(s,held!=null,last?(now-last)/1000:0)
      if(phase!==s.phase && s.phase==='warning')IslandSound.fx('warning')
      if(held!=null && s.phase==='quiet' && !s.caught)IslandSound.fx('heart')
      last=now
      const near=state.still?Number(s.near===1):s.near
      const current=s.phase+'-'+Math.round(near*13)+'-'+(near===1 && !state.still?Math.round(now/80):'')
      if(current!==pose){draw(index,near,s.phase,now/1000);pose=current}
      if(s.complete){
        IslandSound.fx('stamp')
        const fresh=book.scenes<=index
        if(fresh){book.scenes=index+1;store()}
        reset()
        if(final){
          showClosing(film,fresh)
          stats.textContent=place+' · '+book.scenes+' / '+places.length
          button('从第一幕重温',()=>kiss(0),'wide')
        }
        mission.textContent=final?'今晚不用说晚安':'心动留影 · '+place
        cue.textContent=words
        canvas.setAttribute('aria-label',place+' · 两人相吻')
        footer('心动留影 '+book.scenes+' / '+places.length+' · 已保留解锁进度')
        button(final?'回到地图':'去'+places[index+1][0],final?toMap:()=>kiss(index+1),final?'result-map':'major').focus({preventScroll:true})
        button('再来一次',()=>kiss(index),'result-retry')
        return
      }
      const safe=s.phase==='quiet', alert=s.phase==='warning'
      const title=safe?(final?'这一圈，只剩我们两个。':'没人在看，长按亲吻'):alert?warning+'，松手！':visit+'，等一下'
      const line=s.caught?(safe?'松手后再试一次。':flustered):
        alert?'快松手，这时心动值暂停增长。':!safe?'先装作若无其事。':
        final?'黎雯：换我来亲你。':'陆筱杉：再靠近一点。'
      if(mission.textContent!==title)mission.textContent=title
      if(cue.textContent!==line)cue.textContent=line
      const label=(safe && !s.caught?'长按亲吻':'松手等待')+'  ·  '+Math.floor(s.charge*100)+'%'
      if(b.textContent!==label)b.textContent=label
      meter.value=s.charge
      b.classList.toggle('danger',!safe || s.caught)
      film.classList.toggle('heart-alert',!safe || s.caught)
      frame=requestAnimationFrame(update)
    }
  }

  function icon(parent,k){
    const image=element('canvas',parent,'heart-icon')
    image.width=33;image.height=30
    image.setAttribute('aria-hidden','true')
    HeartArt.token(image.getContext('2d'),k,0,0,3)
  }
  function date(){
    let board=HeartRules.deal(), replay=false, fresh=false
    let run=book
    function save(next){
      run=next
      if(!replay){
        if(book.gifts.some(n=>n<goal) && run.gifts.every(n=>n===goal))fresh=true
        Object.assign(book,run)
        store()
      }
    }
    function album(){
      reset()
      stats.textContent='陆筱杉 × 黎雯'
      mission.textContent='约会簿 · '+book.gifts.filter(n=>n===goal).length+' / '+dates.length
      cue.textContent='约会簿保留在本机，随时可以翻看。'
      draw(9,.8)
      canvas.setAttribute('aria-label','两个人的约会簿')
      dates.forEach(([name,title],i)=>{
        const b=button(book.gifts[i]===goal?title:'第 '+(i+1)+' 关 · '+name,
          ()=>memory(i,{label:'回约会簿',run:album}))
        b.disabled=book.gifts[i]<goal
      })
      const done=run.gifts.every(v=>v===goal)
      if(done){
        showClosing(film,fresh)
        fresh=false
      }
      button(done?'再约一次':'继续本关',()=>{
        if(done){replay=true;run=HeartRules.read();board=HeartRules.deal()}
        grid()
      },done?'result-retry':'major').focus({preventScroll:true})
      if(done)button('回到地图',toMap,'result-map')
      footer('重玩不会清空已解锁的约会。')
    }
    function grid(){
      const level=run.level || HeartRules.nextDate(run.gifts)
      if(!level)return album()
      const i=level.index
      reset()
      stats.textContent='约会簿 · 已收录 '+run.gifts.filter(n=>n===goal).length+' / '+dates.length
      mission.textContent='第 '+(i+1)+' 关 · '+dates[i][1]
      canvas.setAttribute('aria-label','陆筱杉与黎雯 · '+dates[i][1])
      draw(i+5,0)
      footer('有效交换算一步，连消多得分。步数与积分都达标就能赴约。')
      film.classList.add('heart-match')
      puzzle=storyBoard({element,button,screen:panel.parentNode,cue,state,index:i,bonus:i,
        tokens:dates.map(d=>d[0]),icon,board,run:level,album,albumLabel:'约会簿',
        advance(move){
          board=move.board
          save(HeartRules.dateMove(run,move.rounds))
          return run.level
        },
        openStory(){
          save(Object.assign({},run,{level:null}))
          const next=HeartRules.nextDate(run.gifts)
          memory(i,{label:next?'下一关 · '+dates[next.index][1]:'看约会簿',run:()=>{
            if(!next)return album()
            board=HeartRules.deal()
            grid()
          }})
        }
      })
    }
    grid()
  }
  function show(id,sheet){
    book=state.heart
    people=sheet
    if(id==='kiss')kiss(Math.min(book.scenes,places.length-1))
    else date()
  }
  return {show,stop,release}
}

// 两卷手账共用五色棋盘。进度按有效交换保存，连消结束才开放剧情入口。
function storyBoard({element,button,screen,cue,state,index,bonus,tokens,icon,board,run,advance,album,albumLabel,openStory}){
  const {size,adjacent,hint,swap,target,cleared}=HeartRules
  const need=target(index)
  cue.textContent='相邻交换连成三个，'+tokens[bonus]+'双倍。步数不限。'
  let busy=false,selected=-1,drag,timer
  function release(){drag=null}
  const root=element('div',screen,'heart-puzzle')
  const track=element('div',root,'match-goals')
  const double=element('span',track,'match-double')
  icon(double,bonus)
  element('b',double,'','×2')
  double.setAttribute('aria-label',tokens[bonus]+'双倍积分')
  function counter(key,unit,label){
    const cell=element('div',track,'match-goal')
    const text=element('b',cell,'')
    const meter=element('progress',cell,'')
    meter.max=need[key]
    meter.setAttribute('aria-label',label)
    return ()=>{
      meter.value=run[key]
      text.textContent=run[key]+'/'+need[key]+unit
      cell.classList.toggle('met',run[key]===need[key])
    }
  }
  const steps=counter('moves','步','有效消除步数'),score=counter('points','分','本关积分')
  const field=element('div',root,'match-field')
  const tiles=element('div',field,'heart-board')
  const cells=[]
  function draw(values,hit=[]){
    cells.forEach((cell,i)=>{
      const k=values[i]
      cell.className=hit.includes(i)?'pop':''
      cell.setAttribute('aria-pressed',String(i===selected))
      if(cell.dataset.kind===String(k))return
      cell.dataset.kind=k
      cell.setAttribute('aria-label',(Math.floor(i/size)+1)+'行'+(i%size+1)+'列 '+tokens[k])
      cell.textContent=''
      icon(cell,k)
    })
  }
  function complete(){
    busy=true
    suggest.hidden=journal.hidden=true
    for(const cell of cells)cell.disabled=true
    cue.textContent='两个目标都完成了，点开这一页吧。'
    const seal=element('div',field,'match-seal')
    const open=element('button',seal,'')
    element('small',open,'','第 '+(index+1)+' 关通过')
    element('strong',open,'','查看剧情 ›')
    open.addEventListener('click',openStory)
    open.focus({preventScroll:true})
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
    const move=swap(board,a,j)
    if(!move){
      IslandSound.fx('miss')
      draw(board)
      cue.textContent='还连不成三个，换一对试试。'
      return
    }
    busy=true
    const before=run.points
    run=advance(move)
    board=move.board
    steps();score()
    const left=need.moves-run.moves
    const gain=cleared(index,run)?'目标完成！':run.points===need.points?'积分已满，还差 '+left+' 步':
      '本次 +'+(run.points-before)+' 分'+(left?'':'，还差 '+(need.points-run.points)+' 分')
    cue.textContent=(move.rounds.length>1?move.rounds.length+' 连消 · ':'')+gain+(move.redeal?'，已自动换盘。':'')
    function settle(n){
      const round=move.rounds[n]
      if(round)IslandSound.fx('match',n)
      if(!state.still && round){
        draw(round.board,round.hit)
        timer=setTimeout(()=>settle(n+1),200)
        return
      }
      draw(board)
      if(cleared(index,run)){
        IslandSound.fx('stamp')
        complete()
      }else busy=false
    }
    settle(0)
  }
  for(let j=0;j<board.length;j++){
    const cell=element('button',tiles,'')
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
  steps();score()
  const suggest=button('提示',()=>{
    if(busy)return
    selected=-1
    draw(board)
    for(const j of hint(board,bonus))cells[j].classList.add('suggest')
    cue.textContent='交换两个金框中的棋子。'
  })
  const journal=button(albumLabel,()=>{if(!busy)album()})
  if(cleared(index,run))complete()
  function stop(){clearTimeout(timer);release();root.remove()}
  return {release,stop}
}
