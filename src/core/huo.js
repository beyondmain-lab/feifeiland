// 192 × 108 是目标活动区。镜头可越过它取景，中心始终对应实际落点。
const HuoRules=(()=>{
  'use strict'
  const chapters=[
    {name:'霍家靶场',order:'向红靶推摇杆或拖动画面，点「瞄准」放大，微调后点「射击」。每发后点拉栓。',goal:6,period:5},
    {name:'迷雾码头',order:'找船舱和货箱旁的信号灯。瞄准时自动探身，射击或收镜后躲回掩体。',goal:8,period:4.8},
    {name:'午夜钟楼',order:'找窗边的实心红菱。开镜等金环收紧再射击，红圈合拢前点掩护。',goal:5,period:4.2}
  ]
  const windows=[[38,28],[82,28],[158,28],[38,75],[82,75],[158,75]]
  const rangePairs=[[[75,42],[131,68]],[[43,68],[145,42]],[[60,42],[123,68]]]
  const dockPairs=[[[67,55],[149,33]],[[39,31],[129,76]],[[68,76],[139,55]],[[48,55],[154,76]]]
  const zoom=2
  function view(width,height){
    const scale=108/Math.max(1,Math.min(width,height))
    const cx=Math.round(width*scale/2),cy=Math.round(height*scale/2)
    const ratio=height>width ? .56 : .68
    return {cx,cy,radius:Math.min(49,cx-5,Math.round(cy*ratio))}
  }
  const clamp=(n,max)=>Math.max(0,Math.min(max,n))
  function fresh(){
    return {phase:'brief',chapter:0,easy:false,records:[],stones:0,scope:false,covered:false,
      aim:{x:96,y:54},time:0,slow:0,flash:0,hurt:0,tip:'今晚，看来又不能早睡了。'}
  }
  function targetsFor(chapter,hits){
    if(chapter===2){
      const first=[2,3,1,5,0][hits]
      return [0,1,2].map(i=>{
        const [x,y]=windows[(first+i*2)%windows.length]
        return {x,y,fake:i!==0}
      })
    }
    const pairs=chapter===0?rangePairs:dockPairs
    return pairs[hits/2].map(([x,y])=>({x,y,home:x}))
  }
  function wave(s){
    s.age=0
    s.targets=targetsFor(s.chapter,s.hits)
  }
  function begin(s){
    const prior=s.records[s.chapter-1]
    Object.assign(s,{phase:'play',hp:3,hits:0,shots:0,chain:0,best:0,score:0,elapsed:0,
      ammo:5,reload:0,cool:0,time:0,flash:0,hurt:0,slow:0,stones:prior?prior.stones:0,
      aim:{x:96,y:54},scope:false,tip:'',result:null,covered:s.chapter===1 && !s.easy,
      holdTime:0,bolt:false,eject:0})
    wave(s)
  }
  function aim(s,x,y){
    s.aim={x:clamp(x,192),y:clamp(y,108)}
  }
  // 同一落点驱动镜内画面和命中。屏息后消除偏移，减少动效时始终不晃。
  function sight(s){
    if(!s.scope || s.chapter!==2 || s.still || s.easy)return s.aim
    const drift=5*(1-steady(s))
    return {x:s.aim.x+drift*Math.sin(5*s.time),y:s.aim.y+drift*Math.cos(4*s.time)}
  }
  function steady(s){return Math.min(1,s.holdTime/.72)}
  function project(s,x,y,frame=view(192,108)){
    const dx=x-frame.cx,dy=y-frame.cy
    if(s.scope && Math.hypot(dx,dy)>frame.radius)return null
    const center=sight(s)
    const scale=s.scope?zoom:1
    return {x:center.x+dx/scale,y:center.y+dy/scale}
  }
  function targetAt(s,x,y){
    const radius=s.easy?13:10
    return s.targets.find(t=>Math.hypot(x-t.x,y-t.y)<=radius)
  }
  function reload(s){
    if(s.ammo<5 && !s.reload)s.reload=.85
  }
  function fire(s){
    if(!s.scope || s.cool || s.reload || s.covered || s.bolt || !s.ammo)return
    s.ammo--;s.shots++;s.cool=.32;s.flash=.32
    s.bolt=!s.easy && s.chapter===0 && s.ammo>0
    if(!s.bolt)s.eject=.46
    if(!s.ammo)reload(s)
    const {x,y}=sight(s)
    const t=targetAt(s,x,y)
    const perfect=s.chapter===2 && steady(s)===1
    s.result={x,y,hit:!!t && !t.fake,perfect:perfect && !!t && !t.fake}
    lower(s)
    if(s.chapter===1 && s.covered && s.ammo<=2)reload(s)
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
    const points=100+(precise?50:0)+(perfect?50:0)+10*Math.min(5,s.chain-1)
    s.score+=points
    s.tip=(perfect?'屏息命中':precise?'正中靶心':'命中')+'  +'+points+'  ·  '+s.chain+' 连中'
    s.targets=s.targets.filter(v=>v!==t)
    if(s.hits===chapters[s.chapter].goal){
      const {hits,shots,score,best,stones,elapsed,hp}=s
      s.records.push({hits,shots,score,best,stones,elapsed,hp})
      s.phase='clear';s.scope=false;s.slow=0;s.targets=[];s.bolt=false
      s.tip=['枪已试过。去码头。','钟声将起。密函就在那儿。','这一局，我赢了。'][s.chapter]
      s.done=s.chapter===chapters.length-1
    }else if(!s.targets.length || s.chapter===2)wave(s)
  }
  function lower(s){
    s.holdTime=0;s.scope=false
    if(s.chapter===1 && !s.easy)s.covered=true
  }
  function act(s,key){
    if(s.done)return
    if(key==='pause' && (s.phase==='play'||s.phase==='pause')){
      lower(s)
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
    if(key==='cancel' || (key==='scope' && s.scope)){lower(s);return}
    if(key==='scope' && !s.bolt && !s.reload && !s.cool){
      if(s.chapter===1)s.covered=false
      if(!s.covered){s.scope=true;s.holdTime=0}
    }
    if(key==='peek' && s.chapter===1 && !s.reload)s.covered=false
    if(key==='hide' && s.chapter===1 && !s.easy){
      lower(s)
      if(s.ammo<=2)reload(s)
    }
    if(key==='fire')fire(s)
    if(key==='reload' && !s.scope){
      if(s.bolt){
        s.bolt=false;s.eject=.46;s.cool=Math.max(.2,s.cool)
        s.tip='已上膛。'
      }else reload(s)
    }
    if(key==='cover' && s.chapter===2 && !s.easy){
      lower(s)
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
    for(const key of ['cool','flash','hurt','slow','eject'])s[key]=Math.max(0,s[key]-dt)
    if(s.scope && s.chapter===2)s.holdTime+=dt
    if(s.reload){
      s.reload=Math.max(0,s.reload-dt)
      if(!s.reload)s.ammo=5
    }
    if(s.chapter!==2 && (s.chapter || s.hits>=2)){
      for(const t of s.targets)t.x=Math.round(t.home+Math.sin(s.time*(s.chapter?1.25:1.1)+t.home)*(s.chapter?9:18))
    }
    if(!s.chapter || s.age<chapters[s.chapter].period)return
    s.age=0
    if(s.covered || s.easy){
      s.tip='已避开警讯。';s.covered=s.chapter===1 && !s.easy
    }else{
      s.hp--;s.chain=0;s.hurt=.4
      if(s.stones<3)s.stones=0
      s.tip='暴露了！红圈合拢前记得掩护。'
      if(!s.hp){s.phase='lost';lower(s);s.slow=0}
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
  return {fresh,act,tick,aim,sight,steady,project,targetAt,totals,chapters,view,zoom,windows,targetsFor}
})()
if(typeof module!=='undefined')module.exports=HuoRules
