// 页面共用同一个方向。只保存本页的选择，宿主自己转为横屏时取消额外旋转。
const IslandViewport = (() => {
  'use strict'
  function measure(w,h,manual,freeWidth=w,freeHeight=h) {
    const canTurn=h>w && h>=480
    const turned=canTurn && manual
    // 方向由窗口决定，排版按去除安全区后的空间决定。窄平板同样需要紧凑的双栏。
    const width=turned?freeHeight:freeWidth, height=turned?freeWidth:freeHeight
    const landscape=turned || (w>h && w>=480)
    return {canTurn,turned,width,height,landscape,compact:landscape && (height<=560 || width<760)}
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
  // 仅这些控件已用 Pointer Events 完成点按、长按及释放，不依赖触摸生成的 click。
  const pads=[
    '#viewport','.cloud-stick','.cloud-jump','.siying-run .sy-pad',
    '.curtain-pad .left','.curtain-pad .right','.curtain-pad .jump','.curtain-pad .hide',
    '.huo-field','.huo-stick','.huo-key','.qin-keys','.heart-hold','.heart-board'
  ].join(',')
  function protectTouch(type,count,pad,native) {
    if(native)return false
    if(type==='touchstart')return count>1 || pad
    if(type==='touchmove')return count>1
    return type==='gesturestart' || type==='gesturechange' || type==='dblclick' ||
      type==='selectstart' || type==='contextmenu' || type==='dragstart'
  }
  function guardPlayArea(area) {
    function guard(event) {
      if(!event.cancelable || event.defaultPrevented)return
      const reel=area.dataset.reel
      if(reel==='menu' || reel==='opening')return
      const count=event.touches?event.touches.length:0
      if(event.type==='touchmove' && count<2)return
      // 选词可能从文字节点开始。输入与可保存图片仍交给系统。
      const target=event.target.nodeType===1?event.target:event.target.parentElement
      if(!target)return
      const native=!!target.closest('input,textarea,select,[contenteditable],a[href],.neon-export,.finale-print')
      const pad=event.type==='touchstart' && !!window.PointerEvent && !!target.closest(pads)
      if(protectTouch(event.type,count,pad,native))event.preventDefault()
    }
    // 部分手机仍会在两手跨控件操作时启动原生缩放。只取消默认手势，
    // 保留 pointerdown/move/up、指针捕获和普通按钮的单指 click。
    for(const type of ['touchstart','touchmove','gesturestart','gesturechange','dblclick',
      'selectstart','contextmenu','dragstart'])
      area.addEventListener(type,guard,{capture:true,passive:false})
  }
  let current
  function init() {
    const root=document.documentElement
    const size=document.createElement('div')
    size.className='viewport-size'
    size.setAttribute('aria-hidden','true')
    document.body.appendChild(size)
    const buttons=document.querySelectorAll('.rotate-view')
    guardPlayArea(document.getElementById('explore'))
    guardPlayArea(document.getElementById('theatre'))
    function update(manual) {
      const w=window.innerWidth,h=window.innerHeight
      const next=measure(w,h,manual,size.offsetWidth || w,size.offsetHeight || h)
      if(current && Object.keys(next).every(key=>next[key]===current[key]))return
      current=next
      const {turned,canTurn,landscape,compact,height}=current
      root.classList.toggle('turned',turned)
      root.classList.toggle('stacked',!landscape)
      root.classList.toggle('short',height<=640)
      root.classList.toggle('compact',compact)
      root.classList.toggle('low',compact && height<=400)
      root.classList.toggle('narrow',current.width<=690)
      for (const button of buttons) {
        button.hidden=!canTurn
        button.textContent=turned?'竖屏':'横屏'
        button.title=turned?'恢复竖屏':'横屏游玩，请将手机向左转'
        button.setAttribute('aria-label',button.title)
      }
      window.dispatchEvent(new Event('islandlayout'))
    }
    for (const button of buttons) button.addEventListener('click',()=>update(!current.turned))
    const refresh=()=>update(current.turned)
    window.addEventListener('resize',refresh)
    update(false)
    if(window.ResizeObserver)new ResizeObserver(refresh).observe(size)
    return {refresh,reset:()=>update(false)}
  }
  return {init,measure,point,delta,canvasX,protectTouch,get current(){return current}}
})()
if (typeof module!=='undefined') module.exports=IslandViewport
