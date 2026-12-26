// 一局只保留内存状态。时间、移动方向由视图传入，规则不访问页面和存储。
const ReelRules = (() => {
  'use strict'
  const editor=typeof module!=='undefined'?require('./editor.js'):EditorRules
  const festival=typeof module!=='undefined'?require('./lantern.js'):LanternRules
  const curtain=typeof module!=='undefined'?require('./curtain.js'):CurtainRules
  const neon=typeof module!=='undefined'?require('./neon.js'):NeonRules
  const ids = ['cover','cloud','lantern','escape','duel','bag','curtain','yunxi','neon']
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
  const colors = ['海蓝','蜜桃','松绿']
  const handles = ['提手','斜肩带']
  const charms = ['星星','爱心','小花']
  const orders = [
    {parts:[1,0,2],note:'想装下春天的第一束花。',price:12},
    {parts:[2,1,0],note:'想空出双手，去看夜空。',price:18},
    {parts:[0,1,1],note:'想带一小片海回家。',price:24}
  ]
  const patrol = [false,true,true,false,true,false,false,true]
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
      escape:{phase:'room',note:false,key:false,hour:8,turn:0,step:0},
      duel:{wave:0,turn:0,hp:4,enemy:4,energy:0,move:'',hit:false},
      bag:{order:0,parts:[0,0,0],needle:0,coins:0,phase:'cut',pet:false}
    }
    return Object.assign({id,done:false,tip:''},start[id])
  }
  function escape(s,a) {
    if (s.phase==='room') {
      if (a==='note') {s.note=true; s.tip='枕下有一行小字：「子夜十二点，暗格方启。」'}
      if (a==='key') {s.key=true; s.tip='从妆镜底座取下一枚齿纹铜扣。'}
      if (a==='clock') {
        if (!s.key) s.tip='钟面缺少转柄。镜子下面有一点金光。'
        else { s.phase='clock'; s.tip='' }
      }
    } else if (s.phase==='clock') {
      if (a==='look') { s.phase='room';s.tip='';return }
      if (a==='later' || a==='earlier') { s.hour=(s.hour+(a==='later'?0:10))%12+1; s.tip='' }
      if (a==='open') {
        if (s.hour!==12) s.tip='铜扣转不动。想想枕下的字条。'
        else { s.phase='hall'; s.tip='暗格里藏着门钥匙。穿过回廊就能离开。' }
      }
    } else if (a==='wait' || a==='step') {
      const lit=patrol[s.turn%patrol.length]
      s.turn++
      if (a==='wait') s.tip='屏住呼吸，等巡灯过去。'
      else if (lit) {s.step=Math.max(0,s.step-1);s.tip='被巡灯照见，退回一格。'}
      else {s.step++;s.tip='轻轻向前一步。';s.done=s.step===5}
    }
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
  function bag(s,a) {
    const order=orders[s.order]
    if (a==='pet') {s.pet=true;s.tip='把布头叠成小垫子。雨停了，小狗也睡着了。';return}
    if (s.phase==='cut') {
      const i=['fabric','handle','charm'].indexOf(a)
      if (i>=0) {s.parts[i]=(s.parts[i]+1)%[3,2,3][i];s.tip=''}
      if (a==='sew') {
        const wrong=s.parts.findIndex((v,i)=>v!==order.parts[i])
        if (wrong>=0) s.tip=['布料颜色','肩带款式','挂件图案'][wrong]+'还不符合订单，可以继续换。'
        else {s.phase='sew';s.tip='沿着发亮的针脚，依次缝好包边。'}
      }
    } else if (s.phase==='sew' && a.startsWith('pin')) {
      if (a!=='pin'+s.needle) {s.tip='线要连在一起，先点闪着金光的地方。';return}
      s.needle++
      s.tip=''
      if (s.needle===4) s.phase='sell'
    } else if (s.phase==='sell' && a==='sell') {
      s.coins+=order.price
      s.tip='收到 '+order.price+' 枚金币，下一张订单到了。'
      if (s.order===orders.length-1) s.done=true
      else {s.order++;s.needle=0;s.phase='cut'}
    }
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
    const rules={cover:editor.act,lantern:festival.act,curtain:curtain.act,escape,duel,bag,yunxi}
    rules[s.id](s,a)
  }
  return {ids,collection,fresh,act,encounter,fly,camera,platforms,feathers,winds,rack,windAt,plumeAt,readFan,fanColors,bestFan,
    jumpSpeed,gravity,speed,colors,handles,charms,orders,patrol,waves,verb}
})()
if (typeof module!=='undefined') module.exports=ReelRules
