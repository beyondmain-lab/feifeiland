'use strict'
function createPeachView({film,canvas,objects,stats,mission,desk,cue,note,element,paint,render}){
  const rules=PeachRules
  const screen=document.getElementById('screening')
  const pantry=element('div',screen,'peach-pantry')
  const steps=element('ol',screen,'peach-steps')
  steps.setAttribute('aria-label','桃花糕制作进度')
  pantry.hidden=steps.hidden=true
  const replay=document.getElementById('replay')
  const order='我想要一份带着桃花香气的糕点。'
  let active=null, frame=0, last=0, pointer, reading, context
  const sounds={song:'./assets/sound/peach.wav',water:'./assets/lantern/river.wav',
    petals:'./assets/lantern/page.wav',bell:'./assets/lantern/ding.wav'}
  const tracks={}
  const loadTrack=IslandSound.library('hongluan',tracks,sounds,'song')
  function hush(){
    Object.keys(tracks).forEach(k=>tracks[k].pause())
    // 舍弃尚未播完的蒸汽声，恢复后不再续播。
    if(context && context.close)Promise.resolve(context.close()).catch(()=>{})
    context=null
  }
  // 木勺与蒸汽用短促的滤波噪声，其他声音复用随包的原创素材。
  function kitchen(steam){
    if(!window.AudioContext || !IslandSound.level('fx'))return
    if(!context)context=new AudioContext()
    if(context.state==='suspended')context.resume().catch(()=>{})
    const length=steam ? .76:.3, buffer=context.createBuffer(1,Math.floor(context.sampleRate*length),context.sampleRate)
    const channel=buffer.getChannelData(0)
    for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
    const noise=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain()
    noise.buffer=buffer
    filter.type='bandpass'
    const at=context.currentTime
    filter.frequency.setValueAtTime(steam?2600:380,at)
    filter.frequency.linearRampToValueAtTime(steam?4400:900,at+length)
    gain.gain.setValueAtTime(.001,at)
    gain.gain.linearRampToValueAtTime((steam ? .07:.19)*IslandSound.level('fx'),at+length*.18)
    gain.gain.exponentialRampToValueAtTime(.001,at+length)
    noise.connect(filter).connect(gain).connect(context.destination)
    noise.start()
  }
  function play(key){
    if(!active || document.hidden || !IslandSound.level(key==='song'?'music':'fx'))return
    try{
      if(key==='stir'||key==='steam')return kitchen(key==='steam')
      const a=loadTrack(key)
      if(key==='song'){
        if(!a.paused)return
        a.loop=true
        IslandSound.volume(a,'music',.36)
      }else{
        a.currentTime=0
        IslandSound.volume(a,'fx',.52)
      }
      const p=a.play()
      if(p)p.catch(()=>{})
    }catch(error){/* 无音频能力时仍能完成订单。 */}
  }
  function stop(){
    if(!active)return
    active=null
    cancelAnimationFrame(frame)
    hush()
    pantry.textContent=steps.textContent=''
    pantry.hidden=steps.hidden=true
    replay.textContent='重新开始'
    last=0
  }
  document.addEventListener('visibilitychange',()=>{
    last=0
    if(document.hidden)hush()
    else if(active && !active.done)play('song')
  })
  function use(s,key){
    if(s!==active || !film.open || s.done)return
    s.lastPick=key.startsWith('pick')?Number(key.slice(-1)):-1
    const old=s.step
    rules.act(s,key)
    s.elapsed=0
    if(old!==s.step)document.getElementById('reel-desk').scrollTop=0
    play('song')
    if(!s.done)play(key==='plate'?'bell':key==='steam'?'steam':key==='stir'?'stir':
      key==='wash'||key==='soak'?'water':'petals')
    render()
  }
  function button(parent,s,key,label,cls=''){
    const b=element('button',parent,cls,label)
    b.type='button'
    if(key){
      b.dataset.action=key
      b.addEventListener('click',()=>use(s,key))
    }else b.disabled=true
    return b
  }
  function spot(s,key,label,x,y){
    const b=button(objects,s,key,'','peach-spot')
    b.setAttribute('aria-label',label)
    b.style.left=x/192*100+'%'
    b.style.top=y/108*100+'%'
  }
  function gauge(s){
    const [lo,hi]=rules.zones[s.step]
    const bar=element('div',stats,'peach-bar')
    bar.style.setProperty('--lo',lo+'%')
    bar.style.setProperty('--hi',hi+'%')
    pointer=element('i',bar,'')
    reading=element('span',stats,'peach-reading')
    update(s)
  }
  function update(s){
    if(!pointer)return
    pointer.style.left=rules.level(s)+'%'
    const z=rules.zone(s)
    let text=['偏低','正好','偏高'][z+1]
    if(s.step===1)text=s.washes?text+' · 沥水 +'+rules.points(s)+' 分':'先轻洗一次'
    if(s.step===2)text+=' · 搅拌 +'+rules.points(s)+' 分'
    if(s.step===4){
      if(s.burnt)text='焦了一点'
      else if(s.hot>0)text='快撤柴！'
      else if(!z)text='稳火 '+Math.floor(s.held)+' / '+rules.steamTime+' 秒'
      else text=z<0?'火弱 · 添柴':'火旺 · 撤柴'
    }
    if(reading.textContent!==text)reading.textContent=text
    if(s.step===4 && s.fire){
      const words=s.held>=10?'闻到了吗？桃花的香气，刚刚好。':
        s.held>=4?'在细花流做饭时，我也喜欢这样静静等着。':s.tip
      if(cue.textContent!==words)cue.textContent=words
    }
  }
  function loop(now){
    const s=active
    if(!s || !film.open)return
    const dt=last?Math.min(.1,(now-last)/1000):0
    last=now
    if(!document.hidden && (!document.hasFocus || document.hasFocus())){
      if(!s.still)s.time+=dt
      s.elapsed+=dt
      const step=s.step,burnt=s.burnt
      rules.tick(s,dt)
      if(step!==s.step || burnt!==s.burnt){
        s.elapsed=0
        play(s.burnt?'steam':'bell')
        render()
        return
      }
      update(s)
      if(!s.still && Math.floor(s.time*15)!==Math.floor((s.time-dt)*15))paint(s)
    }
    frame=requestAnimationFrame(loop)
  }
  function draw(s){
    cancelAnimationFrame(frame)
    if(active!==s){
      active=s
      pantry.hidden=steps.hidden=false
      s.time=s.elapsed=0
      replay.textContent='重新制作'
    }
    pointer=null
    pantry.textContent=steps.textContent=''
    if(!s.done){
      note.textContent=''
      const sound=element('button',note,'peach-sound',IslandSound.muted?'开启声音':'静音')
      sound.addEventListener('click',()=>{
        IslandSound.toggle()
        sound.textContent=IslandSound.muted?'开启声音':'静音'
        if(IslandSound.muted)hush()
        else play('song')
      })
    }
    const mixing=s.added.length===4
    const pick=rules.blossoms.findIndex((_,i)=>!s.picked.includes(i))
    const next=rules.petals.findIndex((_,i)=>!s.shaped.includes(i))
    const ingredient=rules.ingredients.findIndex((_,i)=>!s.added.includes(i))
    rules.steps.forEach((label,i)=>{
      const current=i===s.step && !s.done
      const complete=i<s.step || s.done
      const item=element('li',steps,current?'working':complete?'served':'',complete?'✓ '+label:label)
      if(current)item.setAttribute('aria-current','step')
    })
    rules.ingredients.forEach((name,i)=>{
      const add=s.step===2 && !s.added.includes(i)
      const qty=[s.picked.length+'/3','1 份','1 勺','1 份'][i]
      const b=button(pantry,s,add?'add'+i:null,name)
      const tile=element('canvas',b,'peach-tile')
      tile.width=tile.height=13;tile.setAttribute('aria-hidden','true')
      const {glyph}=reelBrush(tile.getContext('2d'))
      glyph(1,1,[
        ['....rrr....','...rwppr...','rrrppppprrr','rwppppppppr','rpppgggpppr','.rppgggppr.','..rppgppr..','.rppprpppr.','.rwpprpppr.','..rrr.rrr..'],
        ['....bbb....','...bwwwb...','..bwwwwwb..','.bwwwwwwwb.','bwwgwgwwwwb','bbbbbbbbbbb','btttttttttb','.btttttttb.','..bbbbbbb..','...btttb...'],
        ['..bbbbbbb..','..bgggggb..','...bbbbb...','..bgggggb..','.bgwgggggb.','.bgwgggggb.','.bggbbbggb.','.bggbbbggb.','.bgggggggb.','..bbbbbbb..'],
        ['.....b.....','....btb....','....btb....','...btttb...','..bwttttb..','.bwttttttb.','.bwttttttb.','.btttttttb.','..btttttb..','...bbbbb...']
      ][i],{r:'#b04558',p:'#ff9caa',g:'#ffa632',w:'#fffefa',b:'#693f39',t:'#78c9c8'})
      element('small',b,'',s.added.includes(i)?'✓ 入盆':add?'＋ 加入':qty)
    })
    canvas.setAttribute('aria-label','桃林食铺 · '+(s.done?'桃花糕已送出':rules.steps[s.step]))
    if(s.done){
      stats.textContent='桃花糕出炉 · '+s.score+' 分'
      cue.textContent='桃枝上又开了一朵花，点点看。'
      const twig=element('button',objects,'peach-spot')
      twig.setAttribute('aria-label','把一枝桃花送给红鸾')
      twig.style.left='30%'
      twig.style.top='22%'
      twig.addEventListener('click',()=>{
        if(active!==s)return
        twig.hidden=true
        s.gift=true
        cue.textContent='你把桃花别在她的耳边。「红鸾，愿你也被人好好惦记。」'
        play('petals')
        paint(s)
      })
      hush()
      play('bell')
    }else{
      stats.textContent=''
      element('div',stats,'peach-order','「'+order+'」')
      element('span',stats,'',rules.steps[s.step]+' · '+s.score+' 分')
      mission.textContent=['点亮起的桃花 '+s.picked.length+'/3',s.soaking?'绿区沥水得分更高':'桃花入水',
        mixing?'搅拌次数 '+s.mixes.length+'/'+rules.turns:'四样食材入盆 '+s.added.length+'/4',
        '点亮桃花阵 '+s.shaped.length+'/5',s.burnt?'换一笼吧':s.fire?'绿区转小火，保持 '+rules.steamTime+' 秒':'入笼生火',
        s.plate?'交给客人':'桃花糕出笼'][s.step]
      const main=(key,label)=>button(desk,s,key,label,'wide major')
      if(s.step===0){
        rules.blossoms.forEach(([x,y],i)=>{if(!s.picked.includes(i))spot(s,'pick'+i,'采摘桃花 '+(i+1),x,y)})
        main('pick'+pick,'摘一朵')
      }else if(s.step===1){
        spot(s,s.soaking?'wash':'soak','水盆',54,84)
        if(!s.soaking)main('soak','放入水盆')
        else{
          gauge(s)
          button(desk,s,'wash','轻洗')
          button(desk,s,'drain','沥水','major').disabled=!s.washes
        }
      }else if(s.step===2){
        if(mixing){gauge(s);main('stir','搅拌')}
        else main('add'+ingredient,'加入'+rules.ingredients[ingredient])
      }else if(s.step===3){
        rules.petals.forEach(([x,y],i)=>{if(!s.shaped.includes(i))spot(s,'shape'+i,'捏第'+(i+1)+'瓣',x,y)})
        main('shape'+next,'沿亮点捏一瓣')
      }else if(s.step===4){
        if(s.burnt)main('retrySteam','只重蒸这一笼')
        else if(!s.fire)main('steam','放进蒸笼')
        else{
          gauge(s)
          ;['添柴','小火','撤柴'].forEach((label,i)=>{
            const b=button(desk,s,['boost','keep','cool'][i],label,s.fire===i+1?'major':'')
            b.setAttribute('aria-pressed',String(s.fire===i+1))
          })
          desk.className='peach-fire'
        }
      }else{
        const action=s.plate?'serve':'plate'
        main(action,s.plate?'递出桃花糕':'放到木盘上')
        spot(s,action,'木盘',77,87)
      }
    }
    if(!s.still || s.step===2 && mixing || s.step===4 && s.fire)frame=requestAnimationFrame(loop)
  }
  return {draw,stop}
}
