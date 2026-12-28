// 《一弦一菲》原创曲谱。每小节八个八分音符，音级按 D 宫五声排列。
const QinScore=(()=>{
  'use strict'
  const unit=30/88, lead=2.4, windowSec=.18
  const tones=[50,52,54,57,59,62,64,66,69,71,74,76,78]
  // 低音 / 主奏。点为休止，- 为延音，> < 向相邻弦滑奏，* 为双音。
  const bars=[
    [0,'5.7.6.3.'],[3,'4...3.1.'],[4,'2.4.5...'],[1,'6...3...'],
    [0,'5.7.6.8.'],[4,'7.5.4...'],[3,'3.1.4.3.'],[0,'5.......'],
    [4,'4-..5.7.'],[2,'6.3.2-..'],[1,'1.3.6-..'],[3,'8-..7.6.'],
    [4,'7-..5.4.'],[0,'3.2.0...'],[1,'1.34.6..'],[3,'3--.....'],
    [0,'5>.7.8..'],[3,'6.3.4<..'],[4,'4.57.9..'],[2,'7-..6.5.'],
    [1,'6>.8.6..'],[4,'4.5.7-..'],[3,'8.76.3..'],[3,'6<..3...'],
    [0,'5*..7.8.'],[4,'9.87.5..'],[1,'6*..4.6.'],[3,'8-..6<..'],
    [4,'7.54.2..'],[1,'1.3.6-..'],[3,'3*.4.6..'],[0,'5---....']
  ]
  const notes=[], backing=[]
  const time=(bar,i)=>lead+(bar*8+i)*unit
  const end=time(bars.length,0)+.8
  bars.forEach(([root,line],bar)=>{
    const tail=bar===bars.length-1
    const pattern=tail?[0,3,5]:bar<8?[0,null,3,null,5,null,3]:
      [0,null,3,5,7,null,5,3]
    pattern.forEach((step,i)=>{
      if(step===null)return
      backing.push({at:time(bar,i),pitch:tones[root+step]-12,volume:i===0?0.52:i===4?0.32:0.23})
    })
    for(let i=0;i<8;i++){
      const n=Number(line[i])
      if(!Number.isInteger(n))continue
      const next=line[i+1]
      const slide=next==='>'?1:next==='<'?-1:0
      let lane=n%4
      if(slide && (lane+slide<0 || lane+slide>3))lane=slide>0?1:2
      let ticks=0
      while(line[i+1+ticks]==='-')ticks++
      const at=time(bar,i)
      notes.push({at,lane,pitch:tones[n],hold:ticks*unit,slide,to:tones[n+slide]})
      if(next==='*')notes.push({at,lane:(lane+2)%4,pitch:tones[n]-7,slide:0,hold:0})
    }
  })
  function fresh(){
    return {notes:notes.map(n=>Object.assign({status:'new'},n)),combo:0,best:0,
      perfect:0,good:0,miss:0,feedback:'',until:0}
  }
  function judge(s,n,grade,t,reason){
    n.status=grade
    s[grade]++
    s.combo=grade==='miss'?0:s.combo+1
    s.best=Math.max(s.best,s.combo)
    s.feedback=reason || (grade==='perfect'?'绝妙':'清音')
    s.missedLane=grade==='miss'?n.lane:null
    s.until=t+.46
  }
  // 统一窗口端点。谱面和输入分别换算成秒，浮点舍入不能把边界判成漏音。
  const epsilon=1e-8
  function advance(s,t){
    for(const n of s.notes){
      if(n.at>t)break
      if(n.status==='new' && t>n.at+windowSec+epsilon)judge(s,n,'miss',t,'漏音')
      if(n.status==='held'){
        if(n.slide && t>n.at+.48+epsilon)judge(s,n,'miss',t,'未滑到')
        if(n.hold && t>=n.at+n.hold)judge(s,n,n.grade,t)
      }
    }
  }
  function press(s,lane,t,owner){
    advance(s,t)
    let n
    for(const candidate of s.notes){
      if(candidate.at>t+windowSec+epsilon)break
      if(candidate.lane!==lane || candidate.status!=='new')continue
      const gap=Math.abs(t-candidate.at)
      if(gap<=windowSec+epsilon && (!n || gap<Math.abs(t-n.at)))n=candidate
    }
    if(!n)return null
    n.grade=Math.abs(t-n.at)<=.085+epsilon?'perfect':'good'
    if(n.slide || n.hold){n.owner=owner;n.status='held'}
    else judge(s,n,n.grade,t)
    return n.pitch
  }
  function glide(s,owner,lane,t){
    advance(s,t)
    const n=s.notes.find(n=>n.status==='held' && n.owner===owner && n.slide && n.lane+n.slide===lane)
    if(!n)return null
    judge(s,n,n.grade,t)
    return n.to
  }
  function release(s,owner,t){
    advance(s,t)
    const n=s.notes.find(n=>n.status==='held' && n.owner===owner)
    if(!n)return
    if(n.hold && t+epsilon>=n.at+n.hold-.09)judge(s,n,n.grade,t)
    else judge(s,n,'miss',t,n.slide?'未滑到':'早松')
  }
  function rewindHeld(s,t){
    for(const n of s.notes)if(n.status==='held'){
      t=Math.min(t,n.at)
      n.status='new'
      delete n.owner
      delete n.grade
    }
    s.feedback=''
    s.missedLane=null
    s.until=-Infinity
    // 暂停时尚在宽限期的同拍第二音也要给足重新准备的时间。
    const pending=s.notes.find(n=>n.status==='new')
    return pending?Math.min(t,pending.at):t
  }
  function result(s){
    const score=Math.round((s.perfect+.7*s.good)*1000/notes.length)
    return {score,full:s.best===notes.length,
      title:score>=950?'天籁之音':score>=850?'余音绕梁':score>=700?'琴心相知':'曲终有忆'}
  }
  function read(raw){
    return raw && Number.isInteger(raw.score) && raw.score>=0 && raw.score<=1000?
      {score:raw.score,full:raw.full===true && raw.score>=700}:null
  }
  return {fresh,advance,press,release,glide,rewindHeld,result,read,notes,backing,end,lead,unit}
})()
if(typeof module!=='undefined')module.exports=QinScore
