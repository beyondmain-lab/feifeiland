'use strict'
function createFinaleView({film,canvas,stats,mission,desk,cue,note,element,state,store,toMap,toHome,opening,preview,count}){
  const rules=FinaleRules,total=rules.questions.length
  const screen=desk.parentNode.parentNode
  const scenes=[
    './assets/island/life-dance.png','./assets/island/life-dance.png',
    './assets/island/life-academy.png','./assets/island/life-academy.png',
    './assets/pixel/scenes/forest.png','./assets/pixel/scenes/forest.png',
    './assets/pixel/scenes/studio.png','./assets/pixel/scenes/city.png',
    './assets/island/life-lake.png'
  ]
  let timer,backdrop,print,sky,stopRiver
  function poster(preview,people){
    const rows=finaleRows(IslandAlbum.people)
    drawFinaleCast(preview,people,rows,rows.length,!!state.finale)
  }
  function stop(){
    clearTimeout(timer)
    if(stopRiver){stopRiver();stopRiver=null}
    if(backdrop){backdrop.onload=null;backdrop=null}
    if(print){print.remove();print=null}
    if(sky){sky.remove();sky=null}
    film.classList.remove('finale-lit','finale-dim','finale-gallery','finale-night','closing-frame','finale-river','finale-options')
    screen.removeAttribute('aria-describedby')
  }
  function show(people,fromBook=false){
    let firstLight=false
    let s=fromBook?{phase:fromBook,lit:total}:{phase:'intro',lit:0},starlight=state.finale
    const rows=finaleRows(IslandAlbum.people)
    const years=ReelRules.program.map(({id})=>preview(id))
    function page(phase,extra){
      turn(Object.assign({phase,lit:total},extra))
    }
    function cast(reveal){
      let lit=reveal && !state.still?1:rows.length
      function light(){
        drawFinaleCast(canvas,people,rows,lit,starlight)
        if(lit<rows.length)timer=setTimeout(()=>{lit++;light()},620)
      }
      light()
      canvas.setAttribute('aria-label','十周年全员合影，'+IslandAlbum.people.length+' 位像素小人齐聚星光舞台')
    }
    function scene(path,label,row){
      const image=backdrop=new Image()
      image.onload=()=>{
        if(image!==backdrop || !film.open)return
        const g=resetReelCanvas(canvas)
        g.drawImage(image,0,0,192,108)
        if(row!==undefined){
          g.fillStyle='#16133170';g.fillRect(54,95,50,4)
          g.drawImage(people,0,row*44,33,44,46,21,66,88)
          drawFinaleToken(g,s.lit)
        }
        canvas.setAttribute('aria-label',label)
      }
      image.src=path
    }
    function button(text,run,cls=''){
      const b=element('button',desk,cls,text)
      b.addEventListener('click',()=>{
        if(film.open && b.isConnected)run()
      })
      return b
    }
    function turn(next){
      s=next
      render()
    }
    function select(i){
      const next=rules.answer(s,i)
      if(next===s)return
      if(next.phase==='end'){
        if(!state.finale){
          firstLight=true
          state.finale=true
          count()
          store()
          filmNotice('finale')
        }
        starlight=true
      }
      IslandSound.fx(next.wrong?'tap':next.phase==='end'?'stamp':'arrive')
      if(next.phase==='end')page('meet')
      else turn(next)
    }
    function intermission(){
      const order=[years[0],years[3],years[8]]
      const picked=[]
      const grid=element('div',desk,'wide finale-grid')
      const status=element('span',desk,'wide finale-progress')
      status.setAttribute('aria-live','polite')
      const proceed=button('跳过',()=>turn(rules.next(s.memory)),'wide')
      stats.textContent='第四盏灯 · 相册'
      mission.textContent='按胶片编号从小到大，依次点选三张照片。'
      cast(false)
      function update(){
        const done=picked.length===order.length
        status.textContent=picked.map(i=>order[i].who).join(' → ') || '从胶片 01 的主角开始。'
        if(done){
          proceed.textContent='继续前行'
          proceed.classList.add('major')
          proceed.focus({preventScroll:true})
        }
      }
      for(const i of [1,2,0]){
        const photo=order[i]
        const b=element('button',grid,'')
        IslandAlbum.draw(element('span',b,'portrait'),photo.row,0,1)
        element('strong',b,'',photo.who)
        b.addEventListener('click',pick)
        function pick(){
          if(b.disabled)return
          if(i!==picked.length){
            status.textContent='下一张是'+order[picked.length].edition+'，找找'+order[picked.length].who+'吧。'
            return
          }
          b.disabled=true
          picked.push(i)
          IslandSound.fx('arrive')
          update()
        }
      }
      update()
    }
    function hotspot(label,x,y,press){
      const b=element('button',sky,'')
      b.style.left=x*100/384+'%'
      b.style.top=y*100/216+'%'
      b.setAttribute('aria-label',label)
      b.addEventListener('click',press)
      return b
    }
    const actors=IslandAlbum.people.slice().sort((a,b)=>a.row-b.row)
    function river(){
      film.classList.add('finale-river')
      const replay=film.querySelector('#replay'),foot=replay.parentNode
      film.querySelector('#reel-sound').before(replay)
      sky=element('div',canvas.parentNode,'finale-sky')
      const layer=element('canvas',sky,'river-stars')
      layer.setAttribute('aria-hidden','true')
      const lit=new Set(),shows=years.concat(ReelRules.progress.extras.map(id=>preview(id)))
      const all=button('一键点亮',toggle,'major')
      const next=button('跳过星河',()=>turn(rules.next(s.memory)))
      let points=[],selected=-1,progress=null,running=false
      const stars=actors.map(({row})=>{
        const star=element('button',sky,'')
        star.addEventListener('click',()=>{
          if(progress!==null || running)return
          clearTimeout(timer)
          const fresh=!lit.has(row)
          lit.add(row)
          selected=row
          IslandSound.fx(fresh?'arrive':'tap')
          refresh()
          if(fresh && lit.size===actors.length)pauseForCast()
        })
        return star
      })
      function paint(){
        drawFinaleStars(layer,people,points,lit,selected,progress)
      }
      function layout(){
        if(!layer.isConnected)return
        const width=sky.clientWidth,height=sky.clientHeight
        if(!width || !height)return
        if(points.length && width===layer.width && height===layer.height)return paint()
        layer.width=width
        layer.height=height
        points=finaleOrbit(width,height,actors.length)
        points.forEach(({x,y,size},i)=>{
          const style=stars[i].style
          style.left=x+'px';style.top=y+'px'
          style.width=style.height=size+'px'
        })
        paint()
      }
      function refresh(){
        const joined=progress!==null,complete=lit.size===actors.length
        const actor=actors[selected]
        const work=actor && shows.find(item=>item.who.split(' × ').includes(actor.name))
        stats.textContent='全员星河　✦ '+lit.size+' / '+actors.length
        if(joined)mission.textContent='原来，我们已经遇见过这么多不同的你。'
        else if(actor)mission.textContent=actor.name+(work?' · '+work.edition+'《'+work.name+'》':actor.first?' · 菲来岛十周年':' · 十周年合影')
        else mission.textContent=complete?'全员到齐，点小人看看她是谁。':'点亮星光，找找你熟悉的她。'
        cue.textContent=''
        canvas.setAttribute('aria-label',joined?'全员星光汇成十周年数字 10':stats.textContent)
        all.textContent=joined?'再看全员':complete?'汇成「10」':running?'点亮中…':'一键点亮'
        all.disabled=running
        next.textContent=complete?'走向第十盏灯':'跳过星河'
        next.classList.toggle('major',complete)
        all.classList.toggle('major',!complete)
        stars.forEach((b,id)=>{
          b.hidden=joined
          b.disabled=running
          b.setAttribute('aria-pressed',String(lit.has(id)))
          b.setAttribute('aria-label',(lit.has(id)?'查看':'点亮')+actors[id].name)
        })
        // 说明换行会改变星河高度，没有 ResizeObserver 的宿主也按新空间计算触区。
        layout()
      }
      function join(){
        clearTimeout(timer)
        IslandSound.fx('stamp')
        progress=state.still?1:0
        refresh()
        next.focus({preventScroll:true})
        let step=0
        function gather(){
          const t=++step/16
          progress=t*t*(3-2*t)
          paint()
          if(step<16)timer=setTimeout(gather,42)
        }
        if(!state.still)timer=setTimeout(gather,42)
      }
      function pauseForCast(){
        // 让全员同框停留一会儿。继续点人物会取消自动汇聚，随时可以手动接续。
        if(!state.still)timer=setTimeout(join,1500)
      }
      function toggle(){
        clearTimeout(timer)
        selected=-1
        if(progress!==null){
          progress=null
          refresh()
        }else if(lit.size===actors.length)join()
        else{
          const pending=actors.filter(p=>!lit.has(p.row))
          IslandSound.fx('arrive')
          function reveal(){
            pending.splice(0,state.still?pending.length:2).forEach(p=>lit.add(p.row))
            running=pending.length>0
            refresh()
            if(running)timer=setTimeout(reveal,75)
            else pauseForCast()
          }
          reveal()
        }
      }
      refresh()
      window.addEventListener('islandlayout',layout)
      const observer=window.ResizeObserver && new ResizeObserver(layout)
      if(observer)observer.observe(sky)
      stopRiver=()=>{
        window.removeEventListener('islandlayout',layout)
        if(observer)observer.disconnect()
        foot.appendChild(replay)
      }
    }
    function camera(){
      const poses=state.finalePhoto?state.finalePhoto.slice():actors.map(()=>0)
      const names=['正面','轻摆','跳起','右转','左转']
      let counting=false
      sky=element('div',canvas.parentNode,'finale-sky finale-seats')
      stats.textContent='十周年 · 合影台'
      mission.textContent='点点小人，给大家换个姿势。'
      cue.textContent=state.finalePhoto?'拍下后会更新纪念册中的合照。':'拍下后自动收入小岛纪念册。'
      canvas.setAttribute('aria-label','十周年合影台，点角色可切换拍照姿势')
      function paint(){
        drawFinaleCast(canvas,people,rows,rows.length,true,poses)
      }
      rows.forEach((line,j)=>line.forEach((id,i)=>{
        const [x,y]=finaleSeat(j,i,line.length)
        if(actors[id].first)return
        const b=hotspot(actors[id].name+'，切换姿势',x,y-16,()=>{
          const pose=(rules.poses.indexOf(poses[id])+1)%rules.poses.length
          poses[id]=rules.poses[pose]
          mission.textContent=actors[id].name+' · '+names[pose]
          b.setAttribute('aria-label',mission.textContent+'，切换姿势')
          IslandSound.fx('tap')
          paint()
        })
      }))
      paint()
      const shuffle=button('一起摆造型',()=>{
        actors.forEach(({row,first})=>{
          if(!first)poses[row]=rules.poses[(rules.poses.indexOf(poses[row])+1+row%4)%rules.poses.length]
        })
        mission.textContent='看镜头，准备好了吗？'
        paint()
      })
      button('返回谢幕',()=>page('end'))
      const shoot=button('拍张合照',()=>{
        if(counting)return
        counting=true
        shoot.disabled=shuffle.disabled=true
        sky.textContent=''
        const count=element('strong',sky,'finale-countdown')
        count.setAttribute('aria-hidden','true')
        let n=state.still?0:3
        function tick(){
          if(n){
            count.textContent=n
            mission.textContent='看镜头　·　'+n--
            IslandSound.fx('tap')
            timer=setTimeout(tick,700)
            return
          }
          if(!state.finalePhoto)collectionNotice('银幕足迹','十周年全员合照')
          state.finalePhoto=poses
          store()
          IslandSound.fx('stamp')
          page('photo',{fresh:true})
        }
        tick()
      },'major wide')
    }
    function showPrint(out,url,caption,kind){
      canvas.setAttribute('aria-label',caption)
      if(url && url.length>50){
        print=element('img',canvas.parentNode,'finale-print')
        print.src=url;print.alt=caption
        const link=element('a',desk,'wide finale-save','保存'+kind+' · PNG')
        link.href=url;link.download=['菲来岛十周年'+kind,'png'].join('.')
        cue.textContent='也可以长按图片保存。'
      }else{
        resetReelCanvas(canvas).drawImage(out,0,0,192,108)
        cue.textContent='当前容器不支持导出，可在纪念册回看。'
      }
    }
    function photo(){
      stats.textContent='小岛纪念册 · 银幕足迹'
      mission.textContent=s.fresh?'拍好啦！全员合照已收录。':'十年归途 · 全员合照'
      const out=document.createElement('canvas')
      out.width=1536;out.height=864
      drawFinaleCast(out,people,rows,rows.length,true,state.finalePhoto)
      let url
      try{url=out.toDataURL('image/png')}catch(error){/* 离线容器可能限制画布导出 */}
      showPrint(out,url,rules.anniversary.range+' 菲来岛十周年全员合照','全员合照')
      button('重拍',()=>page('camera'))
      button('返回谢幕',()=>page('end'),'major')
      if(fromBook)button('回到地图',toMap,'wide result-map')
    }
    function write(met){
      const saved=state.finaleTicket
      const draft=s.draft || saved || {name:'',message:rules.wish}
      stats.textContent='初遇 · '+rules.meetings[met][0]
      mission.textContent=rules.meetings[met][1]
      function field(label,tag,value,placeholder){
        const wrap=element('label',desk,'wide finale-field',label)
        const input=element(tag,wrap,'')
        input.value=value
        input.placeholder=placeholder
        input.autocomplete='off'
        return input
      }
      const name=field('署名 · 选填，最多 12 字','input',draft.name,'岛上旅人')
      const line=field('写给未来 · 最多 36 字','textarea',draft.message,rules.wish)
      function validate(){
        save.disabled=Array.from(name.value.trim()).length>12 || Array.from(line.value.trim()).length>36
        cue.textContent=save.disabled?'字数稍多，请缩短一点。':'只保存在本机。'+(saved?'重新制作将替换原票根。':'')
      }
      const save=button(saved?'更新纪念票根':'收入小岛纪念册',()=>{
        state.finaleTicket=rules.readTicket({met,name:name.value,message:line.value})
        store()
        if(!saved && state.finaleTicket)collectionNotice('银幕足迹','纪念票根')
        IslandSound.fx('stamp')
        page('ticket')
      },'major wide')
      for(const el of [name,line])el.addEventListener('input',validate)
      validate()
      button('重选初遇',()=>page('meet',{draft:{name:name.value,message:line.value}}))
      button('跳过',()=>page('end'))
    }
    function ticket(){
      const data=state.finaleTicket
      stats.textContent='小岛纪念册 · 银幕足迹'
      mission.textContent=data.name+'，这是你的十周年票根。'
      const out=document.createElement('canvas')
      out.width=1536;out.height=864
      let url
      try{
        drawFinaleTicket(out,people,data)
        url=out.toDataURL('image/png')
      }catch(error){
        // 部分 file 容器不允许导出带本地图片的画布，改用纯绘制的周年数字。
        drawFinaleTicket(out,null,data)
        try{url=out.toDataURL('image/png')}catch(ignored){}
      }
      const caption=rules.anniversary.range+' 十周年纪念票根，初遇 · '+rules.meetings[data.met][0]+'，'+data.message
      showPrint(out,url,caption,'纪念票根')
      button('重新制作',()=>page('meet'))
      button('看谢幕',()=>page('end'),'major')
      if(fromBook)button('回到地图',toMap,'wide result-map')
    }
    function render(){
      opening.hide()
      stop()
      const {phase,lit,wrong}=s
      const gallery=phase==='gallery',ending=phase==='end'
      const q=rules.questions[phase==='memory'?lit-1:lit]
      screen.setAttribute('aria-describedby','reel-stats mission')
      film.classList.toggle('finale-gallery',gallery)
      film.classList.toggle('finale-options',['question','meet','write','ticket','photo'].includes(phase) || ending)
      film.classList.toggle('finale-lit',phase==='memory' || ending)
      film.classList.toggle('finale-dim',!!wrong)
      desk.className=''
      desk.textContent=cue.textContent=''
      drawFinale(canvas,phase==='stars'?null:people,lit,starlight,ending || gallery)
      canvas.setAttribute('aria-label',ending || gallery?'十周年纪念立绘 · 星光菲':'北京记忆长廊，已点亮 '+lit+' 盏灯')
      note.textContent=!document.getElementById('storage-message').hidden?'存储不可用，奖励仅本次有效。':
        state.finale?'已解锁「'+rules.skin+'」与纪念立绘':'长廊灯火  '+lit+' / '+total
      if(phase==='question' || phase==='memory'){
        const lights=element('span',desk,'wide finale-lamps')
        lights.setAttribute('role','img')
        lights.setAttribute('aria-label','记忆长廊已点亮 '+lit+' / '+total)
        rules.questions.forEach((_,i)=>element('i',lights,i<lit?'lit':i===lit && phase==='question'?'here':''))
      }
      if(phase==='intro'){
        cast(!s.dressed)
        stats.textContent='北京 · 记忆长廊'
        mission.textContent=rules.opening
        button('走进回忆',()=>{IslandAlbum.remember('finale');turn(rules.begin())},'major wide')
        if(state.finale){
          button('重温结局',()=>turn({phase:'end',lit:total}))
          button(starlight?'换回原装':'换上星光菲',()=>{
            starlight=!starlight
            s.dressed=true
            render()
          })
          if(state.finaleTicket)button('我的纪念票根',()=>page('ticket'))
        }
      }else if(phase==='question'){
        stats.textContent=(lit+1)+' / '+total+'  ·  '+q.group
        mission.textContent=q.ask
        if(wrong)cue.textContent=rules.retry
        q.options.forEach((option,i)=>{
          const b=button(option,()=>select(i),'wide finale-choice')
          b.setAttribute('data-letter','ABC'[i])
        })
      }else if(phase==='memory'){
        stats.textContent=q.group+'  ·  已点亮 '+lit+' / '+total
        mission.textContent=q.line
        const role=lit===6?'穗禾':lit===7?'陆筱杉':lit===8?'霍染':'王一菲'
        scene(scenes[lit-1],q.group+' · '+role,IslandAlbum.people.find(p=>p.name===role).row)
        const moment=rules.interlude(lit)
        if(moment)button(moment==='album'?'翻开旧相册':'点亮全员星河',()=>turn({phase:moment,lit,memory:s}),'major wide')
        else button('继续前行',()=>turn(rules.next(s)),'major wide')
      }else if(phase==='album'){
        intermission()
      }else if(phase==='stars'){
        river()
      }else if(phase==='camera'){
        camera()
      }else if(phase==='photo'){
        photo()
      }else if(phase==='meet'){
        cast(false)
        stats.textContent='十盏灯已点亮 · 这一题没有标准答案'
        mission.textContent='你是从什么时候认识我的？'
        rules.meetingChoices.forEach(met=>button(rules.meetings[met][0],()=>page('write',{met,draft:s.draft})))
        button('直接看谢幕',()=>page('end'),'wide')
      }else if(phase==='write'){
        cast(false)
        write(s.met)
      }else if(phase==='ticket'){
        ticket()
      }else if(phase==='after'){
        if(!state.still)film.classList.add('finale-night')
        stats.textContent='谢幕之后 · 海风露台'
        mission.textContent='十年的故事，先收藏在这里。\n明天也要记得来岛上玩哦。'
        cue.textContent='小猫还没睡，仙豆糕也给你留了一块。'
        scene('./assets/island/tea-night.png','恐龙帽菲和小猫在海边分夜宵')
        button('回首页看橙星',toHome,'wide major')
        button('返回结局',()=>page('end'))
        button('回到地图',toMap,'result-map')
      }else if(ending){
        showClosing(film,firstLight)
        firstLight=false
        stats.textContent='长廊灯火 · '+lit+' / '+total
        mission.textContent=rules.ending
        element('span',mission,'finale-farewell',rules.farewell)
        button(state.finalePhoto?'查看全员合照':'拍张全员合照',()=>page(state.finalePhoto?'photo':'camera'),'major wide')
        button('查看纪念立绘',()=>turn({phase:'gallery',lit:total}))
        button(state.finaleTicket?'我的纪念票根':'制作纪念票根',()=>page(state.finaleTicket?'ticket':'meet'))
        button('幕后的灯还亮着',()=>page('after'),'wide')
        button('再答一次',()=>turn(rules.begin()),'result-retry')
        button('回到地图',toMap,'result-map')
      }else{
        stats.textContent=''
        mission.textContent=rules.skin
        button('返回结局',()=>turn({phase:'end',lit:total}),'wide')
      }
      film.scrollTop=screen.scrollTop=desk.parentNode.scrollTop=0
      if(phase==='intro')opening.show('finale')
      else screen.focus({preventScroll:true})
    }
    render()
  }
  return {poster,show,stop}
}
