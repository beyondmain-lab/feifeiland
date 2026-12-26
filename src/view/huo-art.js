// 共用剧场像素画笔。静态夜景只在换幕时绘制，镜内外取同一份画面。
'use strict'
function createHuoPainter(g,{rect:r,box,line,disk,shine,hero}){
  const ink='#0c1725',jade='#23585c',teal='#58ad9f',gold='#edb763',pearl='#fff3c4',red='#fa5043'
  let backdrop,scene
  function clock(x,y){
    disk(x,y,13,ink);disk(x,y,12,gold);disk(x,y,11,'#7c493b');disk(x,y,10,pearl)
    for(let i=0;i<12;i++)r(x+8*Math.cos(i*Math.PI/6),y+8*Math.sin(i*Math.PI/6),1,1,ink)
    line(x,y,x,y-7,ink);line(x,y,x-4,y-4,ink);disk(x,y,1,red)
  }
  function skyline(n){
    const sky=[['#152438','#29465a','#657977','#de9365'],['#10233a','#16445a','#397887','#80aba0'],
      ['#10172d','#292a4b','#564168','#ad665a'],['#313351','#a25768','#e69361','#ffe1a0']][n]
    for(let i=0;i<4;i++)r(0,[0,17,34,49][i],192,68,sky[i])
    for(let i=0;i<37;i++)r(13*i%192,7*i%34,1,1,'#a7d4c4')
    const x=n===3?112:31
    disk(x,24,16,'#f8dda71a');disk(x,24,12,'#f9dda735');disk(x,24,10,pearl)
    for(let i=0;i<11;i++)r(i*71%190,15+(i*17)%32,9+i,1,'#f9dda743')
    for(let j=0;j<2;j++){
      for(let i=0;i<18;i++){
        const a=i*12-5*j,b=34+(i*23+11*j)%18+8*j
        r(a,b,11,82-b,j?'#203748':'#395663');r(a+3,b-3,5,3,'#304859')
        for(let h=b+3;h<68;h+=5)for(let k=0;k<3;k++)if((h+3*k+i)%5<2)
          r(a+k*3+1,h,1,2,j?'#d09863':'#9fa794')
      }
    }
    r(0,72,192,36,jade)
    for(let i=0;i<80;i++)r(i*73%192,72+i*13%31,1+i%8,1,i%4===0?gold:'#407781')
    if(n===0){
      for(const y of [48,77]){
        r(36,y,156,6,ink);r(36,y,156,1,gold)
        for(let x=39;x<192;x+=16)r(x,y+2,12,2,'#76493d')
      }
      for(const x of [4,39,107,183]){
        box(x,0,7,93,'#64382f');r(x+1,0,1,93,'#be7950')
        r(x-3,9,13,2,ink)
        if(x!==107){
          r(x+3,9,1,18,gold);box(x-2,16,11,13,'#aa3830');r(x+1,17,5,10,'#ff8848')
          r(x-1,18,9,1,gold);r(x-1,26,9,1,gold);r(x+3,29,1,5,red)
        }
      }
      r(0,0,192,8,ink);r(0,7,192,1,gold)
      for(let x=0;x<192;x+=9)r(x,5,7,1,jade)
    }else if(n===1){
      for(const x of [12,121]){
        r(x,24,5,51,ink);line(x,24,x+22,10,ink,2);line(x+22,10,x+48,24,ink)
        r(x-8,23,60,3,ink);r(x+44,25,1,17,ink);r(x+42,41,5,4,gold)
        for(let i=0;i<4;i++)line(x+1,26+i*10,x+9,36+i*10,ink)
      }
      box(69,56,40,14,'#4d6c66');r(76,50,9,6,ink);r(76,49,9,2,red)
      for(let x=73;x<106;x+=6)r(x,60,3,3,gold)
      for(let j=0;j<6;j++)r(45+2*j,68+2*j,75-4*j,2,ink)
      for(let i=0;i<9;i++){
        const x=i*24,y=79-8*(i%3===0)
        box(x,y,24,17,i%2?'#874639':'#275060')
        for(let a=3;a<22;a+=4)r(x+a,y+2,1,13,'#15182f77')
      }
    }else{
      for(const x of [59,90,154]){
        const top=x===90?7:14
        box(x-14,top,29,83,'#313445');r(x-16,top,33,3,ink);r(x-10,top-4,21,4,ink)
        for(const y of [34,67]){
          box(x-10,y-12,21,24,'#995052');box(x-9,y-10,19,20,'#ed9a56')
          r(x-8,y-9,17,17,'#563049');r(x,y-9,1,18,ink);r(x-8,y,17,1,ink)
          r(x-13,y+11,27,3,ink);r(x-13,y+11,27,1,gold)
        }
      }
      box(106,19,33,78,'#49344b')
      for(let i=0;i<8;i++)r(121-i*2,2+i*2,3+4*i,2,ink)
      r(104,18,37,3,gold);clock(122,36)
      for(let x=111;x<138;x+=7)box(x,54,5,26,'#bc6950')
    }
    r(0,92,192,16,ink);r(0,92,192,2,'#946746')
    for(let i=0;i<8;i++)r(i*26+2,96,23,8,'#192e37')
  }
  function city(n){
    if(scene!==n){
      skyline(n)
      if(!backdrop){
        backdrop=document.createElement('canvas')
        backdrop.width=g.canvas.width;backdrop.height=g.canvas.height
      }
      backdrop.getContext('2d').drawImage(g.canvas,0,0)
      scene=n
    }
    g.drawImage(backdrop,0,0,192,108)
  }
  function huo(s,large){
    const k=large?3:1, x=large?46:17,y=(large?113:99)+(s.covered?14:0)
    hero(1,large?0:15,x,y,k)
    // 头纱的斜线和小珍珠，衣领下面叠黑色外套。
    for(let i=-7;i<=5;i+=3){
      line(x+i*k,y-27*k,x+(i+3)*k,y-24*k,'#10152699')
      r(x+i*k,y-27*k,1,1,pearl)
    }
    for(let i=-1;i<=1;i+=2)line(x+i*6*k,y-11*k,x+i*4*k,y,ink,3*k)
    if(s.done)return
    const kick=s.still || large?0:Math.max(0,s.flash-.12)*5
    const a=x+3*k-3*kick,b=y-9*k-2*kick
    line(a-4*k,b+4*k,a+19*k,b-2*k,ink,k*3)
    line(a-4*k,b+4*k,a+12*k,b,'#99502e',k*2)
    line(a+10*k,b,a+28*k,b-5*k,ink,k*2)
    line(a+10*k,b,a+28*k,b-5*k,gold)
    r(a+7*k,b-4*k,2*k,6*k,ink);box(a+3*k,b-6*k,11*k,3*k,'#a87746')
    r(a+13*k,b-6*k,k,3*k,gold);r(a+26*k,b-5*k,k,2*k,gold)
    r(a+2*k,b+2*k,3*k,2*k,'#f7dac1');r(a+13*k,b,3*k,2*k,'#f7dac1')
    if(kick>.55)shine(a+29*k,b-5*k,gold)
    if(s.eject && !s.still){
      const u=1-s.eject/.46
      const ex=32+18*u,ey=83+18*u-19*Math.sin(Math.PI*u)
      line(ex,ey,ex+2,ey+Math.sin(14*u)*2,gold,2)
      r(ex,ey,1,1,pearl)
    }
  }
  function target(t,s){
    const {x,y}=t
    if(!s.chapter){
      r(x-1,y+6,3,7,ink)
      for(let i=0;i<5;i++)disk(x,y,[10,9,7,5,3][i],[ink,pearl,red,pearl,red][i])
    }else{
      if(s.chapter===1){
        box(x-9,y-4,19,11,ink,gold);r(x-4,y+7,9,4,ink)
      }
      for(let i=-8;i<=8;i++){
        const w=8-Math.abs(i)
        r(x-w-1,y+i,w*2+3,1,ink)
        r(x-w,y+i,w*2+1,1,t.fake?'#9fa8c8':pearl)
        if(w>=2)r(x-w+2,y+i,w*2-3,1,t.fake?ink:red)
      }
      if(!t.fake)disk(x,y,2,pearl)
      const left=HuoRules.chapters[s.chapter].period-s.age
      if(left<2 && !t.fake){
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
  return function draw(s){
    const large=s.phase==='brief'||s.done
    const lens=s.scope
    const center=HuoRules.sight(s)
    const n=s.done?3:large?2:s.chapter
    // 在无变换的画布上缓存底图，避免将上一帧的准星带入镜内。
    city(n)
    if(large){
      huo(s,true)
      if(s.done){
        box(89,71,44,26,'#f7dbaa');line(90,72,111,87,'#996045');line(111,87,131,72,'#996045')
        disk(111,85,4,'#ad3341');disk(111,85,2,gold)
      }
      return
    }
    g.save()
    try{
      if(!s.still && s.flash>.16){
        const recoil=Math.round((s.flash-.16)*15)
        g.translate(0,recoil)
        g.drawImage(backdrop,0,0,192,108)
      }
      if(lens){
        r(0,0,192,108,ink)
        g.beginPath();g.arc(96,54,50,0,Math.PI*2);g.clip()
        g.translate(96,54);g.scale(2,2);g.translate(-center.x,-center.y)
        g.drawImage(backdrop,0,0,192,108)
      }
      if(n===1){
        for(let i=0;i<10;i++)r((i*33+(s.still?0:s.time*8))%260-68,20+i*7,79,6,'#afd9d32a')
      }
      if(!s.still){
        for(let i=0;i<30;i++){
          const y=(17*i+s.time*59)%98
          line((71*i)%192,y,(71*i)%192-1,y+3,'#b5d6de59')
        }
      }
      if(s.slow){
        r(0,0,192,108,'#11162580')
        for(let i=0;i<192;i+=12){r(i,0,1,108,'#eedda442');r(0,i,192,1,'#eedda442')}
      }
      if(!lens)huo(s,false)
      for(const t of s.targets)target(t,s)
      if(s.flash && s.result)impact(s)
    }finally{g.restore()}
    if(lens){
      for(let i=0;i<64;i++)r(96+50*Math.cos(i*Math.PI/32),54+50*Math.sin(i*Math.PI/32),1,1,gold)
      r(46,54,43,1,ink);r(103,54,43,1,ink);r(96,4,1,43,ink);r(96,61,1,43,ink)
      for(let i=-4;i<=4;i++)if(i){
        r(96+i*10,52,1,5,gold);r(94,54+i*10,5,1,gold)
      }
      if(s.chapter===2 && s.holding && !s.easy){
        const steady=HuoRules.steady(s)
        const d=s.still?16:34-20*steady
        for(let i=0;i<32;i++){
          const a=i*Math.PI/16
          r(96+d*Math.cos(a),54+d*Math.sin(a),1,1,i<32*steady?gold:jade)
        }
      }
    }
    if(!s.covered){
      const kick=s.still?0:Math.max(0,s.flash-.14)*21
      cross(lens?96:center.x,(lens?54:center.y)-kick,s.bolt?gold:'#96ffee')
    }else{
      r(0,79,192,29,ink);r(0,79,192,2,teal)
      for(let i=0;i<6;i++)r(1+32*i,83,30,10,'#203842')
    }
    if(s.chapter && s.phase==='play'){
      r(0,0,192,3,ink)
      r(0,0,192*s.age/HuoRules.chapters[n].period,3,s.covered?teal:red)
    }
    box(65,94,62,13,ink,'#977149')
    for(let i=0;i<5;i++){
      const c=i<s.ammo?gold:jade
      r(99+5*i,98,3,6,c);r(100+5*i,97,1,2,c)
    }
    if(s.reload)r(99,105,23*(1-s.reload/.85),1,pearl)
    for(let i=0;i<3;i++)disk(72+i*8,100,3,i<s.stones?pearl:jade)
    if(s.bolt){
      r(97,95,28,10,ink);r(102,99,17,2,gold);disk(119,100,3,pearl)
      line(98,100,102,96,gold);line(98,100,102,104,gold)
    }
    if(s.hurt){r(0,0,3,108,red);r(189,0,3,108,red)}
    if(s.phase==='pause'){r(0,0,192,108,'#10182abd');r(88,44,6,20,pearl);r(98,44,6,20,pearl)}
  }
}
