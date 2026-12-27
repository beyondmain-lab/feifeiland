'use strict'
function createHeartView({film,canvas,stats,mission,desk,cue,note,element,state,store,toMap}){
  const {places,dates,goal,size}=HeartRules
  let people,frame,timer,held,drag,last,book,puzzle
  const panel=desk.parentNode
  function release(){
    held=drag=null
    last=0
  }
  function stop(){
    release()
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    if(puzzle){puzzle.remove();puzzle=null}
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
        if(book.scenes<=index){book.scenes=index+1;store()}
        reset()
        film.classList.toggle('closing-frame',final)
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
    let board=HeartRules.deal()
    let counts=book.gifts.slice()
    let selected=-1,busy=false
    function album(){
      reset()
      stats.textContent='陆筱杉 × 黎雯'
      mission.textContent='约会簿 · '+book.gifts.filter(n=>n===goal).length+' / '+dates.length
      cue.textContent='约会簿保留在本机。收齐后也可以重新玩一局。'
      draw(9,.8)
      canvas.setAttribute('aria-label','两个人的约会簿')
      dates.forEach(([name,title],i)=>{
        const b=button(book.gifts[i]===goal?title:name+' '+book.gifts[i]+'/'+goal,
          ()=>memory(i,{label:'回约会簿',run:album}))
        b.disabled=book.gifts[i]<goal
      })
      const done=counts.every(v=>v===goal)
      film.classList.toggle('closing-frame',done)
      button(done?'再约一次':'继续消除',()=>{
        if(done){counts=dates.map(()=>0);board=HeartRules.deal()}
        grid()
      },done?'result-retry':'major').focus({preventScroll:true})
      if(done)button('回到地图',toMap,'result-map')
      footer('重玩不会清空已解锁的约会。')
    }
    function grid(){
      reset()
      selected=-1;busy=false
      stats.textContent='约会簿  /  '+counts.filter(n=>n===goal).length+' 段 · 各集 '+goal+' 个'
      mission.textContent='横竖三消，每种收集 '+goal+' 个'
      canvas.setAttribute('aria-label','陆筱杉与黎雯 · 花店门口')
      draw(5,0)
      footer('可滑动或依次点两格。离开保留收集数量，棋盘重新发牌。')
      film.classList.add('heart-match')
      puzzle=element('div',panel.parentNode,'heart-puzzle')
      const track=element('div',puzzle,'heart-track')
      const tiles=element('div',puzzle,'heart-board')
      const cells=[]
      function progress(){
        track.textContent=''
        dates.forEach(([name],k)=>{
          const cell=element('span',track,counts[k]===goal?'met':'')
          cell.style.setProperty('--gift',100*counts[k]/goal+'%')
          cell.setAttribute('aria-label',name+' '+counts[k]+' / '+goal)
          icon(cell,k);element('b',cell,'',counts[k]===goal?'✓':String(counts[k]))
        })
      }
      function showBoard(values,hit=[]){
        values.forEach((k,i)=>{
          const cell=cells[i]
          cell.textContent=''
          icon(cell,k)
          cell.setAttribute('aria-label',(Math.floor(i/size)+1)+'行'+(i%size+1)+'列 '+dates[k][0])
          cell.className=hit.includes(i)?'pop':''
          cell.setAttribute('aria-pressed',String(i===selected))
        })
      }
      function choose(i){
        if(busy)return
        const a=selected
        selected=-1
        if(!HeartRules.adjacent(a,i)){
          selected=a===i?-1:i
          IslandSound.fx('pop')
          showBoard(board)
          cue.textContent=selected<0?'已取消。':'选好'+dates[board[i]][0]+'，再选相邻的一格。'
          return
        }
        const result=HeartRules.swap(board,a,i,counts)
        if(!result){
          IslandSound.fx('miss')
          showBoard(board)
          cue.textContent='没有连成三个，换一对试试。'
          return
        }
        busy=true
        counts=result.gifts
        board=result.board
        const saved=book.gifts.map((n,k)=>Math.max(n,counts[k]))
        if(saved.some((n,k)=>n>book.gifts[k])){book.gifts=saved;store()}
        progress()
        const rounds=result.rounds
        cue.textContent=(rounds.length>1?rounds.length+' 连消！':'配对成功！')+(result.redeal?'已自动换盘。':'')
        function reveal(){
          if(!result.unlocked.length)return counts.every(n=>n===goal)?album():grid()
          const k=result.unlocked.shift()
          memory(k,{label:result.unlocked.length?'下一段':counts.every(n=>n===goal)?'看约会簿':'继续消除',run:reveal})
        }
        function settle(n){
          if(n<rounds.length)IslandSound.fx('match',n)
          if(!state.still && n<rounds.length){
            showBoard(rounds[n].board,rounds[n].hit)
            timer=setTimeout(()=>settle(n+1),210)
          }else if(result.unlocked.length)reveal()
          else{showBoard(board);busy=false}
        }
        settle(0)
      }
      for(let i=0;i<board.length;i++){
        const cell=element('button',tiles,'')
        cells.push(cell)
        cell.addEventListener('click',e=>{if(e.detail===0)choose(i)})
        cell.addEventListener('pointerdown',e=>{
          if(busy || e.button!==0 || !e.isPrimary)return
          e.preventDefault()
          cell.setPointerCapture(e.pointerId)
          drag={id:e.pointerId,x:e.clientX,y:e.clientY}
        })
        cell.addEventListener('pointerup',e=>{
          if(!drag || e.pointerId!==drag.id)return
          const d=IslandViewport.delta(e.clientX-drag.x,e.clientY-drag.y,IslandViewport.current.turned)
          drag=null
          if(Math.max(Math.abs(d.x),Math.abs(d.y))<12)return choose(i)
          const j=i+(Math.abs(d.x)>Math.abs(d.y)?Math.sign(d.x):Math.sign(d.y)*size)
          if(HeartRules.adjacent(i,j)){selected=i;choose(j)}
        })
        for(const event of ['pointercancel','lostpointercapture'])
          cell.addEventListener(event,e=>{if(drag && e.pointerId===drag.id)drag=null})
      }
      tiles.addEventListener('contextmenu',e=>e.preventDefault())
      button('提示',()=>{
        if(busy)return
        selected=-1
        showBoard(board)
        for(const i of HeartRules.hint(board))cells[i].classList.add('suggest')
        cue.textContent='交换两格金框里的物品。'
      })
      button('约会簿',()=>{if(!busy)album()})
      progress()
      showBoard(board)
      cue.textContent='滑动或点选相邻两格，交换约会小物。'
    }
    if(counts.every(v=>v===goal))album()
    else grid()
  }
  function show(id,sheet){
    book=state.heart
    people=sheet
    if(id==='kiss')kiss(Math.min(book.scenes,places.length-1))
    else date()
  }
  return {show,stop,release}
}
