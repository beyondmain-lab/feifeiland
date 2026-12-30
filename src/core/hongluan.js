// 一张订单。时间以秒计，只有翻拌指针和蒸笼使用时钟。
const PeachRules=(()=>{
  'use strict'
  const steps=['采摘','清洗','搅拌','塑形','蒸制','装盘']
  const ingredients=['桃花','米粉','蜂蜜','清水']
  const blossoms=[[24,36],[58,19],[84,41]]
  const petals=[[96,59],[118,75],[110,99],[82,99],[74,75]]
  const turns=5, steamTime=7
  const zones={1:[56,72],2:[39,61],4:[42,70]}
  const fresh=()=>({
    step:0, picked:[], soaking:false, washes:0, added:[], mixes:[], sweep:0,
    shaped:[], neat:0, heat:24, fire:0, held:0, burnt:false, hot:0,
    plate:false, score:0, tip:'桃花要趁新鲜，才会有清甜的香气。'
  })
  function level(s){
    if(s.step===1)return s.washes*8
    if(s.step===2)return 100-Math.abs(100-s.sweep)
    return s.heat
  }
  function zone(s){
    const [lo,hi]=zones[s.step]
    return level(s)<lo?-1:level(s)>hi?1:0
  }
  // 刻度旁的预估分与实际加分共用判定。绿区外也能沥水、完成一次搅拌。
  function points(s){
    if(s.step===1)return !s.washes?0:zone(s)===0?15:5
    return s.step===2 && s.added.length===4 ? (zone(s)===0?5:2) : 0
  }
  function tick(s,dt){
    if(s.done || !Number.isFinite(dt) || dt<=0)return
    if(s.step===2 && s.added.length===4)s.sweep=(s.sweep+dt*32)%200
    if(s.step!==4 || !s.fire || s.burnt)return
    // 大火升温，小火维持当前温度，撤柴降温。
    s.heat=Math.max(0,Math.min(100,s.heat+dt*[0,11,0,-14][s.fire]))
    s.held=zone(s)===0?Math.min(steamTime,s.held+dt):0
    s.hot=s.heat>=90?s.hot+dt:0
    if(s.hot>=3){
      s.burnt=true
      s.fire=0
      s.tip='火太旺了。换一笼再蒸，或从头重新制作。'
    }else if(s.held>=steamTime){
      s.step=5
      s.fire=0
      s.score+=25
      s.tip='掀开笼盖，把热腾腾的桃花糕放到木盘上。'
    }
  }
  function act(s,key){
    if(s.done)return
    const index=Number(key.slice(-1))
    if(s.step===0 && blossoms[index] && key==='pick'+index && !s.picked.includes(index)){
      s.picked.push(index)
      if(s.picked.length===3){
        s.step=1
        s.score+=10
        s.tip='花齐了。把花放进水盆里，轻轻洗。'
      }
    }else if(s.step===1){
      if(key==='soak'){
        s.soaking=true
        s.tip='轻洗一次就能沥水，绿区沥水得分更高。'
      }
      if(!s.soaking)return
      if(key==='wash'){
        s.washes=Math.min(12,s.washes+1)
        s.tip=['还沾着细沙。','水清了，可以沥水啦。','花瓣有些破了，仍可入糕。'][zone(s)+1]
      }
      if(key==='drain' && s.washes){
        const quality=zone(s)
        s.score+=points(s)
        s.tip=['还有少许杂质，下回多洗几下。','花瓣干净又完整。','花瓣洗碎了一些。'][quality+1]
        s.step=2
      }
    }else if(s.step===2){
      if(ingredients[index] && key==='add'+index && !s.added.includes(index)){
        s.added.push(index)
        s.tip=s.added.length===4?'搅拌 '+turns+' 次即可成团，每次都算，绿区得分更高。':ingredients[index]+'入盆了。'
      }
      if(key==='stir' && s.added.length===4){
        const quality=zone(s)
        s.mixes.push(quality)
        s.score+=points(s)
        s.tip=['力道轻了，糕体易松散。','力道正好。','拌过头了，糕体会发硬。'][quality+1]
        s.sweep=0
        if(s.mixes.length===turns){
          s.step=3
          s.tip=s.mixes.every(v=>v===0)?'细腻面团做好了。试试我的桃花阵？':'面团成形了。跟着光点捏出五瓣。'
        }
      }
    }else if(s.step===3 && petals[index] && key==='shape'+index && !s.shaped.includes(index)){
      const neat=index===petals.findIndex((_,i)=>!s.shaped.includes(i))
      if(neat)s.neat++
      s.shaped.push(index)
      s.score+=neat?5:2
      s.tip=neat?'这一瓣很圆润。':'这瓣略歪，也有它的可爱。'
      if(s.shaped.length===5){
        s.step=4
        s.tip=s.neat===5?'五瓣齐了，桃花阵也开了。':'花形捏好了，放进蒸笼吧。'
      }
    }else if(s.step===4){
      if(s.burnt && key==='retrySteam'){
        Object.assign(s,{heat:24,hot:0,burnt:false,held:0,fire:0,tip:'换好新的一笼了。'})
      }else if(!s.burnt && key==='steam' && !s.fire){
        s.fire=1
        s.tip='先添柴，进绿区后转小火。'
      }else if(s.fire && ['boost','keep','cool'].includes(key)){
        s.fire={boost:1,keep:2,cool:3}[key]
        s.tip=['','大火升温中。','小火稳住温度。','撤柴降温中。'][s.fire]
      }
    }else if(s.step===5){
      if(key==='plate'){
        s.plate=true
        s.tip='这一份，是我想留给你的味道。'
      }else if(s.plate && key==='serve'){
        s.done=true
        s.tip='尝尝吧，这是我用桃花做的味道。'
      }
    }
  }
  return {fresh,act,tick,level,zone,points,steps,ingredients,blossoms,petals,zones,turns,steamTime}
})()
if(typeof module!=='undefined')module.exports=PeachRules
