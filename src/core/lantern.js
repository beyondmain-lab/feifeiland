// 萧府灯俗志。调查进度和布置属于当局，存档只保留解锁的结局。
const LanternRules=(()=>{
  'use strict'
  const places=[
    {name:'制灯坊',objects:['竹篾','灯纸','灯芯','红绳'],page:1,record:'制灯 · 先扎竹篾，再糊灯纸。安好灯芯，系上红绳，最后点火。',
      clues:['劈成细条的竹篾，是灯的骨架。','灯纸下夹着半张制灯图。','灯芯得等纸糊好才能放。','系好红绳，才好提着灯走。']},
    {name:'灯楼',objects:['旧灯笼','铜铃','灯架'],page:1,record:'祭灯 · 旧时猜中三谜，便摇铃请灯。灯谜的答案就在日常事物中。',
      clues:['纸面透出三行小字，像是谜面。','铃舌上系着一卷纸。','灯架上还空着三处。']},
    {name:'庭院灯会',objects:['许愿牌','花灯','石桌'],page:2,record:'迎灯 · 五盏花灯自左向右摆好，祈福灯才会升起。去藏书阁翻翻图谱。',
      clues:['有人在背面写着「给归人留一盏灯」。','灯座上刻着月、花、水、风、星。','石桌的棋盘下压着一页迎灯记。']},
    {name:'藏书阁',objects:['古籍','卷轴','灯俗图'],page:0,record:'灯阵 · 月照水面，花随风起，星落灯前。依次读出句中的五个图案。',
      clues:['旧书脊里滑出一张纸。','卷轴背面有一行小字，待灯阵亮起再来看。','图上画着河湾和一盏莲花灯。']},
    {name:'河边放灯处',objects:['莲花灯','木船','水波'],page:1,record:'放灯 · 把祝福写进莲心，随水送给远方的人。',
      clues:['把莲瓣一层层叠好，正好藏下一个心愿。','船篷里有一张带着水痕的残页。','月光落在水上，像碎了的银子。']}
  ]
  const steps=['扎竹篾','糊灯纸','放灯芯','系红绳','点灯火']
  const riddles=[
    ['有面没有口，有脚没有手，虽有四只脚，自己不会走。','桌子'],
    ['小小一座城，夜里放光明。红穗随风晃，屋檐下安身。','灯笼'],
    ['千条线，万条线，落到水里看不见。','雨']
  ]
  const symbols=['月','水','花','风','星']
  const wishes=['愿归途有光','愿平安喜乐','愿故人相见']
  const papers=['朱红','琥珀','青玉','藕粉']
  const times=['白天','黄昏','灯会夜景']
  const endings=[
    ['灯会重明','原来灯火不只是照亮夜晚，也能记住人的心愿。','制灯师装 · 灯会庭院 · 莲花灯'],
    ['河灯寄愿','把心愿放进灯里，河水会替我们带走它。','祈福灯装 · 河灯夜景 · 河灯寄愿头像框'],
    ['灯俗长存','只要还有人记得，灯火就不会真正消失。','萧情手记 · 传灯纪念']
  ]
  const opening='灯楼不亮，也许是因为我们忘记了这里的灯俗。我们一起找回那些被遗忘的灯俗吧。'
  const journal='萧情手记 · 我想把制灯的手艺传下去。若你愿意，来庭院接过这盏小灯吧。'
  function collection(saved) {
    return endings.map((_,i)=>i).filter(i=>Array.isArray(saved) && saved.includes(i))
  }
  function fresh() {
    return {area:0,mode:'intro',pages:[],seen:[],note:false,stage:0,solved:[],riddle:0,placed:[],
      wish:-1,ending:-1,free:false,day:2,paper:0,skin:0,decor:[1,2,1,2,1],walker:2,
      tool:0,flow:0,bookPage:0,tip:opening,sound:'',dim:false}
  }
  function lit(s){return s.placed.length===symbols.length}
  function goal(s) {
    if(s.free)return '自在游府'
    if(s.stage<steps.length)return s.pages.includes(0)?'制灯坊 · 依图制灯':'制灯坊 · 找制灯图'
    if(s.solved.length<3)return s.pages.includes(1)?'灯楼 · 猜三谜':'灯楼 · 听铜铃'
    if(!s.pages.includes(2))return '庭院 · 找迎灯记'
    if(!s.pages.includes(3))return '藏书阁 · 查古籍'
    if(!lit(s))return '庭院 · 布灯阵'
    return '点祈福灯，或去河边'
  }
  function inspect(s,i) {
    const p=places[s.area]
    if(!p.objects[i])return
    const id=s.area+'-'+i
    if(!s.seen.includes(id))s.seen.push(id)
    s.tip=p.clues[i]
    if(i===p.page && !s.pages.includes(s.area)) {
      s.pages.push(s.area);s.sound='page';s.bookPage=s.area
      s.tip=(s.area===0?'原来这里还记着制灯的方法。':s.tip)+' 已入册 · '+p.record
    } else if(s.area===3 && i===1 && lit(s)) {
      s.note=true;s.tip=journal;s.sound='page'
    } else if(i===p.page)s.tip=p.record
  }
  function unlock(s,key) {
    if(s.free)return key==='make' && s.area===0 || key==='wish' && s.area===4
    if(key==='make')return s.area===0 && s.pages.includes(0) && s.stage<5
    if(key==='guess')return s.area===1 && s.stage===5 && s.pages.includes(1) && s.solved.length<3
    if(key==='array')return s.area===2 && s.solved.length===3 && s.pages.includes(2) && s.pages.includes(3) && !lit(s)
    if(key==='wish')return s.area===4 && lit(s) && s.pages.length===5
    return false
  }
  function end(s,i) {
    s.ending=i;s.done=true;s.mode='end';s.tip=endings[i][1];s.sound=i===1?'river':'final'
  }
  function visit(s,a) {
    s.area=a;s.mode='explore';s.scenery=false
    if(s.free){s.tip=['挑一张喜欢的灯纸，再做一盏灯。','灯楼亮了，铜铃也响了。','选下方的动作，再点画面中任一位置。','灯俗志还留在书案上。','写一份祝福，送它去远方。'][a];return}
    const p=places[a]
    if(!s.pages.includes(a)){s.tip='点一点'+p.name+'里的物件，找出灯俗残页。';return}
    if(a===2 && lit(s))s.tip=s.note?'来，接好这盏小灯。':'现在可点亮祈福灯。也可去河边，或再看藏书阁的卷轴。'
    else if(a===3 && lit(s))s.tip='卷轴的背面，在灯下透出了字迹。'
    else if(a===4 && lit(s))s.tip='河风正好，选一句祝福吧。'
    else s.tip=goal(s)+'。'
  }
  function act(s,key) {
    if(s.done)return
    const [a,value]=key.split(':'), i=Number(value)
    s.sound='';s.dim=false
    if(s.mode==='intro'){
      if(a==='begin')visit(s,0)
      return
    }
    if(a==='go' && places[i]){visit(s,i);return}
    if(a==='back'){visit(s,s.area);return}
    if(a==='book'){
      s.scenery=false
      s.mode='book';s.bookPage=s.pages.includes(s.area)?s.area:(s.pages[0] || 0)
      s.sound='page';s.tip='残页会自动收入册中。';return
    }
    if(s.mode==='book'){
      if(a==='page' && (s.pages.includes(i) || (i===5 && s.note))){s.bookPage=i;s.sound='page'}
      return
    }
    if(s.mode==='explore'){
      if(a==='inspect' && !s.free){inspect(s,i);return}
      if(a==='hint' && !s.free){
        const p=places[s.area]
        s.tip=!s.pages.includes(s.area)?'看看「'+p.objects[p.page]+'」附近。':lit(s)?'到河边看木船，或去藏书阁再翻卷轴。':goal(s)+'。'
        return
      }
      if(['make','guess','array','wish'].includes(a)){
        if(!unlock(s,a)){s.tip=a==='wish' && lit(s)?'还少一页放灯记，去船上看看。':goal(s)+'。';return}
        s.mode=a
        if(a==='make'){if(s.free)s.stage=0;s.tip=places[0].record}
        if(a==='guess')s.tip='读一读灯上的谜面，点选答案。'
        if(a==='array')s.tip=places[3].record
        if(a==='wish')s.tip='把心愿放进灯里，河水会替我们带走它。'
        return
      }
      if(!s.free && s.area===2 && lit(s)){
        if(a==='light')end(s,0)
        if(a==='pass' && s.note)end(s,2)
      }
      if(!s.free)return
      if(a==='day'){s.day=(s.day+1)%3;s.tip=times[s.day]}
      if(a==='paper'){s.paper=(s.paper+1)%papers.length;s.tip='灯纸 · '+papers[s.paper]}
      if(a==='tool' && [0,1,2,3].includes(i))s.tool=i
      if(a==='slot' && s.area===2 && i>=0 && i<5 && Number.isInteger(i)){
        if(s.tool===0)s.walker=i
        else {s.decor[i]=s.tool===3?0:s.tool;s.sound='ding'}
      }
      return
    }
    if(s.mode==='make' && a==='step' && steps[i]){
      if(i!==s.stage){s.dim=true;s.tip='灯火暗了一下。接下来要「'+steps[s.stage]+'」。';return}
      s.stage++;s.sound='ding'
      if(s.stage<5)s.tip='接下来，'+steps[s.stage]+'。'
      if(s.stage===5){s.mode='explore';s.tip=s.free?'新灯做好啦，去庭院挂起来吧。':'灯要先有骨架，再有光，才会稳稳地亮起来。去灯楼猜谜吧。'}
    }
    if(s.mode==='guess'){
      if(a==='riddle' && riddles[i] && !s.solved.includes(i))s.riddle=i
      if(a!=='answer' || !riddles[i])return
      if(i!==s.riddle){s.tip='再想想，谜面里藏着提示。';return}
      s.solved.push(i);s.sound='ding';s.tip='答对了！灯亮了。'
      if(s.solved.length===3){s.mode='explore';s.tip='三灯齐明，去庭院看看灯阵吧。'}
      else s.riddle=riddles.findIndex((_,n)=>!s.solved.includes(n))
    }
    if(s.mode==='array' && a==='symbol' && symbols[i]){
      if(i!==s.placed.length){s.tip='顺着诗句找下一盏。月照水面，花随风起，星落灯前。';return}
      s.placed.push(i);s.sound='ding'
      if(lit(s)){s.mode='explore';s.tip='祈福灯升起来了！可以点灯，也可去河边放灯。藏书阁的卷轴似乎有了变化。'}
    }
    if(s.mode==='wish' && a==='release' && wishes[i]){
      s.wish=i;s.flow++
      if(s.free){s.mode='explore';s.tip=wishes[i]+'。';s.sound='river'}
      else end(s,1)
    }
  }
  function freeVisit(saved) {
    const s=fresh()
    Object.assign(s,{mode:'explore',free:true,area:2,pages:[0,1,2,3,4],stage:5,solved:[0,1,2],
      placed:[0,1,2,3,4],skin:saved.includes(0)?1:saved.includes(1)?2:0,note:saved.includes(2)})
    visit(s,2)
    return s
  }
  function resume(s) {
    if(!s.done || s.free)return
    s.done=false;s.ending=-1;s.sound=''
    visit(s,s.area)
  }
  return {places,steps,riddles,symbols,wishes,papers,times,endings,journal,collection,fresh,lit,goal,unlock,act,freeVisit,resume}
})()
if(typeof module!=='undefined')module.exports=LanternRules
