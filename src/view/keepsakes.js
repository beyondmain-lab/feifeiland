// 仅在写入新记录时调用，读档、翻阅和重复互动不派发提示。
function clearCollectionNotices(host=document){
  for(const stack of host.querySelectorAll('.collection-notices'))stack.remove()
}
function filmReceipt(id){
  return '菲光胶片 '+ReelRules.filmNumber(id)+' · 小岛纪念册 › 银幕足迹'
}
function collectionNotice(section,title,icon,{book='小岛纪念册',filmId,extra}={}){
  const host=document.querySelector('#panel[open], #theatre[open]') || document.querySelector('.stage')
  let stack=host.querySelector('.collection-notices')
  if(!stack){
    stack=document.createElement('div')
    stack.className='collection-notices'
    stack.setAttribute('role','status')
    stack.setAttribute('aria-live','polite')
    host.append(stack)
  }
  const card=document.createElement('div')
  card.className='collection-notice'
  if(icon)card.append(icon)
  const text=document.createElement('div')
  const tag=document.createElement('strong')
  tag.textContent='新收藏'
  const path=document.createElement('small')
  path.textContent=book+' › '+section
  text.append(tag,title,path)
  for(const detail of [filmId && filmReceipt(filmId),extra]){
    if(!detail)continue
    const line=document.createElement('small')
    line.textContent=detail
    text.append(line)
  }
  card.append(text)
  stack.append(card)
  setTimeout(()=>{
    card.remove()
    if(!stack.childElementCount)stack.remove()
  },2800)
}
function filmNotice(id){
  collectionNotice('银幕足迹','菲光胶片 '+ReelRules.filmNumber(id))
}

// 关内读信与纪念册使用同一份原文。纸张装饰不写入正文。
function curtainLetter(host){
  const paper=document.createElement('article')
  paper.className='keepsake-letter wide'
  paper.tabIndex=0
  paper.setAttribute('aria-label','柳如烟的信 · 局中人收官')
  for(const paragraph of CurtainRules.letter.split('\n\n')){
    const line=document.createElement('p')
    line.textContent=paragraph
    paper.appendChild(line)
  }
  host.appendChild(paper)
}
// 以已校验的通关记录为准。存档只额外记录哪些纪念品已被翻看。
const keepsakeItems=[
  {id:'cloud',film:'cloud',kind:'拍立得',title:'穗禾的拍立得',hint:'抵达云桥尽头，展开穗羽扇。无需集齐羽毛。',
    src:'./assets/cloud/suihe.jpg',thumb:'./assets/cloud/thumb/suihe.jpg',alt:'穗禾双手比耶，白边上写着杀青快乐。'},
  {id:'behind',film:'cloud',kind:'幕后照',title:'穗禾的幕后照',hint:'在同一趟云桥上收齐两白一金，带着三根羽毛抵达终点。',
    src:'./assets/cloud/behind.jpg',thumb:'./assets/cloud/thumb/behind.jpg',alt:'手中举着穗禾拍立得的幕后合影。',earned:s=>s.fan && s.fan.length===3},
  {id:'letter',film:'curtain',kind:'信件',title:'柳如烟的信',hint:'收齐六张戏票和三页剧本，谢幕时连续完成四个动作。',
    earned:s=>s.curtain===true},
  {id:'duel',film:'duel',kind:'拍立得',title:'姒婴的拍立得',hint:'在《赤伞破阵》中选择「开始闯关」，打通三幕。回合练习不计入。',
    src:'./assets/siying/portrait.jpg',thumb:'./assets/siying/thumb/portrait.jpg',alt:'手持的拍立得里，白发红衣的姒婴在镜头前比耶。',earned:s=>Number.isSafeInteger(s.siyingBest) && s.siyingBest>0}
]
function unlockedKeepsakes(state,before=[]){
  return keepsakeItems.filter(item=>!before.includes(item.id) && state.films.includes(item.film) &&
    (!item.earned || item.earned(state))).map(item=>item.id)
}
// 片目通关与珍藏解锁各有条件。同一片有多件时，优先提示还没看过的那件。
function keepsakePreview(state,film){
  const items=keepsakeItems.filter(item=>item.film===film)
  if(!items.length)return ''
  const unlocked=unlockedKeepsakes(state)
  const owned=items.filter(item=>unlocked.includes(item.id))
  if(!owned.length)return '待解锁 · '+items[0].kind
  const seen=Array.isArray(state.seenRewards)?state.seenRewards:[]
  const fresh=owned.find(item=>!seen.includes(item.id))
  return fresh?'新收藏 · '+fresh.kind:'已收藏 · '+owned.map(item=>item.kind).join('、')
}
if(typeof module!=='undefined')module.exports={unlockedKeepsakes,keepsakeItems,keepsakePreview}

// 《幕布大冒险》的戏票随信收藏。用剧场画笔在独立画布绘制，不借用正在放映的画面。
function drawCurtainLetter(canvas){
  canvas.width=96
  canvas.height=88
  canvas.setAttribute('aria-hidden','true')
  const {rect,box,line,disk,glyph}=reelBrush(canvas.getContext('2d'))
  const ink='#432637',red='#942945',gold='#ffcb74',cream='#fff4d5'
  const star=['..x..','..x..','xxxxx','..x..','..x..']
  for(const [x,y] of [[10,19],[37,5],[84,26],[7,62],[75,77]]){
    glyph(x,y,star,{x:gold})
    rect(x+2,y+2,1,1,cream)
  }
  // 打开的信封内衬和折痕。
  rect(16,42,68,35,'#10252b')
  for(let i=0;i<=24;i++){
    const w=Math.round(i*34/24)
    rect(48-w,13+i,2*w+1,1,ink)
    if(w>1)rect(49-w,13+i,2*w-1,1,'#c48253')
  }
  box(14,37,69,37,'#b56849',ink)
  // 票根斜插在信纸后，沿短边留一排齿孔。
  for(let x=0;x<19;x++){
    const y=10+Math.floor(x/3)
    rect(63+x,y,1,29,ink)
    rect(63+x,y+1,1,27,gold)
    if(x>1 && x<17)rect(63+x,y+3,1,10,red)
    if(x%3===1)rect(63+x,y+15,1,1,ink)
  }
  glyph(70,18,star,{x:cream})
  box(22,19,52,44,'#cf9b70',ink)
  box(24,16,47,46,cream,ink)
  rect(27,19,41,1,'#e5bc7b')
  for(const [x,y,w] of [[30,24,10],[30,29,21],[53,29,11],[30,33,13],[45,33,15],[30,37,27]]){
    rect(x,y,w,1,'#ac745a')
  }
  // 两侧折纸与下方袋面，明暗沿对角线交接。
  for(let i=0;i<35;i++){
    const w=Math.min(34,Math.round(i*33/21))
    rect(15,38+i,w,1,'#f2d197')
    rect(82-w,38+i,w,1,'#e7b77e')
  }
  for(let i=0;i<19;i++){
    const w=Math.round(i*33/18)
    rect(48-w,54+i,2*w+1,1,'#ffe8b8')
  }
  for(const x of [15,81]){
    line(x,38,48,59,'#aa6947')
    line(x,72,43+(x===15?0:10),56,'#c88c56')
  }
  rect(18,70,61,1,'#d8a45c')
  // 酒红火漆上的金星。
  disk(48,57,8,'#a96043')
  disk(48,55,8,ink);disk(48,55,7,red)
  disk(48,54,6,'#eb6860');disk(48,55,5,'#ad2841')
  glyph(44,51,['....x....','....x....','...xxx...','xxxxxxxxx','.xxxxxxx.','..xxxxx..','..xx.xx..','.xx...xx.'],{x:gold})
}

function createKeepsakes(state,store){
  const unlocked=()=>unlockedKeepsakes(state)
  const has=id=>unlocked().includes(id)
  const seen=state.seenRewards
  state.seenRewards=unlocked().filter(id=>Array.isArray(seen) && seen.includes(id))
  const book=document.getElementById('keepsakes')
  const tab=document.querySelector('[data-album="keepsakes"]')
  const unread=id=>has(id) && !state.seenRewards.includes(id)
  let timer,viewer,sound
  function add(parent,tag,cls,text){
    const node=document.createElement(tag)
    node.className=cls
    node.textContent=text || ''
    parent.appendChild(node)
    return node
  }
  const preview=film=>keepsakePreview(state,film)
  function badges(){
    const any=unlocked().some(unread)
    tab.classList.toggle('unread',any)
    tab.setAttribute('aria-label',any?'角色珍藏，有新收藏':'角色珍藏')
    for(const badge of book.querySelectorAll('[data-badge]'))badge.hidden=!unread(badge.dataset.badge)
  }
  function read(id){
    if(!unread(id))return
    state.seenRewards.push(id)
    badges()
    store()
  }
  function refresh(){
    book.textContent=''
    add(book,'div','keepsake-count','通关收藏　'+unlocked().length+' / '+keepsakeItems.length)
    const grid=add(book,'div','keepsake-grid')
    for(const item of keepsakeItems){
      const earned=has(item.id)
      const card=add(grid,'button','keepsake-card')
      const slot=add(card,'span','keepsake-slot')
      if(!earned)add(slot,'span','keepsake-lock')
      else if(item.src){
        const image=add(slot,'img','')
        image.alt=''
        image.loading='lazy'
        image.decoding='async'
        image.src=item.thumb
      }else{
        slot.classList.add('keepsake-envelope')
        drawCurtainLetter(add(slot,'canvas',''))
      }
      add(card,'strong','',item.title)
      add(card,'small','',earned?'翻看'+item.kind:'查看解锁条件')
      add(card,'b','keepsake-new','NEW').dataset.badge=item.id
      card.addEventListener('click',()=>open(item.id))
    }
    badges()
  }
  function cancel(){
    clearTimeout(timer)
    if(sound){
      sound.pause()
      sound=null
    }
    if(viewer){
      viewer.close()
      viewer.remove()
      viewer=null
    }
  }
  // 同一局可能拿到两件。先存通关进度，再逐件展示，中途离开也不会丢失。
  function show(ids,fresh,sky,filmId){
    const item=keepsakeItems.find(entry=>entry.id===ids[0])
    if(!item)return
    const earned=has(item.id)
    const dialog=viewer=add(document.body,'dialog','keepsake-viewer'+(fresh?' revealing':''))
    dialog.setAttribute('aria-label',item.title)
    const label=add(dialog,'div','keepsake-label')
    add(label,'small','',fresh?'✦ 新收藏 ✦':earned?'纪念册 · '+item.kind:'尚未解锁')
    add(label,'strong','',item.title)
    if(fresh)add(label,'div','receipt','小岛纪念册 › 角色珍藏')
    if(filmId)add(label,'div','receipt',filmReceipt(filmId))
    if(!earned)add(dialog,'p','',item.hint)
    else if(item.src){
      const frame=add(dialog,'div','keepsake-frame')
      // 先显示预览，大图到达时只更新当前弹窗。断网或读取失败仍可看缩略图。
      const small=add(frame,'img','')
      small.alt=item.alt
      small.src=item.thumb
      const photo=new Image()
      photo.alt=item.alt
      photo.decoding='async'
      photo.onload=()=>{
        if(viewer===dialog)frame.replaceChild(photo,small)
      }
      photo.src=item.src
    }else{
      dialog.classList.add('letter-view')
      curtainLetter(dialog)
    }
    const actions=add(dialog,'div','keepsake-actions')
    function finish(){
      cancel()
      if(ids.length>1)show(ids.slice(1),true)
    }
    const close=add(actions,'button','',fresh?'收入纪念册':'返回')
    close.addEventListener('click',()=>{
      if(fresh && !state.still){
        close.disabled=true
        dialog.classList.add('filing')
        timer=setTimeout(finish,240)
      }else finish()
    })
    if(!fresh && earned && item.id==='cloud'){
      if(sky){
        if(!state.still)dialog.classList.add('develop-cloud')
        const landscape=add(actions,'button','','看云海')
        landscape.addEventListener('click',()=>{cancel();sky()})
      }
      const flip=add(actions,'button','',has('behind')?'翻看幕后':'幕后照线索')
      flip.addEventListener('click',()=>open('behind'))
    }
    dialog.addEventListener('cancel',event=>{event.preventDefault();cancel()})
    dialog.showModal()
    if(earned && !fresh)read(item.id)
    if(fresh && item.src && IslandSound.level('fx') && typeof Audio==='function'){
      try{
        sound=new Audio('./assets/neon/shutter.wav')
        sound.volume=IslandSound.level('fx')
        const pending=sound.play()
        if(pending)pending.catch(()=>{})
      }catch(error){sound=null} // 离线容器可能没有可用的音频接口，仍允许翻看和收藏。
    }
  }
  function open(id,sky){
    cancel()
    show([id],false,sky)
  }
  function celebrate(before,delay,filmId){
    const ids=unlockedKeepsakes(state,before)
    if(!ids.length){
      if(filmId)filmNotice(filmId)
      return
    }
    timer=setTimeout(()=>{
      if(document.getElementById('theatre').open)show(ids,true,undefined,filmId)
    },state.still?0:delay)
  }
  return {refresh,read,open,has,preview,unlocked,celebrate,cancel}
}
