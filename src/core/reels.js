// 一局只保留内存状态。时间、移动方向由视图传入，规则不访问页面和存储。
const ReelRules = (() => {
  'use strict'
  const ids = ['cover','cloud','escape','duel','bag']
  const collection = saved => ids.filter(id=>Array.isArray(saved) && saved.includes(id))
  const platforms = [[0,48,93],[61,97,77],[112,149,62],[164,203,81],
    [218,250,66],[265,302,50],[316,353,69],[367,422,54]]
  const feathers = [1,3,5]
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
  function fresh(id) {
    const start = {
      cover:{phase:'desk',month:false,day:false,code:'',color:1,photo:0},
      cloud:{x:19,y:93,vy:0,ground:0,check:0,taken:[],grace:0,buffer:0,facing:1},
      escape:{phase:'room',note:false,key:false,hour:8,turn:0,step:0},
      duel:{wave:0,turn:0,hp:4,enemy:4,energy:0,move:'',hit:false},
      bag:{order:0,parts:[0,0,0],needle:0,coins:0,phase:'cut',pet:false}
    }
    return Object.assign({id,done:false,tip:''},start[id])
  }
  function cover(s,a) {
    if (s.phase==='desk') {
      if (a==='cup') { s.month=true; s.tip='杯垫背面写着「六月」。记下月份 06。' }
      if (a==='camera') { s.day=true; s.tip='底片袋上盖着「14 日」的红章。' }
      if (a==='drawer') {
        if (s.month && s.day) { s.phase='lock'; s.tip='' }
        else s.tip='两张便签不见了。看看桌上的粉色水杯和拍摄区。'
      }
    } else if (s.phase==='lock') {
      if (a==='clear') { s.code=''; s.tip='' }
      if (a==='look') {s.phase='desk';s.code='';s.tip=''}
      if (/^[0-9]$/.test(a)) {
        s.code+=a
        s.tip=''
        if (s.code.length===4) {
          if (s.code==='0614') { s.phase='print'; s.tip='拿到封面底片了！选照片和刊头颜色。' }
          else { s.code=''; s.tip='锁没开。月份在前，日期在后，各占两位。' }
        }
      }
    } else {
      if (a==='color') s.color=(s.color+1)%3
      if (a==='photo') s.photo=(s.photo+1)%3
      s.tip=''
      if (a==='print') {
        if (s.photo!==1) s.tip='来稿要求有海面和帆船。再换一张底片吧。'
        else if (s.color!==0) s.tip='刊头要和晴空一样蓝。'
        else s.done=true
      }
    }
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
  // 单向落地平台。纵向只检测从上方穿过平台的那一步，离边宽限与提前按跳各约 0.1 秒。
  function fly(s,dir,dt) {
    if (s.done || s.id!=='cloud') return
    const steps=Math.ceil(Math.min(.1,dt)*120)
    for (let n=0;n<steps && !s.done;n++) {
      const t=Math.min(.1,dt)/steps
      s.grace=s.ground>=0 ? .105 :Math.max(0,s.grace-t)
      if (s.buffer>0 && s.grace>0) {
        s.vy=-112;s.buffer=0;s.grace=0;s.ground=-1
      }
      s.buffer=Math.max(0,s.buffer-t)
      if (dir) s.facing=dir
      s.x=Math.max(4,Math.min(418,s.x+dir*64*t))
      const old=s.y
      s.vy+=248*t;s.y+=s.vy*t
      s.ground=platforms.findIndex(([x,end,y])=>s.x>=x-2 && s.x<=end+2 && old<=y && s.y>=y && s.vy>=0)
      if (s.ground>=0) {
        s.y=platforms[s.ground][2];s.vy=0
        if (feathers.includes(s.ground) && !s.taken.includes(s.ground) &&
          Math.abs(s.x-(platforms[s.ground][0]+platforms[s.ground][1])/2)<=10) {
          s.taken.push(s.ground);s.check=s.ground;s.tip='收好羽毛，脚下这朵云会接住你。'
        }
        if (s.ground===7 && s.x>389) {
          if (s.taken.length===feathers.length) s.done=true
          else s.tip='还有羽毛留在云上，向左回去找一找。'
        }
      }
      if (s.y>122) {
        const [x,end,y]=platforms[s.check]
        Object.assign(s,{x:(x+end)/2,y,vy:0,ground:s.check,buffer:0,tip:'云朵接住了你，羽毛都还在。'})
        break
      }
    }
  }
  function act(s,a) {
    if (s.done) return
    if (s.id==='cloud') {if (a==='jump') s.buffer=.13;return}
    const rules={cover,escape,duel,bag}
    rules[s.id](s,a)
  }
  return {ids,collection,fresh,act,fly,camera,platforms,feathers,colors,handles,charms,orders,patrol,waves,verb}
})()
if (typeof module!=='undefined') module.exports=ReelRules
