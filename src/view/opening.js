'use strict'

// 片头只提供文案和线稿。未指定主按钮的影片直接采用本关的模式选择。
const openingFilms={
  cover:{
    play:'坐到工位前',line:'找齐春日唇色的素材，争取准时下班。',
    mark:'M4 3h12v18H4zM7 7h6M7 11h3M19 6v10l1 3 1-3V6z'
  },
  cloud:{
    play:'踏上云桥',line:'从晴空飞到落日，借风拾起两白一金。',
    mark:'M3 21 16 8M7 17C3 8 14 3 21 3c0 4-1 7-3 9l-5 1 3 1q-4 5-9 3Z'
  },
  lantern:{
    line:'寻回五页灯俗，写下心愿，送灯入河。',
    mark:'M9 4h6M12 2v2M9 18h6M12 18v4M10 5c-8 0-8 12 0 12h4c8 0 8-12 0-12zM11 5q-5 6 0 12M13 5q5 6 0 12'
  },
  curtain:{
    line:'穿过四间后台，找回戏票和剧本。',
    mark:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 5v2m0 4v2m0 4v2M7 10h4m-4 4h2'
  },
  hongluan:{
    play:'去采桃花',line:'从一捧新鲜花瓣，做到一碟桃花糕。',
    mark:'M12 15a3 3 0 1 0 0-6 3 3 0 1 0 0 6M8 7c-1-6 9-6 8 0 6-2 8 7 2 7 4 5-4 10-6 4-2 6-10 1-6-4C0 14 2 5 8 7Z'
  },
  neon:{
    play:'打开衣橱',line:'挑一身旗袍，拍下今晚的封面。',
    mark:'M3 7h5l1-3h6l1 3h5v13H3zM12 17a4 4 0 1 0 0-8 4 4 0 1 0 0 8M18 10h.1'
  },
  duel:{
    mark:'M2 12C4 1 20 1 22 12Q17 9 12 12 7 9 2 12ZM12 2v2m0 8v7q0 5-4 2M7 10q1-4 5-6 4 2 5 6'
  },
  qin:{
    line:'轻点、按住、滑弦，弹完这首曲子。',
    mark:'M9 17V6l11-3v13M9 10l11-3M9 17c0-3-7-2-7 2 0 3 7 2 7-2ZM20 15c0-3-7-2-7 2 0 3 7 2 7-2Z'
  },
  escape:{
    line:'推摇杆或拖动画面，开镜射击，取回密函。',
    mark:'M12 20a8 8 0 1 0 0-16 8 8 0 1 0 0 16M12 2v5m0 10v5M2 12h5m10 0h5M12 12h.1'
  },
  kiss:{
    play:'悄悄靠近',line:'趁没人注意时长按，听见动静就松手。',
    mark:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z'
  },
  date:{
    play:'翻开约会簿',line:'从一束花到晚安吻，过一关，赴一次约。',
    mark:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M12 18l-3-3q0-3 3-1 3-2 3 1z'
  },
  detour:{
    play:'翻开手账',line:'四季八关，每过一关，翻开一页故事。',
    mark:'M5 3h14v18H5zM9 3v18M13 3v8l2-2 2 2V3'
  },
  finale:{
    line:(typeof module!=='undefined'?require('../core/finale.js'):FinaleRules).anniversary.line,
    mark:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z'
  }
}
// 番外各自记录收藏，主线及终章按胶片编号展示。
function closingLabel(id,first){
  const rules=typeof module!=='undefined'?require('../core/reels.js'):ReelRules
  if(rules.filmNumber(id))return '菲光胶片 '+rules.filmNumber(id)+(first?' · 新解锁':' · 已收藏')
  const title={kiss:'心动留影',date:'约会簿',detour:'四季手账'}[id]
  return title+(first?' · 新解锁':' · 已收藏')
}
function showClosing(film,first){
  const credit=film.querySelector('#closing-credit')
  credit.textContent=closingLabel(film.dataset.reel,first)
  if(ReelRules.filmNumber(film.dataset.reel)){
    const show=document.createElement('button')
    show.type='button'
    show.dataset.filmCard=film.dataset.reel
    show.textContent='查看'
    show.setAttribute('aria-label','查看'+credit.textContent)
    credit.appendChild(show)
  }
  credit.classList.toggle('first-light',!!first)
  film.classList.add('closing-frame')
  film.scrollTop=film.querySelector('#reel-desk').scrollTop=0
}
function openingIntro(s){
  return (s.id==='duel' && !!s.fight && s.fight.mode==='title') ||
    (s.id==='escape' && s.phase==='brief') ||
    (s.id==='curtain' && s.phase==='intro' && !s.letterOpen) ||
    (s.id==='lantern' && s.mode==='intro')
}
function createOpening({film,canvas,desk,preview,detail,state}){
  const $=id=>document.getElementById(id)
  const root=$('opening'),actions=$('opening-actions'),guide=$('opening-guide')
  const picture=canvas.parentNode, sound=$('reel-sound'), note=$('reel-note')
  const credit=document.createElement('span')
  credit.id='opening-record'
  sound.parentNode.insertBefore(credit,sound)
  let restoreSound=false
  function hide(){
    if(root.hidden)return
    film.dataset.reel=film.dataset.opening
    delete film.dataset.opening
    picture.insertBefore(canvas,$('objects'))
    actions.textContent=''
    root.hidden=true
    if(restoreSound)sound.hidden=true
    restoreSound=false
  }
  function show(id,begin){
    const reel=preview(id)
    const {name,edition,who}=reel
    const {mark,line,play}=openingFilms[id]
    const mission=$('mission').textContent
    const keys=note.querySelector('.curtain-keys')
    let help=''
    if(id==='duel'||id==='escape')help=$('cue').textContent+'\n'+note.textContent
    if(id==='escape')help=desk.querySelector('.huo-route').textContent+'\n'+help
    if(id==='curtain' && keys)help=keys.textContent
    if(id==='qin')help='轻点圆音，长音按到尾端，滑音顺箭头滑向邻弦。双音要同时按下。\n'+note.textContent
    if(id==='cloud')help=note.textContent+'\n未集齐也可以到达终点。'
    if(id==='finale')help=mission
    guide.hidden=!help
    guide.open=false
    guide.querySelector('p').textContent=help
    $('opening-mark').setAttribute('d',mark)
    $('opening-year').textContent=edition
    $('opening-cast').textContent=who
    $('opening-name').textContent=name
    $('opening-name').classList.toggle('long',name.length>6)
    $('opening-line').textContent=line || (id==='curtain'?$('cue').textContent:mission)
    if((id==='duel' && state.siyingBest) || (id==='qin' && !state.qin)){
      credit.textContent=$('reel-stats').textContent
    }else if(ReelRules.ids.includes(id) && !ReelRules.progress.cleared(state,id)){
      credit.textContent=$('film-count').textContent
    }else credit.textContent=detail(id)
    if(id==='hongluan'||id==='neon'){
      restoreSound=sound.hidden
      sound.hidden=false
    }
    if(begin){
      const b=document.createElement('button')
      b.className='major'
      b.textContent=play
      b.addEventListener('click',begin)
      actions.appendChild(b)
    }else{
      // 直接复用开场的按钮和监听器，下一次绘制由原关卡重建控件。
      for(const button of Array.from(desk.children)){
        if(button.tagName==='BUTTON')actions.appendChild(button)
      }
      if(id==='curtain')for(const button of note.querySelectorAll('button'))actions.appendChild(button)
    }
    // 只移动已绘制的画布。按钮与碰撞区留在隐藏的局内容器，开演时原位归还。
    $('opening-art').appendChild(canvas)
    film.dataset.reel='opening'
    film.dataset.opening=id
    root.hidden=false
    root.scrollTop=$('opening-copy').scrollTop=0
    actions.querySelector('.major').focus({preventScroll:true})
  }
  return {show,hide,isIntro:openingIntro,direct:id=>!!openingFilms[id].play}
}
if(typeof module!=='undefined')module.exports={openingFilms,openingIntro,closingLabel}
