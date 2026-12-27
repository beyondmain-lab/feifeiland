// 只调整地图取景，不改变人物落点和路网。学校屋顶在落点上方约 53 格。
function campusCamera(width,height,wide) {
  const room=wide ? Math.min(width*.41/81,(height*.65-34)/54) :
    Math.min(width/81,(height*.39-96)/54)
  return {
    scale:Math.max(2,Math.floor(room)),
    x:Math.round(width*(wide ? .21 : .5)),
    y:Math.round(wide ? height*.66 : height*.39-47)
  }
}

const campusPhotos={
  dance:[
    ['./assets/campus/dance-5.jpg','春日留影','50% 29%'],
    ['./assets/campus/dance-4.jpg','四人合影','50% 21%'],
    ['./assets/campus/dance-2.jpg','舞蹈教室'],
    ['./assets/campus/dance-1.jpg','围桌小聚','50% 32%'],
    ['./assets/campus/dance-3.jpg','教室里的合影'],
    ['./assets/campus/dance-6.jpg','一起挥手']
  ],
  academy:[
    ['./assets/campus/academy-3.jpg','军训合照'],
    ['./assets/campus/academy-4.jpg','舞台留影'],
    ['./assets/campus/academy-2.jpg','纪念戒指'],
    ['./assets/campus/academy-1.jpg','树下合影','50% 35%'],
    ['./assets/campus/academy-6.jpg','学士帽合影']
  ]
}

function createCampusGallery(panel,openPanel,frame) {
  'use strict'
  const $=id=>document.getElementById(id)
  const album=$('campus'), grid=$('campus-grid'), strip=$('campus-strip')
  const viewer=$('campus-viewer'), photo=$('campus-photo'), image=photo.firstElementChild
  const note=$('campus-note'), back=$('campus-back'), count=$('campus-count')
  const number=n=>String(n).padStart(2,'0')
  let photos=null, index=0, large=false, touch=null
  function show(next) {
    index=(next+photos.length)%photos.length
    image.src=photos[index][0]
    image.alt=photos[index][1]
    count.textContent=number(index+1)+' / '+number(photos.length)
    Array.from(strip.children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)))
  }
  function overview(all) {
    grid.hidden=note.hidden=!all
    strip.hidden=viewer.hidden=all
    back.textContent=all?'×':''
    back.setAttribute('aria-label',all?'关闭相册':'全部照片')
    if (all) count.textContent='共 '+photos.length+' 张'
  }
  function zoom(enabled) {
    large=enabled
    album.classList.toggle('campus-large',large)
    panel.classList.toggle('campus-full',large)
    photo.setAttribute('aria-pressed',String(large))
    photo.setAttribute('aria-label',large?'退出全屏':'全屏查看照片')
    back.setAttribute('aria-label',large?'退出全屏':'全部照片')
    if (panel.open) photo.focus({preventScroll:true})
  }
  function previousLevel() {
    if (large) zoom(false)
    else if (!viewer.hidden) {
      overview(true)
      grid.children[index].focus({preventScroll:true})
    } else panel.close()
  }
  back.addEventListener('click',previousLevel)
  panel.addEventListener('cancel',e=>{
    if (!photos || viewer.hidden) return
    e.preventDefault()
    previousLevel()
  })
  panel.addEventListener('close',()=>{
    if (!photos || panel.open) return
    panel.classList.remove('campus-open')
    zoom(false)
    photos=touch=null
    grid.textContent=strip.textContent=''
    image.removeAttribute('src')
    frame(false)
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

  return (stop,icon,caption)=>{
    photos=campusPhotos[stop.id]
    index=0
    const title=stop.name+'相册'
    $('campus-title').textContent=title
    note.firstElementChild.src=icon
    note.lastElementChild.textContent=caption
    photos.forEach(([src,alt,focus],i)=>{
      const cell=document.createElement('button')
      const thumb=new Image()
      thumb.src=src
      thumb.alt=alt
      thumb.draggable=false
      if (focus) thumb.style.objectPosition=focus
      cell.appendChild(thumb)
      const small=cell.cloneNode(true)
      small.addEventListener('click',()=>show(i))
      strip.appendChild(small)
      cell.dataset.number=number(i+1)
      cell.addEventListener('click',()=>{
        overview(false)
        show(i)
        photo.focus({preventScroll:true})
      })
      grid.appendChild(cell)
    })
    overview(true)
    panel.classList.add('campus-open')
    frame(true)
    openPanel('campus',title)
    grid.firstElementChild.focus({preventScroll:true})
  }
}
if (typeof module!=='undefined') module.exports={campusCamera,campusPhotos}
