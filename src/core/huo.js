// 192 × 108 世界坐标。目标位置与瞄准镜换算供绘制、命中判定共用。
const HuoRules=(()=>{
  'use strict'
  const chapters=[
    {name:'霍家靶场',order:'密令已至。先打落六面红靶，再动身去码头。',goal:6,period:5},
    {name:'迷雾码头',order:'截断码头的八道警讯。红圈合拢前，击碎信号灯或掩护。',goal:8,period:4.8},
    {name:'午夜钟楼',order:'五次击破实心红菱，取回霍家密函。避开空心倒影。',goal:5,period:4.2}
  ]
  const windows=[[59,34],[90,34],[154,34],[59,67],[90,67],[154,67]]
  const clamp=(n,max)=>Math.max(0,Math.min(max,n))
  function fresh(){
    return {phase:'brief',chapter:0,easy:false,records:[],stones:0,scope:false,covered:false,
      aim:{x:96,y:54},time:0,slow:0,flash:0,hurt:0,tip:'今晚，看来又不能早睡了。'}
  }
  function wave(s){
    s.age=0
    s.covered=false
    s.targets=[]
    if(s.chapter===2){
      const a=[2,3,1,5,0][s.hits]
      for(let i=0;i<3;i++){
        const n=(a+i*2)%windows.length
        s.targets.push({x:windows[n][0],y:windows[n][1],fake:i!==0})
      }
    }else{
      for(let i=0;i<2;i++){
        const x=76+70*i
        s.targets.push({x,y:38+29*((i+s.hits/2)%2),home:x})
      }
    }
  }
  function begin(s){
    const prior=s.records[s.chapter-1]
    Object.assign(s,{phase:'play',hp:3,hits:0,shots:0,chain:0,best:0,score:0,elapsed:0,
      ammo:5,reload:0,cool:0,time:0,flash:0,hurt:0,slow:0,stones:prior?prior.stones:0,
      aim:{x:96,y:54},scope:false,tip:'',result:null})
    wave(s)
  }
  function aim(s,x,y){
    s.aim={x:clamp(x,192),y:clamp(y,108)}
  }
  function project(s,x,y){
    if(!s.scope)return {x,y}
    if(Math.hypot(x-96,y-54)>50)return null
    return {x:s.aim.x+(x-96)/2,y:s.aim.y+(y-54)/2}
  }
  function targetAt(s,x,y){
    const radius=s.easy?13:10
    return s.targets.find(t=>Math.hypot(x-t.x,y-t.y)<=radius)
  }
  function reload(s){
    if(s.ammo<5 && !s.reload)s.reload=.85
  }
  function fire(s){
    if(s.cool || s.reload || s.covered)return
    s.ammo--;s.shots++;s.cool=.32;s.flash=.24
    if(!s.ammo)reload(s)
    const {x,y}=s.aim
    const t=targetAt(s,x,y)
    s.result={x,y,hit:!!t && !t.fake}
    if(!s.result.hit){
      s.chain=0
      if(s.stones<3)s.stones=0
      s.tip=t?'只是倒影。瞄准实心红菱。':'再稳一点。'
      return
    }
    s.hits++
    // 一盏灯被击碎，警讯就从头计时，另一盏不会在下一帧立即扣血。
    s.age=0
    s.best=Math.max(s.best,++s.chain)
    s.stones=Math.min(3,s.stones+1)
    const precise=Math.hypot(x-t.x,y-t.y)<=3
    const points=100+(precise?50:0)+10*Math.min(5,s.chain-1)
    s.score+=points
    s.tip=(precise?'正中靶心':'命中')+'  +'+points+'  ·  '+s.chain+' 连中'
    s.targets=s.targets.filter(v=>v!==t)
    if(s.hits===chapters[s.chapter].goal){
      const {hits,shots,score,best,stones,elapsed,hp}=s
      s.records.push({hits,shots,score,best,stones,elapsed,hp})
      s.phase='clear';s.scope=false;s.slow=0;s.targets=[]
      s.tip=['枪已试过。去码头。','钟声将起。密函就在那儿。','这一局，我赢了。'][s.chapter]
      s.done=s.chapter===chapters.length-1
    }else if(!s.targets.length || s.chapter===2)wave(s)
  }
  function act(s,key){
    if(s.done)return
    if(key==='pause' && (s.phase==='play'||s.phase==='pause')){
      s.phase=s.phase==='play'?'pause':'play'
      return
    }
    if(s.phase==='clear' && key==='next'){
      s.chapter++;begin(s);return
    }
    if(s.phase==='brief' && key==='easy')s.easy=true
    if((s.phase==='brief' && (key==='easy'||key==='start')) || (s.phase==='lost' && key==='retry')){
      begin(s);return
    }
    if(s.phase!=='play')return
    if(key==='fire')fire(s)
    if(key==='reload')reload(s)
    if(key==='scope' && !s.covered)s.scope=!s.scope
    if(key==='cover' && s.chapter){
      s.covered=!s.covered;s.scope=false
      s.tip=s.covered?'已掩护，等红圈消退再起身。':''
    }
    if(key==='focus' && s.stones===3 && !s.slow){
      s.stones=0;s.slow=4;s.tip='落子，无悔。'
    }
  }
  function tick(s,seconds){
    if(s.phase!=='play')return
    const dt=clamp(seconds,.1)
    const world=dt*(s.slow ? .28 : 1)
    s.elapsed+=dt;s.time+=world;s.age+=world
    for(const key of ['cool','flash','hurt','slow'])s[key]=Math.max(0,s[key]-dt)
    if(s.reload){
      s.reload=Math.max(0,s.reload-dt)
      if(!s.reload)s.ammo=5
    }
    if(s.chapter!==2 && (s.chapter || s.hits>=2)){
      for(const t of s.targets)t.x=Math.round(t.home+Math.sin(s.time*(s.chapter?1.55:1.1)+t.home)*18)
    }
    if(!s.chapter || s.age<chapters[s.chapter].period)return
    s.age=0
    if(s.covered || s.easy){
      s.tip='已避开警讯。';s.covered=false
    }else{
      s.hp--;s.chain=0;s.hurt=.4
      if(s.stones<3)s.stones=0
      s.tip='暴露了！红圈合拢前记得掩护。'
      if(!s.hp){s.phase='lost';s.scope=false;s.slow=0}
    }
  }
  function totals(records){
    const out={hits:0,shots:0,score:0,elapsed:0,best:0}
    for(const r of records){
      for(const k of ['hits','shots','score','elapsed'])out[k]+=r[k]
      out.best=Math.max(out.best,r.best)
    }
    out.accuracy=out.shots?Math.round(100*out.hits/out.shots):0
    out.rank=out.accuracy>=95?'S':out.accuracy>=80?'A':out.accuracy>=60?'B':'C'
    return out
  }
  return {fresh,act,tick,aim,project,targetAt,totals,chapters}
})()
if(typeof module!=='undefined')module.exports=HuoRules
