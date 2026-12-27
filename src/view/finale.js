'use strict'
function createFinaleView({film,canvas,stats,mission,desk,cue,note,element,state,store,start,toMap,opening}){
  const rules=FinaleRules,total=rules.questions.length
  const screen=desk.parentNode.parentNode
  function poster(preview,src){
    const portrait=new Image(),complete=ReelRules.progress.cleared(state,'finale')
    portrait.onload=()=>drawFinale(preview,portrait,complete?total:0,complete,true)
    portrait.src=src
  }
  function stop(){
    film.classList.remove('finale-lit','finale-dim','finale-gallery','closing-frame')
    screen.removeAttribute('aria-describedby')
  }
  function show(people){
    let s={phase:'intro',lit:0},starlight=state.finale
    function button(text,run,cls=''){
      const b=element('button',desk,cls,text)
      b.addEventListener('click',()=>{
        if(film.open && b.isConnected)run()
      })
      return b
    }
    function turn(next){
      s=next
      render()
    }
    function select(i){
      const next=rules.answer(s,i)
      if(next===s)return
      if(next.phase==='end'){
        if(!state.finale){
          state.finale=true
          store()
        }
        starlight=true
      }
      IslandSound.fx(next.wrong?'tap':next.phase==='end'?'stamp':'arrive')
      turn(next)
    }
    function render(){
      opening.hide()
      stop()
      const {phase,lit,wrong}=s
      const gallery=phase==='gallery',ending=phase==='end'
      const q=rules.questions[phase==='memory'?lit-1:lit]
      screen.setAttribute('aria-describedby','reel-stats mission')
      film.classList.toggle('finale-gallery',gallery)
      film.classList.toggle('finale-lit',phase==='memory' || ending)
      film.classList.toggle('finale-dim',!!wrong)
      desk.className=''
      desk.textContent=cue.textContent=''
      drawFinale(canvas,people,lit,starlight,ending || gallery)
      canvas.setAttribute('aria-label',ending || gallery?'十周年纪念立绘 · 星光菲':'北京记忆长廊，已点亮 '+lit+' 盏灯')
      note.textContent=!document.getElementById('storage-message').hidden?'存储不可用，奖励仅本次有效。':
        state.finale?'已解锁「'+rules.skin+'」与纪念立绘':'长廊灯火  '+lit+' / '+total
      if(!gallery){
        const lights=element('span',desk,'wide finale-lamps')
        lights.setAttribute('role','img')
        lights.setAttribute('aria-label','记忆长廊已点亮 '+lit+' / '+total)
        rules.questions.forEach((_,i)=>element('i',lights,i<lit?'lit':i===lit && phase==='question'?'here':''))
      }
      if(phase==='intro'){
        stats.textContent='北京 · 记忆长廊'
        mission.textContent=rules.opening
        button('开始回答',()=>turn(rules.begin()),'major wide')
        if(state.finale){
          button('重温结局',()=>turn({phase:'end',lit:total}))
          button(starlight?'换回原装':'换上星光菲',()=>{
            starlight=!starlight
            render()
          })
        }
      }else if(phase==='question'){
        stats.textContent=(lit+1)+' / '+total+'  ·  '+q.group
        mission.textContent=q.ask
        if(wrong)cue.textContent=rules.retry
        q.options.forEach((option,i)=>{
          const b=button(option,()=>select(i),'wide finale-choice')
          b.setAttribute('data-letter','ABC'[i])
        })
      }else if(phase==='memory'){
        stats.textContent=q.group+'  ·  已点亮 '+lit+' / '+total
        mission.textContent=q.line
        button(lit===total-1?'走向终局':'继续前行',()=>turn(rules.next(s)),'major wide')
      }else if(ending){
        film.classList.add('closing-frame')
        stats.textContent='十年胶片，终成星河。'
        mission.textContent=rules.ending
        element('span',mission,'finale-farewell',rules.farewell)
        button('查看纪念立绘',()=>turn({phase:'gallery',lit:total}),'major wide')
        button('再答一次',()=>turn(rules.begin()),'result-retry')
        button('回到地图',toMap,'result-map')
      }else{
        stats.textContent=''
        mission.textContent=rules.skin
        button('返回结局',()=>turn({phase:'end',lit:total}),'wide')
      }
      film.scrollTop=screen.scrollTop=desk.parentNode.scrollTop=0
      if(phase==='intro')opening.show('finale')
      else screen.focus({preventScroll:true})
    }
    render()
  }
  return {poster,show,stop}
}
