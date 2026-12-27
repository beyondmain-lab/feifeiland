// 远景与目标层各缓存一次，前景武器固定在屏幕坐标。镜内外重复取样同一座云城。
'use strict'
function huoScenery(n){
  const ink='#101927',brass='#d69754',lit='#ffdf93'
  function layer(paint){
    const canvas=document.createElement('canvas')
    canvas.width=544;canvas.height=460
    const ctx=canvas.getContext('2d')
    ctx.translate(176,176)
    paint(reelBrush(ctx))
    return canvas
  }
  const sky=layer(({rect:r,disk})=>{
    const shades=[['#102337','#26465b','#5d7c81','#e99463'],['#0d1b31','#1a354e','#23627a','#77b6b3'],
      ['#0e1429','#24284f','#513e68','#be6b62'],['#3b344e','#974d64','#f4945f','#ffde97']][n]
    r(-176,-176,544,460,shades[0])
    for(let i=1;i<4;i++)r(-176,17*i-34,544,310-17*i,shades[i])
    for(let i=0;i<148;i++)r(73*i%511-161,31*i%149-145,1,1,'#99c6c5')
    const x=[94,98,56,109][n]
    for(const radius of [24,17,11])disk(x,1,radius,radius===11?'#ffefbb':'#ffeeae20')
    for(let i=0;i<34;i++)r(i*71%463-140,i*17%57-33,12+i%19,1,'#f9dda743')
    for(let j=0;j<2;j++)for(let i=0;i<46;i++){
      const a=i*12-177-5*j,b=18+(i*23+11*j)%23+12*j
      r(a,b,11,82-b,j?'#203748':'#395663');r(a+3,b-3,5,3,'#304859')
      for(let h=b+3;h<68;h+=5)for(let k=0;k<3;k++)if((h+3*k+i)%5<2)
        r(a+k*3+1,h,1,2,j?'#d09863':'#9fa794')
    }
    r(-176,67,544,216,'#153343')
    for(let i=0;i<540;i++)r(i*73%540-176,67+i*13%147,1+i%8,1,i%7?'#31636d':'#bd844f')
  })
  const buildings=layer(({rect:r,box,line,disk})=>{
    function lantern(x,y){
      r(x,y-18,1,18,brass)
      disk(x,y,12,'#ffac4620');box(x-5,y-7,11,15,'#963334')
      r(x-3,y-6,7,12,'#fa6530');r(x-1,y-5,3,10,lit)
      for(const dy of [-6,5])r(x-5,y+dy,11,1,brass)
      r(x,y+7,1,7,'#ce5140')
    }
    function crate(x,y,w,h,c){
      box(x,y,w,h,c,ink);r(x+1,y+1,w-2,2,brass)
      for(let k=4;k<w-2;k+=5)r(x+k,y+4,2,h-6,'#10162855')
      r(x+3,y+h-4,w-6,1,'#10162866')
      r(x+w-9,y+5,6,4,'#d8b578');r(x+w-8,y+7,4,1,ink)
    }
    if(!n){
      // 朱漆廊架、铜轨和靶场地板。
      for(const y of [54,80]){
        box(-176,y,544,6,'#673336');r(-176,y,544,1,brass)
        for(let x=-170;x<359;x+=13)r(x,y+2,10,1,'#b56c40')
      }
      for(const x of [-110,-50,4,100,186,245,307]){
        box(x,0,7,93,'#64382f');r(x+1,0,1,93,'#be7950')
        r(x-3,8,13,3,ink);r(x-3,10,13,1,brass)
        for(const y of [12,83])r(x-1,y,9,3,'#a9643b')
        lantern(x+14,20)
      }
      r(-176,-9,544,16,ink);r(-176,7,544,1,brass)
      for(let i=-176;i<368;i+=9)r(i,4,7,2,'#296568')
      for(let i=0;i<27;i++){
        const y=90+7*i
        r(-176,y,544,7,'#322634');r(-176,y,544,1,'#78473b');r(-176,y+1,544,1,'#ad6c49')
        for(let j=-7;j<10;j++)r(j*49+i%2*24,y,1,7,ink)
      }
    }else if(n===1){
      // 桁架吊机与泊船。信号灯分布在三层高度。
      for(const x of [-70,12,122,222]){
        r(x,15,5,59,ink);line(x,15,x+21,-6,ink,2);line(x+21,-6,x+49,15,ink)
        r(x-8,14,60,4,ink);r(x-8,14,60,1,brass)
        r(x+44,18,1,19,ink);box(x+42,36,5,5,brass)
        for(let i=0;i<5;i++)line(x+1,18+i*10,x+9,28+i*10,ink)
        box(x-6,22,14,9,'#475765');r(x-4,24,9,3,lit)
      }
      for(let x=-160;x<336;x+=174){
        box(x+36,45,88,23,'#48626a');r(x+41,43,76,3,ink)
        r(x+51,32,10,12,ink);r(x+51,32,10,3,'#b74c34')
        for(let a=x+40;a<x+120;a+=9)box(a,50,7,7,lit)
        for(let j=0;j<8;j++)r(x+13+2*j,64+2*j,148-4*j,2,j===4?'#a54738':ink)
        for(let i=0;i<6;i++)crate(x+i*30,87-i%3*2,30,24,i%2?'#83463f':'#275060')
        crate(x+85,65,26,20,'#75493b')
      }
      for(let i=0;i<9;i++)r(-160+i*63,99,8,49,ink)
    }else{
      // 真印和倒影与窗格使用同一份坐标，避免放大后发生错位。
      const windows=HuoRules.windows
      const rows=[...new Set(windows.map(p=>p[1])),112]
      for(const x of [-50,-6,...new Set(windows.map(p=>p[0])),202,246]){
        const top=x===82?-9:2
        box(x-18,top,37,128,'#30364d');r(x-20,top,41,4,ink);r(x-13,top-4,27,4,ink)
        for(let y=top+6;y<121;y+=6)r(x-17,y,35,1,'#3d3d55')
        for(const dx of [-16,15])r(x+dx,top+4,2,119,'#77505b')
        for(const y of rows){
          box(x-12,y-15,25,30,'#b47353');box(x-10,y-13,21,26,'#e99a56')
          r(x-9,y-11,19,21,'#50314b');r(x,y-12,1,24,ink);r(x-9,y,19,1,ink)
          r(x-15,y+13,31,4,ink);r(x-15,y+13,31,1,brass)
        }
      }
      box(101,14,38,124,'#49344b')
      for(let i=0;i<12;i++)r(119-i*2,-10+i*2,3+4*i,2,ink)
      r(98,13,44,3,brass);r(120,-25,1,16,brass)
      for(const size of [17,16,14,13])disk(120,35,size,({17:ink,16:brass,14:'#7c493b',13:'#fff1b5'})[size])
      for(let i=0;i<12;i++)r(120+10*Math.cos(i*Math.PI/6),35+10*Math.sin(i*Math.PI/6),1,1,ink)
      line(120,35,120,24,ink);line(120,35,115,30,ink);disk(120,35,1,'#bf3f33')
      for(let x=105;x<136;x+=7)box(x,57,5,35,'#bc6950')
      for(let y=121;y<184;y+=6)r(-176,y,544,6,y%4===1?ink:'#272437')
    }
  })
  return {sky,buildings}
}

// 片头与结算继续使用剧场的 192 × 108 画布。游玩时单独按可用区域取景。
function createHuoPainter(g,{rect:r,box,line,disk,hero}){
  const draw=createHuoField(g)
  return function(s){
    if(s.phase==='play')return
    draw(s,HuoRules.view(192,108),false)
    if(s.phase!=='brief' && !s.done)return
    hero(1,0,46,113,3)
    if(s.done){
      box(89,71,44,26,'#f7dbaa');line(90,72,111,87,'#996045');line(111,87,131,72,'#996045')
      disk(111,85,4,'#ad3341');disk(111,85,2,'#edb763')
    }else{
      line(43,96,109,80,'#0c1725',9);line(43,96,88,84,'#99502e',6)
      line(82,86,139,70,'#0c1725',6);line(82,86,139,70,'#edb763')
      box(61,69,34,10,'#a87746');r(74,78,6,9,'#0c1725')
      r(61,92,8,6,'#f7dac1');r(94,86,8,6,'#f7dac1')
    }
  }
}

function createHuoField(g){
  const {rect:r,box,line,disk}=reelBrush(g)
  const ink='#0c1725',jade='#23585c',gold='#edb763',pearl='#fff3c4',red='#fa5043'
  let layers,scene
  function shine(x,y,c){
    r(x-1,y-3,3,7,c);r(x-3,y-1,7,3,c);r(x,y,1,1,'#fff')
  }
  function target(t,s){
    const {x,y}=t
    if(!s.chapter){
      r(x-1,y+6,3,7,ink)
      for(let i=0;i<5;i++)disk(x,y,[10,9,7,5,3][i],[ink,pearl,red,pearl,red][i])
    }else{
      if(s.chapter===1){
        disk(x,y,14,'#ff783433')
        box(x-6,y+6,13,5,'#475162',ink)
        r(x-8,y+9,17,2,ink)
        for(const [radius,color] of [[9,ink],[8,gold],[7,ink],[6,'#ad2735'],[4,red],[2,pearl]])disk(x,y,radius,color)
        r(x-3,y-4,3,1,pearl)
      }else{
        for(let i=-8;i<=8;i++){
          const w=8-Math.abs(i)
          r(x-w-1,y+i,w*2+3,1,ink)
          r(x-w,y+i,w*2+1,1,t.fake?'#9fa8c8':pearl)
          if(w>=2)r(x-w+2,y+i,w*2-3,1,t.fake?ink:red)
        }
        if(!t.fake)disk(x,y,2,pearl)
      }
      const left=HuoRules.chapters[s.chapter].period-s.age
      if(left<2 && !t.fake && !s.easy && !s.covered){
        for(let i=0;i<32;i++){
          const a=i*Math.PI/16,d=10+left*4
          r(x+Math.cos(a)*d-1,y+Math.sin(a)*d-1,2,2,i%2?red:gold)
        }
      }
    }
    if(s.slow && !t.fake)disk(x,y-12,2,'white')
  }
  function cross(x,y,c){
    for(const i of [-1,1]){
      r(x+i*7-2,y,5,1,c);r(x,y+i*7-2,1,5,c)
    }
    r(x,y,1,1,c)
  }
  function impact(s){
    const {x,y,hit,perfect}=s.result
    const u=1-s.flash/.32
    const c=perfect?gold:hit?pearl:red
    if(hit){
      shine(x,y,c)
      if(!s.still){
        const chip=['#d89e60','#83eae7','#ffc465'][s.chapter]
        for(let i=0;i<9;i++){
          const a=i*2.4,d=4+u*(9+i%4*3)
          r(x+d*Math.cos(a),y+d*Math.sin(a)+10*u*u,1+i%2,2,i%3?chip:pearl)
        }
      }
    }
    const gap=s.still?3:2+u*4
    for(const i of [-1,1])for(const j of [-1,1])
      line(x+i*gap,y+j*gap,x+i*(gap+3),y+j*(gap+3),c)
  }
  function world(s,center,zoom,x,y){
    g.save()
    g.translate(x,y)
    g.scale(zoom,zoom)
    const dx=96-center.x,dy=54-center.y
    const rate=s.still?1:.38
    g.drawImage(layers.sky,Math.round(dx*rate)-272,Math.round(dy*rate)-230)
    g.translate(-center.x,-center.y)
    g.drawImage(layers.buildings,-176,-176)
    if(scene===1){
      for(let i=0;i<30;i++)r((i*47+(s.still?0:s.time*8))%495-178,i*17%142-14,88,3+i%5,'#b7ecdf26')
    }
    if(s.slow)r(-176,-176,544,460,'#0c283953')
    for(const t of s.targets || [])target(t,s)
    if(s.flash && s.result)impact(s)
    g.restore()
  }
  function rifle(s,v,kick){
    g.save()
    const tall=v.cy>v.cx
    g.translate(v.cx+(tall?7:10),v.cy+(tall?27:9)-kick)
    // 胡桃木托、铜箍、镜筒和握枪的手套。
    line(1,0,33,22,ink,6);line(2,1,33,23,'#456068',3)
    line(4,6,37,28,'#542b29',8);line(5,7,37,29,'#a85534',4)
    line(5,6,35,26,gold,1);line(11,11,23,19,'#6f3828',2)
    for(const [x,y] of [[2,2],[9,7],[26,18]])line(x+3,y-2,x-1,y+4,ink,2)
    for(let i=0;i<24;i++){
      r(14+i,Math.round(i*.64)-1,2,10,ink)
      r(14+i,Math.round(i*.64)+1,2,2,'#496272')
    }
    for(const [radius,color] of [[11,ink],[10,'#945c38'],[9,gold],[8,ink],[6,'#18404e'],[4,'#236572']])disk(36,20,radius,color)
    line(32,18,35,16,'#a1e8cf',2);r(39,22,1,1,'#78bbb7')
    box(21,-1,7,7,'#4c5762');r(22,0,5,1,gold)
    for(let i=0;i<4;i++)box(4+i*3,12+i*2,5,8,'#93604b')
    line(0,26,9,18,ink,10);line(0,26,9,18,jade,7)
    line(5,21,12,28,gold,2)
    for(let i=0;i<54;i++)r(29+i,24+i,17,5,ink)
    if(kick>1)shine(0,0,pearl)
    if(s.eject && !s.still){
      const u=1-s.eject/.46
      const x=36+u*28,y=14-23*Math.sin(Math.PI*u)+u*8
      line(x,y,x+3,y+2*Math.sin(14*u),gold,2)
    }
    g.restore()
  }
  function scope(s,v){
    const {cx:x,cy:y,radius:d}=v
    // 细金属套环和瞄具刻度。中间留出靶心。
    for(const [offset,color,width] of [[1,ink,4],[2,'#be975d',.7],[-1,'#73aeaa',.6]]){
      g.beginPath();g.arc(x,y,d+offset,0,Math.PI*2)
      g.strokeStyle=color;g.lineWidth=width;g.stroke()
    }
    for(const sign of [-1,1]){
      line(x+sign*5,y,x+sign*d,y,ink)
      line(x,y+sign*5,x,y+sign*d,ink)
      for(let i=10;i<d-2;i+=5){
        const t=i%10===0?2:1
        r(x+i*sign,y-t,1,t*2+1,gold);r(x-t,y+i*sign,t*2+1,1,gold)
      }
    }
    if(s.chapter===2 && s.scope){
      const steady=HuoRules.steady(s),radius=s.still?17:26-10*steady
      for(let i=0;i<40;i++){
        const a=i*Math.PI/20
        r(x+radius*Math.cos(a),y+radius*Math.sin(a),1,1,i<40*steady?gold:jade)
      }
    }
    disk(x,y,2,ink);disk(x,y,1,red)
  }
  // 竖屏或偏离目标时指示画外方向，钟楼的倒影与真印给出同样提示。
  function bearings(s,center,v){
    const dx=v.cx-10,dy=Math.round(v.cy*.42)
    for(const t of s.targets){
      const x=t.x-center.x,y=t.y-center.y
      const m=s.scope?Math.hypot(x,y)*HuoRules.zoom/(v.radius-5):Math.max(Math.abs(x)/dx,Math.abs(y)/dy)
      if(m<=1)continue
      const a=Math.atan2(y,x)
      g.save();g.translate(v.cx+x/m,v.cy+y/m);g.rotate(a)
      for(let i=-3;i<=3;i++){
        r(-Math.abs(i)-2,i,4,1,ink)
        r(-Math.abs(i)-1,i,2,1,gold)
      }
      g.restore()
    }
  }
  return function draw(s,v,live=true){
    const n=s.done?3:s.phase==='brief'?2:s.chapter
    if(scene!==n){layers=huoScenery(n);scene=n}
    const {cx:x,cy:y,radius}=v
    const center=s.done?{x:96,y:54}:HuoRules.sight(s)
    const kick=s.still?0:Math.round(Math.max(0,s.flash-.16)*19)
    g.save()
    g.setTransform(2,0,0,2,0,0)
    g.imageSmoothingEnabled=false
    world(s,center,1,x,y+kick)
    if(live){
      // 击发后短暂保留镜中落点，随后退回广角。此时已不能重复扣弹。
      const afterShot=!s.still && s.result && s.flash>.18
      if(s.scope || afterShot){
        r(0,0,x*2,y*2,'#020c19ab')
        g.save()
        g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.clip()
        world(s,afterShot?s.result:center,HuoRules.zoom,x,y+kick)
        g.restore()
        scope(s,v)
      }else{
        if(s.covered){
          const top=y+Math.round(y*.54)
          r(0,top,2*x,y,ink);r(0,top,2*x,2,'#4a8a83')
          for(let i=0;i<2*x;i+=28)r(i,top+4,26,13,'#203842')
        }else rifle(s,v,kick)
        cross(x,y,ink);cross(x,y-1,s.bolt?gold:pearl)
        r(x-1,y-1,3,3,ink);r(x,y,1,1,red)
      }
      if(!afterShot)bearings(s,center,v)
      if(s.hurt){r(0,0,3,2*y,red);r(2*x-3,0,3,2*y,red)}
    }else if(s.phase==='pause'){
      r(0,0,192,108,'#10182abd');r(88,44,6,20,pearl);r(98,44,6,20,pearl)
    }
    g.restore()
  }
}
