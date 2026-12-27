// 以已校验的通关记录为准。存档只额外记录哪些纪念品已被翻看。
const keepsakeItems=[
  {id:'cloud',film:'cloud',kind:'拍立得',title:'穗禾的拍立得',hint:'抵达云桥尽头，展开穗羽扇。无需集齐羽毛。',
    src:'./assets/cloud/suihe.jpg',alt:'穗禾双手比耶，白边上写着杀青快乐。'},
  {id:'behind',film:'cloud',kind:'幕后照',title:'穗禾的幕后照',hint:'在同一趟云桥上收齐两白一金，带着三根羽毛抵达终点。',
    src:'./assets/cloud/behind.jpg',alt:'手中举着穗禾拍立得的幕后合影。',earned:s=>s.fan && s.fan.length===3},
  {id:'letter',film:'curtain',kind:'信件',title:'柳如烟的信',hint:'收齐六张戏票和三页剧本，谢幕时连续完成四个动作。',
    earned:s=>s.curtain===true},
  {id:'duel',film:'duel',kind:'拍立得',title:'姒婴的拍立得',hint:'在《赤伞破阵》中选择「开始闯关」，打通三幕。回合练习不计入。',
    src:'./assets/siying/portrait.jpg',alt:'手持的拍立得里，白发红衣的姒婴在镜头前比耶。',earned:s=>Number.isSafeInteger(s.siyingBest) && s.siyingBest>0}
]
function unlockedKeepsakes(state){
  return keepsakeItems.filter(item=>state.films.includes(item.film) && (!item.earned || item.earned(state))).map(item=>item.id)
}
if(typeof module!=='undefined')module.exports={unlockedKeepsakes,keepsakeItems}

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
  function preview(film){
    const item=keepsakeItems.find(entry=>entry.film===film)
    if(!item)return ''
    const stamp=state.films.includes(film)?'✓ ':''
    return stamp+(unread(item.id)?'新收藏':has(item.id)?'已收藏':'待解锁')+' · '+item.kind
  }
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
        image.src=item.src
      }else add(slot,'span','keepsake-envelope','✦')
      add(card,'strong','',item.title)
      add(card,'small','',earned?'翻看'+item.kind:'查看解锁条件')
      add(card,'b','keepsake-new','NEW').dataset.badge=item.id
      card.addEventListener('click',()=>open(item.id))
    }
    badges()
  }
  function cancel(){
    clearTimeout(timer)
    if(sound)sound.pause()
    if(viewer){
      viewer.close()
      viewer.remove()
      viewer=null
    }
  }
  // 同一局可能拿到两件。先存通关进度，再逐件展示，中途离开也不会丢失。
  function show(ids,fresh,sky){
    const item=keepsakeItems.find(entry=>entry.id===ids[0])
    if(!item)return
    const earned=has(item.id)
    const dialog=viewer=add(document.body,'dialog','keepsake-viewer'+(fresh?' revealing':''))
    dialog.setAttribute('aria-label',item.title)
    const label=add(dialog,'div','keepsake-label')
    add(label,'small','',fresh?'✦ 新解锁 ✦':earned?'纪念册 · '+item.kind:'尚未解锁')
    add(label,'strong','',item.title)
    if(!earned)add(dialog,'p','',item.hint)
    else if(item.src){
      const frame=add(dialog,'div','keepsake-frame')
      const photo=add(frame,'img','')
      photo.alt=item.alt
      photo.src=item.src
    }else add(dialog,'p','keepsake-letter',CurtainRules.letter)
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
    if(fresh && item.src && IslandSound.level('fx')){
      sound=new Audio('./assets/neon/shutter.wav')
      sound.volume=IslandSound.level('fx')
      sound.play().catch(()=>{})
    }
  }
  function open(id,sky){
    cancel()
    show([id],false,sky)
  }
  function celebrate(before,delay){
    const ids=unlocked().filter(id=>!before.includes(id))
    if(!ids.length)return
    timer=setTimeout(()=>{
      if(document.getElementById('theatre').open)show(ids,true)
    },state.still?0:delay)
  }
  return {refresh,read,open,has,preview,unlocked,celebrate,cancel}
}
