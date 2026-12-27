'use strict'
function createFinaleView({film,canvas,stats,mission,desk,cue,note,element,state,store,toMap,toHome,opening,preview}){
  const rules=FinaleRules,total=rules.questions.length
  const screen=desk.parentNode.parentNode
  const scenes=[
    './assets/island/life-dance.png','./assets/island/life-dance.png',
    './assets/island/life-academy.png','./assets/island/life-academy.png',
    './assets/pixel/scenes/forest.png','./assets/pixel/scenes/forest.png',
    './assets/pixel/scenes/studio.png','./assets/pixel/scenes/city.png',
    './assets/island/life-lake.png'
  ]
  let timer,backdrop,print,sky
  function poster(preview,people){
    const rows=finaleRows(IslandAlbum.people)
    drawFinaleCast(preview,people,rows,rows.length,!!state.finale)
  }
  function stop(){
    clearTimeout(timer)
    if(backdrop){backdrop.onload=null;backdrop=null}
    if(print){print.remove();print=null}
    if(sky){sky.remove();sky=null}
    film.classList.remove('finale-lit','finale-dim','finale-gallery','finale-night','closing-frame')
    screen.removeAttribute('aria-describedby')
  }
  function show(people,fromBook=false){
    let firstLight=false
    let s=fromBook?{phase:'ticket',lit:total}:{phase:'intro',lit:0},starlight=state.finale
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
          store()
        }
        starlight=true
      }
      IslandSound.fx(next.wrong?'tap':next.phase==='end'?'stamp':'arrive')
      if(next.phase==='end')page('meet')
      else turn(next)
    }
    function intermission(stars){
      const order=stars?years:[years[0],years[3],years[8]]
      const picked=[]
      const grid=element('div',desk,'wide finale-grid')
      const status=element('span',desk,'wide finale-progress')
      status.setAttribute('aria-live','polite')
      const proceed=button('跳过',()=>turn(rules.next(s.memory)),'wide')
      stats.textContent=stars?'第九盏灯 · 星图':'第四盏灯 · 相册'
      mission.textContent=stars?'点星星或年份，连成十周年星图。':'按小岛地图上的年份，从早到晚点选三张照片。'
      if(stars)sky=element('div',canvas.parentNode,'finale-sky')
      else cast(false)
      function update(){
        const done=picked.length===order.length
        if(stars){
          drawFinaleStars(canvas,people,s.lit,picked)
          canvas.setAttribute('aria-label',done?'星星连成数字 10':'星图，已点亮 '+picked.length+' 颗星')
        }
        status.textContent=stars?(done?'九个年份，连成一个「10」。':'已点亮 '+picked.length+' / '+order.length):
          picked.map(i=>order[i].edition+' '+order[i].who).join('  ·  ') || '先找第一年遇见的人。'
        if(done){
          proceed.textContent=stars?'走向终局':'继续前行'
          proceed.classList.add('major')
          proceed.focus({preventScroll:true})
        }
      }
      for(const i of stars?order.map((_,i)=>i):[1,2,0]){
        const photo=order[i]
        const b=element('button',grid,'')
        if(stars)element('span',b,'',photo.edition)
        else IslandAlbum.draw(element('span',b,'portrait'),photo.row,0,1)
        element('strong',b,'',photo.who)
        let star
        if(stars){
          const [x,y]=finaleStars[i]
          star=element('button',sky,'')
          star.style.left=x*100/192+'%'
          star.style.top=y*100/108+'%'
          star.setAttribute('aria-label','点亮 '+photo.edition+' 年 · '+photo.who)
          star.tabIndex=-1
          star.addEventListener('click',pick)
        }
        b.addEventListener('click',pick)
        function pick(){
          if(b.disabled)return
          if(!stars && i!==picked.length){
            status.textContent='下一张是 '+order[picked.length].edition+' 年的照片，再看看？'
            return
          }
          b.disabled=true
          if(star)star.disabled=true
          picked.push(i)
          IslandSound.fx('arrive')
          update()
        }
      }
      update()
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
      const caption='初遇 · '+rules.meetings[data.met][0]+'，'+data.message
      canvas.setAttribute('aria-label',caption)
      if(url && url.length>50){
        print=element('img',canvas.parentNode,'finale-print')
        print.src=url;print.alt=caption
        const link=element('a',desk,'wide finale-save','保存图片 · PNG')
        link.href=url;link.download=['菲来岛十周年纪念票根','png'].join('.')
        cue.textContent='也可长按票根保存。'
      }else{
        resetReelCanvas(canvas).drawImage(out,0,0,192,108)
        cue.textContent='当前容器无法导出图片，可以在纪念册回看。'
      }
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
      film.classList.toggle('finale-lit',phase==='memory' || ending)
      film.classList.toggle('finale-dim',!!wrong)
      desk.className=''
      desk.textContent=cue.textContent=''
      drawFinale(canvas,people,lit,starlight,ending || gallery)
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
        button('走进回忆',()=>turn(rules.begin()),'major wide')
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
        if(moment)button(moment==='album'?'翻开旧相册':'连起九颗星',()=>turn({phase:moment,lit,memory:s}),'major wide')
        else button('继续前行',()=>turn(rules.next(s)),'major wide')
      }else if(phase==='album' || phase==='stars'){
        intermission(phase==='stars')
      }else if(phase==='meet'){
        cast(false)
        stats.textContent='十盏灯已点亮 · 这一题没有标准答案'
        mission.textContent='你是从什么时候认识我的？'
        rules.meetings.forEach(([label],met)=>button(label,()=>page('write',{met,draft:s.draft})))
        button('直接看谢幕',()=>page('end'),'wide')
      }else if(phase==='write'){
        cast(false)
        write(s.met)
      }else if(phase==='ticket'){
        ticket()
      }else if(phase==='after'){
        if(!state.still)film.classList.add('finale-night')
        stats.textContent='谢幕之后 · 海风露台'
        mission.textContent='好啦，十周年过完了。\n明天也要记得来岛上玩哦。'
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
        button('查看纪念立绘',()=>turn({phase:'gallery',lit:total}),'major wide')
        button(state.finaleTicket?'我的纪念票根':'制作纪念票根',()=>page(state.finaleTicket?'ticket':'meet'))
        button('幕后的灯还亮着',()=>page('after'))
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
