// 两端补侧台，让人物始终落在左右触控区之间。热点与画布使用同一个取景原点。
function curtainLens(s){
  const offset=s.x-CurtainRules.camera(s)
  return Math.round(s.x-Math.max(59,Math.min(129,offset)))
}

// 票夹和按键图标与舞台共用整数画笔。
function curtainIcon(canvas,key){
  const rows={
    page:['ggggggg','grwwwww','grddddw','grwwwww','grddddw','grwwwww','grddddw','grwwwww','ggggggg'],
    case:['...gggg...','..g....g..','gggggggggg','grrrrrrrrg','ggggwwgggg','grrrggrrrg','grrrrrrrrg','gggggggggg'],
    hide:['xxxxxxxxxxx','x.x.x.x.x.x','x.xx...xx.x','xxx.....xxx','xx.......xx','...........','xx.......xx','xxx.....xxx','x.x.....x.x','xxxx...xxxx'],
    jump:['.....x.....','....xxx....','...xxxxx...','..xx.x.xx..','.xx..x..xx.','xx..xxx..xx','....xxx....','....xxx....','...........','.xxxxxxxxx.'],
    0:['....xxx..xx','....xxx.xx.','.....x.xx..','...xxxxx...','..x.xxx....','.x..xxx....','...xxxxx...','..xxxxxxx..','....x.x....','...xx.xx...'],
    1:['....xxx....','....xxx....','.....x.....','..xxxxxxx..','....xxx....','.x..xxx..x.','x..xxxxx..x','xx.......xx','xxx.....xx.','.xxxxxxxx..'],
    2:['....xxx....','....xxx....','.....x.....','...xxxxx...','..x.xxx.x..','.x..xxx..x.','xx.xxxxx.xx','xxxxxxxxxxx','..xxxxxxx..','....x.x....'],
    3:['...........','....xxxxx..','..xxx.xxx..','..xx..xxx..','..xxx......','..xxxxx....','.xxxxxxxx..','.xxxxx..xx.','...xx......','...xxx.....']
  }[key]
  canvas.width=rows[0].length;canvas.height=rows.length
  canvas.setAttribute('aria-hidden','true')
  reelBrush(canvas.getContext('2d')).glyph(0,0,rows,{g:'#ffcc74',r:'#a33247',w:'#fff0ca',d:'#502238',x:'#ffdc92'})
}

// 柳如烟 · 老剧院。后台四景共用一条地板，台口改用固定机位。
function createCurtainPainter(g,{rect,box,disk,line,glyph,hero,shine}){
  const R=CurtainRules,{sin,cos,round}=Math
  const ink='#24182d',wine='#571935',red='#a42943',ruby='#de4852',cream='#fff0bf',
    gold='#edaf58',brass='#ac5b39',oak='#6e3540',jade='#549692',ice='#b2e4c4'
  const dresses=['#d98794','#4eb59c','#865ba2']
  function bulb(x,y){
    disk(x,y,4,'#ffbe6426');disk(x,y,1,gold);rect(x,y,1,1,cream)
  }
  function velvet(x,y,w,h,tied=false){
    for(let j=0;j<h;j++){
      const fold=tied?1-.5*Math.sin(Math.PI*j/h):1
      const width=round(w*fold),a=x+round((w-width)/2)
      rect(a,y+j,width,1,wine)
      for(let i=0;i<width;i+=6){
        rect(a+i,y+j,Math.min(width-i,4),1,red)
        rect(a+i,y+j,1,1,ruby)
      }
    }
    rect(x,y+h-3,w,1,gold)
    if(tied){rect(x+w*.24,y+h*.52,w*.52,3,gold);rect(x+w*.3,y+h*.52+3,2,7,brass)}
  }
  function swag(x,y,w){
    for(let i=0;i<w;i++){
      const h=round(7+8*sin(Math.PI*i/w))
      rect(x+i,y,1,h,wine);rect(x+i,y,1,h-3,i%7<2?red:'#87203b')
      rect(x+i,y+h-2,1,1,gold)
    }
    disk(x,y+6,3,brass);bulb(x,y+5)
  }
  function floor(x,y,w){
    rect(x,y,w,108-y,oak)
    for(let j=y;j<108;j+=6){
      rect(x,j,w,5,'#ad5950');rect(x,j,w,1,'#dc865d')
      for(let i=0;i<w;i+=41){
        const a=x+i+(j%4)*7
        rect(a,j,1,5,oak);rect(a+4,j+2,19,1,'#be6e52')
      }
    }
  }
  function mirror(x,y){
    box(x-22,y-23,45,46,brass)
    box(x-18,y-19,37,38,'#7296a1',gold)
    for(let i=0;i<3;i++)line(x+9+i*3,y-17,x-15+i*3,y+11,'#a3cccc',2)
    for(let k=-2;k<=2;k++)for(const d of [-1,1]){
      bulb(x+20*d,y+k*9);bulb(x+8*k,y+d*21)
    }
    box(x-28,y+23,57,20,oak);rect(x-28,y+23,57,2,gold)
    for(const a of [x-25,x+12]){
      box(a,y+27,14,9,brass);rect(a+5,y+30,4,2,gold)
    }
    box(x-21,y+14,7,9,'#d87e97');rect(x-19,y+12,3,3,gold)
  }
  function rack(x,y){
    rect(x-29,y,59,2,gold)
    for(const d of [-1,1]){rect(x+29*d,y,2,48,brass);disk(x+29*d,y,2,gold)}
    for(let i=0;i<3;i++){
      const a=x-19+19*i,c=dresses[i]
      line(a,y,a,y+6,cream);line(a-9,y+10,a,y+5,gold);line(a+9,y+10,a,y+5,gold)
      rect(a-6,y+9,13,27,ink);rect(a-5,y+9,11,26,c)
      rect(a-9,y+10,19,6,c);rect(a-5,y+21,11,2,wine);line(a-4,y+9,a+5,y+16,gold)
      rect(a-5,y+34,11,1,gold);rect(a+2,y+24,2,10,'#fff4cf55')
    }
    rect(x+8,y-4,22,3,ink);box(x+12,y-11,14,8,oak);rect(x+12,y-6,14,2,ruby)
  }
  function gram(x,y){
    box(x-11,y-4,24,9,brass);rect(x-8,y,17,1,gold)
    rect(x+6,y-13,2,10,gold);rect(x-9,y-6,15,2,ink)
    for(let i=0;i<13;i++)rect(x+7-i,y-13-i,3+i,2,gold)
    disk(x-2,y-22,8,brass);disk(x-2,y-22,6,gold);disk(x-1,y-21,4,'#994939')
    rect(x-6,y-25,2,4,cream)
  }
  function trunk(x,y,w=25){
    box(x-w/2,y-16,w,17,oak);rect(x-w/2+1,y-14,w-2,5,'#b05a44')
    for(const k of [-1,1]){rect(x+k*7,y-15,2,15,gold);disk(x+k*7,y+1,2,ink)}
    box(x-2,y-10,5,6,gold)
  }
  function prop(k,x,y){
    if(k===0){
      box(x-7,y-4,15,9,gold);rect(x-5,y-2,11,5,cream);rect(x+2,y-3,1,7,red)
      rect(x-4,y-1,4,2,red);rect(x-7,y,2,1,ink);rect(x+6,y,2,1,ink)
    }else if(k===1){
      box(x-5,y-6,11,13,cream);rect(x-4,y-5,1,10,red)
      for(let i=-3;i<5;i+=3)rect(x-2,y+i,6,1,oak)
    }else if(k===2){
      box(x-3,y,7,7,wine);rect(x-2,y,5,2,gold);rect(x-1,y-6,3,6,ruby);rect(x,y-7,2,2,ruby)
    }else if(k===3){
      disk(x,y-6,2,gold);disk(x,y,6,ink);disk(x,y,5,gold);disk(x,y,4,cream)
      line(x,y,x,y-3,ink);line(x,y,x+2,y+1,ink)
    }else{
      disk(x,y,6,brass);disk(x,y,5,gold);disk(x,y,4,jade)
      shine(x,y);rect(x,y+5,2,5,red)
    }
  }
  function actor(s,x,y,size){
    const moving=s.phase==='walk',action=s.poseTime>0?s.pose:-1
    const turn=action===1||s.spin>0
    const bob=action===3
    const frame=turn?14+Math.min(6,Math.floor((1-Math.min(1,(s.spin||s.poseTime)/.75))*7)):
      s.blink>0||action===3?2:s.makeup>0?1:moving && s.y<92?(s.vy<0?6:8):
      moving && s.moving?10+Math.floor(s.walk/5)%4:!s.still && s.t%3<.13?1:0
    g.save();g.translate(round(x),round(y));g.scale(size,size)
    rect(-9,0,19,2,'#25172688')
    // 鞠躬使用闭眼帧和提裙礼，整人下移一格，保持原来的头身比。
    if(bob)g.translate(0,1)
    hero(9,frame,0,0,1,moving && s.left)
    if(!turn){
      const [dress,scarf,hair]=s.style
      if(dress){
        rect(-3,-6,7,5,dresses[dress]);line(-3,-7,2,-4,gold);rect(1,-4,1,3,cream)
      }
      if(scarf){rect(-6,-7,13,2,scarf===1?cream:ruby);rect(5,-7,2,7,scarf===1?cream:ruby)}
      if(hair){disk(6,-19,3,hair===1?ruby:jade);disk(6,-19,1,gold)}
      if(action===0 || s.makeup){
        line(4,-5,9,-10,dresses[dress],2);disk(10,-11,1,'#ffe3d2')
        if(s.makeup){rect(7,-11,3,2,red);shine(-11,-15)}
      }
      if(action===2||bob){
        for(const d of [-1,1]){
          line(0,-4,8*d,-6,dresses[dress],2);line(0,-2,8*d,-5,gold);disk(8*d,-6,1,cream)
        }
      }
      if(bob)rect(-3,-3,7,2,brass)
    }
    g.restore()
  }
  function beam(x,y,to,w){
    for(let j=y;j<90;j++){
      const t=(j-y)/(90-y),r=3+round(t*w)
      rect(x+(to-x)*t-r,j,r*2,1,'#ffe59f42')
    }
    box(x-6,y-4,13,8,ink,brass);rect(x-5,y+3,11,2,cream)
    rect(to-w,89,w*2,2,gold)
  }
  function wall(i){
    const x=i*192
    rect(x,0,192,108,['#643148','#234354','#29233d','#463047'][i])
    for(let j=0;j<8;j++){
      const a=x+j*24
      rect(a,0,2,92,'#19162a66');box(a+3,20,19,52,'#301f3766','#ffd07926')
      rect(a,63,24,2,brass)
    }
    floor(x,83,192)
    for(let k=0;k<4;k++)swag(x+k*48,0,48)
    if(i===0){
      mirror(53,41);gram(123,64);trunk(122,83,36);trunk(166,87)
      // 镜台玻璃香水瓶，给口红留出落脚处。
      box(65,56,8,8,jade);rect(67,53,4,3,gold);rect(67,57,2,4,ice)
      line(134,19,134,31,brass);disk(134,33,3,gold);bulb(134,35)
    }
    if(i===1){
      rack(240,31);rack(304,34);trunk(353,86)
      for(const a of [232,296]){
        box(a,71,22,10,oak,gold);rect(a+3,73,16,2,ruby);rect(a+8,76,6,2,gold)
      }
    }
    if(i===2){
      for(let j=0;j<4;j++){
        const a=404+j*44
        for(let k=0;k<5;k++){rect(a,16+13*k,10,1,brass);line(a,16+13*k,a+10,28+13*k,oak)}
        for(const b of [a,a+10])rect(b,15,1,69,brass)
        rect(a,17,11,4,ink);rect(a+2,18,7,1,jade)
      }
      trunk(478,83,38);trunk(549,89)
    }
    if(i===3){
      for(let j=0;j<4;j++){
        const a=587+j*46
        box(a,22,32,50,'#457782',gold)
        rect(a+1,23,30,15,'#2e3756');disk(a+21,31,5,cream);disk(a+19,29,4,'#2e3756')
        for(let z=0;z<5;z++){
          const h=6+(j*5+z*7)%14
          rect(a+1+z*6,71-h,6,h,'#29304b');rect(a+3+z*6,73-h,2,2,gold)
        }
        for(let k=1;k<4;k++)rect(a+k*8,23,1,48,ink)
        rect(a,46,32,2,ink);bulb(a+16,17)
      }
      prop(1,595,48);prop(1,605,53);box(737,34,29,54,oak,gold)
      line(742,57,760,57,cream,2);line(754,51,760,57,cream,2);line(754,63,760,57,cream,2)
    }
  }
  function backstage(s){
    const cam=curtainLens(s)
    g.save();g.translate(-cam,0)
    for(let i=Math.max(0,Math.floor(cam/192));i<=Math.min(3,Math.floor((cam+191)/192));i++)wall(i)
    for(const x of [-48,768])if(x<cam+192 && x+48>cam){
      rect(x,0,48,108,ink);floor(x,83,48);velvet(x,0,48,91);swag(x,0,48)
      rect(x,0,48,108,'#27132d77')
    }
    R.covers.forEach(x=>velvet(x-13,5,26,85,s.hidden!==x))
    if(!s.free){
      beam(466,18,R.light(s.t),14)
      trunk(R.crate(s.t),89);velvet(660,round(-57+109*R.drop(s.t)),30,40)
      const x=round(R.feather(s.t))
      for(let i=1;i<9;i++)line(x+i-4,71-i,x+i-7,75-i,i%2?cream:ice,2)
      R.props.forEach(([px,py,k],i)=>{
        if(s.taken.includes(i)||px<cam-10||px>cam+202)return
        const y=py+(s.still?0:round(sin(s.t*4+i)*2))
        disk(px,y,10,'#ffe18538');prop(k,px,y);shine(px+7,y-7)
      })
    }
    if(!s.hidden){
      if(s.grace>0)rect(s.x-9,s.y+1,19,1,ice)
      actor(s,s.x,s.y,1)
    }else{
      rect(s.x-2,67,5,21,ink);rect(s.x-1,71,3,4,cream)
      if(s.stay>1.6 && s.stay<4.6){
        const x=s.still?s.x-18:s.x-62+(s.stay-1.6)*42
        glyph(x,85,['....x..x','x...xxxx','x..xgxxg','.xxxxxxx','..xxxxx.','..x..x..'],{x:ink,g:gold},2)
      }
    }
    g.restore()
  }
  function stage(s){
    const intro=s.phase==='intro'||s.poster,party=s.phase==='bow'||s.done
    const dance=s.phase==='dance'
    const lights=s.phase==='closet'?s.lit:!dance||s.step>0
    rect(0,0,192,108,['#709fa2','#a95757','#292443'][s.day])
    for(let i=0;i<5;i++){
      const x=32+i*32
      box(x-13,18,27,61,'#18173066',brass)
      for(let j=0;j<4;j++)rect(x-10+6*j,21,2,52,'#f8af672f')
      line(x-12,42,x,29,gold);line(x,29,x+12,42,gold)
    }
    floor(0,76,192)
    if(lights){
      beam(47,8,91,24)
      if(!dance||s.step>=2)beam(145,8,101,24)
      if(!dance||s.step>=3)beam(96,5,96,17)
      rect(69,85,54,3,'#ffdda464')
    }
    for(const x of [0,160])velvet(x,0,32,93,true)
    for(let i=0;i<4;i++)swag(i*48,0,48)
    for(let i=0;i<15;i++){
      if(lights && (!dance||i<s.step*4))bulb(5+i*13,91)
      else disk(5+i*13,91,1,oak)
    }
    if(s.phase==='closet'){
      s.slots.forEach((k,i)=>{
        const x=[35,60,132,157][i]
        if(k===3)gram(x,80)
        else prop([2,1,0][k],x,77)
        if(i===s.slot)rect(x-9,87,18,2,ice)
      })
    }
    if(s.hidden && s.phase==='closet')velvet(77,4,38,84)
    else if(!s.scenery)actor(s,96,86,intro?3:2)
    if(intro){gram(47,78);trunk(144,84);prop(0,142,61);shine(61,32);shine(133,24)}
    if(dance && R.cue(s)){shine(60,56);shine(132,56)}
    for(let i=0;i<16;i++){
      const x=i*13,y=101+i%3*2
      disk(x,y,6,ink);rect(x-7,y+4,14,6,ink)
      if(party){const h=s.still?0:round(sin(i+s.t*13)*2);rect(x-6,y-6+h,2,5,brass);rect(x+5,y-6-h,2,5,brass)}
    }
    if(party && R.count(s,0)===6)for(let i=0;i<34;i++){
      rect(8+i*43%176,12+(i*17+(s.still?0:s.t*24))%80,2,3,i%2?gold:cream)
    }
    if(dance){
      const width=round(84*s.clock/R.beat),color=R.cue(s)?gold:ice
      rect(53,99,86,5,ink);rect(54,100,84,3,oak);rect(54,100,width,3,color)
      shine(54+width,101,color)
    }
  }
  return s=>{if(s.phase==='walk'&&!s.poster)backstage(s);else stage(s)}
}
