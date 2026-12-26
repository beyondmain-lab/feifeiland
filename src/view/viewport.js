// 页面共用同一个方向。只保存本页的选择，宿主自己转为横屏时取消额外旋转。
const IslandViewport = (() => {
  'use strict'
  function measure(w,h,manual) {
    const canTurn=h>w && h>=480
    const turned=canTurn && manual
    const width=turned?h:w, height=turned?w:h
    const landscape=width>height && width>=480
    return {canTurn,turned,width,height,landscape,compact:landscape && height<=560}
  }
  // 画面顺时针旋转后，右方对应屏幕下方，下方对应屏幕左方。
  function point(rect,x,y,turned) {
    return turned ? {x:y-rect.top,y:rect.left+rect.width-x} : {x:x-rect.left,y:y-rect.top}
  }
  function delta(dx,dy,turned) {
    return turned ? {x:dy,y:-dx} : {x:dx,y:dy}
  }
  function canvasX(rect,x,y,turned) {
    const ratio=point(rect,x,y,turned).x/(turned?rect.height:rect.width)
    return 192*Math.max(0,Math.min(1,ratio))
  }
  let current
  function init() {
    const root=document.documentElement
    const buttons=document.querySelectorAll('.rotate-view')
    function update(manual) {
      current=measure(window.innerWidth,window.innerHeight,manual)
      const {turned,canTurn,landscape,compact,height}=current
      root.classList.toggle('turned',turned)
      root.classList.toggle('stacked',!landscape)
      root.classList.toggle('short',height<=640)
      root.classList.toggle('compact',compact)
      root.classList.toggle('low',compact && height<=400)
      for (const button of buttons) {
        button.hidden=!canTurn
        button.textContent=turned?'竖屏':'横屏'
        button.title=turned?'恢复竖屏':'横屏游玩，请将手机向左转'
        button.setAttribute('aria-label',button.title)
      }
      window.dispatchEvent(new Event('islandlayout'))
    }
    for (const button of buttons) button.addEventListener('click',()=>update(!current.turned))
    window.addEventListener('resize',()=>update(current.turned))
    update(false)
  }
  return {init,measure,point,delta,canvasX,get current(){return current}}
})()
if (typeof module!=='undefined') module.exports=IslandViewport
