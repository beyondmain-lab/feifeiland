// 一局只保留内存状态。时间、移动方向由视图传入，规则不访问页面和存储。
const ReelRules = (() => {
  'use strict'
  const peach=typeof module!=='undefined'?require('./hongluan.js'):PeachRules
  const editor=typeof module!=='undefined'?require('./editor.js'):EditorRules
  const festival=typeof module!=='undefined'?require('./lantern.js'):LanternRules
  const curtain=typeof module!=='undefined'?require('./curtain.js'):CurtainRules
  const neon=typeof module!=='undefined'?require('./neon.js'):NeonRules
  const huo=typeof module!=='undefined'?require('./huo.js'):HuoRules
  const heart=typeof module!=='undefined'?require('./heart.js'):HeartRules
  const detour=typeof module!=='undefined'?require('./detour.js'):DetourRules
  // 每年一张菲光胶片。琴姬由已校验的完奏成绩认领，不向旧存档重复写入。
  const program = [
    {id:'cover',   year:2017},
    {id:'cloud',   year:2018},
    {id:'lantern', year:2019},
    {id:'curtain', year:2020},
    {id:'hongluan',year:2021},
    {id:'neon',    year:2022},
    {id:'duel',    year:2023},
    {id:'qin',     year:2024},
    {id:'escape',  year:2025}
  ]
  const ids = program.map(item=>item.id)
  program.forEach((item,index)=>{item.film=String(index+1).padStart(2,'0')})
  function filmNumber(id) {
    const item=program.find(entry=>entry.id===id)
    return item && item.film
  }
  const extras=['kiss','date','detour']
  const titles=program.map(item=>item.id).concat(extras,'finale')
  const locationFor=id=>extras.includes(id)?'detour':id
  // 自由探索只记录物品和穿戴，不反推探访、开演或通关。
  const treasures={dock:'helmet',shop:'bike',dance:'shoes',academy:'board',light:'hat',lake:'vinyl',studio:'pendant'}
  function readLife(raw){
    const saved=raw && Array.isArray(raw.items)?raw.items:[]
    const items=Object.values(treasures).filter(id=>saved.includes(id))
    return {items,helmet:items.includes('helmet') && raw.helmet===true,ride:items.includes('bike') && raw.ride===true}
  }
  function collectLife(life,id){
    if(!Object.values(treasures).includes(id) || life.items.includes(id))return false
    life.items.push(id)
    return true
  }
  // 初始和重置共用一份清单。状态对象由各视图共享，重置时保留其引用与个人设置。
  function resetProgress(state){
    return Object.assign(state,{opened:[],found:[],life:readLife(),films:[],fan:null,festival:[],curtain:false,
      seenRewards:[],neon:neon.read(),heart:heart.read(),detour:detour.read(),
      qin:null,siyingBest:null,finale:false})
  }
  function missing(state){
    return program.filter(({id})=>!cleared(state,id))
  }
  function filmCount(state){
    return (ids.length-missing(state).length)+' / '+ids.length
  }
  function cleared(state,id){
    if(id==='finale')return state.finale && !missing(state).length
    if(id==='qin')return !!state.qin
    if(id==='kiss')return state.heart.scenes===heart.places.length
    if(id==='date')return state.heart.gifts.every(n=>n===heart.goal)
    if(id==='detour')return state.detour.seen===detour.chapters.length
    return state.films.includes(id)
  }
  // 仅从已校验过的通关与局部记录恢复旧片目。探访纪念物不能证明曾开演。
  function restoreOpened(state,saved){
    const known=Array.isArray(saved)?saved:[]
    state.opened=titles.filter(id=>known.includes(id) || cleared(state,id) ||
      (id==='finale' && state.finale) || (id==='kiss' && state.heart.scenes>0) ||
      (id==='date' && state.heart.gifts.some(Boolean)) ||
      (id==='detour' && (state.detour.points>0 || state.detour.seen>0)) ||
      (id==='neon' && (state.neon.seen.length || state.neon.looks.some(Boolean))))
  }
  function available(state,id){
    return titles.includes(id) && (id!=='finale' || !missing(state).length)
  }
  function unlocked(state,id){
    return available(state,id) && state.opened.includes(id)
  }
  function premiere(state,id,stop){
    if(stop!==locationFor(id) || !available(state,id) || state.opened.includes(id))return false
    state.opened.push(id)
    return true
  }
  const progress={reset:resetProgress,extras,locationFor,missing,filmCount,cleared,restoreOpened,available,unlocked,premiere,
    treasures,readLife,collectLife}
  function nextReel(current,films,qin){
    const at=program.findIndex(item=>item.id===current)
    for(let step=1;step<program.length;step++){
      const {id}=program[(at+step)%program.length]
      if(id==='qin'?!qin:!films.includes(id))return id
    }
  }
  const collection = saved => ids.filter(id=>id!=='qin' && Array.isArray(saved) &&
    (saved.includes(id) || id==='hongluan' && saved.includes('yunxi')))
  const platforms = [[0,48,93],[61,97,77],[112,149,87],[164,203,73],
    [218,250,89],[265,302,76],[316,353,90],[367,422,74]]
  // 第三根改为白羽，仍沿用原存档键，避免两根白羽在收藏中合并。
  const feathers = [
    {cloud:1,key:'白',name:'白',height:12},
    {cloud:3,key:'金',name:'金',height:44},
    {cloud:5,key:'粉',name:'白',height:50}
  ]
  const winds=[2,4,6], rack=395
  const middle=i=>(platforms[i][0]+platforms[i][1])/2
  const windAt=(i,time)=>[middle(i)+8*Math.sin(time*2.4+i),platforms[i][2]-8+2*Math.sin(time*4+i)]
  const plumeAt=f=>[middle(f.cloud),platforms[f.cloud][2]-f.height]
  // null 尚未开扇，空数组代表无羽通关。只存单局的羽毛键，不跨局拼扇。
  function readFan(saved) {
    const keys=feathers.map(f=>f.key)
    return Array.isArray(saved) && saved.every(c=>keys.includes(c)) ? keys.filter(c=>saved.includes(c)):null
  }
  function fanColors(taken) {
    return feathers.filter(f=>taken.includes(f.cloud)).map(f=>f.key)
  }
  // 拍立得随胶片 02 解锁。缺少扇面记录的早期存档可回看素绢扇。
  function cloudKeepsake(films,fan) {
    return films.includes('cloud') ? fan || [] : null
  }
  function bestFan(previous,current) {
    return previous && previous.length>=current.length?previous:current.slice()
  }
  const camera=x=>Math.min(platforms[platforms.length-1][1]-192,Math.max(0,x-75))
  const waves = [
    ['近身','飞焰','近身','飞焰'],
    ['飞焰','重击','近身','飞焰','近身'],
    ['重击','飞焰','近身','重击','飞焰','近身']
  ]
  const counter = {'近身':'sword','飞焰':'umbrella','重击':'evade'}
  const verb = {sword:'细剑',umbrella:'赤伞',evade:'闪身',burst:'旱魃'}
  function fresh(id) {
    const start = {
      cover:editor.fresh(),
      lantern:festival.fresh(),
      curtain:curtain.fresh(),
      hongluan:peach.fresh(),
      neon:neon.fresh(),
      cloud:{x:19,y:93,vy:0,ground:0,check:0,taken:[],grace:0,buffer:0,facing:1,
        time:0,lift:0,gust:0,shield:0,windLock:-1,notice:0},
      escape:huo.fresh(),
      duel:{wave:0,turn:0,hp:4,enemy:4,energy:0,move:'',hit:false},
    }
    return Object.assign({id,done:false,tip:''},start[id])
  }
  function duel(s,a) {
    const pattern=waves[s.wave], cue=pattern[s.turn%pattern.length]
    if (a==='retry' && !s.hp) {
      Object.assign(s,{hp:4,enemy:pattern.length,energy:0,turn:0,tip:'',move:'',hit:false})
      return
    }
    if (!s.hp || !verb[a] || (a==='burst' && s.energy<3)) return
    s.move=a
    s.hit=false
    if (a==='burst') {
      s.enemy=Math.max(0,s.enemy-3);s.energy=0;s.tip='旱魃破阵，击碎三层魔气！'
    } else if (a===counter[cue]) {
      s.energy=Math.min(3,s.energy+1)
      if (a!=='evade') s.enemy--
      s.tip={sword:'细剑斩开一层魔气。',umbrella:'赤伞反弹飞焰！',evade:'闪开重击，积攒一格旱气。'}[a]
    } else {
      s.hp--;s.hit=true;s.tip='受伤了。用「'+verb[counter[cue]]+'」应对'+cue+'。'
    }
    s.turn++
    if (!s.enemy) {
      if (s.wave===waves.length-1) s.done=true
      else {
        s.wave++;s.turn=0;s.enemy=waves[s.wave].length;s.hp=Math.min(4,s.hp+1)
        s.tip='破阵成功，进入下一幕。旱气保留，恢复一点体力。'
      }
    }
    if (!s.hp) s.tip='退回本幕开头再试，前面通过的幕次会保留。'
  }
  function notice(s,tip) {s.tip=tip;s.notice=1.7}
  function breeze(s) {
    // 离开这朵云后才会再次受它的风影响，原地停留不连续后退。
    if(s.windLock>=0 && Math.abs(s.x-middle(s.windLock))>28)s.windLock=-1
    if(s.shield>0) return
    for(const i of winds) {
      if(i===s.windLock)continue
      const [x,y]=windAt(i,s.time)
      if(Math.abs(s.x-x)>12 || s.y<y-5 || s.y>y+31) continue
      s.windLock=i;s.gust=.16;s.shield=1.45;s.aim=null
      notice(s,'一阵小风，跳过去就好。')
      break
    }
  }
  // 离开云沿仍可起跳，落地前短暂缓存按键。长按只在上升初段减小重力。
  const jumpSpeed=112, gravity=260, speed=64
  function fly(s,dir,dt,holding=false) {
    if (s.done || s.id!=='cloud') return
    const steps=Math.ceil(Math.min(.1,dt)*120)
    for (let n=0;n<steps && !s.done;n++) {
      const t=Math.min(.1,dt)/steps
      s.time+=t
      s.shield=Math.max(0,s.shield-t)
      s.notice=Math.max(0,s.notice-t)
      if(!s.notice)s.tip=''
      s.grace=s.ground>=0 ? .105 :Math.max(0,s.grace-t)
      if (s.buffer>0 && s.grace>0) {
        s.vy=-jumpSpeed;s.buffer=0;s.grace=0;s.ground=-1;s.lift=.2
      }
      s.buffer=Math.max(0,s.buffer-t)
      if (dir) s.facing=dir
      const pushed=s.gust>0
      const vx=pushed?-45:dir*speed
      const minX=pushed && s.ground>=0?Math.max(4,platforms[s.ground][0]):4
      s.gust=Math.max(0,s.gust-t)
      s.x=Math.max(minX,Math.min(418,s.x+vx*t))
      const old=s.y
      if(!holding || s.vy>=0)s.lift=0
      s.vy+=(s.lift>0?135:gravity)*t
      s.lift=Math.max(0,s.lift-t)
      s.y+=s.vy*t
      s.ground=platforms.findIndex(([x,end,y])=>s.x>=x-2 && s.x<=end+2 && old<=y && s.y>=y && s.vy>=0)
      if (s.ground>=0) {
        s.y=platforms[s.ground][2];s.vy=0;s.check=s.ground
        if (s.ground===platforms.length-1 && s.x>=rack-5) {
          s.done=true;s.tip='穗羽扇，完成！'
          break
        }
      }
      if (s.y>122) {
        Object.assign(s,{x:middle(s.check),y:platforms[s.check][2],vy:0,ground:s.check,
          buffer:0,lift:0,gust:0,shield:1.45,windLock:s.check,aim:null})
        notice(s,'云朵接住了你，羽毛都还在。')
        break
      }
      breeze(s)
      for(const f of feathers) {
        if(s.taken.includes(f.cloud))continue
        const [x,y]=plumeAt(f)
        if(Math.abs(s.x-x)<=11 && s.y>=y-2 && s.y<=y+34) {
          s.taken.push(f.cloud)
          notice(s,'拾到'+f.name+'羽！'+(s.taken.length===feathers.length?'三根齐啦。':''))
        }
      }
    }
  }
  function act(s,a) {
    if (s.done) return
    if (s.id==='cloud') {if (a==='jump') s.buffer=.13;return}
    const rules={cover:editor.act,lantern:festival.act,curtain:curtain.act,escape:huo.act,duel,hongluan:peach.act}
    rules[s.id](s,a)
  }
  return {ids,program,filmNumber,progress,nextReel,collection,fresh,act,fly,camera,platforms,feathers,winds,rack,windAt,plumeAt,readFan,fanColors,bestFan,cloudKeepsake,
    jumpSpeed,gravity,speed,waves,verb}
})()
if (typeof module!=='undefined') module.exports=ReelRules
