// 舞台以 192 × 108 为一景，人物坐标是脚下的落点。所有时长以秒计。
const CurtainRules=(()=>{
  'use strict'
  const rooms=['化妆间','服装间','舞台侧幕','后台走廊','舞台中央']
  const items=['戏票','剧本','口红','怀表','铜信物']
  const props=[
    [53,77,0],[88,83,2],[116,49,1],[166,82,0],
    [223,75,0],[283,50,1],[353,82,0],
    [404,74,1],[476,57,0],[547,81,0],
    [603,81,3],[730,79,4]
  ]
  const covers=[154,336,404,470,542,706]
  const actions=['抬手','转身','提裙','鞠躬']
  const furniture=['口红','剧本','戏票','留声机']
  const letter='第一次剪了那么短的头发，每次收工总能自己玩大半天满头的羊毛卷，定完的造型，镜头里为了最好的呈现，导演也是一次二次亲自去调整力求到最完美，对我说的最多的也是一菲你只管相信自己去演，剩余的都交给我...\n\n局中人即将收官啦！烟烟子也下线啦～虽然戏份不多，但是我超爱超爱的一个组，也认识了超多温暖的人，感恩所有...\n\n那就继续加油努力[心][干杯]#电视剧局中人#'
  const ground=92,gate=752,beat=2
  function fresh(){
    return {phase:'intro',x:22,y:ground,vy:0,t:0,walk:0,left:false,held:false,buffer:0,
      taken:[],hidden:0,stay:0,cat:false,grace:0,spin:0,bump:0,makeup:0,mirror:0,poster:false,
      pose:-1,poseTime:0,blink:0,step:0,streak:0,clock:0,hit:false,perfect:false,secret:false,
      free:false,style:[0,0,0],day:2,lit:true,slots:[0,1,2,3],slot:0,sound:'',say:0,
      tip:'后台这么乱，看来今晚的演出要热闹了。'}
  }
  const count=(s,k)=>s.taken.filter(i=>props[i][2]===k).length
  const complete=s=>count(s,0)===6 && count(s,1)===3
  const missing=s=>props.findIndex((p,i)=>!s.taken.includes(i))
  const room=s=>s.phase==='walk'?Math.floor(s.x/192):4
  const camera=s=>Math.max(0,Math.min(576,Math.round(s.x)-78))
  const nearest=s=>covers.reduce((a,b)=>Math.abs(b-s.x)<Math.abs(a-s.x)?b:a)
  const light=t=>466+49*Math.sin(t*1.55)
  const crate=t=>631+37*Math.cos(t*1.8)
  const feather=t=>272+52*Math.sin(t*1.9)
  const drop=t=>Math.max(0,Math.min(1,(1.1-Math.abs(t%4-2)) * 3))
  function message(s,str,sound='',seconds=1.6){
    s.tip=str;s.sound=sound;s.say=seconds
  }
  function cue(s){
    // 两秒一小节，末拍亮起。动作间隔足够长，漏拍可在下小节重试。
    return !s.hit && s.clock>=beat-1.05 && s.poseTime<=0
  }
  function perform(s,n){
    if(s.phase!=='dance'||s.hit || s.poseTime>0 || s.blink>0)return
    if(!cue(s) || n!==s.step){
      s.blink=.23;s.streak=0
      message(s,'眨眨眼，等金色拍点再试。','',.6)
      return
    }
    s.hit=true;s.streak++;s.pose=n;s.poseTime=.75;s.step++
    message(s,actions[n]+'！',n===3?'clap':'bell',.65)
    if(s.step===4){
      s.perfect=complete(s)&&s.streak===4
      s.secret=s.perfect && missing(s)===-1
      s.phase='bow';s.poseTime=1.5
    }
  }
  function walk(s,x){
    s.phase='walk';s.x=x;s.y=ground;s.vy=0;s.held=false;s.buffer=0;s.hidden=0
    s.grace=1.5;s.spin=s.bump=s.stay=0;s.poster=false;s.say=0;s.tip=''
  }
  function act(s,key){
    const [a,v]=key.split(':'),i=Number(v)
    s.sound=''
    if(s.phase==='intro' && a==='begin'){walk(s,22);return}
    if(s.phase==='dance'){if(a==='pose')perform(s,i);return}
    if(s.phase==='bow')return
    if(a==='return' && ['gate','closet'].includes(s.phase)){
      walk(s,s.free?22:gate-10);return
    }
    if(a==='find' && s.phase==='gate' && missing(s)>=0){
      const p=props[missing(s)]
      walk(s,p[0]-25);message(s,'往右找找'+items[p[2]]+'，高处的要跳起来拿。');return
    }
    if(a==='dance' && (s.phase==='gate'||s.phase==='closet'||s.done)){
      s.phase='dance';s.step=s.clock=s.streak=s.blink=s.poseTime=0;s.pose=-1;s.say=0;s.tip=''
      s.done=false;s.hidden=0;s.hit=false;s.perfect=s.secret=false;s.sound='bell';return
    }
    if(s.phase==='closet'){
      if(a==='style' && i>=0 && i<3)s.style[i]=(s.style[i]+1)%3
      if(a==='day')s.day=(s.day+1)%3
      if(a==='lights')s.lit=!s.lit
      if(a==='place' && furniture[i]){
        const old=s.slots.indexOf(i)
        s.slots[old]=s.slots[s.slot];s.slots[s.slot]=i;s.slot=(s.slot+1)%4
      }
      if(a==='slot' && furniture[i])s.slot=i
      if(a==='hide')s.hidden=s.hidden?0:1
      return
    }
    if(s.phase!=='walk')return
    if(s.poster){if(a==='poster')s.poster=false;return}
    if(a!=='mirror')s.mirror=0
    if(a==='closet' && s.free){s.phase='closet';s.hidden=0;return}
    if(a==='mirror' && camera(s)<66){
      if(++s.mirror===3){s.poster=true;s.mirror=0;s.sound='bell'}
      else message(s,'镜子闪了闪 · '+s.mirror+' / 3')
      return
    }
    if(a==='lip' && (s.free || count(s,2)) && s.x<150){
      s.makeup=1.3;message(s,'补一点胭脂，准备开场。','paper');return
    }
    if(a==='hide'){
      if(s.hidden){s.hidden=0;s.grace=1.1;message(s,'走吧！','cloth');return}
      const x=Number.isFinite(i)?i:nearest(s)
      if(!covers.includes(x)||Math.abs(s.x-x)>34){message(s,'靠近幕布再点一下。');return}
      walk(s,x);s.hidden=x;message(s,'嘘，灯光过来了。','cloth')
    }
    if(a==='jump' && !s.hidden){s.held=true;s.buffer=.14}
  }
  function tick(s,dt,dir){
    if(s.poster)return
    dt=Math.max(0,Math.min(.05,dt))
    s.t+=dt
    for(const k of ['say','poseTime','blink','bump','grace','spin','makeup'])s[k]=Math.max(0,s[k]-dt)
    if(s.phase==='dance'){
      s.clock+=dt
      if(s.clock>=beat){
        if(!s.hit){s.streak=0;message(s,'再来一拍，别着急。','',.65)}
        s.hit=false
        s.clock-=beat
      }
      return
    }
    if(s.phase==='bow'){
      if(!s.poseTime){
        s.phase=s.free?'closet':'end';s.done=!s.free;s.hidden=0
        s.sound='final'
      }
      return
    }
    if(s.phase!=='walk')return
    if(s.hidden){
      s.stay+=dt
      if(s.stay>=1.6 && !s.cat){s.cat=true;message(s,'小猫也来看戏了。')}
      return
    }
    if(s.buffer>0 && s.y===ground){
      s.vy=-153;s.buffer=0;s.sound='jump'
    }
    s.buffer=Math.max(0,s.buffer-dt)
    s.vy+=dt*(s.held && s.vy<0?295:575)
    s.y=Math.min(ground,s.y+s.vy*dt)
    if(s.y===ground)s.vy=0
    if(dir)s.left=dir<0
    const speed=s.spin?24:63
    const to=Math.max(13,Math.min(gate,s.x+dir*dt*speed))
    const blocked=!s.free && drop(s.t)>.55 && s.y>69 && Math.abs(to-675)<11 && Math.abs(to-675)<Math.abs(s.x-675)
    if(!blocked){s.walk+=Math.abs(to-s.x);s.x=to}
    else if(!s.say)message(s,'等幕布升起，或长按跳过去。')
    if(s.x>=gate){s.phase=s.free?'closet':'gate';s.hidden=0;s.sound='bell';return}
    if(s.free)return
    if(!s.grace && Math.abs(s.x-light(s.t))<14){
      const back=covers.filter(c=>c<=s.x).pop()
      walk(s,back);s.hidden=back;s.grace=2
      message(s,'嘘，灯光过来了。再按幕布就能出来。','cloth');return
    }
    if(!s.bump && Math.abs(s.x-crate(s.t))<15 && s.y>76){
      s.x-=10;s.bump=1.45;message(s,'哎呀，差点把裙摆弄脏。','cloth')
    }
    if(!s.spin && Math.abs(s.x-feather(s.t))<10 && Math.abs(s.y-84)<20){
      s.spin=.72;message(s,'羽毛挠得我转了一圈！','cloth')
    }
    props.forEach(([x,y,k],i)=>{
      if(!s.taken.includes(i)&&Math.abs(s.x-x)<13 && Math.abs(s.y-13-y)<16){
        s.taken.push(i)
        message(s,k===0?'这张戏票，可不能弄丢。':'找到了'+items[k]+'！','paper')
      }
    })
  }
  function visit(){
    return Object.assign(fresh(),{phase:'closet',free:true})
  }
  return {rooms,items,props,covers,actions,furniture,letter,ground,gate,beat,fresh,visit,act,tick,
    count,complete,missing,room,camera,nearest,light,crate,drop,feather,cue}
})()
if(typeof module!=='undefined')module.exports=CurtainRules
