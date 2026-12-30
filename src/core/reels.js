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
  // 终章仅加入收藏。开演条件仍只看 program，避免第十张反过来锁住自己。
  const filmRoll=program.concat({id:'finale',film:'10'})
  function filmNumber(id) {
    const item=filmRoll.find(entry=>entry.id===id)
    return item && item.film
  }
  // 临时下架只改 pausedExtras。旧档仍按完整片目恢复，编号不随上架顺序改变。
  const extraEditions={kiss:'番外一',date:'番外二',detour:'番外三'}
  const pausedExtras=new Set(['kiss','date'])
  const allExtras=Object.keys(extraEditions)
  const listed=id=>!pausedExtras.has(id)
  const extras=allExtras.filter(listed)
  const titles=ids.concat(allExtras,'finale')
  const locationFor=id=>allExtras.includes(id)?'detour':id
  // 自由探索只记录物品和穿戴，不反推探访、开演或通关。
  const treasures={dock:'helmet',shop:'bike',dance:'shoes',academy:'board',light:'hat',lake:'vinyl',studio:'pendant',terrace:'shaker'}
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
  const schools=['dance','academy']
  function schoolOpen(state,site){
    return schools.includes(site) && state.life.items.includes(treasures[site])
  }
  function noteCount(state){
    const pages={
      detour:[state.detour.seen,detour.chapters.length],
      kiss:[state.heart.scenes,heart.places.length],
      date:[state.heart.gifts.filter(n=>n===heart.goal).length,heart.dates.length]
    }
    return extras.reduce(([n,total],id)=>[n+pages[id][0],total+pages[id][1]],[0,0])
  }
  // 重置时保留各视图共用的对象引用。环境偏好、音量和默认人物由入口按首次打开的方式填入。
  function resetProgress(state){
    return Object.assign(state,{night:false,still:false,audio:null,traveler:null,
      letterReceived:false,opened:[],found:[],travel:[],life:readLife(),films:[],fan:null,festival:[],curtain:false,
      seenRewards:[],neon:neon.read(),heart:heart.read(),detour:detour.read(),
      qin:null,siyingBest:null,finale:false,finaleTicket:null,finalePhoto:null})
  }
  // 旧档中两张初始旅行照和设置偏好都不能证明玩家已经登岛。
  function receivedLetter(state,saved){
    if(typeof saved==='boolean')return saved
    return state.opened.length>0 || state.life.items.length>0 || state.found.length>0 ||
      state.travel.some(key=>key!=='cape' && key!=='dock')
  }
  function missing(state){
    return program.filter(({id})=>!cleared(state,id))
  }
  function filmCount(state){
    return filmRoll.filter(({id})=>cleared(state,id)).length+' / '+filmRoll.length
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
      (id==='date' && (state.heart.gifts.some(Boolean) || !!state.heart.level)) ||
      (id==='detour' && (state.detour.points>0 || state.detour.seen>0)) ||
      (id==='neon' && (state.neon.seen.length || state.neon.looks.some(Boolean))))
  }
  function available(state,id){
    return listed(id) && titles.includes(id) && (id!=='finale' || !missing(state).length)
  }
  function unlocked(state,id){
    return available(state,id) && state.opened.includes(id)
  }
  function premiere(state,id,stop){
    if(stop!==locationFor(id) || !available(state,id) || state.opened.includes(id))return false
    state.opened.push(id)
    return true
  }
  const progress={reset:resetProgress,extras,extraEditions,listed,locationFor,missing,filmRoll,filmCount,cleared,restoreOpened,available,unlocked,premiere,
    treasures,readLife,collectLife,receivedLetter,schools,schoolOpen,noteCount}
  function nextReel(current,films,qin){
    const at=program.findIndex(item=>item.id===current)
    for(let step=1;step<program.length;step++){
      const {id}=program[(at+step)%program.length]
      if(id==='qin'?!qin:!films.includes(id))return id
    }
  }
  const collection = saved => ids.filter(id=>id!=='qin' && Array.isArray(saved) &&
    (saved.includes(id) || id==='hongluan' && saved.includes('yunxi')))
  // 每段第一座都是可回落的静云。[左沿，右沿，落脚高度]，共用一条连续世界坐标。
  const stretches=[
    {name:'云上初晴',start:0},
    {name:'花落长风',start:8},
    {name:'落日归羽',start:18}
  ]
  const platforms = [
    [0,48,93],[61,97,77],[112,149,87],[164,203,73],
    [218,250,89],[265,302,76],[316,353,90],[367,410,78],
    [431,479,90],[504,540,81],[566,605,92],[627,662,78],[685,731,95],
    [766,808,91],[825,862,79],[923,959,94],[1038,1081,74],[1102,1143,90],
    [1165,1209,80],[1235,1271,91],[1296,1330,78],[1352,1396,96],[1423,1466,57],
    [1490,1536,80],[1597,1633,94],[1712,1759,74],[1781,1827,96],[1848,1912,57]
  ]
  const lastCloud=platforms.length-1, rack=platforms[lastCloud][0]+19
  const ferries=[15,24], moving=[9,19,...ferries], fading=[11,17,20], currents=[12,21,26]
  const highJumps=[21,26], peacockCloud=23
  const winds=[2,6,10,14,18]
  const middle=i=>(platforms[i][0]+platforms[i][1])/2
  // 长程蓝云在两岸减速，亮边只是起跳参考。能否落地完全取决于距离。
  const cloudTravel=i=>ferries.includes(i)?44:moving.includes(i)?7:0
  function cloudShift(i,time){
    if(ferries.includes(i)){
      const u=Math.sin(time*1.1+i)
      return cloudTravel(i)*u*(1.5-.5*u*u)
    }
    return moving.includes(i)?cloudTravel(i)*Math.sin(time*1.45+i):0
  }
  const ferryReady=(i,time)=>ferries.includes(i) && cloudShift(i,time)>=40
  const fadeDuration=2.4, returnDelay=1.6
  function cloudFade(s,i){
    const age=s.time-s.fades[i]
    return age>0 && age<fadeDuration+returnDelay?Math.min(1,age/fadeDuration):0
  }
  function cloudAt(i,time){
    const [a,b,y]=platforms[i],dx=cloudShift(i,time)
    return [a+dx,b+dx,y]
  }
  // 点击落点锚定在云台上，随移动云一起走。暂时散开的云不接收选点。
  function cloudAim(s,x){
    // 金羽悬在云隙上方，直接点它时借风越过花径，落到对岸。
    const gold=feathers[1]
    if(s.ground===gold.cloud && Math.abs(x-plumeAt(gold)[0])<=11)x=middle(gold.cloud+1)
    for(let i=0;i<platforms.length;i++){
      const [a,b]=cloudAt(i,s.time)
      if(x<a || x>b)continue
      if(cloudFade(s,i)===1)return null
      if(ferries.includes(i))return {index:i,x:middle(i)}
      // 风团最多推回约 8 格，点云沿时也为这一阵风留出落脚处。
      const inset=winds.includes(i)?10:5
      const target=Math.max(a+inset,Math.min(b-inset,x))
      return {index:i,x:i===lastCloud?rack:target-cloudShift(i,s.time)}
    }
    return {index:-1,x}
  }
  // 第三根改为白羽，仍沿用原存档键，避免两根白羽在收藏中合并。
  const feathers = [
    {cloud:1,key:'白',name:'白',height:12},
    {cloud:12,key:'金',name:'金',height:75,offset:41},
    {cloud:peacockCloud,key:'粉',name:'白',height:46}
  ]
  const windAt=(i,time)=>[middle(i)+8*Math.sin(time*2.4+i),platforms[i][2]-8+2*Math.sin(time*4+i)]
  const plumeAt=f=>[middle(f.cloud)+(f.offset || 0),platforms[f.cloud][2]-f.height]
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
  const camera=x=>Math.min(platforms[lastCloud][1]-192,Math.max(0,x-75))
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
        time:0,lift:0,gust:0,shield:0,windLock:-1,notice:0,step:0,fades:[],gliding:false,peacockAt:null},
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
  // 离开云沿仍可起跳，落地前短暂缓存按键。长按先减轻上升阻力，下降时限速滑翔。
  const jumpSpeed=112, gravity=260, speed=64, glideSpeed=38, gustLift=22
  function fly(s,dir,dt,holding=false) {
    if (s.done || s.id!=='cloud') return
    const steps=Math.ceil(Math.min(.1,dt)*120)
    for (let n=0;n<steps && !s.done;n++) {
      const t=Math.min(.1,dt)/steps
      const previous=s.time
      s.time+=t
      if(moving.includes(s.ground))s.x+=cloudShift(s.ground,s.time)-cloudShift(s.ground,previous)
      s.shield=Math.max(0,s.shield-t)
      s.notice=Math.max(0,s.notice-t)
      if(!s.notice)s.tip=''
      s.grace=s.ground>=0 ? .105 :Math.max(0,s.grace-t)
      const aim=s.aim,dx=aim?aim.x+cloudShift(aim.index,s.time)-s.x:0
      // 单指点远端时先在本朵云上助跑，起跳和着陆仍走同一套物理规则。
      let run=false
      const approach=highJumps.includes(s.ground) && dx>0?46:62
      if(aim && s.ground>=0 && Math.abs(dx)>approach){
        const [a,b]=cloudAt(s.ground,s.time)
        run=dx>0?b-s.x>6:s.x-a>6
      }
      if(run)s.buffer=.13
      else if (s.buffer>0 && s.grace>0) {
        const rising=currents.includes(s.ground)
        s.vy=-jumpSpeed-(rising?gustLift:0);s.buffer=0;s.grace=0;s.ground=-1;s.lift=.2
      }
      s.buffer=Math.max(0,s.buffer-t)
      const direction=aim?Math.sign(dx):dir
      if (direction) s.facing=direction
      const pushed=s.gust>0
      const distance=pushed?-45*t:direction*(aim?Math.min(speed*t,Math.abs(dx)):speed*t)
      const minX=pushed && s.ground>=0?Math.max(4,platforms[s.ground][0]):4
      s.gust=Math.max(0,s.gust-t)
      s.x=Math.max(minX,Math.min(platforms[lastCloud][1]-4,s.x+distance))
      const approachBird=s.x-platforms[peacockCloud][0]
      if(approachBird< -90)s.peacockAt=null
      if(s.peacockAt===null && approachBird>=-15 && approachBird<46 && s.y<=platforms[peacockCloud][2]){
        s.peacockAt=s.time
        notice(s,'孔雀开屏 · 落霞迎羽')
      }
      const old=s.y
      if(!(holding || aim) || s.vy>=0)s.lift=0
      s.vy+=(s.lift>0?135:gravity)*t
      s.gliding=s.ground<0 && s.vy>0 && !!(holding || aim)
      if(s.gliding)s.vy=Math.min(glideSpeed,s.vy)
      s.lift=Math.max(0,s.lift-t)
      s.y+=s.vy*t
      s.ground=platforms.findIndex(([x,end,y],i)=>{
        if(old>y || s.y<y || s.vy<0 || cloudFade(s,i)===1)return false
        const local=s.x-cloudShift(i,s.time)
        return local>=x-2 && local<=end+2
      })
      if (s.ground>=0) {
        const i=s.ground
        s.y=platforms[i][2];s.vy=0;s.gliding=false;s.step=i
        if(!run)s.aim=null
        if(fading.includes(i)){
          if(!cloudFade(s,i))s.fades[i]=s.time
        }else if(!moving.includes(i))s.check=i
        if (i===lastCloud && s.x>=rack-5) {
          s.done=true;s.tip='穗羽扇，完成！'
          break
        }
      }
      if (s.y>122) {
        Object.assign(s,{x:middle(s.check),y:platforms[s.check][2],vy:0,ground:s.check,
          step:s.check,gliding:false,grace:0,buffer:0,lift:0,gust:0,shield:1.45,windLock:s.check,aim:null})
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
    stretches,moving,fading,currents,ferries,ferryReady,highJumps,peacockCloud,
    cloudAt,cloudAim,cloudFade,cloudTravel,fadeDuration,returnDelay,glideSpeed,gustLift,
    jumpSpeed,gravity,speed,waves,verb}
})()
if (typeof module!=='undefined') module.exports=ReelRules
