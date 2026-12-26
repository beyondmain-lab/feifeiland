// 事件推进一天。工位始终可回去，收纳和试色只在配对成功时消耗物件。
const EditorRules=(()=>{
  'use strict'
  const times=['16:30','17:00','17:30','17:50','18:00']
  const tasks=['找齐素材','整理桌面','口红试色','编辑双页','收工回家']
  const finds=[
    ['journal','试色卡','翻翻玫红色本子。','夹在手账里的试色卡，差点拿来当书签。'],
    ['papers','口红','稿纸边上露出了一点红。','抓住了！滚到稿子底下的那一支。'],
    ['zine','样片','杂志里有张白边照片。','就是这张，光线像蜜桃汽水。'],
    ['cup','便签','蝴蝶结杯子压住了什么？','差一点把选题便签当成杯垫了。'],
    ['drawer','文稿','拉开右下角的抽屉看看。','《春日唇色》原稿！我就知道收好了。']
  ]
  const snacks=[
    ['bunny','糖果','兔子替我保管的最后一颗糖。'],
    ['plant','饼干','花盆后面那块饼干，还是脆的！'],
    ['keys','巧克力','键盘后面的小方块，入口即化。'],
    ['stash','薯片','咔嚓。糟了，声音好像有点大。'],
    ['tin','仙豆糕','这块糯叽叽的仙豆糕，吃掉还是留给明天？']
  ]
  const breaks={
    clock:'怎么才过了两分钟？再看一眼。',lamp:'让爱心灯替我加一会儿班。',
    name:'松鼠背后有张便签！「给明天的自己留点甜。」',
    pc:'就看一眼猫猫……这也是在找灵感。',mirror:'补个妆，灵感马上就来。',han:'嘘，我在闭着眼睛构思。'
  }
  const bins=['化妆盒','稿件夹','笔筒']
  const tidy=[['口红',0],['样片',1],['铅笔',2],['文稿',1],['粉饼',0],['彩笔',2]]
  const tones=[['蜜桃','#f58a77'],['玫瑰','#c93e60'],['奶茶','#bd7856']]
  const shades=[2,0,1]
  const styles=[['薄荷','奶杏','樱粉'],['大图','拼贴'],['星芒','爱心','花朵']]
  const endings=[
    ['准点下班小天才','包包拎好，今天一秒也不多留。'],
    ['摸鱼小能手','躺了几分钟，灵感倒是自己跑来了。'],
    ['编辑部零食大王','一篇稿，五份零食。明天记得补货！'],
    ['明天见','给明天的韩雪，留了一块甜甜的仙豆糕。']
  ]
  function fresh() {
    return {step:0,desk:true,found:[],sorted:[],tested:[],snacks:[],fun:[],rests:0,
      choice:-1,design:[0,0,0],lamp:true,cake:false,kept:false,hint:'',reaction:'',
      tip:'稿子还没写完。要不……先翻翻桌上的东西？'}
  }
  function complete(s) {
    return s.step===0?s.found.length===finds.length:
      s.step===1?s.sorted.length===tidy.length:s.step===2?s.tested.length===shades.length:true
  }
  function match(s,from,to) {
    const sorting=s.step===1
    const items=sorting?tidy:shades, used=sorting?s.sorted:s.tested
    if (!Number.isInteger(from) || from<0 || from>=items.length || used.includes(from)) return
    s.choice=from
    const dest=sorting?items[from][1]:items[from]
    const name=sorting?items[from][0]:tones[dest][0]
    if(to===undefined) {s.tip='选好了「'+name+'」，再点'+(sorting?'收纳处。':'对应的试色卡。');return}
    if(to!==dest) {
      s.tip=sorting?'换个地方吧，试试'+bins[dest]+'。':'对照色名，再找找「'+name+'」。'
      return
    }
    used.push(from)
    s.choice=-1
    s.tip=complete(s)?(sorting?'桌面清爽了！轮到最喜欢的试色。':'三款都齐了，把它们编成一页吧。'):
      sorting?'咔哒！'+name+'放好了。':name+'，这一抹刚刚好。'
  }
  function act(s,a) {
    if(s.done) return
    s.hint=s.reaction=''
    if(a==='desk' && s.step>0 && s.step<4) {
      s.desk=!s.desk
      s.tip=s.desk?'工作先放放，翻翻我的零食库存？':'接着刚才的进度来吧。'
      return
    }
    if(a==='next') {
      if (!complete(s) || (s.desk && s.step>0 && s.step<4)) return
      if (s.step===4) {
        s.ending=s.kept?3:s.snacks.length===snacks.length?2:s.rests>=3?1:0
        s.done=true
        return
      }
      s.step++
      s.choice=-1
      s.desk=s.step===4
      if(s.step>=2) s.lamp=true
      s.tip=['','把下方的六样东西分进上面三个收纳处。','按色名试一试，涂错了也能重来。','主色、版式和贴纸都由你定。','发出去了！走之前，再看看桌上有什么吧。'][s.step]
      return
    }
    if(!s.desk) {
      const parts=a.split(':')
      if(s.step===3 && /^style:[0-2]$/.test(a)) {
        const i=Number(parts[1])
        s.design[i]=(s.design[i]+1)%styles[i].length
        s.tip='这版挺好看，再换换也可以。'
      } else if(s.step===1 || s.step===2) {
        if(/^take:\d$/.test(a)) match(s,Number(parts[1]))
        if(/^drop:[0-2]$/.test(a)) {
          if(s.choice<0) s.tip='先选中下方的物件。'
          else match(s,s.choice,Number(parts[1]))
        }
        if(/^move:\d:[0-2]$/.test(a)) match(s,Number(parts[1]),Number(parts[2]))
      }
      return
    }
    if(a==='hint') {
      const missing=finds.find(item=>!s.found.includes(item[0]))
      if(missing) {s.hint=missing[0];s.tip=missing[2]}
      return
    }
    if(a==='rack') {
      s.tip=s.found.includes('papers')?'六支都在，今天选三支写稿。':'架子里少一支……会不会滚到稿纸底下了？'
      if(!s.found.includes('papers'))s.hint='papers'
      return
    }
    if(a==='pens' || a==='middle') {
      s.tip=a==='pens'?'彩笔收工以后也要排排站。':'这格只收文具。零食？你去旁边看看。'
      return
    }
    const item=finds.find(row=>row[0]===a)
    if(item) {
      if(s.found.includes(a)) {
        s.tip=a==='cup'?'喝一口，歇一会儿。':'这里找过啦，'+item[1]+'已经收好了。'
        if(a==='cup') {s.rests++;s.reaction='cup'}
      } else {
        s.found.push(a)
        s.tip=item[3]
        s.reaction=a==='drawer'?'drawer':'found'
      }
      return
    }
    if(a==='keep' && s.cake && s.fun.includes('name')) {
      s.cake=false;s.kept=true;s.tip='写好便签，给明天的我留一份惊喜。';s.reaction='found';return
    }
    // 重复点盒子不会误吃掉给明天留的糕。
    if(a==='eat' && s.cake) {
      s.cake=false;s.snacks.push('tin');s.reaction='eat'
      s.tip='糯叽叽的，一口就没了！'
      return
    }
    const snack=snacks.find(row=>row[0]===a)
    if(snack) {
      if(s.snacks.includes(a) || (a==='tin' && s.kept)) {
        s.tip=a==='tin' && s.kept?'说好了，留给明天的。':'只剩包装纸了。再找找别处吧。';return
      }
      if(a==='tin') {s.cake=true;s.tip=snack[2];s.reaction='found';return}
      s.snacks.push(a)
      s.tip=snack[2]
      s.reaction='eat'
      return
    }
    if(Object.prototype.hasOwnProperty.call(breaks,a)) {
      if(!s.fun.includes(a)) s.fun.push(a)
      if(a!=='name' && a!=='lamp') s.rests++
      if(a==='lamp') s.lamp=!s.lamp
      s.tip=breaks[a]
      s.reaction=a
    }
  }
  return {times,tasks,finds,snacks,breaks,bins,tidy,tones,shades,styles,endings,fresh,act,complete}
})()
if(typeof module!=='undefined') module.exports=EditorRules
