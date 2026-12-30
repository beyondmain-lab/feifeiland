// 手绘棋子也用作回忆里的小道具。每个符号占一格。
const HeartArt=(()=>{
  'use strict'
  const ink='#3b2446',wine='#762e56',pink='#ff6685',shine='#fff9d9',gold='#ffc15c'
  const icons=[
    ['...rr.rr...', '..rpproor..','..rpprpor..','...rpppr...','....rrr....','.gg..g..gg.','..ggggggg..','...ooooo...','....oyo....','.....y.....'],
    ['.....r.....','....prr....','...ooooo...','..oooooyo..','.yyyyyyyo..','.oooooooy..','.rrrrrrro..','.yyyyyyyo..','..oooooo...','...........'],
    ['.ooo...ooo.','.o.o...o.o.','.oro...oro.','.oro...oro.','..o.....o..','...o...o...','....oyo....','....oyo....','..ooo.ooo..','...........'],
    ['.....o.....','...bboob...','..bboooob..','.bbboooobb.','bbbooooobbb','b..b.o.b..b','.....o.....','.....o.o...','.....ooo...','...........'],
    ['...........','.rrr...rrr.','rpopr.rpppr','roppprppppr','rpppppppppr','.rpppppppr.','..rpppppr..','...rpppr...','....rpr....','.....r.....']
  ]
  function token(g,i,x,y,scale){
    const colors={r:'#c7315b',p:pink,o:shine,y:gold,g:'#379d83',b:'#57b8df'}
    icons[i].forEach((row,v)=>{
      for(let u=0;u<row.length;u++)if(row[u]!=='.'){
        g.fillStyle=colors[row[u]]
        g.fillRect(x+u*scale,y+v*scale,scale,scale)
      }
    })
  }
  function draw(canvas,people,scene,near=0,phase='quiet',t=0){
    const g=canvas.getContext('2d')
    g.save()
    g.setTransform(canvas.width/192,0,0,canvas.height/108,0,0)
    g.imageSmoothingEnabled=false
    const visit=phase==='visit', alarm=phase==='warning'
    const round=Math.round
    function r(x,y,w,h,c){
      g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
    }
    function box(x,y,w,h,c,b=ink){
      r(x,y,w,h,b);r(x+2,y+2,w-4,h-4,c)
    }
    function star(x,y,c){
      r(x-2,y,5,1,c);r(x,y-2,1,5,c)
    }
    function city(){
      const sky=scene===5 || scene===6?['#8275ac','#d387a5','#f8bf89','#ffd3ac']:
        scene===8?['#31476b','#466185','#668da4','#97b9c0']:['#292651','#48386e','#815184','#ca718f']
      sky.forEach((c,i)=>r(0,16*i,192,30,c))
      for(let i=1;i<37;i++)r(i*43%191,i*27%52,1,1,shine)
      for(let i=0;i<19;i++){
        const h=15+i*13%32,x=i*11
        r(x,79-h,11,h,i%2?'#493661':'#352c53')
        for(let y=82-h;y<72;y+=5)r(x+(i+y)%3*3+1,y,2,2,y%2?gold:'#cf91ad')
      }
      r(0,79,192,30,'#332645')
      for(let i=0;i<30;i++)r(i*31%192,81+i*7%27,6+i%5,1,i%3?'#6c466e':'#db8a93')
    }
    function seat(x,y,w,c){
      box(x+4,y,w-8,25,c);r(x+7,y+2,w-14,2,'#ffbf80')
      box(x,y+14,w,16,c);r(x+3,y+16,w-6,2,'#ffbf9d')
      r(x+6,y+26,w-12,2,wine)
      for(const a of [x+4,x+w-8])r(a,y+30,4,5,ink)
    }
    function light(x,y){
      r(x,0,1,y,ink);r(x-3,y,7,4,gold);r(x-5,y+3,11,3,shine)
    }
    function flower(x,y){
      r(x-1,y,2,14,'#468975')
      r(x-4,y-2,9,5,pink);r(x-2,y-4,5,9,'#ff9dc5');r(x-1,y-1,3,3,shine)
    }
    function bag(x,y,c){
      box(x+4,y-5,8,10,gold,wine);box(x,y,16,11,c);r(x+2,y+2,12,2,shine);r(x+7,y+5,2,2,gold)
    }
    city()
    if(scene===0 || scene===1){
      r(0,0,192,6,wine)
      for(const x of [0,44,143,186])r(x,0,5,76,ink)
      r(0,72,192,36,scene===0?'#cb8387':'#81627c')
      for(let i=0;i<5;i++)r(0,76+i*7,192,1,'#a26678')
      if(scene===0){
        for(const x of [4,148]){
          box(x,8,40,66,'#f9c891',wine)
          for(let i=0;i<3;i++){
            bag(x+12,19+i*19,[pink,'#5d8c9b','#c07759'][i])
            r(x+2,30+i*19,36,2,wine)
          }
        }
        seat(41,60,110,'#b94360')
      }else{
        box(4,29,39,24,'#6f90ac');r(20,53,6,8,ink)
        for(let i=0;i<5;i++)r(9,34+i*3,17+i*2,1,shine)
        box(1,61,46,29,'#a9665e')
        box(149,30,39,54,'#705974')
        for(let i=0;i<6;i++)r(152+i*5,39+i%3,4,22,i%2?gold:'#dfa072')
        r(150,61,37,2,ink)
        seat(46,60,100,'#657499')
      }
      light(59,11);light(132,11)
    }else if(scene===2){
      r(0,0,192,108,visit?'#94577a':'#261b38')
      box(24,3,144,40,alarm || visit?'#fff8d5':'#947fa6')
      for(const x of [0,169])for(let i=0;i<4;i++)r(x+i*6,0,6,55-i%2*4,i%2?'#87254b':'#ac3751')
      for(let i=0;i<6;i++)seat(i*34-6,44,34,'#733049')
      seat(37,61,118,'#b13253')
      for(let i=0;i<6;i++)seat(i*36-8,95,36,'#571f41')
    }else if(scene===3){
      r(0,0,192,108,'#81566a')
      box(24,2,144,94,'#ddb39b')
      box(41,14,110,82,'#563f59')
      const gap=visit?23:0
      for(const x of [43-gap,97+gap]){
        r(x,16,52,78,'#af7981');r(x+6,16,3,78,'#edbd98');r(x+11,16,1,78,'#edbd98')
      }
      box(77,1,38,12,ink)
      for(let i=0;i<5;i++)r(81+i*7,5,3,4,visit || alarm?pink:gold)
      box(155,40,10,25,wine);r(158,44,4,5,gold);r(158,53,4,5,shine)
      r(0,96,192,12,'#64445c')
    }else if(scene===4){
      for(const x of [7,177,39,145])r(x,0,5,108,ink)
      box(0,1,192,10,wine);r(0,66,192,6,ink)
      for(let x=3;x<192;x+=11)r(x,4,4,3,shine)
      seat(28,63,136,'#bb4163')
      for(const x of [22,166])box(x,15,5,47,gold)
      star(74,19,shine);star(159,33,gold)
    }else if(scene===5){
      for(const x of [3,148]){
        box(x,52,41,35,'#996050')
        for(let i=0;i<6;i++)flower(x+4+i*6,37+i%3*4)
        for(let i=0;i<4;i++)r(x+3,56+7*i,35,1,gold)
      }
      for(let i=0;i<16;i++)r(i*12,0,12,12+i%2*4,i%2?shine:pink)
    }else if(scene===6 || scene===7){
      for(let i=0;i<6;i++)light(11+34*i,5+(i%3)*4)
      seat(37,61,118,scene===6?'#cf8047':'#8c4774')
    }else if(scene===8){
      for(let i=0;i<85;i++)r(i*47%192,(i*77+Math.floor(t*45))%108,1,4,'#b0d7ea')
      for(const x of [14,173]){r(x,30,3,59,ink);box(x-4,19,11,14,gold)}
      r(96,20,2,61,ink)
      for(let i=0;i<7;i++)r(84-i*6,12+i*3,24+i*12,3,i%2?'#ed548d':'#ee4465')
      for(let i=0;i<6;i++)r(48+16*i,32,15,3,'#ad365c')
    }else{
      for(const x of [16,166]){
        r(x,8,8,100,ink);box(x-3,16,14,20,gold)
      }
      for(let i=0;i<12;i++)star(4+16*i,11+round(10*Math.sin(i*.3)),shine)
    }
    if(!people){g.restore();return}
    // 右侧面 / 左侧面。接吻时只在眼部补闭眼与腮红，脚底对齐第 37 行。
    const kissing=near>=1 && (scene<5 || scene===9)
    const gap=round(30-13*near)
    function actor(row,x,left){
      const pose=visit?0:near>.4?(left?15:19):(left?14:20)
      const y=89
      g.drawImage(people,pose*33,row*44,33,44,x-33,y-76,66,88)
      if(kissing){
        const dx=left?x+7:x-15
        r(dx,y-22,8,6,'#fcefe7');r(dx,y-18,7,2,ink)
        r(dx,y-16,6,2,'#ffa4bf')
      }
    }
    actor(23,96-gap,true);actor(13,96+gap,false)
    if(kissing){
      r(93,73,6,2,'#dd5c8d')
      token(g,4,85,15-round(2*Math.sin(5*t)),2)
      star(66,30,gold);star(125,24,shine)
    }
    if(scene===5){
      const x=110-round(27*near)
      r(x-3,78,10,3,'#fcefe7')
      token(g,0,x-10,60,2)
    }
    if(scene===6){
      box(57,82,78,14,'#e1a45e')
      r(69,83,21,3,shine);token(g,1,74,74,1)
      const x=71+round(27*near),y=80-round(7*near)
      r(x-10,y+1,12,2,'#fcefe7')
      r(x-1,y-3,6,5,gold);r(x,y-3,5,2,shine)
      star(x+6,y-6,shine)
    }
    if(scene===7){
      box(57,82,78,14,'#664062')
      for(const sign of [-1,1]){
        const x=96+sign*round(14-near*12),y=79-round(8*near)
        r(x-3,y-5,7,6,shine);r(x-2,y-3,5,3,wine)
        r(x,y+1,1,5,shine);r(x-2,y+5,5,1,shine)
        r(x-1,y+2,4,2,'#fcefe7')
      }
      if(near>.68){star(96,60,shine);star(101,58,gold)}
    }
    if(scene===8 && near>.5){
      r(92,78,8,3,'#fcefe7')
      r(95,78,2,2,'#de799d')
    }
    if(visit && scene===0)bag(88,73,pink)
    if(visit && scene===1)box(84,68,24,17,shine)
    if(alarm || visit){
      box(151,8,26,28,alarm?gold:pink)
      r(162,13,4,11,ink);r(162,27,4,4,ink)
      if(visit && scene!==2){
        r(163,54,24,21,ink);r(158,60,34,11,ink);r(155,77,37,31,ink);r(148,86,44,22,ink)
      }
    }
    g.restore()
  }
  return {token,draw}
})()
