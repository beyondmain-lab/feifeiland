// 两部剧场番外各自累积回忆，不参与正片编号。
const HeartRules=(()=>{
  'use strict'
  const places=[
    ['包店','门铃响了','顾客进店','陆筱杉把包举到两人中间。','陆筱杉：这个包你看了七次了。\n黎雯：我说过我是来看包的吗？'],
    ['办公室','脚步近了','有人经过','黎雯把文件翻到了背面。','黎雯：今晚的日程还空着。\n陆筱杉：那我预约到明早。'],
    ['电影院','银幕变白','场灯亮了','她们同时伸手去拿爆米花。','陆筱杉：刚才演到哪了？\n黎雯：女主角亲了她喜欢的人。'],
    ['电梯','即将到站','电梯开门','两个人一起盯着楼层灯。','黎雯：一楼到了。\n陆筱杉：要不，再坐一趟？'],
    ['摩天轮','','','','陆筱杉：这回不用躲了吧？\n黎雯：嗯。换我来亲你。']
  ]
  const dates=[
    ['鲜花','花店门口','陆筱杉：你怎么知道我喜欢这种花？\n黎雯：每次路过，你都要慢两步。'],
    ['甜品','最后一口','黎雯：仙豆糕只剩一块了。\n陆筱杉：张嘴，我分你一半。'],
    ['酒杯','微醺之后','陆筱杉：脸这么红，喝醉啦？\n黎雯：你靠过来之前还没有。'],
    ['雨伞','同一把伞','黎雯：伞怎么都歪到我这边了？\n陆筱杉：那你再靠近一点嘛。'],
    ['爱心','晚安吻','陆筱杉：还没到家呢，怎么就说晚安？\n黎雯：想听你说，明天见。']
  ]
  // 旧档每种礼物满六件即收录，沿用这一标记供选片和纪念册读取。
  const size=5, goal=6
  const bounded=(value,max)=>Number.isInteger(value)?Math.min(max,Math.max(0,value)):0
  function target(index){
    return {points:36+4*index,moves:5+Math.floor(index/2)}
  }
  function progress(index,raw={}){
    const need=target(index)
    return {points:bounded(raw.points,need.points),moves:bounded(raw.moves,need.moves)}
  }
  function cleared(index,run){
    const need=target(index)
    return run.points>=need.points && run.moves>=need.moves
  }
  // 一次有效交换只有一步。所有掉落连消都计分，最多结算当前关。
  function earn(index,run,rounds,bonus){
    if(!rounds.length || cleared(index,run))return run
    let points=run.points
    for(const {board,hit} of rounds){
      for(const cell of hit)points+=board[cell]===bonus?2:1
    }
    return progress(index,{points,moves:run.moves+1})
  }
  function nextDate(gifts){
    const index=gifts.findIndex(n=>n<goal)
    if(index<0)return null
    // 旧版未集满的礼物按比例折算为该关起始积分。
    return {index,points:Math.floor(target(index).points*gifts[index]/goal),moves:0}
  }
  function dateMove(book,rounds){
    const level=book.level || nextDate(book.gifts)
    if(!level || !rounds.length || cleared(level.index,level))return book
    const index=level.index
    const next=Object.assign({index},earn(index,level,rounds,index))
    const gifts=book.gifts.slice()
    if(cleared(index,next))gifts[index]=goal
    return Object.assign({},book,{gifts,level:next})
  }
  function read(raw){
    const gifts=raw && Array.isArray(raw.gifts)?raw.gifts:[]
    const book={
      scenes:raw && Number.isInteger(raw.scenes)?Math.max(0,Math.min(places.length,raw.scenes)):0,
      gifts:dates.map((_,i)=>Number.isInteger(gifts[i])?Math.max(0,Math.min(goal,gifts[i])):0)
    }
    const level=raw && raw.level
    if(level && Number.isInteger(level.index) && dates[level.index]){
      const index=level.index, saved=progress(index,level)
      if(book.gifts.slice(0,index).every(n=>n===goal) && (book.gifts[index]===goal)===cleared(index,saved)){
        book.level=Object.assign({index},saved)
      }
    }
    return book
  }
  function scene(index){
    return {index,time:0,near:0,charge:0,phase:'quiet',caught:false,complete:false}
  }
  // 同一次经过最多打断一次。被撞见后必须松开才能继续。
  function tick(s,held,seconds){
    if(s.complete)return
    const dt=Math.min(.1,Math.max(0,seconds))
    const last=s.index===places.length-1
    const safe=3.2-.25*s.index, warning=1.25-.1*s.index, visit=1.6
    s.time+=dt
    if(s.time>=safe+warning+visit)s.time=0
    s.phase=last || s.time<safe?'quiet':s.time<safe+warning?'warning':'visit'
    if(!held && s.phase!=='visit')s.caught=false
    if(held && s.phase==='visit' && !s.caught){
      s.caught=true
      s.charge=Math.max(0,s.charge-.12)
    }
    s.near=held && !s.caught?Math.min(1,s.near+dt*4):0
    if(s.near===1 && s.phase==='quiet'){
      s.charge=Math.min(1,s.charge+dt/(last?3:6))
      s.complete=s.charge===1
    }
  }

  function adjacent(a,b){
    return [a,b].every(n=>Number.isInteger(n) && n>=0 && n<size*size) &&
      (Math.abs(a-b)===size || Math.abs(a-b)===1 && Math.floor(a/size)===Math.floor(b/size))
  }
  // 交叉点在同一轮只计一次。
  function matches(board){
    const hit=new Set()
    for(let i=0;i<board.length;i++){
      for(const step of [1,size]){
        if(step===1 && i%size>size-3)continue
        if(board[i]===board[i+step] && board[i]===board[i+2*step])hit.add(i).add(i+step).add(i+2*step)
      }
    }
    return Array.from(hit)
  }
  function exchange(board,a,b){
    if(!adjacent(a,b) || board[a]===board[b])return null
    const moved=board.slice()
    moved[a]=board[b];moved[b]=board[a]
    return matches(moved).length?moved:null
  }
  function hint(board,bonus){
    let first=null
    for(let i=0;i<board.length;i++){
      for(const j of [i+1,i+size]){
        const next=exchange(board,i,j)
        if(!next)continue
        if(bonus===undefined || matches(next).some(k=>next[k]===bonus))return [i,j]
        if(!first)first=[i,j]
      }
    }
    return first
  }
  function deal(random=Math.random){
    for(let attempt=0;attempt<12;attempt++){
      const board=[]
      for(let i=0;i<size*size;i++){
        const allowed=dates.map((_,k)=>k).filter(k=>
          !(i%size>=2 && board[i-1]===k && board[i-2]===k) &&
          !(i>=2*size && board[i-size]===k && board[i-2*size]===k))
        board.push(allowed[Math.floor(random()*allowed.length)])
      }
      if(hint(board))return board
    }
    // 固定后备盘，交换第 2、7 格即可消除。
    return [0,1,0,3,4, 1,0,2,4,3, 2,3,4,0,1, 3,4,1,2,0, 4,2,3,1,2]
  }
  function drop(board,hit,random){
    const next=[]
    for(let x=0;x<size;x++){
      let target=x+size*(size-1)
      for(let i=target;i>=0;i-=size){
        if(!hit.includes(i)){next[target]=board[i];target-=size}
      }
      for(;target>=0;target-=size)next[target]=Math.floor(random()*dates.length)
    }
    return next
  }
  function swap(board,a,b,random=Math.random){
    let moved=exchange(board,a,b)
    if(!moved)return null
    const rounds=[]
    let hit=matches(moved)
    while(hit.length && rounds.length<20){
      rounds.push({board:moved,hit})
      moved=drop(moved,hit,random)
      hit=matches(moved)
    }
    const redeal=hit.length>0 || !hint(moved)
    return {board:redeal?deal(random):moved,rounds,redeal}
  }
  return {places,dates,goal,size,read,scene,tick,adjacent,matches,hint,deal,swap,
    target,progress,cleared,earn,nextDate,dateMove}
})()
if(typeof module!=='undefined')module.exports=HeartRules
