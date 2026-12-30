'use strict'
// 转屏后仍以画面横轴判断。短拖只取消点按，明确横划才切区。
function teaSwipe(x,y){
  if(Math.abs(x)>=34 && Math.abs(x)>Math.abs(y)*1.3)return x<0?1:-1
  return 0
}
// 茶话会使用本次做客的昼夜，百宝箱单独回看两种杯色。
const shakerName='用来装果蔬汁的雪克杯'
function teaDrink(dark,turn=0){
  return dark?{
    src:'./assets/island/life-amber.png',label:'琥珀色饮品与冰块',item:'shaker',
    line:turn%2?'只不过，葡萄自己发酵了一下。':'嘘……这也是葡萄汁。'
  }:{
    src:'./assets/island/life-shaker.png',label:'绿色果蔬汁',
    line:turn%2?'芹菜、苹果，还有一点点柠檬！':'养生，从今天开始！'
  }
}
if(typeof module!=='undefined')module.exports={teaSwipe,teaDrink}

function createTeaHouse(panel,replies,life){
  const root=panel.querySelector('#tea'),$=s=>root.querySelector(s)
  const scene=$('.tea-picture'),pop=$('#tea-pop'),line=$('#tea-line'),tv=$('#tea-tv')
  const choices=$('#tea-actions'),spots=$('#tea-spots'),time=$('#tea-time')
  const g=$('#tea-layer').getContext('2d')
  const rooms=['露台','客厅','手工房']
  const hello=['来啦！今天喂我吃点什么呀？','遥控器在桌上，想看哪一部？','一起串珠吧，也可以拍拍窗外的天空和树。']
  const colors=['#d92955','#ffb333','#52c6ae','#fff5d9']
  const frames=[
    ['./assets/island/tea-day.png','./assets/island/tea-night.png'],
    ['./assets/island/tea-sofa-day.png','./assets/island/tea-sofa-night.png'],
    ['./assets/island/tea-studio-day.png','./assets/island/tea-studio-night.png']
  ]
  let room,dark,turns,beads,polish,dim,show,photos,drag,block,mode
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function workshop(){
    const thread='#864050'
    for(let i=0;i<12;i++){
      const a=Math.PI*i/6,x=90+Math.round(Math.sin(a)*16),y=100-Math.round(Math.cos(a)*10)
      rect(x-2,y-2,5,5,thread)
      if(i<beads.length){
        rect(x-3,y-2,7,5,thread);rect(x-2,y-3,5,7,thread)
        rect(x-2,y-2,5,5,colors[beads[i]]);rect(x-1,y-1,2,1,'#fff')
      }else rect(x-1,y-1,3,3,'#e4deae')
    }
    if(beads.length===12){rect(88,113,5,3,'#f98233');rect(90,112,3,1,'#226044')}
    if(polish>=0){
      for(const x of [97,103,127,133])rect(x,73,3,3,colors[polish])
      rect(147,79,6,7,colors[polish])
    }
  }
  function button(host,name,fn){
    const b=document.createElement('button')
    b.type='button';b.textContent=name;b.addEventListener('click',fn);host.appendChild(b)
    return b
  }
  function spot(name,x,y,w,h,fn){
    const b=button(spots,'',fn)
    b.title=name;b.setAttribute('aria-label',name)
    Object.assign(b.style,{left:x/208*100+'%',top:y/120*100+'%',width:w/208*100+'%',height:h/120*100+'%'})
    return b
  }
  function react(key){
    IslandSound.fx(({cup:'cup',cat:'purr',hat:'jump',mochi:'pop',chat:'pop'})[key] || 'crunch')
    const lines=replies[key]
    line.textContent=lines[turns[key]++%lines.length]
    if(key==='hat')life.collect('hat')
    pop.textContent='';pop.dataset.reaction=key
    const effect=document.createElement('span')
    effect.dataset.icon=key==='cup'?'♨':'♥'
    pop.appendChild(effect)
  }
  function toast(){
    const drink=teaDrink(dark,dark?turns.amber++:turns.green++)
    const first=drink.item && life.collect(drink.item)
    line.textContent=drink.line
    IslandSound.fx('cup')
    const cup=$('.tea-shaker')
    cup.classList.remove('raised')
    void cup.offsetWidth
    cup.classList.add('raised')
    pop.dataset.reaction='shaker'
    pop.textContent=''
    const spark=document.createElement('span')
    spark.dataset.icon=first?'♥':'✦'
    pop.appendChild(spark)
  }
  function menu(next,text){
    const focused=choices.contains(document.activeElement)
    mode=next;choices.textContent='';pop.textContent=''
    if(text)line.textContent=text
    $('.tea-snacks').hidden=room!==0 || !!next
    const add=(name,fn)=>button(choices,name,fn)
    if(next==='photo'){
      for(const [i,name] of ['天空','树影','茶桌'].entries())add(name,()=>{
        photos[i]=dark;IslandSound.fx('stamp');paint()
        menu('',name+'收进相纸啦！在手工房的照片墙上可以翻看。')
      })
    }else if(next==='bead'){
      for(const [i,name] of ['草莓','蜜橙','薄荷','珍珠'].entries())add(name,()=>{
        if(beads.length===12){line.textContent='手链做好啦，先退一颗或拆开重串吧。';return}
        beads.push(i);IslandSound.fx('pop');paint()
        line.textContent=beads.length===12?'小橘子挂坠扣上啦！手链就放在窗边。':'已经串了 '+beads.length+' / 12 颗。'
      })
      add('退一颗',()=>{beads.pop();paint();line.textContent='还留着 '+beads.length+' 颗。'})
      add('拆开重串',()=>{beads=[];paint();line.textContent='挑一颗新颜色吧。'})
    }else if(next==='nail'){
      for(const [i,name] of ['草莓红','小橘灯','薄荷绿','月白'].entries())add(name,()=>{
        polish=i;paint();IslandSound.fx('pop');line.textContent='指尖涂上了'+name+'。要不要换个颜色？'
      })
    }else if(next==='love'||next==='scare'){
      const love=next==='love'
      for(const [i,name] of (love?['一起撑伞','各走各的']:['开门看看','先躲起来']).entries())add(name,()=>{
        show=love?1:3;paint();IslandSound.fx(love?'pop':'purr')
        menu('ending',love?(i?'猜对啦！':'猜错啦！')+'她撑着伞独自走了，另一位还在等雨。':
          (i?'从抱枕后探了个头。':'门吱呀一声开了。')+'戴恐龙帽的小猫来送夜宵了！')
      })
    }else if(next==='ending'){
      add('吐槽两句',()=>{line.textContent=show===1?'这搭档挺合拍，一个演独角戏，一个演天气预报。':'请问这部片吓人的地方是夜宵的热量吗？'})
      add('再看一遍',()=>play(show===1))
    }else if(room===0){
      add('草莓蛋糕',()=>react('berry'));add('巧克力冰淇淋',()=>react('ice'))
      add('聊聊',()=>react('chat'));add('随手拍',photo)
    }else if(room===1){
      add('看恋综',()=>play(true));add('看恐怖片',()=>play(false))
      add(dim?'开灯':'关灯',lamp);add('搞抽象',absurd)
    }else{
      add('串珠手链',bead);add('做美甲',nail);add('喷香水',scent);add('随手拍',photo)
    }
    if(next)add(next==='ending'?'换片':'返回',()=>menu('',hello[room]))
    if(focused && choices.firstChild)choices.firstChild.focus({preventScroll:true})
  }
  function play(love){
    show=love?0:2;paint()
    menu(love?'love':'scare',love?'《一把伞》下雨了，两个人只有一把伞。猜猜接下来？':'《谁在敲门》咚、咚、咚……门外有动静。')
  }
  function lamp(){
    dim=!dim;paint();IslandSound.fx('pop')
    if(!mode)menu('',dim?'关灯，开场啦！':'灯亮了，小猫还在头顶。')
  }
  function absurd(){show=4;paint();menu('','电视倒过来啦！原来帆船也能在天上游。')}
  function bead(){menu('bead','选颜色串进手链，串满十二颗就系上小橘子。')}
  function nail(){menu('nail','给指尖选个颜色吧。')}
  function scent(){
    IslandSound.fx('pop')
    line.textContent=['一小阵橘子味的风。','今天是白花和海盐的味道。'][turns.scent++%2]
    pop.textContent='';pop.dataset.reaction='scent'
    const spark=document.createElement('span');spark.dataset.icon='✦';pop.appendChild(spark)
  }
  function photo(){menu('photo','选一处岛上的风景，拍下来挂到手工房。')}
  function viewPhoto(i){
    menu('view',(['天空','树影','茶桌'][i])+' · '+(photos[i]?'夜色':'日光'))
    const shot=document.createElement('div');shot.className='tea-print'
    choices.prepend(shot);frame(shot,i)
  }
  function frame(el,i){
    el.style.backgroundImage='url('+frames[i===1?2:0][Number(photos[i])]+')'
    el.style.backgroundPosition=['100% 0%','5% 0%','55% 100%'][i]
  }
  function paint(){
    root.dataset.room=room
    scene.style.backgroundImage='url('+frames[room][Number(dark)]+')'
    scene.classList.toggle('tea-dim',room===1 && dim)
    time.textContent=dark?'切到白天':'切到夜晚'
    time.setAttribute('aria-label',rooms[room]+' · '+time.textContent)
    tv.hidden=room!==1;tv.style.backgroundPosition=show*25+'% 0'
    g.clearRect(0,0,208,120)
    if(room===0){
      const cup=$('.tea-shaker'),drink=teaDrink(dark)
      cup.firstChild.src=drink.src
      cup.title=drink.label
      cup.setAttribute('aria-label',drink.label)
    }
    if(room===2){
      workshop()
      for(let i=0;i<3;i++){
        const b=spots.querySelectorAll('.tea-print')[i]
        b.hidden=photos[i]===undefined
        if(!b.hidden)frame(b,i)
      }
    }
  }
  function pendant(){
    const charm=$('.tea-charm')
    const step=life.owned('pendant')?3:++turns.charm
    charm.dataset.step=step
    pop.textContent=''
    if(step<3){
      IslandSound.fx(step===1?'pop':'cup')
      line.textContent=step===1?'咦，有个小挂件在晃。':'它的眼睛亮起来了！'
      return
    }
    line.textContent=life.replay()
    pop.dataset.reaction='charm'
    const heart=document.createElement('span')
    heart.className='pixel-love'
    pop.appendChild(heart)
  }
  function enter(n){
    IslandSound.stopPendant()
    pop.textContent=''
    room=(n+3)%3;spots.textContent=''
    IslandAlbum.remember(['tea','sofa','studio'][room])
    root.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.room)===room)))
    if(room===0){
      const cup=spot('雪克杯',62,47,21,40,toast)
      cup.className='tea-shaker'
      const glass=document.createElement('img')
      glass.alt='';glass.draggable=false;cup.appendChild(glass)
      spot('仙豆糕',67,87,23,22,()=>react('cake'))
      spot('草莓蛋糕',91,81,32,32,()=>react('berry'))
      spot('巧克力冰淇淋',125,88,25,30,()=>react('ice'))
      spot('随手拍',153,91,29,25,photo)
    }else if(room===1){
      spot('切换节目',5,40,55,40,()=>play(show!==0&&show!==1))
      spot('遥控器',54,91,25,26,()=>menu('',hello[room]))
      spot('落地灯',178,15,29,31,lamp)
      spot('草莓蛋糕',104,85,28,28,()=>react('berry'))
      spot('巧克力冰淇淋',80,87,23,26,()=>react('ice'))
    }else{
      spot('串珠手链',71,84,66,33,bead);spot('做美甲',139,71,20,24,nail)
      spot('喷香水',29,75,20,28,scent);spot('随手拍',160,85,37,31,photo)
      const charm=spot('小挂件',49,84,22,30,pendant)
      charm.className='tea-charm'
      charm.dataset.step=life.owned('pendant')?3:turns.charm
      spot('窗边取景',25,4,70,35,photo)
      for(let i=0;i<3;i++)spot('查看'+['天空','树影','茶桌'][i],141+i*20,10,19,21,()=>viewPhoto(i)).className='tea-print'
    }
    paint();menu('',hello[room])
  }
  root.querySelectorAll('[data-tea]').forEach(b=>b.addEventListener('click',()=>react(b.dataset.tea)))
  root.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',()=>enter(Number(b.dataset.room))))
  $('.tea-prev').addEventListener('click',()=>enter(room-1))
  $('.tea-next').addEventListener('click',()=>enter(room+1))
  time.addEventListener('click',()=>{
    dark=!dark
    if(room===0){
      $('.tea-shaker').classList.remove('raised')
      pop.textContent=''
      if(!mode)line.textContent=hello[room]
    }
    paint()
  })
  $('#tea-leave').addEventListener('click',()=>panel.close())
  scene.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    block=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    e.target.setPointerCapture(e.pointerId)
  })
  function movement(e){
    const v=IslandViewport.delta(e.clientX-drag.x,e.clientY-drag.y,IslandViewport.current.turned)
    if(Math.max(Math.abs(v.x),Math.abs(v.y))>9)block=true
    return v
  }
  scene.addEventListener('pointermove',e=>{if(drag && drag.id===e.pointerId)movement(e)})
  scene.addEventListener('pointerup',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const v=movement(e),shift=teaSwipe(v.x,v.y)
    drag=null
    if(shift)enter(room+shift)
  })
  scene.addEventListener('click',e=>{
    if(block && e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}
  },true)
  function cancel(){drag=null;block=true}
  scene.addEventListener('pointercancel',cancel)
  window.addEventListener('islandlayout',()=>{if(drag)cancel()})
  return night=>{
    turns={scent:0,charm:0,amber:0,green:0};Object.keys(replies).forEach(k=>{turns[k]=0})
    dark=night;dim=false;show=0;photos=[];beads=[];polish=-1;drag=null;block=false
    enter(0)
  }
}
