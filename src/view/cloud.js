'use strict'
// 小扇按本局拾取数量开合，左右扇区分别使用两根白羽的原始位置。
function cloudOpening(count){
  return [.06,.37,.68,1][count]
}
if(typeof module!=='undefined')module.exports={cloudOpening}

function createCloudView({film,canvas,stats,mission,desk,cue,held,element,press,start,rewards}){
  const {feathers,platforms,camera}=ReelRules
  let ui=null
  function release(){
    if(ui)ui.release()
  }
  function stop(){
    release()
    if(ui){
      ui.fan.remove()
      ui.restart.remove()
      stats.removeAttribute('aria-label')
      stats.removeAttribute('role')
      ui=null
    }
    film.classList.remove('cloud-run')
  }
  function pixel(parent,cls,w,h){
    const c=element('canvas',parent,cls)
    c.width=w;c.height=h
    c.setAttribute('aria-hidden','true')
    return c
  }
  function mark(parent,cls,rows){
    const c=pixel(parent,cls,rows[0].length,rows.length)
    reelBrush(c.getContext('2d')).glyph(0,0,rows,{w:'#fffce9',a:'#acf5f0',g:'#ffd285'})
  }
  function show(s){
    film.classList.add('cloud-run')
    const title=film.querySelector('#reel-title'),sound=film.querySelector('#reel-sound')
    const fan=pixel(title.parentNode,'cloud-fan',64,52)
    title.parentNode.insertBefore(fan,title)
    const restart=element('button',sound.parentNode,'cloud-restart','重开')
    sound.parentNode.insertBefore(restart,sound)
    restart.addEventListener('click',()=>start('cloud'))
    stats.textContent=mission.textContent=''
    stats.setAttribute('role','img')
    const mist=['........wwww........','......ww....ww......','.....w........w.....',
      '...ww.....ww...ww...','..w......w..w....w..','.w......w..ww.....w.',
      '.w.......ww.......w.','..wwwwwwwwwwwwwwww..']
    mark(stats,'cloud-mist',mist)
    const step=element('span',stats,'cloud-step')
    const slots=feathers.map((f,i)=>{
      const c=pixel(stats,'cloud-slot',14,16)
      const g=c.getContext('2d')
      createCloudPainter(g,reelBrush(g)).plume(7,9,i)
      return c
    })
    const g=fan.getContext('2d')
    const draw=createCloudPainter(g,reelBrush(g)).fan
    canvas.setAttribute('aria-label','穗禾 · 向右到扇架。可点云朵跳跃，或用方向键配合空格，长按跳得更高。')
    const stick=element('div',desk,'cloud-stick')
    element('span',stick,'cloud-left')
    const knob=element('span',stick,'cloud-knob')
    mark(knob,'cloud-mist',mist)
    element('span',stick,'cloud-right')
    const release=bindHorizontalStick(stick,held,()=>{s.aim=null})
    const jump=element('button',desk,'cloud-jump')
    mark(jump,'cloud-wings',['......w......','.....www.....','....wwaww....','...wwaaaww...',
      '..wwaa.aaww..','.wwaa...aaww.','..aa.....aa..','.............','wwww.....wwww',
      '.aaaww.wwaaa.','...aaawaaa...','.....awa.....','......a......'])
    element('span',jump,'','跳跃')
    jump.addEventListener('pointerdown',e=>{
      if(e.button!==0)return
      e.preventDefault()
      jump.setPointerCapture(e.pointerId)
      held.set(e.pointerId,'jump')
      s.aim=null
      press('jump')
    })
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      jump.addEventListener(event,e=>held.delete(e.pointerId))
    jump.addEventListener('contextmenu',e=>e.preventDefault())
    jump.addEventListener('click',e=>{if(e.detail===0)press('jump')})
    ui={fan,g,draw,step,slots,restart,stick,jump,release,count:-1,open:0}
    update(s)
  }
  function update(s){
    const u=ui,n=s.taken.length
    if(u.check!==s.check || u.count!==n){
      u.check=s.check
      u.step.textContent=(s.check+1)+' / '+platforms.length
      stats.setAttribute('aria-label','云桥 '+u.step.textContent+'，拾羽 '+n+' / '+feathers.length)
    }
    if(u.count!==n){
      u.slots.forEach((c,i)=>c.classList.toggle('found',s.taken.includes(feathers[i].cloud)))
      u.from=u.open
      u.target=cloudOpening(n)
      u.since=s.time
      u.count=n
    }
    if(u.open!==u.target){
      const t=s.still || !n?1:Math.min(1,(s.time-u.since)/.32)
      u.open=t===1?u.target:u.from+(u.target-u.from)*t
      u.g.clearRect(0,0,64,52)
      u.draw(32,34,s.taken,u.open,0)
    }
    const x=s.x-camera(s.x)
    u.stick.classList.toggle('near',x<37 && s.y>78)
    u.jump.classList.toggle('near',x>155 && s.y>75)
    const tip=s.tip || (s.time<4?'长按跳得更高':'')
    if(cue.textContent!==tip)cue.textContent=tip
  }

  function souvenir(first){
    const thumb=element('button',desk,'cloud-photo wide')
    element('span',thumb,'',first?'拍立得已解锁':'穗禾的拍立得')
    element('span',thumb,'cloud-enlarge','查看')
    thumb.addEventListener('click',()=>rewards.open('cloud'))
    const extra=element('button',desk,'wide',rewards.has('behind')?'翻看幕后':'幕后花絮 · 待解锁')
    extra.addEventListener('click',()=>rewards.open('behind'))
  }
  return {show,update,stop,release,souvenir}
}
