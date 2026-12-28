// 西岸演出只移动原地图的镜头。天幕是透明画布，点阵坐标来自八幕定稿。
const ShoreSky=(()=>{
  'use strict'
  const {min,max,round,sin,cos,PI}=Math
  const clamp=t=>min(1,max(0,t))
  const ease=t=>clamp(t)**2*(3-2*clamp(t))
  const gold='#ffac49',blue='#22bdff',white='#ffedbb'
  const approach=1.5,returning=1.25
  // 单幕仍用原来的幕号，保留文字夜色、英文烟花的位置和两侧配色。
  function moment(acts,elapsed,still,index){
    if(!Number.isInteger(index) || index<0 || index>=acts.length)return null
    const act=acts[index],t=elapsed-(still?0:approach)
    if(t<act.duration){
      const peak=act.steps?4.3:act.duration>5?3.56:2.62
      return {index,t:still?peak:t,pan:still?1:ease(elapsed/approach)}
    }
    if(!still && t<act.duration+returning)return {index,t:20,pan:1-ease((t-act.duration)/returning)}
    return null
  }
  // 海岸保留在画面下方，超宽屏限制取景高度，窄屏也给灯塔留出右边距。
  function framing(w,h){
    const scale=min(w/150,h/120)
    return {scale,feet:h*.78,sky:min((w-18)/535,h/360),mid:h*(w<h ? .315 : .268)}
  }
  // 中文按行书的实际字幅取景。末幕竖屏每句一行，仍按原顺序写出。
  function lettering(index,w,h,figures){
    if(index!==5 && index!==7)return null
    const stacked=index===7 && w<h
    const [width,height]=index===5?[370,330]:stacked?[218,365]:[518,245]
    const fit=min((w-24)/width,h/height)
    return {
      // 末幕略收一圈，接近方形的横屏保留地图烟花原有的最小字号。
      scale:index===7?max(framing(w,h).sky,fit*.95):fit,
      lines:stacked?figures.map((fig,i)=>Object.assign({},fig,{x:288,y:96+(i-1)*66})):figures,
      // 高密屏给笔画保留细节，大屏限制整张画布的内存开销。
      ratio:min(3,2560/max(w,h),Math.sqrt(3200000/(w*h))),
      radius:(index===5?3.04:2.54)*1.30
    }
  }
  // 每个图标在 16 格画布上居中，与八幕一一对应。
  const palette={o:'#ff843b',y:'#ffbd52',c:'#73d8f5',w:'#fff1cf',s:'#acd1e6'}
  const heart=['.ooo...ooo.','ooooo.ooooo','ooooooooooo','ooooooooooo','.ooooooooo.','..ooooooo..','...ooooo...','....ooo....','.....o.....']
  const icons=[
    [
      '.......w.......','......ow.c.....','.....oow.cc....','.....oow.cc....','....ooow.ccc...',
      '...oooow.cccc..','..ooooow.ccccc.','.oooooow.cccccc','.......w.......','wwwwwwwwwwwwwww',
      '.wwwwwwwwwwwww.','..sssssssssss..','...............','.ccc..ccc..ccc.'
    ],
    [
      '....yy.yy....','...yyy.yyy...','...yyy.yyy...','.y..yy.yy..y.','yyy.......yyy',
      'yyy..yyy..yyy','.y..yyyyy..y.','...yyyyyyy...','..yyyyyyyyy..','..yyyyyyyyy..',
      '..yyy...yyy..'
    ],
    [
      '....yyyy....c..','..yyyy.....ccc.','.yyyy.......c..','.yyy...........','yyy............',
      'yyy............','yyy............','yyy...........y','yyyy.........yy','.yyyy.......yyy',
      '.yyyyyy...yyyy.','..yyyyyyyyyyy..','....yyyyyyy....'
    ],
    [
      '.......ww......','......wsw......','....wwwsww.....','...wwwsswww....','..wwwwsswwww...',
      '.wwwwwccwwwww..','.wwwwwwwwwwww..','swwyywwwwyywws.','swwyyywwyyywws.','.wwwyywwyywww..',
      '..swwwwwwwws...','...swwsswws....','....sswwss.....','.....ocoo......'
    ],
    [
      '....y.....y....','...yy....yy....','...............','....c.....c....','....c.....c....',
      '..wwwwwwwwwww..','.wwwwwwwwwwwww.','.wwoowwwoowwww.','.woooowoooowow.','.ooooooooooooo.',
      '.yyyyyyyyyyyyy.','.ooooooooooooo.','wwwwwwwwwwwwwww'
    ],
    [
      '..ww....yyyy..','.www...yyyyyy.','wwww..yy....yy','..ww..yy....yy','..ww..yy....yy',
      '..ww..yy....yy','..ww..yy....yy','..ww..yy....yy','..ww..yy....yy','wwwww..yyyyyy.',
      'wwwww...yyyy..'
    ],
    heart.map(line=>line.replace(/o/g,'c')),heart
  ]
  function paintIcon(image,rows){
    image.width=image.height=16
    const pen=image.getContext('2d')
    const left=Math.floor((16-rows[0].length)/2),top=Math.floor((16-rows.length)/2)
    rows.forEach((row,y)=>Array.from(row).forEach((dot,x)=>{
      if(dot==='.'){return}
      pen.fillStyle=palette[dot]
      pen.fillRect(left+x,top+y,1,1)
    }))
  }
  function programme(acts){
    return acts.map((act,index)=>({
      index,label:'第'+(index+1)+'幕 · '+act.title,icon:icons[index]
    }))
  }
  function renderer(canvas,thumbnail=false){
    const g=canvas.getContext('2d')
    const points=new Map()
    const random=i=>{const v=sin(35.13+i*397.37)*43758.5453;return v-Math.floor(v)}
    // 同色星点共用一块离屏辉光，避免为每个粒子逐帧分配渐变。
    function brush(color,letter=false){
      const key=letter?'ink'+color:color
      if(points.has(key))return points.get(key)
      const c=document.createElement('canvas')
      c.width=c.height=24
      const b=c.getContext('2d'),halo=b.createRadialGradient(12,12,0,12,12,12)
      if(letter){
        // 字点之间只让微光重叠，保留笔画里的暗缝，不在字上叠十字闪光。
        halo.addColorStop(0,'#f4fdff');halo.addColorStop(.22,'#c4efff')
        halo.addColorStop(.32,color);halo.addColorStop(.47,color+'45')
        halo.addColorStop(.70,color+'10')
      }else{
        halo.addColorStop(0,color);halo.addColorStop(.21,color+'73')
      }
      halo.addColorStop(1,color+'00')
      b.fillStyle=halo;b.fillRect(0,0,24,24)
      if(!letter){
        b.fillStyle=color;b.fillRect(10,10,4,4)
        b.fillStyle='#fff';b.fillRect(11,11,2,2)
      }
      points.set(key,c)
      return c
    }
    function light(x,y,c,power,r=1){
      if(power<=.015)return
      g.globalAlpha=clamp(power)
      const d=r*6
      g.drawImage(brush(c),round(x)-d,round(y)-d,d*2,d*2)
      if(power>1.1){
        g.fillStyle='#fff'
        g.fillRect(round(x)-3,round(y),7,1);g.fillRect(round(x),round(y)-3,1,7)
      }
    }
    function shell(x,y,t,r,color,amount){
      if(t<=0 || t>2.75)return
      const glow=clamp(1-t/2.75)*amount
      const size=r*(1-Math.exp(-3.5*t))
      for(let j=0;j<36;j++){
        const theta=PI*j/18,dx=cos(theta),dy=sin(theta)
        for(let k=1;k<=5;k++){
          const d=size*k*.20
          light(x+d*dx,y+d*dy+4*t*t,color,glow*(k===5?1.65:.72),k===5?1:.52)
        }
      }
      for(let i=0;i<22;i++){
        const f=random(i+3),v=random(i)
        g.globalAlpha=glow*(.25+.48*sin(i+t*3)**2)
        g.fillStyle=color
        g.fillRect(x+(f-.5)*27,Math.max(y+size+6,149)+40*v,1+random(i+54)*8,1)
      }
    }
    function outline(fig,t,duration,still,letters){
      const age=t-fig.delay
      if(age<0){
        const u=1+age/.87
        if(u>0)for(let j=0;j<15;j++){
          const p=u-j*.012
          if(p>0)light(288+(fig.x-288)*p,fig.y+(242-fig.y)*(1-p)**1.55,fig.col,1.2-j*.08,1.6-j*.065)
        }
        return
      }
      if(!still && age<1.36){
        for(let j=0;j<42;j++){
          const a=PI*j/21,d=(1-Math.exp(-age*3.5))*(51+random(j)*53)
          light(fig.x+cos(a)*d,fig.y+sin(a)*d*.71+age*age*6,fig.col,(1-age/1.36)**2,.83)
        }
      }
      fig.p.forEach(([dx,dy,color,k,wait,tag],j)=>{
        const a=age-wait
        if(a<0)return
        const ink=tag==='ink',u=ease(a/.71)
        const slip=max(0,t-duration+(duration>5?1.44:1.62)-.68*random(j))
        const bright=fig.shine*k*clamp(1-slip*1.54)*clamp(a*6)*(1+(letters ? .07 : .18)*sin(j*7+a*7.31))
        const q=ink?1:1-(1-u)**2+.105*sin(PI*u)
        let x=fig.x+dx*q+slip*slip*(random(j+12)-.5)*26
        let y=fig.y+dy*q+slip*slip*(34+random(j+45)*32)
        if(letters){
          // 保留原始墨量重心的小数坐标，避免相邻字点先取整再一起放大。
          const radius=letters.radius
          g.globalAlpha=clamp(bright*1.1+(a<.1 ? .16 : 0))
          g.drawImage(brush(color,true),x-radius,y-radius,radius*2,radius*2)
          return
        }
        if(tag==='wave')y+=sin(dx*.066+t*4)*2
        if(tag==='flame'){x+=1.7*cos(t*9+dy*.1);y+=1.1*sin(t*11)}
        if(tag==='eye')light(x,y,gold,bright*.74,3.2)
        light(x,y,color,bright,ink?1.03:1.12)
        if(ink && a<.1)light(x,y,'#dff4ff',.92,1.7)
      })
    }
    function paws(steps,t){
      steps.forEach(([x,y,when,size,turn],i)=>{
        const age=t-when
        if(age<0)return
        const a=clamp(age*6)*clamp((6.3-t+i*.06)/1.5)*(.38+.62*clamp(1-age/3))
        if(a===0)return
        g.save()
        g.translate(x,y)
        const scale=size*(.86+.14*ease(age*3))
        g.scale(scale,scale);g.rotate(turn)
        light(0,0,gold,a*.51,2.8)
        for(const [u,v,w,h,r] of [[-7.58,-1.78,1.92,2.54,-.57],[-3.03,-5.93,2.06,2.75,-.23],[2.72,-6.31,2.07,2.73,.19],[7.49,-2.15,1.91,2.51,.64],[0,3,3.2,3.4,0],[-2.4,5.4,3.33,2.99,0],[2.4,5.4,3.33,2.99,0]]){
          g.globalAlpha=a;g.fillStyle=i===6?'#ffcd55':'#ff922a'
          g.beginPath();g.ellipse(u,v,w,h,r,0,PI*2);g.fill()
        }
        g.restore()
      })
      if(t>4)for(let i=0;i<64;i++){
        const q=i*PI/32,r=clamp((t-4)*2.5)*3.25
        light(458+16*r*sin(q)**3,69-r*(13*cos(q)-5*cos(2*q)-2*cos(3*q)-cos(4*q)),gold,clamp(6.53-t))
      }
    }
    function coast(x,y,s,t){
      g.save()
      g.translate(x,y);g.scale(s,s)
      const lamp=57,top=7
      g.globalAlpha=.24
      g.fillStyle='#ffce71'
      g.save();g.translate(lamp,top);g.rotate(-.8+.53*sin(t*.54))
      g.beginPath();g.moveTo(0,0);g.lineTo(47,-7);g.lineTo(47,7);g.fill();g.restore()
      light(lamp,top,white,1,2.3)
      for(let i=0;i<4;i++)light(21+6*i,3+3*i+round(sin(i)),gold,.87,1.04)
      light(12,-5,white,.55,1.4)
      g.restore()
    }
    return function render(act,index,t,pan,elapsed,w,h,feet,scale,still){
      const letters=lettering(index,w,h,act.figures)
      const ratio=letters?letters.ratio:min(2,1250/max(w,h))
      if(canvas.width!==round(w*ratio)||canvas.height!==round(h*ratio)){
        canvas.width=round(w*ratio);canvas.height=round(h*ratio)
      }
      g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
      g.clearRect(0,0,w,h)
      const {sky,mid}=thumbnail?{sky:min(w/550,h/206),mid:h/2}:framing(w,h)
      const clock=still?0:elapsed
      const shade=g.createLinearGradient(0,0,0,h*.76)
      const dark=!!letters
      shade.addColorStop(0,'#061e3e')
      shade.addColorStop(.5,'#07416aee')
      shade.addColorStop(.8,'#07678e54')
      shade.addColorStop(1,'#07567b00')
      g.globalAlpha=pan;g.fillStyle=shade;g.fillRect(0,0,w,h)
      if(dark){
        const veil=g.createLinearGradient(0,0,0,h*.66)
        veil.addColorStop(0,'#000619')
        veil.addColorStop(.66,'#021127ef')
        veil.addColorStop(1,'#02112700')
        g.globalAlpha=pan*.87*ease(t/.9)*ease((act.duration-t)/.85)
        g.fillStyle=veil
        g.fillRect(0,0,w,h)
      }
      g.save()
      g.globalCompositeOperation='lighter'
      for(let i=0;i<165;i++){
        g.globalAlpha=pan*(dark ? .4 : 1)*(.17+.58*sin(i+clock*.91)**2)
        g.fillStyle=i%4?'#6abbff':'#fff3ce'
        g.fillRect(round(w*random(i)),round(.61*h*random(i+371)),i%9?1:2,1)
      }
      if(pan>=.999){
        if(!thumbnail)coast(w/2,feet,scale,clock)
        g.translate(w/2,mid);g.scale(sky,sky);g.translate(-288,-96)
        if(!act.steps){
          const left=index%2?blue:gold,right=index%2?gold:blue
          const amount=dark ? .18 : 1
          shell(index===6?61:94,105,still ? .81 : t-.46,index===6?26:40,left,amount)
          shell(index===6?511:467,81,still ? .7 : t-1.21,index===6?29:36,right,amount)
          if(letters){
            const zoom=letters.scale/sky
            g.translate(288,96);g.scale(zoom,zoom);g.translate(-288,-96)
          }
          const lines=letters?letters.lines:act.figures
          lines.forEach(fig=>outline(fig,t,act.duration,still,letters))
        }else paws(act.steps,t)
      }
      g.restore()
      g.globalAlpha=1
    }
  }
  return {renderer,framing,lettering,moment,programme,paintIcon}
})()
if(typeof module!=='undefined')module.exports=ShoreSky

function createShoreShow(stage,view,plane,beach,base,restore){
  const root=document.getElementById('shore-show'),label=document.getElementById('shore-act')
  const canvas=root.querySelector('canvas'),exit=document.getElementById('shore-end')
  const player=document.getElementById('traveler')
  let acts,paint,active=false,still=false,elapsed=0,last=0,frame=0,previous=-1,solo=null
  function populate(menu,choose){
    if(menu.childElementCount)return
    if(!acts)acts=ShorePatterns.create()
    ShoreSky.programme(acts).forEach(({index,label,icon})=>{
      const button=document.createElement('button'),image=document.createElement('canvas')
      button.title=label
      button.setAttribute('aria-label',label)
      button.setAttribute('aria-pressed',String(index===0))
      image.setAttribute('aria-hidden','true')
      ShoreSky.paintIcon(image,icon)
      button.appendChild(image)
      button.addEventListener('click',()=>{
        if(!choose(index))return
        for(const entry of menu.children)entry.setAttribute('aria-pressed',String(entry===button))
      })
      menu.appendChild(button)
    })
  }
  function end(){
    if(!active)return false
    active=false
    cancelAnimationFrame(frame)
    root.hidden=true
    stage.classList.remove('shore-live')
    player.style.transform=''
    canvas.width=canvas.height=1
    restore()
    return true
  }
  function resize(force=true){
    if(!active)return
    const w=view.clientWidth,h=view.clientHeight
    if(!w||!h)return
    const shot=ShoreSky.moment(acts,elapsed,still,solo)
    if(!shot){end();return}
    const {index,t,pan}=shot
    if(!force && still && previous===index)return
    const home=base(),target=ShoreSky.framing(w,h)
    const scale=home.scale+(target.scale-home.scale)*pan
    const x=home.x+(w/2-beach.x*target.scale-home.x)*pan
    const y=home.y+(target.feet-beach.y*target.scale-home.y)*pan
    plane.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale/home.scale+')'
    // 脚下落点不动，短横屏的小人也不会挡住烟花下沿。
    const unit=Number(player.dataset.scale)
    player.style.transform='scale('+(1+(.41*home.scale/unit-1)*pan)+')'
    view.style.backgroundSize=64*scale+'px '+64*scale+'px'
    view.style.backgroundPosition=x+'px '+y+'px'
    if(previous!==index){
      label.textContent='第'+(index+1)+'幕 · '+acts[index].title
      previous=index
    }
    paint(acts[index],index,t,pan,elapsed,w,h,target.feet,scale,still)
  }
  function tick(now){
    if(!active || document.hidden)return
    if(!last || now-last>=32){
      if(last)elapsed+=Math.min(.12,(now-last)/1000)
      last=now
      resize(false)
    }
    if(active)frame=requestAnimationFrame(tick)
  }
  function start(reduced,index){
    if(active)return
    if(!acts)acts=ShorePatterns.create()
    if(!paint)paint=ShoreSky.renderer(canvas)
    still=reduced
    solo=index
    active=true
    elapsed=last=0
    previous=-1
    root.hidden=false
    stage.classList.add('shore-live')
    plane.style.transformOrigin='0 0'
    exit.focus({preventScroll:true})
    tick(performance.now())
  }
  document.addEventListener('visibilitychange',()=>{
    if(!active)return
    cancelAnimationFrame(frame)
    last=0
    if(!document.hidden)frame=requestAnimationFrame(tick)
  })
  exit.addEventListener('click',end)
  return {populate,start,end,resize,get active(){return active}}
}
