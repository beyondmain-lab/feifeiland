'use strict'

// C 版菲光胶片。缩略图、放大图和本地 PNG 共用一个 208 × 170 的切角画框。
// 底色、齿孔、金属边、图案亮色和阴影。图案只装饰画框，不记录额外收集状态。
const filmTints={
  cover:   ['#5a263f','#ffe0d7','#f8b87b','#f05393','#b92f54'],
  cloud:   ['#053f46','#e0ffda','#ffcb62','#fffce4','#86d8db'],
  lantern: ['#571c2b','#ffe7ae','#ffac47','#df3844','#aa162d'],
  curtain: ['#381c38','#ffdcb4','#ffbf77','#ffba48','#b95927'],
  hongluan:['#6e3942','#fff0cb','#ffca8c','#fba8c8','#cf5069'],
  neon:    ['#173c41','#ffecd2','#fcc27b','#48cdad','#116862'],
  duel:    ['#361428','#ffd4a9','#ffaa53','#ef3046','#aa1631'],
  qin:     ['#283652','#e1f4f8','#ecc285','#bc7358','#703042'],
  escape:  ['#152e35','#d3f7e9','#bcd9ad','#75e8ce','#21968f'],
  finale:  ['#211443','#ffe593','#ffc454','#fff5c2','#ec9045']
}

// 每个标志画在以原点为中心的 16 格内，正片左右各一枚，终章一次印齐九枚。
function drawFilmMark(g,id,x,y,mirror){
  const {rect:r,disk:d,line:l}=reelBrush(g)
  const [ink,paper,gold,c,shade]=filmTints[id]
  const white='#fff5da'
  g.save()
  g.translate(x,y)
  if(mirror)g.scale(-1,1)
  switch(id){
    case 'cover':
      r(-2,-5,5,7,c);r(-1,-6,4,1,c);r(1,-7,2,1,c);r(-1,-4,1,5,white)
      r(-3,0,7,3,gold);r(-4,2,9,6,shade);r(-3,3,2,4,c);r(-4,2,9,1,white);r(-4,7,9,1,gold)
      break
    case 'cloud':
      for(let i=-4;i<5;i++){
        const n=4-Math.floor(Math.abs(i)*.75)
        l(-i-n+1,i-1,-i+n,i-1,i===1?shade:c)
      }
      l(-6,7,5,-6,gold);l(-5,7,4,-3,white);l(0,3,5,-2,shade)
      break
    case 'lantern':
      r(-1,-8,2,16,gold);d(0,-1,6,shade);d(0,-1,5,c)
      r(-3,-7,7,2,gold);r(-3,4,7,2,gold);r(-1,-4,2,8,shade);r(3,-3,1,5,paper);r(-4,-3,1,5,shade)
      break
    case 'curtain':
      r(-7,-5,15,11,c);r(-6,-4,13,9,shade);r(-5,-3,11,7,paper)
      for(const a of [-7,7])d(a,0,1,ink)
      r(-4,-2,4,4,shade);r(1,-2,4,4,shade);r(-3,2,2,1,shade);r(2,2,2,1,shade)
      r(-3,-1,2,1,white);r(2,-1,2,1,white)
      break
    case 'hongluan':
      r(-6,1,13,5,gold);r(-6,3,13,2,shade);r(-7,0,15,3,white);r(-7,6,15,1,paper)
      for(const [a,b] of [[0,-5],[-3,-3],[3,-3],[-2,0],[2,0]])d(a,b,2,c)
      d(0,-2,2,shade);r(0,-3,1,2,gold)
      break
    case 'neon':
      r(-2,-7,5,2,gold);r(-5,-5,11,3,c);r(-3,-3,7,10,c);r(-4,4,9,3,c)
      r(-2,-2,2,8,shade);l(0,-5,3,-2,gold);r(3,-2,1,8,gold)
      r(0,1,2,1,white);r(1,0,1,3,white);r(-4,6,9,1,gold)
      break
    case 'duel':
      l(-4,7,2,-5,gold);r(-7,0,15,2,shade);r(-6,-2,13,3,c);r(-4,-4,9,3,c)
      r(-2,-5,5,1,c);l(-5,0,0,-5,shade);l(0,-5,5,0,shade);r(0,-7,1,9,gold)
      r(3,-4,2,1,white);r(4,-5,1,3,white);r(-7,2,1,3,gold)
      break
    case 'qin':
      for(let i=-7;i<=7;i++){
        const b=Math.floor(-i*.4)
        r(i,b-3,1,7,shade);r(i,b-3,1,5,c)
        for(let j=-2;j<=2;j+=2)r(i,b+j,1,1,j===0?white:gold)
        if(Math.abs(i)===6)r(i,b-3,1,6,shade)
      }
      break
    case 'escape':
      d(0,0,6,shade);d(0,0,5,c);d(0,0,4,ink)
      for(const a of [-7,3]){r(a,0,5,1,white);r(0,a,1,5,white)}
      d(0,0,1,c)
      break
  }
  g.restore()
}

// 幕布下的岛屿晚霞。沿用终章分排，原图集 0 帧独立于玩家保存的合照姿势。
function drawCurtainCall(canvas,people,coast){
  const g=resetReelCanvas(canvas)
  g.setTransform(1,0,0,1,0,0)
  const {rect:r,line:l,disk:d}=reelBrush(g)
  const ivory='#fff6c6',gold='#ffbf55'
  const rows=finaleRows(IslandAlbum.people)
  r(0,0,384,216,'#211745')
  if(coast)g.drawImage(coast,0,0,384,150)
  r(0,0,384,46,'#241b544d')
  for(let i=1;i<62;i++)r((i*71)%384,(i*i*7)%90,2,2,i%4?ivory:gold)
  for(const side of [0,1]){
    for(let i=0;i<14;i++){
      r(side?380-4*i:4*i,0,4,196-i*12,['#641632','#ae2944','#e14b50','#98203a'][i%4])
    }
    l(side?381:1,115,side?354:28,102,gold,3)
  }
  // 用小灯泡写出十周年的 10。
  const lamps=[[174,15],[179,10],[184,5],[184,12],[184,19],[184,26],[184,33],[178,33],[190,33]]
  for(let i=0;i<14;i++)lamps.push([204+9*Math.cos(i*Math.PI/7),19+14*Math.sin(i*Math.PI/7)])
  for(const [x,y] of lamps){d(x,y,4,'#ffb54255');d(x,y,2,gold);r(x,y,1,2,ivory)}
  r(0,125,384,91,'#44183c')
  rows.forEach((row,j)=>{
    const y=93+j*52,left=28-12*j
    r(left,y-7,384-left*2,23,'#9a3e3d')
    r(left,y-7,384-left*2,13,'#f2944d')
    r(left,y+5,384-left*2,3,ivory)
    for(let x=left+5;x<379-left;x+=10)r(x,y+11,3,2,gold)
    row.forEach((id,i)=>{
      const x=finaleSeat(j,i,row.length)[0]
      r(x-11,y-1,22,3,'#733650')
      g.drawImage(people,0,id*44,33,44,x-16,y-38,33,44)
    })
  })
}

function drawFilmFrame(canvas,id,title,scene,scale){
  const finale=id==='finale',film=ReelRules.filmNumber(id)
  const [ink,paper,gold]=filmTints[id]
  const cream='#fff4db'
  canvas.width=208*scale;canvas.height=170*scale
  const g=canvas.getContext('2d')
  g.scale(scale,scale)
  g.imageSmoothingEnabled=false
  const {rect:r,line:l,disk:d}=reelBrush(g)
  function cut(n,c){
    r(n+4,n,200-2*n,170-2*n,c);r(n+2,n+2,204-2*n,166-2*n,c);r(n,n+4,208-2*n,162-2*n,c)
  }
  function type(str,x,y,size,color,limit){
    g.textAlign='center';g.fillStyle=color
    g.font='bold '+size+'px "Microsoft YaHei", sans-serif'
    g.fillText(str,x,y,limit)
  }
  cut(0,gold);cut(1,ink)
  if(finale){cut(2,gold);cut(3,ink)}
  for(let i=0;i<16;i++){
    const x=11+12*i
    if(!finale || i<6 || i>9)r(x,7,6,6,paper)
    if(finale || i<6 || i>9)r(x,157,6,6,paper)
  }
  r(7,17,194,110,gold)
  if(scene)g.drawImage(scene,8,18,192,108)
  else{
    r(8,18,192,108,'#121829')
    for(let i=0;i<96;i++)r(9+(i*61)%188,19+(i*i*13)%104,1,1,'#334056')
    d(104,62,7,paper);d(104,62,5,ink)
    r(95,62,19,14,paper);r(103,66,3,6,ink)
    type('未显影',104,93,9,paper,80)
  }
  if(finale){
    l(82,7,85,11,gold);l(85,11,88,6,gold);l(88,6,91,11,gold);l(91,11,94,7,gold)
    r(84,12,9,2,gold)
    type(scene?film+' / '+ReelRules.progress.filmRoll.length:film,112,13,8,gold,28)
    type(title,104,139,10,cream,100)
    r(22,135,51,1,gold);r(135,135,51,1,gold)
    ReelRules.program.forEach(({id:key},i)=>{
      if(scene)drawFilmMark(g,key,24+i*20,147,false)
      else r(23+i*20,146,3,3,'#594765')
    })
  }else{
    type(title,104,144,12,cream,136)
    drawFilmMark(g,id,20,144,false);drawFilmMark(g,id,188,144,true)
    r(36,152,53,1,gold);r(119,152,53,1,gold)
    type(film,104,161,12,gold,30)
  }
}

function createFilmCards({state,preview,open,preload,paint}){
  const $=id=>document.getElementById(id)
  const {progress}=ReelRules,roll=progress.filmRoll
  const viewer=$('film-viewer'),mount=viewer.querySelector('.film-mount')
  const caption=$('film-caption'),save=$('film-save'),replay=$('film-replay')
  const prev=$('film-prev'),next=$('film-next')
  let coast,current,revision=0

  function sunset(){
    if(!coast)coast=new Promise(resolve=>{
      const image=new Image()
      image.onload=()=>resolve(image)
      image.onerror=()=>resolve(null)
      image.src='./assets/island/cape-wide1.png'
    })
    return coast
  }
  async function develop(canvas,id,scale,active){
    const [sky]=await Promise.all([id==='finale'?sunset():null,preload()])
    if(!active() || !progress.cleared(state,id))return false
    const still=document.createElement('canvas')
    still.width=384
    still.height=216
    paint(still,id,sky)
    drawFilmFrame(canvas,id,preview(id).name,still,scale)
    return true
  }
  function thumbnail(canvas,id){
    canvas.setAttribute('aria-hidden','true')
    if(!progress.cleared(state,id)){
      drawFilmFrame(canvas,id,preview(id).name,null,2)
      return
    }
    develop(canvas,id,2,()=>canvas.isConnected).catch(()=>{
      canvas.replaceWith(preview(id).edition+' · '+preview(id).name)
    })
  }
  function clearImage(){
    mount.textContent=''
    save.hidden=true
    save.removeAttribute('href')
  }
  async function inspect(id,book=false){
    const owned=roll.filter(item=>progress.cleared(state,item.id))
    const index=owned.findIndex(item=>item.id===id)
    if(index===-1)return
    current=id
    const token=++revision
    const reel=preview(id),label=reel.edition+' · '+reel.name
    clearImage()
    $('film-heading').textContent=reel.name
    $('film-index').textContent=reel.edition
    caption.textContent='正在显影…'
    viewer.style.setProperty('--film-gold',filmTints[id][2])
    viewer.style.setProperty('--film-ink',filmTints[id][0])
    replay.hidden=!book
    viewer.classList.toggle('from-book',book)
    prev.disabled=next.disabled=owned.length===1
    prev.onclick=()=>inspect(owned[(index+owned.length-1)%owned.length].id,book)
    next.onclick=()=>inspect(owned[(index+1)%owned.length].id,book)
    if(!viewer.open)viewer.showModal()
    const canvas=document.createElement('canvas')
    const active=()=>viewer.open && token===revision
    try{
      if(!await develop(canvas,id,6,active) || !active())return
    }catch(error){
      if(active())caption.textContent='画面加载失败，请稍后重新打开。'
      return
    }
    caption.textContent=id==='finale'?'十周年限定 · 全员谢幕':reel.who+' · 已收藏'
    try{
      const image=new Image()
      image.alt=label
      const url=canvas.toDataURL('image/png')
      if(!url || url.length<50)throw Error('胶片无法导出')
      image.src=url
      save.href=image.src
      save.download=['菲光'+label,'png'].join('.')
      save.hidden=false
      mount.append(image)
    }catch(error){
      // 部分本地容器禁止导出含图片的画布，保留原画布和翻片。
      canvas.setAttribute('role','img')
      canvas.setAttribute('aria-label',label)
      mount.append(canvas)
      caption.textContent+=' · 此环境仅可浏览'
    }
  }
  viewer.querySelector('.film-close').onclick=()=>viewer.close()
  viewer.addEventListener('close',()=>{
    if(viewer.open)return
    revision++
    clearImage()
  })
  viewer.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft')prev.click()
    if(event.key==='ArrowRight')next.click()
  })
  replay.onclick=()=>{
    viewer.close()
    $('panel').close()
    open(current)
  }
  return {inspect,thumbnail}
}

if(typeof module!=='undefined')module.exports={filmTints}
