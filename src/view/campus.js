// 只调整地图取景，不改变人物落点和路网。学校屋顶在落点上方约 53 格。
function campusCamera(width,height,wide) {
  const y=Math.round(wide ? height*.55 : height*.40-56)
  const room=Math.min(width*(wide ? .34 : 1)/81,(y-54)/54)
  return {
    scale:Math.max(2,Math.floor(room)),
    x:Math.round(width*(wide ? .17 : .5)),y
  }
}

// 大图、缩略图、说明、缩略图焦点。两条完整路径供离线打包器收集。
const campusPhotos={
  dance:[
    ['./assets/campus/dance-5.jpg','./assets/campus/thumb/dance-5.jpg','春日留影','50% 29%'],
    ['./assets/campus/dance-4.jpg','./assets/campus/thumb/dance-4.jpg','四人合影','50% 21%'],
    ['./assets/campus/dance-2.jpg','./assets/campus/thumb/dance-2.jpg','舞蹈教室'],
    ['./assets/campus/dance-1.jpg','./assets/campus/thumb/dance-1.jpg','围桌小聚','50% 32%'],
    ['./assets/campus/dance-3.jpg','./assets/campus/thumb/dance-3.jpg','教室里的合影'],
    ['./assets/campus/dance-6.jpg','./assets/campus/thumb/dance-6.jpg','一起挥手']
  ],
  academy:[
    ['./assets/campus/academy-3.jpg','./assets/campus/thumb/academy-3.jpg','军训合照'],
    ['./assets/campus/academy-4.jpg','./assets/campus/thumb/academy-4.jpg','舞台留影'],
    ['./assets/campus/academy-2.jpg','./assets/campus/thumb/academy-2.jpg','纪念戒指'],
    ['./assets/campus/academy-1.jpg','./assets/campus/thumb/academy-1.jpg','树下合影','50% 35%'],
    ['./assets/campus/academy-6.jpg','./assets/campus/thumb/academy-6.jpg','学士帽合影']
  ]
}

function createCampusGallery(panel,openPanel,frame) {
  'use strict'
  const $=id=>document.getElementById(id)
  const album=$('campus'), grid=$('campus-grid'), strip=$('campus-strip')
  const viewer=$('campus-viewer'), photo=$('campus-photo')
  const note=$('campus-note'), back=$('campus-back'), count=$('campus-count')
  const title=$('campus-title'), allButton=$('campus-all'), filmButton=$('campus-film')
  const number=n=>String(n).padStart(2,'0')
  let photos=null, index=0, large=false, touch=null, returnTo=null
  function show(next) {
    index=(next+photos.length)%photos.length
    // 先用胶片缩略图，切图或关闭后不允许迟到的大图替换当前照片。
    const [src,preview,alt]=photos[index]
    title.textContent=alt
    const image=photo.firstElementChild
    image.src=preview
    image.alt=alt
    const full=new Image()
    full.alt=alt
    full.onload=()=>{
      if (photos && !viewer.hidden && photos[index][0]===src && image===photo.firstElementChild) {
        full.onload=null
        photo.replaceChild(full,image)
      }
    }
    full.src=src
    count.textContent=number(index+1)+' / '+number(photos.length)
    for (const list of [strip,grid]) {
      Array.from(list.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)))
    }
  }
  function overview(all,next=index) {
    album.classList.toggle('campus-overview',all)
    grid.hidden=note.hidden=!all
    strip.hidden=viewer.hidden=all
    allButton.setAttribute('aria-pressed',String(all))
    filmButton.setAttribute('aria-pressed',String(!all))
    if (all) {
      title.textContent='照片总览'
      count.textContent='共 '+photos.length+' 张'
      grid.children[index].focus({preventScroll:true})
    } else {
      show(next)
      photo.focus({preventScroll:true})
    }
  }
  function zoom(enabled) {
    large=enabled
    album.classList.toggle('campus-large',large)
    panel.classList.toggle('campus-full',large)
    photo.setAttribute('aria-pressed',String(large))
    photo.setAttribute('aria-label',large?'退出全屏':'全屏查看照片')
    back.hidden=!large
    $('campus-modes').hidden=large
    if (panel.open) photo.focus({preventScroll:true})
  }
  allButton.addEventListener('click',()=>overview(true))
  filmButton.addEventListener('click',()=>{if (viewer.hidden) overview(false)})
  back.addEventListener('click',()=>zoom(false))
  panel.addEventListener('cancel',e=>{
    if (!photos || (!large && !viewer.hidden)) return
    e.preventDefault()
    if (large) zoom(false)
    else overview(false)
  })
  panel.addEventListener('close',()=>{
    if (!photos || panel.open) return
    panel.classList.remove('campus-open','campus-replay','campus-offmap')
    const resume=returnTo
    returnTo=null
    zoom(false)
    photos=touch=null
    grid.textContent=strip.textContent=''
    photo.firstElementChild.removeAttribute('src')
    frame(null)
    if (resume) resume()
  })
  $('campus-prev').addEventListener('click',()=>show(index-1))
  $('campus-next').addEventListener('click',()=>show(index+1))
  panel.addEventListener('keydown',e=>{
    if (!photos || viewer.hidden || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key!=='ArrowRight' && e.key!=='ArrowLeft') return
    e.preventDefault()
    show(index+(e.key==='ArrowRight'?1:-1))
    if (strip.contains(e.target)) strip.children[index].focus({preventScroll:true})
  })

  // 触摸和鼠标都在抬起时判定轻点或横划，避免滑完又触发放大。
  photo.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return
    touch={id:e.pointerId,x:e.clientX,y:e.clientY}
    photo.setPointerCapture(e.pointerId)
  })
  photo.addEventListener('pointerup',e=>{
    if (!touch || e.pointerId!==touch.id) return
    const {x,y}=IslandViewport.delta(e.clientX-touch.x,e.clientY-touch.y,IslandViewport.current.turned)
    touch=null
    if (Math.abs(x)>32 && Math.abs(x)>Math.abs(y)) show(index+(x>0?-1:1))
    else if (Math.hypot(x,y)<10) zoom(!large)
  })
  photo.addEventListener('lostpointercapture',()=>{touch=null})
  window.addEventListener('islandlayout',()=>{touch=null})
  photo.addEventListener('click',e=>{if (!e.detail || !window.PointerEvent) zoom(!large)})

  return (stop,icon,caption,onReturn)=>{
    photos=campusPhotos[stop.id]
    returnTo=typeof onReturn==='function' ? onReturn : null
    panel.classList.toggle('campus-replay',!!returnTo)
    panel.classList.toggle('campus-offmap',$('explore').hidden)
    $('campus-place').lastElementChild.textContent=stop.name
    note.firstElementChild.src=icon
    note.lastElementChild.textContent=caption
    photos.forEach(([,preview,alt,focus],i)=>{
      const cell=document.createElement('button')
      const thumb=new Image()
      thumb.src=preview
      thumb.alt=alt
      thumb.draggable=false
      if (focus) thumb.style.objectPosition=focus
      cell.appendChild(thumb)
      const small=cell.cloneNode(true)
      small.addEventListener('click',()=>show(i))
      strip.appendChild(small)
      cell.addEventListener('click',()=>overview(false,i))
      grid.appendChild(cell)
    })
    panel.classList.add('campus-open')
    frame(stop)
    openPanel('campus',stop.name+'相册')
    // 两校都以胶片末格的横向合照开场，缩略图顺序不变。
    overview(false,photos.length-1)
  }
}
if (typeof module!=='undefined') module.exports={campusCamera,campusPhotos}
