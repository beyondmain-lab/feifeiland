// 顺路而已 · 192 × 108。场景、棋子、相机里的照片共用像素格。
const DetourArt=(()=>{
  'use strict'
  const ink='#242437',night='#2f335b',milk='#fff4d7',apricot='#ffb66b',pink='#f5788d',jade='#3fb9a5'
  const patterns=[
    ['...ppp...','..poopp..','..ppppp..','.ooooooo.','..yyoyy..','..yyyyy..','...yyy...','...oyo...','....y....'],
    ['...bbb...','.bboobbb.','bbobbbbbb','bbbbbbbbb','obobobobo','.b..b..b.','..b.b.b..','.b..b..b.','....b....'],
    ['.......yy','......yyo','.....yyo.','....yyo..','...oo....','.ggg.....','.ogg.....','ggg......','gg.......'],
    ['...ooo...','.oooooo..','ooooooooo','oookkkooo','ookkbkkop','ookbbkkop','oookkkooo','ooooooooo','.........'],
    ['..v...v..','..v...v..','v.......v','v...v...v','...vvv...','..vvovv..','.vvvvvvv.','.vvvvvvv.','..vv.vv..']
  ]
  function icon(g,k,x=0,y=0,scale=3){
    const colors={p:pink,o:milk,y:apricot,b:'#69defd',g:'#59daaf',k:ink,v:'#dca9ff'}
    patterns[k].forEach((line,j)=>{
      for(let i=0;i<line.length;i++)if(line[i]!=='.'){
        g.fillStyle=colors[line[i]]
        g.fillRect(x+i*scale,y+j*scale,scale,scale)
      }
    })
  }
  function draw(canvas,people,index,amount){
    const g=canvas.getContext('2d'),{round,sin,cos,PI}=Math
    const t=Math.max(0,Math.min(1,amount))
    g.save()
    g.setTransform(canvas.width/192,0,0,canvas.height/108,0,0)
    g.imageSmoothingEnabled=false
    function r(x,y,w,h,c){
      g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))
    }
    function box(x,y,w,h,c,b=ink){
      r(x,y,w,h,b);r(x+2,y+2,w-4,h-4,c)
    }
    function oval(x,y,w,h,c){
      for(let j=-h;j<=h;j++){
        const d=round(w*Math.sqrt(1-j*j/(h*h)))
        r(x-d,y+j,2*d+1,1,c)
      }
    }
    function line(x,y,a,b,c,w=1){
      const n=Math.max(1,Math.abs(x-a),Math.abs(y-b))
      for(let j=0;j<=n;j++)r(x+(a-x)*j/n,y+(b-y)*j/n,w,w,c)
    }
    function star(x,y,c){r(x-2,y,5,1,c);r(x,y-2,1,5,c)}
    function bands(colors,h){
      colors.forEach((c,i)=>r(0,i*h,192,h+1,c))
    }
    function actor(row,x,y,pose=0,scale=2){
      if(!people)return
      const left=round(x-16.5*scale)
      g.drawImage(people,pose*33,row*44,33,44,left,y-38*scale,33*scale,44*scale)
    }
    function lu(x,y,p=14){actor(23,x,y,p)}
    function li(x,y,p=20){actor(13,x,y,p)}
    function city(){
      bands(['#94c3d4','#bddbd9','#fae5bf','#f7cba1'],21)
      for(let i=0;i<11;i++){
        const x=i*19,h=18+i*17%32
        r(x,79-h,18,h,i%2?'#bd9482':'#af7880')
        for(let j=0;j<h-6;j+=7)for(let k=0;k<3;k++)r(x+2+k*5,82-h+j,3,4,k===1?milk:night)
      }
      r(0,75,192,33,'#edb385')
      for(let i=0;i<6;i++)r(0,78+i*6,192,1,'#da987a')
    }
    function jelly(x,y,k,c){
      for(let i=0;i<4;i++)for(let j=0;j<10;j++)
        r(x+(i*3-5+round(sin(j*.7+i)))*k,y+j*k,k,k,c)
      oval(x,y-2*k,6*k,4*k,c);r(x-6*k,y,12*k,k,milk)
      r(x-3*k,y-4*k,3*k,k,milk);r(x-4*k,y-3*k,k,k,milk)
      for(let i=-4;i<=4;i+=4)r(x+i*k,y-2*k,k,k,'#b473bf')
    }
    function cat(x,y){
      const fur='#dcaa85',dark='#986868'
      oval(x,y,13,5,dark);oval(x,y-2,12,5,fur)
      for(let i=0;i<3;i++){r(x+i*3,y-6,2,2,dark);r(x+2+i*3,y-4,1,2,dark)}
      r(x+10,y-5,4,3,fur);r(x+12,y-11,3,7,fur);r(x+9,y-12,4,3,fur)
      for(const side of [-1,1]){
        const a=x-5+side*6
        for(let j=0;j<8;j++)r(a+side*(3-j*.5)-j/2,y-19+j,j+2,1,fur)
        r(a-1,y-16,3,5,pink)
      }
      oval(x-5,y-9,8,6,fur);oval(x-5,y-6,4,3,milk)
      for(const a of [x-9,x-2]){r(a,y-11,2,3,ink);r(a,y-11,1,1,milk)}
      r(x-6,y-7,2,1,dark);r(x-10,y-2,10,2,jade)
    }
    function home(){
      r(0,0,192,108,'#cf8772')
      for(let i=0;i<24;i++)r(i*8,0,2,82,'#dd957a')
      r(0,78,192,30,'#9b5353');r(0,75,192,4,ink)
      for(let x=0;x<192;x+=18)r(x,80,1,28,'#bb7561')
      box(65,5,60,36,milk);r(69,9,52,28,'#397aa4')
      jelly(95,20,1,'#fca7c3');r(96,9,1,28,'#6494b3')
      box(144,3,36,49,'#494779');r(160,4,3,45,ink)
      for(let i=0;i<6;i++)r(148+4*i,10+11*i%31,1,1,milk)
      box(147,44,26,33,milk);r(151,48,18,24,'#eeac51')
      actor(23,160,71,0,1)
    }
    if(index===0){
      city()
      box(0,6,110,72,'#79b2ae');box(10,21,88,36,night)
      for(let i=0;i<11;i++)r(i*10,7,10,12+i%2*3,i%2?pink:milk)
      for(let i=0;i<4;i++)icon(g,i===3?4:0,14+i*21,30,2)
      box(0,53,106,8,milk);box(145,11,32,20,jade);r(159,31,4,45,ink)
      r(151,20,19,2,milk);line(156,15,151,20,milk,2);line(151,20,156,25,milk,2)
      oval(99,94,54,5,'#bd7966')
      lu(69,91);li(124,91)
      icon(g,0,101-round(21*t),62,2);icon(g,0,126,67,2)
      r(131,77+round(8*t),2,3,pink)
    }else if(index===1){
      bands(['#346999','#27598e','#1f487d','#173468','#141f4e','#141831'],19)
      for(let i=0;i<64;i++)r(i*31%192,(i*23+75-round(t*8))%78,1,1,'#79cbdc')
      for(const x of [8,183])r(x,0,2,80,'#5788ab')
      jelly(34,24,2,'#69d9e7');jelly(159,32,2,'#b59ce8');jelly(132,8,1,'#82daeb')
      jelly(88-round(17*t),39-round(39*t),3,'#f3a9d1')
      r(0,79,192,4,ink);r(0,83,192,2,'#428fb2')
      if(t>.45){
        g.globalAlpha=.45
        actor(23,92,48,0,1);actor(13,113,48,19,1)
        g.globalAlpha=1
      }
      lu(78,102,17);li(120,102,t>.48?18:17)
    }else if(index===2){
      r(0,0,192,108,'#f2cc9a')
      for(let i=0;i<5;i++)box(2+i*39,0,36,43,'#add2cc','#9f6559')
      r(0,76,192,32,'#be7356')
      for(const side of [-1,1]){
        const seam=96+round(side*(1-t)*12)
        const x=side===-1?seam-35:seam
        line(x+17,34,x+2,95,ink,3);line(x+17,34,x+32,95,ink,3)
        box(x,13,35,59,milk,'#8e574e');r(x+4,17,27,51,'#416d9d')
        g.save();g.beginPath();g.rect(x+4,17,27,51);g.clip()
        jelly(seam+side*4,36,3,'#faa3b0')
        g.restore()
        r(x-1,72,37,3,'#834a3c')
      }
      lu(25,92,15);li(167,92,19)
      icon(g,2,32,62,2);icon(g,2,142,62,2)
      for(let i=0;i<5;i++)oval(72+12*i,92,4,2,[pink,apricot,milk,jade,night][i])
    }else if(index===3){
      r(0,0,192,108,'#a6cfbc')
      for(let i=0;i<17;i++){
        oval(12*i,14+i*11%21,15,19,i%2?'#668864':'#859a4f')
        oval(12*i,59+i*7%14,14,14,i%2?'#406851':'#538a68')
      }
      r(0,72,192,36,'#d5ac69')
      const fan=Math.max(0,(t-.34)/.66)
      for(let i=-8;i<=8;i++){
        const a=i*fan*.173,x=96+sin(a)*48,y=66-cos(a)*48
        line(96,67,x,y,'#125957',6)
        oval(x,y,6,8,'#1e9379');oval(x,y,4,6,'#d8c152');oval(x,y,3,4,'#007c96');oval(x,y,2,2,night)
      }
      oval(96,68,8,10,'#20468a');r(92,48,6,20,'#197fa5');oval(94,49,5,5,'#2d75ab')
      r(90,47,2,2,milk);r(86,50,5,2,apricot);r(93,40,2,6,night)
      for(let i=0;i<3;i++)r(90+i*3,39,2,2,'#17589a')
      r(0,81,192,4,'#945c41')
      for(let i=0;i<8;i++)r(i*26,82,4,26,'#945c41')
      lu(40,103,15);li(148,103,t>.15?19:17)
    }else if(index===4){
      city()
      for(let i=0;i<11;i++){
        const x=19*i
        r(x,0,4,77,'#80515b')
        oval(x,11+i%3*3,23,24,i%2?'#df7635':'#ffbf42')
      }
      for(let i=0;i<65;i++)r(i*43%192,76+i*13%32,4,1,i%2?'#f8e476':'#d37533')
      lu(55,92,0);li(133,92,19)
      icon(g,3,105,57,2)
      if(t>.24){
        box(44,4,104,100,milk);r(50,10,92,83,'#e98d4d')
        for(let i=0;i<24;i++)r(50+i*41%88,10+i*17%78,4,3,'#fac251')
        actor(23,96,97,0,3)
        r(126,37,8,5,'#ffe943');r(128,42,5,2,apricot);r(129,44,1,3,'#ffe943')
        r(55,93,82,5,milk)
      }
      if(t>.14 && t<=.24)star(103,58,milk)
    }else if(index===5){
      home()
      box(7,4,48,80,'#814550');r(44,46,5,4,apricot)
      oval(97,96,46,9,'#edc593')
      lu(62,91,15);li(131,91,19)
      for(let i=0;i<4;i++)box(72+i*13,87,11,10,i<2?pink:jade)
      cat(22+round(t*74),97-round(11*sin(t*PI)))
    }else if(index===6){
      home()
      box(37,54,120,42,'#873f57');box(41,63,112,24,'#c05963')
      if(t>.3){g.fillStyle='#17174385';g.fillRect(0,0,192,108)}
      lu(81,84,19);li(119-5*round(t),84,19)
      box(52,76,94,19,'#489390')
      for(let i=0;i<8;i++)r(57+i*12,78,3,15,'#90c0ab')
      cat(141,89)
      box(2,35,45,35,'#676597');r(5,53,39,14,'#376a96')
      if(t>.3){r(5,38,39,15,'#f29787');oval(21,49,4,4,milk);r(19,54,5,8,apricot)}
      box(7,70,31,18,'#66374e')
    }else{
      bands(t<.45?['#25345f','#494879','#976282','#e39491']:['#687daf','#ca8fa9','#ffb590','#ffda9c'],14)
      const sun=round(61-t*25)
      oval(102,sun,12,12,'#ffca88');oval(102,sun,9,9,milk)
      r(0,55,192,28,'#527c99');r(0,55,192,3,'#bcacb4')
      for(let i=0;i<65;i++)r(i*37%192,57+i*11%24,3+i%8,1,i%2?'#86afbe':'#355f87')
      for(let i=0;i<11;i++)r(98-i%5*3,56+i*2,8+i%5*5,1,i%2?apricot:milk)
      r(0,81,192,27,'#baa19b')
      for(let i=0;i<46;i++)r(i*37%192,80+i*7%5,8,2,milk)
      // 海边白色礼堂和台阶
      r(9,39,31,30,'#eee1d0');r(35,35,10,34,'#bfafbe')
      for(let i=0;i<17;i++)r(8+i,40-i,35-i*2,2,milk)
      r(24,44,3,12,'#8e7a89');r(20,47,11,2,'#8e7a89')
      for(let i=0;i<4;i++)r(13-i*2,69+i*2,22+i*4,2,i%2?milk:'#aa92a2')
      const x=151-round(t*35)
      for(const a of [76,x])oval(a,98,19,3,'#907787')
      lu(76,97,17);li(x,97,t<.7?18:17)
      for(const a of [76,x]){
        const color=a===76?'#cc4754':'#e5a347'
        r(a-10,84,20,4,color);r(a+6,81,16,4,color);r(a+19,78,8,4,color)
      }
      for(const x0 of [5,175])for(const y of [5,100]){
        r(x0,y,12,2,milk);r(x0===5?5:185,y===5?5:91,2,11,milk)
      }
    }
    g.restore()
  }
  return {icon,draw}
})()
