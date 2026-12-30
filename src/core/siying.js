// 赤伞破阵。坐标原点在路面，向上为正。规则每秒推进 60 步。
const SiyingRules=(()=>{
  'use strict'
  const chapters=[
    {name:'枯河',length:528,post:248,embers:[78,194,305,454],
      foes:[['blade',121],['wing',200],['blade',324],['wing',388],['blade',464]]},
    {name:'荒城',length:588,post:380,embers:[94,210,341,424],
      foes:[['guard',124],['mage',192],['blade',254],['guard',322],['general',539]]},
    {name:'魔神大殿',length:192,post:0,embers:[86,170],foes:[['lord',149]]}
  ]
  const names={blade:'魔兵',wing:'魔鸦',guard:'魔卫',mage:'术士',general:'魔将',lord:'魔神'}
  const life={blade:28,wing:18,guard:40,mage:24,general:112,lord:216}
  const fanCooldown=65,fieldCost=60,fieldDuration=180
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  function enemy(type,x){
    return {type,x,origin:x,hp:life[type],y:type==='wing'?33:0,face:-1,turn:0,wait:36,wind:0,
      move:'',step:0,dash:0,flash:0,phase:1,boss:type==='general'||type==='lord'}
  }
  function chapter(number,rush=false){
    const c=chapters[number],short=rush && number===1
    return {number,rush,length:short?192:c.length,mode:'play',ticks:0,elapsed:0,kills:0,taken:0,loss:0,
      x:25,y:0,vy:0,face:1,walk:0,hp:100,red:0,grace:0,energy:number?36:0,
      guard:false,cut:0,chain:0,chainLife:0,hits:0,streak:0,parry:0,umbrella:null,cool:0,
      field:0,fieldX:0,burst:0,stun:0,stop:0,post:null,tip:'',notice:0,flash:0,
      enemies:short?[enemy('general',145)]:c.foes.map(pair=>enemy(pair[0],pair[1])),
      drops:short?[]:c.embers.slice(),shots:[],marks:[],effects:[]}
  }
  function newRun(rush=false){
    const s=chapter(rush?1:0,rush)
    s.entry={kills:0,taken:0}
    return s
  }
  function next(s){
    if(s.mode!=='clear')return
    const n=chapter(s.number+1,s.rush)
    Object.assign(s,n,{entry:{kills:s.kills,taken:s.taken},hp:Math.min(100,s.hp+40),energy:Math.max(36,s.energy),
      elapsed:s.elapsed,kills:s.kills,taken:s.taken,loss:s.loss})
  }
  function retry(s){
    if(s.mode!=='out')return
    const c=chapter(s.number,s.rush)
    if(s.post){
      c.post=s.post;c.x=c.post.x
      c.enemies=c.enemies.filter(e=>e.x>c.x+24 && !c.post.defeated.includes(e.x))
      c.drops=c.post.drops.slice()
    }
    const score=s.post||s.entry
    Object.assign(s,c,{elapsed:s.elapsed,kills:score.kills,taken:score.taken,loss:s.loss,grace:80})
  }
  const boss=s=>s.enemies.find(e=>e.boss && e.hp>0)
  // 只扩展取景边界。人物、敌人、碰撞和通关点都仍在原坐标上。
  function camera(s,width=192,margin=0){
    const left=-margin,right=s.length-width+margin
    if(right<left)return Math.round((s.length-width)/2)
    const focus=width>192 ? width*.36 : 74
    return clamp(Math.round(s.x-focus),left,right)
  }
  function ready(s){
    const b=boss(s)
    return !!b && b.type==='lord' && b.hp<=life.lord/4
  }
  function say(s,tip){s.tip=tip;s.notice=62}
  function spark(s,x,y,kind){s.effects.push({x,y,kind,time:14})}
  function charge(s,n){s.energy=Math.min(100,s.energy+n)}
  function hit(s,e,power,from,breaks=false){
    if(!e.hp)return
    const shield=e.type==='guard' && !breaks && (from-e.x)*e.face>0
    const damage=shield?2:power
    e.hp=Math.max(e.type==='lord'?1:0,e.hp-damage)
    if(!shield && e.type==='guard')e.turn=26
    if(shield)say(s,'绕到盾后，或用赤伞破盾')
    e.flash=6
    spark(s,e.x,e.y+12,shield?'guard':'gold')
    if(!e.hp)s.kills++
    if(e.type==='lord'){
      const phase=e.hp>144?1:e.hp>72?2:3
      if(phase>e.phase){
        e.phase=phase;e.wait=32;e.wind=0;e.dash=0;e.step=0
        if(phase===3){charge(s,45);say(s,'魔神狂暴 · 跳过震波')}
        else say(s,'地面有异动，离开紫色印记')
      }
    }
  }
  function strike(s,e,power,from,breaks){
    const bonus=Math.min(5,Math.floor(s.hits/2))
    hit(s,e,power+bonus,from,breaks)
    s.hits++;s.streak=86;charge(s,9)
    const recover=Math.min(s.red,4)
    s.hp+=recover;s.red-=recover;s.stop=3
  }
  function hurt(s,power,source,ranged=false){
    if(s.grace || s.hp<=0)return
    if(s.parry>0){
      s.grace=16;charge(s,24)
      if(source && source.hp)strike(s,source,22,s.x,true)
      spark(s,s.x,s.y+14,'parry');say(s,'赤伞反击');return
    }
    if(s.guard && ranged){charge(s,7);spark(s,s.x,s.y+10,'guard');return}
    const loss=s.guard?Math.ceil(power*.35):power
    s.hp=Math.max(0,s.hp-loss);s.red=Math.ceil(loss*.6);s.loss+=loss
    s.grace=49;s.stun=s.guard?0:9;s.hits=0;s.flash=9
    spark(s,s.x,s.y+12,'hit')
    if(!s.hp)s.mode='out'
  }
  function action(s,key){
    if(key==='pause'){
      if(s.mode==='play')s.mode='pause'
      else if(s.mode==='pause')s.mode='play'
      return
    }
    if(key==='retry'){retry(s);return}
    if(key==='next'){next(s);return}
    if(s.mode!=='play'||s.stun)return
    if(key==='finish' && ready(s)){
      s.mode='finish';s.burst=62;s.kills++;s.shots=[];s.marks=[]
    }else if(key==='jump' && !s.y && !s.vy){
      s.vy=4.6
    }else if(key==='sword' && !s.cut){
      s.guard=false
      s.chain=s.chainLife?s.chain%3+1:1;s.chainLife=43
      s.cut=s.chain===3?22:14
      const close=s.enemies.filter(e=>e.hp && Math.abs(e.x-s.x)<=32 && Math.abs(e.y-s.y)<=23)
      close.sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))
      if(close.length)s.face=close[0].x<s.x?-1:1
      close.forEach(e=>{
        if((e.x-s.x)*s.face<-7)return
        strike(s,e,s.chain===3?22:11,s.x,false)
        if(s.chain===3 && !e.boss)e.x=clamp(e.x+9*s.face,12,s.length-14)
      })
    }else if(key==='fan' && !s.cool){
      s.parry=14;s.cool=fanCooldown;s.guard=false
      s.umbrella={x:s.x,y:s.y+12,dir:s.face,age:0,marked:[]}
    }else if(key==='field' && s.number && !s.field && s.energy>=fieldCost){
      s.energy-=fieldCost;s.field=fieldDuration;s.fieldX=s.x;say(s,'旱魃领域 · 敌人减速')
    }
  }
  function fly(s){
    const u=s.umbrella
    if(!u)return
    u.age++
    if(u.age===19)u.marked=[]
    if(u.age<=18)u.x=clamp(u.x+u.dir*3,3,s.length-3)
    else{
      u.x+=clamp(s.x-u.x,-5,5);u.y+=clamp(s.y+12-u.y,-3,3)
    }
    s.enemies.forEach(e=>{
      if(e.hp && !u.marked.includes(e) && Math.abs(u.x-e.x)<15 && Math.abs(u.y-e.y-12)<22){
        u.marked.push(e);strike(s,e,10,u.x,true)
      }
    })
    if(u.age>18 && Math.abs(s.x-u.x)<4 || u.age>50)s.umbrella=null
  }
  function pattern(e){
    if(e.type==='general')return ['rush','cleave'][e.step%2]
    if(e.type==='lord'){
      const moves=[['bolt','claw','bolt'],['seal','spread','claw'],['wave','seal','spread']][e.phase-1]
      return moves[e.step%moves.length]
    }
    return {mage:'bolt',wing:'dive',blade:'slash',guard:'slash'}[e.type]
  }
  function release(s,e){
    const a=e.move
    e.wait=e.boss?47-e.phase*5:62;e.step++
    if(a==='bolt'||a==='spread'){
      for(const dy of a==='spread'?[-.55,0,.55]:[0]){
        s.shots.push({x:e.x,y:14,vx:1.55*e.face,vy:dy,life:128,friendly:false})
      }
    }else if(a==='rush'||a==='dive'){
      e.dash=a==='dive'?23:31
    }else if(a==='seal'||a==='wave'){
      for(let i=0;i<(a==='wave'?4:1);i++){
        s.marks.push({x:a==='wave'?28+i*45:s.x,wait:45+i*14,age:0})
      }
    }else{
      const reach=a==='cleave'?42:30
      const dx=(s.x-e.x)*e.face
      spark(s,e.x+e.face*reach/2,10,'slash')
      if(dx>=-6 && dx<=reach && s.y<20)hurt(s,e.boss?20:12,e)
    }
  }
  function advance(s,e){
    const dx=s.x-e.x,dist=Math.abs(dx)
    if(!e.hp || dist>128)return
    if(e.flash)e.flash--
    if(s.field && Math.abs(e.x-s.fieldX)<=48){
      if(s.field%24===0)hit(s,e,7,s.fieldX,true)
      if(!e.hp || s.ticks%2)return
    }
    if(e.dash){
      e.x=clamp(e.x+e.face*2.3,10,s.length-10)
      if(e.type==='wing')e.y=32-Math.round(30*Math.sin(Math.PI*e.dash/23))
      if(Math.abs(e.x-s.x)<14 && Math.abs(s.y-e.y)<16)hurt(s,e.boss?16:10,e)
      if(!--e.dash && e.type==='wing')e.y=32
      return
    }
    if(e.wind){
      if(!--e.wind)release(s,e)
      return
    }
    if(e.turn)e.turn--
    else if(dx*e.face<0 && e.type==='guard')e.turn=22
    else e.face=dx<0?-1:1
    if(e.turn===1)e.face=dx<0?-1:1
    if(e.wait)e.wait--
    const move=pattern(e)
    const range=({slash:21,cleave:30,claw:26,rush:94,dive:48})[move]||105
    if(dist>range)e.x+=Math.sign(dx)*(e.boss ? .69 : .48)
    else if(!e.turn && !e.wait){
      e.move=move;e.wind=move==='cleave'?43:e.boss?34-e.phase*3:27
    }
  }
  function hazards(s){
    for(const q of s.shots){
      q.x+=q.vx;q.y+=q.vy;q.life--
      if(q.friendly){
        const target=s.enemies.find(e=>e.hp && Math.abs(q.x-e.x)<11 && Math.abs(q.y-e.y-12)<17)
        if(target){strike(s,target,25,q.x,true);q.life=0}
      }else if(Math.abs(q.x-s.x)<10 && Math.abs(q.y-s.y-12)<13){
        if(s.parry){
          q.friendly=true;q.vx*=-1.8;q.vy=0;q.life=85;charge(s,20)
          say(s,'弹反 · 飞焰折返');spark(s,q.x,q.y,'parry')
        }else{hurt(s,12,null,true);q.life=0}
      }
    }
    s.shots=s.shots.filter(q=>q.life>0 && q.y>=0 && q.y<95)
    for(const m of s.marks){
      if(m.wait)m.wait--
      else{
        m.age++
        if(Math.abs(s.x-m.x)<18 && s.y<17)hurt(s,16,null)
      }
    }
    s.marks=s.marks.filter(m=>m.age<14)
  }
  function tick(s,dir,guard){
    if(s.mode==='finish'){
      if(!--s.burst)s.mode='won'
      return
    }
    if(s.mode!=='play')return
    s.elapsed++
    if(s.stop){s.stop--;return}
    s.ticks++
    for(const k of ['cut','chainLife','parry','cool','field','grace','stun','notice','flash','streak'])if(s[k])s[k]--
    if(!s.streak)s.hits=0
    s.effects=s.effects.filter(v=>--v.time>0)
    s.guard=guard && !s.cut && !s.parry
    const speed=s.stun?0:s.guard ? .66 : 1.32
    s.walk=dir?s.walk+speed:0
    if(dir && !s.cut)s.face=dir
    s.x=clamp(s.x+speed*dir,9,s.length-9)
    s.y=Math.max(0,s.y+s.vy);s.vy=s.y?s.vy-.285:0
    fly(s)
    for(const e of s.enemies)advance(s,e)
    hazards(s)
    if(s.mode==='out')return
    s.drops=s.drops.filter(x=>{
      if(Math.abs(x-s.x)>10 || s.y>24)return true
      s.hp=Math.min(100,s.hp+16);s.red=0;charge(s,22);s.taken++
      spark(s,x,16,'gold');say(s,'烬火 · 恢复气血与能量');return false
    })
    const flag=chapters[s.number].post
    if(!s.rush && flag && !s.post && s.x>=flag){
      s.post={x:flag,taken:s.taken,kills:s.kills,drops:s.drops.filter(x=>x>flag),
        defeated:s.enemies.filter(e=>!e.hp).map(e=>e.origin)}
      s.hp=Math.min(100,s.hp+30);s.red=0;say(s,'燃灯存息 · 已设检查点')
    }
    if((s.number===0 && s.x>=s.length-16) || (s.number===1 && !boss(s)))s.mode='clear'
  }
  return {chapters,names,life,newRun,boss,camera,ready,action,tick,fanCooldown,fieldCost,fieldDuration}
})()
if(typeof module!=='undefined')module.exports=SiyingRules
