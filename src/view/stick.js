'use strict'
// 只接收画面横轴上的位移。杆帽的行程连续，人物仍按原规则定速移动。
function stickAxis(dx,radius){
  const offset=radius>0?Math.max(-1,Math.min(1,dx/radius)):0
  return {offset,direction:Math.abs(offset)<.18?0:Math.sign(offset)}
}
if(typeof module!=='undefined')module.exports={stickAxis}

// 穗禾和姒婴各持有自己的按住状态。改变方向时只更新当前指针，不打断另一手。
function bindHorizontalStick(base,held,onStart){
  let stickId=null
  base.tabIndex=0
  base.setAttribute('role','slider')
  base.setAttribute('aria-label','左右移动')
  base.setAttribute('aria-valuemin','-1')
  base.setAttribute('aria-valuemax','1')
  function moveStick(dx,radius){
    const {offset,direction}=stickAxis(dx,radius)
    if(stickId!==null){
      if(direction)held.set(stickId,direction<0?'left':'right')
      else held.delete(stickId)
    }
    base.style.setProperty('--travel',offset*100+'%')
    base.setAttribute('aria-valuenow',direction)
    base.setAttribute('aria-valuetext',['向左','停止','向右'][direction+1])
  }
  moveStick(0,1)
  function drag(e){
    if(e.pointerId!==stickId)return
    const r=base.getBoundingClientRect(),turned=IslandViewport.current.turned
    const {x}=IslandViewport.delta(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,turned)
    moveStick(x,(turned?r.height:r.width)/2)
  }
  base.addEventListener('pointerdown',e=>{
    if(e.button!==0 || stickId!==null)return
    e.preventDefault();base.setPointerCapture(e.pointerId)
    if(onStart)onStart()
    stickId=e.pointerId;drag(e)
  })
  base.addEventListener('pointermove',drag)
  base.addEventListener('contextmenu',e=>e.preventDefault())
  for(const event of ['pointerup','pointercancel','lostpointercapture'])base.addEventListener(event,e=>{
    if(e.pointerId!==stickId)return
    release()
  })

  function release(){
    moveStick(0,1)
    stickId=null
  }
  return release
}
