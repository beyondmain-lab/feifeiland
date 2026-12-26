// 一局只保留内存状态。时间、移动方向由视图传入，规则不访问页面和存储。
const ReelRules = (() => {
  'use strict'
  const editor=typeof module!=='undefined'?require('./editor.js'):EditorRules
  const festival=typeof module!=='undefined'?require('./lantern.js'):LanternRules
  const curtain=typeof module!=='undefined'?require('./curtain.js'):CurtainRules
  const neon=typeof module!=='undefined'?require('./neon.js'):NeonRules
  const huo=typeof module!=='undefined'?require('./huo.js'):HuoRules
  // 选片按年份排。胶片号沿用原编号，琴姬特演只记录成绩。
  const program = [
    {id:'cover',  year:2017,film:'01'},
    {id:'cloud',  year:2018,film:'02'},
    {id:'lantern',year:2019,film:'03'},
    {id:'curtain',year:2020,film:'07'},
    {id:'yunxi',  year:2021,film:'08'},
    {id:'neon',   year:2022,film:'09'},
    {id:'duel',   year:2023,film:'05'},
    {id:'qin',    year:2024},
    {id:'escape', year:2025,film:'04'}
  ]
  const ids = program.filter(item=>item.film).map(item=>item.id)
  function nextReel(current,films,qin){
    const at=program.findIndex(item=>item.id===current)
    for(let step=1;step<program.length;step++){
      const {id}=program[(at+step)%program.length]
      if(id==='qin'?!qin:!films.includes(id))return id
    }
  }
  const collection = saved => ids.filter(id=>Array.isArray(saved) && saved.includes(id))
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
  // 每句只接受当前行列出的回答。临别赠言随本局结束，不写入存档。
  const ask=[['你来这里做什么？','fruit']]
  const goodbye=[['一路平安，路云溪。','wish']]
  const encounter={
    meet:{line:'你也是要去莽荒森林的？',choices:[
      ['是啊，你一个人吗？','alone'],
      ['姑娘怎么独自在这里？','rest'],
      ['（递给她一块仙豆糕）','cake']
    ]},
    alone:{line:'嗯。一个人赶路，想走便走，想歇便歇，倒也自在。',choices:ask},
    rest:{line:'在这儿歇歇脚。怎么，难道我一个人便进不得这林子了？',choices:ask},
    cake:{line:'多谢，我不饿。\n……是糯米馅的？',choices:[['嗯，还热着呢。','taste']]},
    taste:{line:'那……我便尝一小块。',choices:ask},
    fruit:{line:'从前做错了些事，来此赎罪。\n顺便，寻一颗扶桑果。',choices:[
      ['很重要的人托你找的吗？','sister'],
      ['那可不好找。','road'],
      ['过去的事情，还放不下吗？','past']
    ]},
    sister:{line:'是给我妹妹的。她没开口要，是我欠她的。',choices:goodbye},
    road:{line:'我知道。那年她一个人进了林子，我竟也没问过她，是怎么寻到的。',choices:goodbye},
    past:{line:'有些事情，放下了便是放下了。\n可欠了旁人的，总该还回去。',choices:goodbye},
    wish:{line:'一路平安，路云溪。',choices:[
      ['愿你走过千般人生，依然自在如初。','name'],
      ['愿你此去，既能了却心中事，也能得偿自己愿。','name'],
      ['愿你往后所行之路，皆是自己心之所向。','name']
    ]},
    name:{line:'你认识我？',choices:[['嗯，认识你好久了。','leave']]},
    leave:{line:'那便借你吉言。\n后会有期。',choices:[]}
  }
  function yunxi(s,key) {
    const row=encounter[s.scene]
    const answer=row.choices.find((_,i)=>key===s.scene+':'+i)
    if(!answer)return
    if(s.scene==='wish')s.blessing=answer[0]
    s.scene=answer[1]
    s.done=s.scene==='leave'
  }
  function fresh(id) {
    const start = {
      cover:editor.fresh(),
      lantern:festival.fresh(),
      curtain:curtain.fresh(),
      yunxi:{scene:'meet',blessing:''},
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
    const rules={cover:editor.act,lantern:festival.act,curtain:curtain.act,escape:huo.act,duel,yunxi}
    rules[s.id](s,a)
  }
  return {ids,program,nextReel,collection,fresh,act,encounter,fly,camera,platforms,feathers,winds,rack,windAt,plumeAt,readFan,fanColors,bestFan,
    jumpSpeed,gravity,speed,waves,verb}
})()
if (typeof module!=='undefined') module.exports=ReelRules
