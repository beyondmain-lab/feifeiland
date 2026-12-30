// 只测纯规则的前置条件、边界值和静态资源，不加载页面，也不驱动试玩。
const assert=require('node:assert/strict')
const {ids,fresh,collection,act,fly,camera,platforms,program,nextReel}=require('../src/core/reels.js')
const {collect}=require('../tools/release.cjs')
const {measure,canvasX,protectTouch}=require('../src/view/viewport.js')
// 只核对浏览器默认行为的取舍，不派发触摸或指针事件。
{
  for(const type of ['selectstart','contextmenu','dragstart','gesturestart','gesturechange','dblclick']){
    assert.equal(protectTouch(type,0,false,false),true,type)
    assert.equal(protectTouch(type,0,false,true),false,'保留输入与长按保存 '+type)
  }
  assert.equal(protectTouch('touchstart',1,true,false),true,'摇杆与跳跃键由指针处理')
  assert.equal(protectTouch('touchstart',1,false,false),false,'普通按钮仍可点击')
  assert.equal(protectTouch('touchmove',1,false,false),false,'保留单指滚动')
  for(const type of ['touchstart','touchmove']){
    assert.equal(protectTouch(type,2,false,false),true,'跨控件双指手势')
    assert.equal(protectTouch(type,2,false,true),false,'不干扰输入区')
  }
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','click'])
    assert.equal(protectTouch(type,2,true,false),false,type)
}
// 每片只能有一个开场。核对静态配置和状态快照，不触发按钮或加载场景。
{
  const {openingFilms,openingIntro,closingLabel}=require('../src/view/opening.js')
  // 暂停展示的番外也必须保留片头资源和独立结算。
  const extras=Object.keys(require('../src/core/reels.js').progress.extraEditions)
  assert.deepEqual(extras,['kiss','date','detour'])
  const films=program.map(item=>item.id).concat(extras,'finale')
  assert.deepEqual(Object.keys(openingFilms).sort(),films.slice().sort())
  assert.equal(new Set(films.map(id=>openingFilms[id].mark)).size,films.length)
  for(const {id,film} of require('../src/core/reels.js').progress.filmRoll){
    assert.equal(closingLabel(id,true),'菲光胶片 '+film+' · 新解锁')
    assert.equal(closingLabel(id,false),'菲光胶片 '+film+' · 已收藏')
  }
  for(const id of extras){
    assert.doesNotMatch(closingLabel(id,true),/胶片|undefined/)
    assert.match(closingLabel(id,false),/已收藏$/)
  }
  for(const id of films){
    if(id==='qin'||id==='finale')continue
    const initial=extras.includes(id)?{id}:fresh(id)
    if(id==='duel')initial.fight={mode:'title'}
    assert.notEqual(!!openingFilms[id].play,openingIntro(initial),id+' 应使用原有模式选择或独立开始按钮之一')
  }
  for(const snapshot of [{id:'duel',fight:null},{id:'duel',fight:{mode:'play'}},
    {id:'curtain',phase:'intro',letterOpen:true},{id:'escape',phase:'pause'},{id:'lantern',mode:'end'}]){
    assert.equal(openingIntro(snapshot),false)
  }
}
// 纪念册读取已校验的存档。回合练习的胶片不能单独解锁姒婴照片。
{
  const {unlockedKeepsakes:rewards,keepsakePreview:preview}=require('../src/view/keepsakes.js')
  assert.deepEqual(rewards({films:[],siyingBest:1,curtain:true,fan:['白','金','粉']}),[])
  const legacy={films:['cloud','curtain','duel']}
  assert.deepEqual(rewards(legacy),['cloud'])
  for(const siyingBest of [undefined,null,-1,0,1.5,'60'])
    assert.deepEqual(rewards({...legacy,siyingBest,fan:['白','金']}),['cloud'])
  const run={...legacy,siyingBest:3600,curtain:true}
  assert.deepEqual(rewards(run),['cloud','letter','duel'])
  const all={...run,fan:['白','金','粉']}
  assert.deepEqual(rewards(all),['cloud','behind','letter','duel'])
  // 首次获得按结算前后的差值判断，未翻看、重玩和刷新战绩不重复弹窗。
  assert.deepEqual(rewards(run,rewards(legacy)),['letter','duel'])
  assert.deepEqual(rewards(all,rewards(run)),['behind'])
  assert.deepEqual(rewards({...all,seenRewards:[],siyingBest:3500},rewards(all)),[])
  assert.deepEqual(rewards({...all,siyingBest:3500,seenRewards:['duel']}),rewards(all))
  assert.equal(preview(legacy,'duel'),'待解锁 · 拍立得')
  assert.equal(preview(legacy,'curtain'),'待解锁 · 信件')
  assert.equal(preview(run,'duel'),'新收藏 · 拍立得')
  assert.equal(preview({...run,seenRewards:['duel']},'duel'),'已收藏 · 拍立得')
  assert.equal(preview({...all,seenRewards:['cloud']},'cloud'),'新收藏 · 幕后照')
  assert.equal(preview({...all,seenRewards:['cloud','behind']},'cloud'),'已收藏 · 拍立得、幕后照')
  assert.equal(preview(all,'cover'),'')
}
// 十年归途：只核对独立题目快照，不加载界面或模拟整局操作。
{
  const finale=require('../src/core/finale.js')
  const anniversary=finale.anniversary
  assert.equal(anniversary.range,'2017 — 2027')
  assert.equal(anniversary.stars.replace(/ /g,''),'2017·2027')
  assert.equal(anniversary.stage,'十周年','舞台不以年份命名')
  assert.equal(anniversary.edition,'终章','终章不添加年份或胶片编号')
  assert.equal(require('../src/view/opening.js').openingFilms.finale.line,'从2017到2027，我们一起走过了十年。')
  assert.match(finale.opening,/一起走过十年了/)
  assert.deepEqual(program.map(item=>item.year),[2017,2018,2019,2020,2021,2022,2023,2024,2025],'纪念跨度不增加胶片')
  assert.deepEqual(finale.questions.map((_,i)=>finale.interlude(i+1)).filter(Boolean),['album','stars'])
  assert.deepEqual(finale.meetingChoices.map(id=>finale.meetings[id][0]),
    ['穗禾','陆筱杉','姒婴','霍染','另一个角色','一次偶遇'])
  assert.equal(finale.meetings[5][0],'今天','保留旧票根的初遇记录')
  assert.equal(finale.meetings[6][0],'霍染')
  for(const bad of [undefined,null,{},[],[1],[7,'4'],[21],Array(28).fill(0)])
    assert.equal(finale.readPhoto(bad,27),null)
  const photo=Array.from({length:27},(_,i)=>finale.poses[i%finale.poses.length])
  const restored=finale.readPhoto(photo,27)
  assert.deepEqual(restored,photo)
  assert.notEqual(restored,photo)
  assert.deepEqual(finale.readPhoto([4,7],3),[4,7,0],'新增图集行时旧合照仍可读')
  for(const bad of [undefined,1,{},null,{met:-1,name:'A',message:'B'},{met:finale.meetings.length,name:'A',message:'B'},
    {met:0,name:1,message:'B'},{met:1,name:'A',message:[]}])assert.equal(finale.readTicket(bad),null)
  for(const [met] of finale.meetings.entries()){
    const ticket={met,name:'小橘子',message:'明天也要来 🍊'}
    assert.deepEqual(finale.readTicket(ticket),ticket)
  }
  assert.deepEqual(finale.readTicket({met:0,name:' ',message:''}),{met:0,name:'岛上旅人',message:finale.wish})
  assert.deepEqual(finale.readTicket({met:3,name:'橙'.repeat(14),message:'🌙'.repeat(40)}),
    {met:3,name:'橙'.repeat(12),message:'🌙'.repeat(36)})
  assert.equal(finale.questions.length,10)
  const major=finale.questions[3]
  assert(major.ask.includes('专业'))
  assert.equal(major.options[major.answer],'表演')
  assert(major.line.includes('表演专业'))
  assert.deepEqual(finale.begin(),{phase:'question',lit:0,wrong:false})
  assert.equal(finale.questions.map(q=>'ABC'[q.answer]).join(''),'BABBABBAAB')
  assert(!ids.includes('finale'))
  assert.equal(finale.read(true),true)
  for(const old of [undefined,null,false,1,'true',{}])assert.equal(finale.read(old),false)
  finale.questions.forEach((q,lit)=>{
    assert.equal(new Set(q.options).size,3)
    const before=Object.freeze({phase:'question',lit,wrong:false})
    for(const invalid of [-1,3,1.5,null])assert.equal(finale.answer(before,invalid),before)
    const retry=finale.answer(before,(q.answer+1)%3)
    assert.deepEqual(retry,{phase:'question',lit,wrong:true})
    assert.equal(finale.next(retry),retry)
    const correct=finale.answer(retry,q.answer)
    assert.equal(correct.lit,lit+1)
    assert.equal(correct.wrong,false)
    assert.equal(finale.answer(correct,q.answer),correct)
    if(lit===9){
      assert.equal(correct.phase,'end')
      assert.equal(finale.next(correct),correct)
    }else{
      assert(q.line)
      assert.equal(correct.phase,'memory')
      assert.deepEqual(finale.next(correct),{phase:'question',lit:lit+1,wrong:false})
    }
  })
}
// 只核对窗口尺寸、方向和画布几何，不加载 DOM。
assert.deepEqual(measure(390,844,false),{canTurn:true,turned:false,width:390,height:844,landscape:false,compact:false})
assert.deepEqual(measure(390,844,true),{canTurn:true,turned:true,width:844,height:390,landscape:true,compact:true})
assert.deepEqual(measure(844,390,true),{canTurn:false,turned:false,width:844,height:390,landscape:true,compact:true})
assert.equal(measure(568,320,false).compact,true)
assert.equal(measure(1280,720,false).compact,false)
assert.equal(measure(320,440,true).turned,false)
// 宿主安全区可晚于首次布局返回。自然横屏与手动横屏应得到相同的有效画幅。
assert.deepEqual(measure(390,844,true,366,744),{canTurn:true,turned:true,width:744,height:366,landscape:true,compact:true})
assert.deepEqual(measure(390,844,false,366,744),{canTurn:true,turned:false,width:366,height:744,landscape:false,compact:false})
for(const [w,h,compact] of [[568,320,true],[667,375,true],[852,393,true],[720,680,true],[820,620,false],[1024,768,false],[1440,900,false]]){
  const native=measure(w,h,false,w-24,h-18)
  const rotated=measure(h,w,true,h-18,w-24)
  assert.equal(native.compact,compact)
  assert.deepEqual(rotated,{...native,canTurn:true,turned:true})
}
assert.equal(measure(820,620,false,796,544).compact,true,'扣除宿主边距后切换紧凑排版')
assert.equal(measure(760,620,false,759,620).compact,true)
assert.equal(measure(760,620,false,760,620).compact,false)
{
  // 番外三的手账、双目标和 25 个触点共用可用高度。这里只核算几何，不模拟浏览器。
  const {detourFit}=require('../src/view/detour.js')
  assert.equal(detourFit(measure(1246,732,false)),null)
  for(const [w,h,freeW=w,freeH=h] of [
    [375,667],[393,852],[320,568],[375,667,375,595],[393,852,393,759],
    [667,375],[852,393],[568,320],[667,375,667,303],[852,393,758,372]
  ]){
    const view=measure(w,h,false,freeW,freeH)
    const fit=detourFit(view)
    const {board,art,aside,split}=fit
    const cell=(board-24)/5
    const picture=(art-12)*9/16+20
    assert(Number.isInteger(cell) && cell>=44)
    const puzzle=board+28 // 目标行及间隔
    const bars=48+46, feedback=40
    if(view.landscape){
      assert.deepEqual(detourFit(measure(h,w,true,freeH,freeW)),fit)
      assert(freeW-board-24>=206)
      assert(puzzle+(split?0:48)<=freeH)
      assert(picture+8+44+8+feedback+bars<=freeH)
    }else{
      assert(board<=freeW-16)
      const panel=aside?Math.max(picture,40+6+44)+feedback+30:picture+44+4+feedback+24
      assert(puzzle+panel+bars<=freeH)
    }
  }
}
for (const n of [0,.25,.5,.75,1]) {
  assert.equal(canvasX({left:36,top:84,width:448,height:252},36+448*n,194,false),192*n)
  assert.equal(canvasX({left:36,top:84,width:252,height:448},194,84+448*n,true),192*n)
}
function transition(id,given,key) {
  const s=Object.assign(fresh(id),given)
  act(s,key)
  return s
}
assert.deepEqual(collection(undefined),[])
assert.deepEqual(collection(['cloud','cloud','bad',null,'cover']),['cover','cloud'])
const lineup=['cover','cloud','lantern','curtain','hongluan','neon','duel','qin','escape']
assert.deepEqual(program.map(item=>item.id),lineup)
assert.deepEqual(program.map(item=>item.year),lineup.map((_,i)=>2017+i))
assert.deepEqual(program.map(item=>item.film),['01','02','03','04','05','06','07','08','09'])
const {filmNumber}=require('../src/core/reels.js')
assert.deepEqual(collection(['escape','bag','duel','neon','yunxi','curtain','hongluan']).map(filmNumber),['04','05','06','07','09'])
for(const id of ['bag','kiss','date','detour'])assert.equal(filmNumber(id),undefined)
assert.equal(filmNumber('finale'),'10')
const roll=require('../src/core/reels.js').progress.filmRoll
assert.deepEqual(roll.map(item=>item.id),lineup.concat('finale'))
assert.deepEqual(roll.map(item=>filmNumber(item.id)),['01','02','03','04','05','06','07','08','09','10'])
assert.deepEqual(Object.keys(require('../src/view/film-cards.js').filmTints),roll.map(item=>item.id))
assert.deepEqual(collection(['finale','finale','cover']),['cover'])
assert.deepEqual(ids,lineup)
const savedIds=lineup.filter(id=>id!=='qin')
for(let i=0;i<lineup.length-1;i++)assert.equal(nextReel(lineup[i],[],null),lineup[i+1])
assert.equal(nextReel('duel',[],{score:0}),'escape')
assert.equal(nextReel('escape',['cover','escape'],{}),'cloud')
assert.equal(nextReel('duel',ids,null),'qin')
assert.equal(nextReel('qin',ids,{score:0}),undefined)

// 旧档、异常穿戴、重复收藏和清档均不影响原有开演条件。
{
  const p=require('../src/core/reels.js').progress
  const state=p.reset({})
  const empty={items:[],helmet:false,ride:false}
  assert.deepEqual(p.readLife(),empty)
  assert.deepEqual(p.readLife({items:['unknown'],helmet:true,ride:true}),empty)
  assert.deepEqual(p.readLife({items:['bike','bike',null],ride:true}),{items:['bike'],ride:true,helmet:false})
  state.found=[2,0,1]
  state.films=['cloud']
  state.seenRewards=['cloud']
  const before=p.missing(state)
  for(const id of Object.values(p.treasures)){
    assert(p.collectLife(state.life,id))
    assert(!p.collectLife(state.life,id))
  }
  assert(!p.collectLife(state.life,'cloud'))
  assert.equal(state.life.items.length,8)
  const {teaDrink}=require('../src/view/tea.js')
  const old=p.readLife({items:['helmet','bike','shoes','board','hat','vinyl','pendant']})
  assert.equal(old.items.length,7)
  assert.equal(teaDrink(false).label,'绿色果蔬汁')
  assert.equal(teaDrink(false).item,undefined)
  assert.equal(teaDrink(true).item,'shaker')
  assert.notEqual(teaDrink(true).line,teaDrink(true,1).line)
  assert(p.collectLife(old,teaDrink(true).item))
  assert(!p.collectLife(old,teaDrink(true,1).item))
  assert.deepEqual(p.readLife(old).items,state.life.items)
  state.life.helmet=state.life.ride=true
  assert.deepEqual(p.readLife(JSON.parse(JSON.stringify(state.life))),state.life)
  assert.deepEqual(state.found,[2,0,1])
  assert.deepEqual(state.seenRewards,['cloud'])
  assert.deepEqual(p.missing(state),before)
  assert.deepEqual(state.opened,[])
  assert(!p.available(state,'finale'))
  assert.deepEqual(p.reset(state).life,empty)
}
// 校园相册只看对应物品，隐藏番外不参与手账计数。
{
  const p=require('../src/core/reels.js').progress
  const state=p.reset({})
  state.travel=['dance','academy']
  assert.deepEqual(p.schools.map(site=>p.schoolOpen(state,site)),[false,false])
  state.life=p.readLife({items:['board']})
  assert.deepEqual(p.schools.map(site=>p.schoolOpen(state,site)),[false,true])
  p.collectLife(state.life,'shoes')
  assert(p.schools.every(site=>p.schoolOpen(state,site)))
  assert.equal(p.missing(state).length,9)
  state.heart.scenes=4
  state.heart.gifts.fill(require('../src/core/heart.js').goal)
  assert.deepEqual(p.noteCount(state),[0,8])
  state.detour.seen=7
  assert.deepEqual(p.noteCount(state),[7,8])
  state.detour.seen=8
  assert.deepEqual(p.noteCount(state),[8,8])
  p.reset(state)
  assert.deepEqual(p.noteCount(state),[0,8])
  assert(!p.schoolOpen(state,'academy'))
}
// 只调过设置或有两张默认照片仍能收到信。旧档已有岛上足迹时不弹窗。
{
  const p=require('../src/core/reels.js').progress
  const state=p.reset({night:true})
  state.travel=['cape','dock']
  assert.equal(p.receivedLetter(state),false)
  assert.equal(p.receivedLetter(state,'true'),false)
  for(const old of [{opened:['cloud']},{life:p.readLife({items:['helmet']})},{travel:['dock','dance']},{found:[1]}]){
    assert(p.receivedLetter(Object.assign({},state,old)))
  }
  state.letterReceived=p.receivedLetter(state,true)
  assert(state.letterReceived)
  assert.equal(p.filmCount(state),'0 / 10')
  assert.equal(p.missing(state).length,9)
  assert.equal(p.reset(state).letterReceived,false)
}
// 首演只登记对应的片目。旧档按有效记录恢复，不拿到站纪念物代替开演。
{
  const p=require('../src/core/reels.js').progress
  const prefs={still:true,night:true,traveler:'穗禾',audio:{muted:true,music:0,fx:23,sea:100}}
  const state=Object.assign(p.reset({}),prefs)
  assert.equal(p.missing(state).length,9)
  state.found=[0,1,2]
  p.restoreOpened(state,['bag',null,'missing'])
  assert.deepEqual(state.opened,[])
  assert(!p.premiere(state,'cover','clock'))
  assert(!p.premiere(state,'finale','finale'))
  assert(p.premiere(state,'cover','cover'))
  assert(!p.premiere(state,'cover','cover'))
  assert(p.unlocked(state,'cover') && !p.cleared(state,'cover'))
  assert(!p.unlocked(state,'cloud'))
  assert.deepEqual(p.extras,['detour'])
  assert.deepEqual(p.extras.map(id=>p.extraEditions[id]),['番外三'])
  for(const id of ['kiss','date']){
    assert(!p.available(state,id) && !p.premiere(state,id,'detour'))
  }
  assert(p.premiere(state,'detour','detour'))
  assert(p.unlocked(state,'detour') && !p.unlocked(state,'kiss') && !p.unlocked(state,'date'))
  p.restoreOpened(state,JSON.parse(JSON.stringify(state.opened)).concat('cover'))
  assert.deepEqual(state.opened,['cover','detour'])
  p.restoreOpened(state,['cover','date'])
  assert.deepEqual(state.opened,['cover','date'])
  assert(!p.unlocked(state,'date') && !p.unlocked(state,'detour'))
  state.films=collection(ids.concat(['bag','cover']))
  assert.equal(p.filmCount(state),'8 / 10')
  assert.deepEqual(p.missing(state).map(item=>item.id),['qin'])
  state.finale=true
  p.restoreOpened(state)
  assert(!p.unlocked(state,'finale') && !p.cleared(state,'finale'))
  state.qin={score:0,full:false}
  assert.equal(p.filmCount(state),'10 / 10','旧档同时认领琴姬与终章')
  assert(p.unlocked(state,'finale') && p.cleared(state,'finale'))
  for(const id of savedIds){
    state.films=savedIds.filter(name=>name!==id)
    assert.equal(p.filmCount(state),'8 / 10')
    assert.deepEqual(p.missing(state).map(item=>item.id),[id])
    assert(!p.available(state,'finale'))
  }
  state.films=collection(ids)
  state.finale=false
  p.restoreOpened(state)
  assert.equal(p.filmCount(state),'9 / 10')
  assert.deepEqual(p.missing(state),[])
  assert(p.available(state,'finale'))
  assert.deepEqual(state.opened,lineup)
  assert(!p.unlocked(state,'finale') && p.premiere(state,'finale','finale'))
  assert(p.unlocked(state,'finale') && !p.cleared(state,'finale'))
  state.finale=true
  const heart=require('../src/core/heart.js'),detour=require('../src/core/detour.js')
  state.heart.scenes=heart.places.length
  state.heart.gifts.fill(heart.goal)
  state.detour.seen=detour.chapters.length
  p.restoreOpened(state)
  for(const id of p.extras)assert(p.unlocked(state,id) && p.cleared(state,id))
  for(const id of ['kiss','date']){
    assert(state.opened.includes(id) && p.cleared(state,id) && !p.unlocked(state,id),'已通关的旧档保留但不能进入')
  }
  assert.equal(p.filmCount(state),'10 / 10','番外不额外计数')
  state.siyingBest=100
  state.neon.photos.push({})
  state.festival.push(1)
  state.curtain=true
  state.seenRewards.push('cloud')
  state.finaleTicket={met:1,name:'岛上旅人',message:'今天也开心'}
  state.finalePhoto=Array(27).fill(4)
  state.fan=['白']
  state.life=p.readLife({items:Object.values(p.treasures),helmet:true,ride:true})
  assert(state.life.helmet && state.life.ride)
  state.travel=['dock','cape','tea','fireworks']
  state.letterReceived=true
  assert.equal(p.reset(state),state)
  assert.equal(p.filmCount(state),'0 / 10')
  assert.deepEqual(state,p.reset(Object.assign({},prefs)))
  assert.deepEqual(state,p.reset({}),'清空后应与全新存档一致')
  assert.equal(state.night,false)
  assert.equal(state.still,false)
  assert.equal(state.traveler,null)
  assert.deepEqual(require('../src/view/audio.js').read(state.audio),{music:70,fx:85,sea:45,muted:false})
  assert.deepEqual(state.life,{items:[],helmet:false,ride:false})
  assert.equal(state.letterReceived,false)
  assert(!p.unlocked(state,'finale') && !p.unlocked(state,'cover'))
  state.neon.seen.push(1)
  state.heart.gifts[0]=1
  state.detour.points=1
  p.restoreOpened(state)
  assert.deepEqual(state.opened,['neon','date','detour'])
  assert(!state.opened.some(id=>p.cleared(state,id)))
}
// 旧档只剔除已下架的手作关，保留其余胶片并去重。
assert.deepEqual(collection(['bag']),[])
assert.deepEqual(collection([...ids,'bag','curtain']),savedIds)
assert.deepEqual(collection(['neon','neon']),['neon'])
// 衣橱只测试造型条件、单次规则转换、存档格式和边界。
const closet=require('../src/core/neon.js')
const neonBook=closet.read()
assert(!closet.cleared(neonBook) && !closet.hidden(neonBook))
assert.equal(closet.open(neonBook).theme,0)
const examples=[
  [[0,0,1,0,0,0],[0,0]],[[2,2,2,1,0,4],[0,0]],
  [[1,1,0,3,0,1],[1,2]],[[5,3,5,4,0,3],[0,0]],[[2,4,0,5,0,5],[0,0]]
]
function layout(theme){
  const [wear,hands]=examples[theme]
  return {look:{wear:wear.slice(),hands:hands.slice(),time:0},theme,frame:theme,format:theme,caption:theme,mode:'edit'}
}
// 只检查绘制函数发出的坐标和状态栈，不创建 DOM、生成图像或驱动游戏。
const drawNeon=require('../src/view/neon-art.js')
function canvasProbe(){
  const stack=[]
  const ctx={
    origin:0,
    save(){stack.push(this.origin)},
    restore(){assert(stack.length);this.origin=stack.pop()},
    setTransform(a,b,c,d,x,y){this.origin=x;this.matrix=[a,b,c,d,x,y]},
    translate(x){this.origin+=x},
    fillRect(...args){assert(args.every(Number.isFinite))},
    scale(){},fillText(){},beginPath(){},rect(){},clip(){}
  }
  return {ctx,stack,getContext:()=>ctx,width:384,height:216}
}
const mirrorProbe=canvasProbe()
// 保留空画布探针，仅记录人物层指令。核对初始形象和试穿时的原画保护区。
{
  const original=require('../art-source/pixel/characters.json')
  const rows=original.characters.find(c=>c.name==='肖宝丽').rows
  function instructions(look){
    const probe=canvasProbe()
    const calls=[]
    probe.ctx.fillRect=function(...args){if(this.origin===96)calls.push([...args,this.fillStyle])}
    probe.ctx.scale=()=>assert.fail('衣橱人物不能用拉伸代替相册动作')
    drawNeon(probe,look)
    return calls
  }
  const expected=[]
  rows.forEach((row,y)=>[...row].forEach((key,x)=>{
    if(key!=='.')expected.push([4*x-66,4*y-11,4,4,original.palette[key]])
  }))
  const base=closet.fresh()
  assert.deepEqual(instructions(base),expected,'首次进入衣橱应与肖宝丽原画一致')
  const face=([x,y,w,h])=>x<18 && x+w>-18 && y<69 && y+h>41
  for(let hair=0;hair<closet.options[1].length;hair++){
    base.look.wear[1]=hair
    for(let dress=0;dress<closet.options[0].length;dress++){
      base.look.wear[0]=dress
      assert.deepEqual(instructions(base).filter(face),expected.filter(face),'换发型或旗袍不能改变面部')
    }
  }
}
const fanLook=Object.assign(layout(2),{mode:'dress',badge:true})
drawNeon(mirrorProbe,fanLook,{action:'fan',t:.3})
assert.equal(mirrorProbe.stack.length,0)
assert.equal(mirrorProbe.ctx.origin,0)
for(let i=0;i<5;i++)drawNeon(mirrorProbe,layout(i))
assert.equal(mirrorProbe.stack.length,0)
assert.equal(mirrorProbe.ctx.origin,0)
const brokenLayer=canvasProbe()
brokenLayer.ctx.fillRect=function(){if(this.origin===96)throw new Error('中断人物绘制')}
assert.throws(()=>drawNeon(brokenLayer,fanLook),/中断人物绘制/)
assert.equal(brokenLayer.stack.length,0)
assert.equal(brokenLayer.ctx.origin,0)
const resetReelCanvas=require('../src/view/reel-art.js')
const sharedCanvas=canvasProbe()
sharedCanvas.ctx.translate(96)
sharedCanvas.ctx.save()
Object.defineProperty(sharedCanvas,'width',{
  get(){return 384},
  set(w){assert.equal(w,384);this.stack.length=0}
})
resetReelCanvas(sharedCanvas)
assert.equal(sharedCanvas.stack.length,0)
assert.deepEqual(sharedCanvas.ctx.matrix,[2,0,0,2,0,0])
assert.equal(sharedCanvas.ctx.imageSmoothingEnabled,false)
for(let i=0;i<5;i++){
  const card=layout(i)
  assert(closet.checklist(card).every(t=>t.ok))
  card.look.wear[5]=(card.look.wear[5]+1)%6
  assert(!closet.act(card,closet.read(),'save'))
}
for(const [i,k,value] of [[0,0,3],[1,0,4],[3,1,4],[4,2,5]]){
  const card=layout(i)
  card.look.wear[k]=value
  assert(closet.checklist(card).every(t=>t.ok))
}
const single=layout(2)
const wrongLipstick=Object.assign(layout(0),{mode:'dress',tab:3})
wrongLipstick.look.wear[3]=1
assert.equal(closet.act(wrongLipstick,neonBook,'shoot'),false)
assert.equal(wrongLipstick.mode,'dress')
assert.equal(wrongLipstick.tab,3)
assert.equal(wrongLipstick.tip,'再试试正红')
assert.deepEqual(wrongLipstick.suggested,[0])
closet.act(wrongLipstick,neonBook,'pick:0')
assert.equal(wrongLipstick.suggested,null)
closet.act(wrongLipstick,neonBook,'shoot')
assert.equal(wrongLipstick.mode,'edit')
const wrongDress=Object.assign(layout(0),{mode:'dress',tab:3})
wrongDress.look.wear[0]=1
closet.act(wrongDress,neonBook,'shoot')
assert.equal(wrongDress.tab,0)
assert.deepEqual(wrongDress.suggested,[0,3],'酒红和香槟金都能完成主题')
single.look.hands=[1,0]
assert(!closet.checklist(single).every(t=>t.ok))
single.look.hands=[2,1]
assert(closet.checklist(single).every(t=>t.ok))
const twoHands=Object.assign(closet.fresh(),{tab:4,side:1})
twoHands.look.hands=[1,0]
closet.act(twoHands,neonBook,'pick:2')
assert.deepEqual(twoHands.look.hands,[1,2])
const locked=closet.fresh()
closet.act(locked,neonBook,'theme:4')
assert.equal(locked.theme,0)
assert(!closet.act(layout(4),neonBook,'save'))
const trial=Object.assign(closet.fresh(),{tab:2})
assert(closet.act(trial,neonBook,'pick:1'))
assert(!closet.act(trial,neonBook,'pick:1'))
assert.deepEqual(neonBook.seen,[1])
for(let i=0;i<4;i++)assert(closet.act(layout(i),neonBook,'save'))
assert(closet.cleared(neonBook) && !closet.hidden(neonBook))
assert.equal(closet.open(neonBook).theme,-1)
neonBook.seen=[1,2,3,4,5]
assert(closet.hidden(neonBook))
assert.equal(closet.open(neonBook).theme,4)
const hiddenCard=layout(4)
assert(closet.act(hiddenCard,neonBook,'save'))
hiddenCard.look.wear[0]=3
assert.equal(neonBook.photos[0].look.wear[0],2)
assert.deepEqual(closet.read(JSON.parse(JSON.stringify(neonBook))),neonBook)
const bonusIssue=Object.assign(closet.fresh(),{book:neonBook})
closet.act(bonusIssue,neonBook,'bonus')
assert.equal(bonusIssue.mode,'bonus')
assert.deepEqual(closet.current(bonusIssue).look,neonBook.looks[4])
const damaged=closet.read({looks:[null],seen:[1,1,6,0,'2'],photos:[null,{},layout(4)]})
assert.deepEqual(damaged.seen,[1])
assert(!damaged.photos.length)
const fullBook=closet.read(neonBook)
fullBook.photos=Array(closet.limit).fill(fullBook.photos[0])
assert(!closet.act(layout(0),fullBook,'save'))
assert.equal(fullBook.photos.length,closet.limit)
const pendingRemoval={mode:'album',index:1}
const keptPhoto=fullBook.photos[1]
assert(!closet.act(pendingRemoval,fullBook,'remove') && pendingRemoval.confirm)
assert(!closet.act(pendingRemoval,fullBook,'page:1') && !pendingRemoval.confirm)
assert.equal(fullBook.photos[1],keptPhoto)
assert.equal(fullBook.photos.length,closet.limit)
assert(!closet.act({mode:'album',index:0},fullBook,'remove'))
assert(closet.act({mode:'album',index:0,confirm:true},fullBook,'remove'))
assert.equal(fullBook.photos.length,closet.limit-1)
assert(fullBook.looks[4] && closet.cleared(fullBook))
assert.deepEqual(collection(ids.slice(0,7)),ids.slice(0,7))
// 红鸾接替原片目，保留旧胶片。每项只检查一次独立的规则转换。
assert.deepEqual(collection(['yunxi','yunxi']),['hongluan'])
assert.deepEqual(collection(['hongluan','yunxi']),['hongluan'])
const peach=require('../src/core/hongluan.js')
const cakeStep=(fields,key)=>transition('hongluan',fields,key)
assert.equal(peach.steps.length,6)
assert.equal(peach.steamTime,7)
assert.equal(cakeStep({picked:[1]},'pick1').picked.length,1)
assert.equal(cakeStep({picked:[1,2]},'pick0').step,1)
assert.equal(cakeStep({step:1,soaking:true},'drain').step,1)
assert.equal(cakeStep({step:1},'wash').washes,0)
for(const [washes,score] of [[6,5],[7,15],[9,15],[10,5]]){
  const wash={step:1,washes,soaking:true}
  assert.equal(peach.points(wash),score)
  const drained=cakeStep(wash,'drain')
  assert.equal(drained.score,score)
  assert.equal(drained.step,2)
}
assert.equal(peach.points({step:1,washes:0}),0)
assert.equal(cakeStep({step:2,added:[1,2,3]},'stir').mixes.length,0)
assert.equal(cakeStep({step:2,added:[1]},'add1').added.length,1)
for(const [sweep,score] of [[38,2],[39,5],[61,5],[62,2],[150,5]]){
  assert.equal(peach.points({step:2,sweep,added:[0,1,2,3]}),score)
  const batch=cakeStep({step:2,sweep,added:[0,1,2,3],mixes:[0,0,0,0]},'stir')
  assert.equal(batch.step,3)
  assert.equal(batch.score,score)
}
const soft=cakeStep({step:2,score:23,sweep:0,added:[0,1,2,3],mixes:[-1,-1,-1,-1]},'stir')
assert.deepEqual(soft.mixes,[-1,-1,-1,-1,-1])
assert.equal(soft.step,3,'五次全在绿区外也能塑形')
assert.equal(soft.score,25)
assert.equal(cakeStep({step:3,shaped:[0,1]},'shape1').score,0)
assert.equal(cakeStep({step:3,shaped:[0,1]},'shape3').score,2)
assert.equal(cakeStep({step:3,shaped:[0,1,2,3]},'shape4').step,4)
for(const heat of [41,42,70,71]){
  const oven=Object.assign(fresh('hongluan'),{step:4,heat,held:peach.steamTime-.05,fire:2,score:75})
  peach.tick(oven,.1)
  assert.equal(oven.step,heat===42||heat===70?5:4)
  if(oven.step===4)assert.equal(oven.held,0)
  else assert.equal(oven.score,100)
}
const burned=Object.assign(fresh('hongluan'),{step:4,heat:99,hot:2.95,fire:1,score:71})
peach.tick(burned,.1)
assert(burned.burnt && !burned.done)
assert.equal(cakeStep(burned,'boost').fire,0)
const renewed=cakeStep(burned,'retrySteam')
assert(!renewed.burnt && renewed.score===71 && renewed.held===0)
assert(!cakeStep({step:5},'serve').done)
assert(cakeStep({step:5,plate:true},'serve').done)
assert.equal(ids[2],'lantern')
assert.deepEqual(collection(['cover','cloud','escape','duel','bag']),['cover','cloud','duel','escape'])
assert.equal(camera(19),0)
assert.equal(camera(416),341,'越过旧终点后镜头继续跟随')
assert.equal(camera(platforms[platforms.length-1][1]-6),platforms[platforms.length-1][1]-192)
// 编辑部替换旧的日期锁。直接设置单个阶段的边界，不运行页面。
const editor=require('../src/core/editor.js')
{
  const {editorGesture}=require('../src/view/editor.js')
  const view=measure(390,844,false)
  const start={x:100,y:200,view}
  assert.equal(editorGesture(start,102,201,view),'tap')
  assert.equal(editorGesture(start,100,90,view),'drag','未收到中间移动坐标时也能按落点拖放')
  assert.equal(editorGesture({...start,tag:true},100,200,view),'drag','拖回原位不算再次点选')
  for(const rotated of [measure(844,390,false),measure(390,844,true)]){
    assert.equal(editorGesture(start,100,90,rotated),'cancel','转屏后不按新布局投放')
  }
}
const at=(step,fields,key)=>transition('cover',Object.assign({step,desk:step===0||step===4},fields),key)
const material=editor.finds.map(row=>row[0])
assert.equal(new Set(material).size,5)
assert.equal(at(0,{found:material.slice(1)},'next').step,0)
assert.equal(at(0,{found:material.slice()},material[1]).found.length,5)
assert.equal(at(0,{found:material},'next').step,1)
assert.equal(at(0,{},'hint').hint,material[0])
assert.equal(editor.fresh().reaction,'')
const drawer=at(0,{},'drawer')
assert.equal(drawer.reaction,'drawer')
assert.deepEqual(drawer.found,['drawer'])
assert.deepEqual(at(0,{found:['drawer']},'drawer').found,['drawer'])
assert.equal(at(1,{choice:0},'drop:1').sorted.length,0)
assert.equal(at(1,{choice:0},'drop:0').sorted.length,1)
assert.equal(at(1,{sorted:[0]},'move:0:0').sorted.length,1)
assert.equal(at(1,{sorted:[0,1]},'next').step,1)
assert.equal(at(1,{sorted:[0,1,2,3,4,5]},'next').step,2)
assert.equal(at(2,{choice:0},'drop:1').tested.length,0)
assert.equal(at(2,{tested:[0,1]},'next').step,2)
assert.equal(at(2,{tested:[0,1,2]},'next').step,3)
for(const [i,row] of editor.tidy.entries()) assert.deepEqual(at(1,{},'move:'+i+':'+row[1]).sorted,[i])
for(const [i,n] of editor.shades.entries()) assert.deepEqual(at(2,{},'move:'+i+':'+n).tested,[i])
assert.equal(at(2,{desk:true,tested:[0,1,2]},'next').step,2)
assert.deepEqual(at(2,{tested:[1]},'desk').tested,[1])
assert.deepEqual(at(3,{design:[2,1,1]},'style:0').design,[0,1,1])
assert.deepEqual(at(3,{design:[1,1,1]},'next').design,[1,1,1])
assert(at(3,{},'next').desk)
assert(!at(3,{},'next').done)
assert(!at(4,{cake:true},'keep').kept)
assert(at(4,{cake:true,fun:['name']},'keep').kept)
assert.deepEqual(at(0,{cake:true},'tin').snacks,[])
assert.deepEqual(at(0,{cake:true},'eat').snacks,['tin'])
assert.deepEqual(at(0,{},'eat').snacks,[])
assert.equal(at(4,{kept:true},'tin').snacks.length,0)
assert.equal(at(0,{snacks:['keys']},'keys').snacks.length,1)
const snacks=editor.snacks.map(row=>row[0])
for (const [i,given] of [{},{rests:3},{rests:4,snacks},{kept:true,rests:5}].entries()) {
  const end=at(4,given,'next')
  assert(end.done && end.ending===i)
  assert.equal(collection([end.id,'cover']).length,1)
}
assert.equal(fresh('escape').phase,'brief')
assert.deepEqual(collection(['escape','escape']),['escape'])
// 幕布关按独立状态断言规则，不创建页面，不驱动试玩。
const play=require('../src/core/curtain.js')
const {curtainRecordState,curtainLeavePrompt}=require('../src/view/curtain.js')
for(const phase of ['walk','gate','dance','bow']){
  const run=Object.assign(fresh('curtain'),{phase,taken:[0],clock:1.2,step:2})
  const before=JSON.stringify(run)
  for(const [action,label] of [['exit','退出本关'],['menu','返回选片'],['restart','重新开始']]){
    const prompt=curtainLeavePrompt(run,action)
    assert.equal(prompt.label,label)
    assert.match(prompt.warning,/1 件道具.*进度将丢失.*保留/)
  }
  assert.equal(JSON.stringify(run),before,'离开提示不能修改票根和谢幕拍点')
  assert.equal(curtainLeavePrompt({...run,free:true},'exit'),null)
}
for(const s of [null,fresh('curtain'),play.visit(),{phase:'end',done:true}])
  assert.equal(curtainLeavePrompt(s,'exit'),null)
const quietRecord=curtainRecordState(false,0,true)
assert.equal(quietRecord.label,'音乐 0%')
assert(quietRecord.disabled && !quietRecord.playing && quietRecord.hint.includes('设置'))
const mutedRecord=curtainRecordState(true,0,false)
assert(mutedRecord.disabled && mutedRecord.hint.includes('打开声音'))
assert.deepEqual(curtainRecordState(false,.7,false),{label:'放唱片',hint:'',disabled:false,playing:false})
assert.deepEqual(curtainRecordState(false,.7,true),{label:'停唱片',hint:'',disabled:false,playing:true})
assert.equal(play.letter.split('\n\n').length,3)
assert(play.letter.startsWith('第一次剪了那么短的头发'))
assert(play.letter.endsWith('那就继续加油努力[心][干杯]#电视剧局中人#'))
const stageAt=(given,key)=>transition('curtain',Object.assign({phase:'walk'},given),key)
function stageTime(fields,dt=.02,dir=0){
  const s=Object.assign(fresh('curtain'),{phase:'walk'},fields)
  play.tick(s,dt,dir)
  return s
}
const allProps=play.props.map((_,i)=>i)
const scriptAndTickets=allProps.filter(i=>play.props[i][2]<2)
const tickets=allProps.filter(i=>play.props[i][2]===0)
const almost=tickets.slice(1)
assert.equal(play.count(stageAt({phase:'gate',taken:almost},'find'),0),5)
assert.equal(play.count(stageAt({phase:'end',done:true,taken:tickets},'dance'),0),6)
assert.equal(play.count(fresh('curtain'),0),0)
assert(!play.complete({taken:tickets}))
assert.deepEqual(play.items.map((_,k)=>play.count({taken:allProps},k)),[6,3,1,1,1])
assert.equal(play.rooms.length,5)
assert.equal(play.camera({x:play.gate}),576)
assert(!collection(['cover','cloud','lantern','escape','duel','bag']).includes('curtain'))
assert.deepEqual(collection(['curtain','curtain']),['curtain'])
for(const [i,[x,y]] of play.props.entries()){
  assert(x>12 && x<play.gate && y>=45 && y<=play.ground)
  const touch={x,y:Math.min(play.ground,y+13),grace:1}
  assert.deepEqual(stageTime(touch).taken,[i])
  assert.deepEqual(stageTime({...touch,taken:[i]}).taken,[i])
}
assert(stageTime({vy:-120,y:85,held:true}).y<stageTime({vy:-120,y:85}).y)
assert.equal(stageAt({x:22},'hide:154').hidden,0)
assert.equal(stageAt({x:149},'hide:154').hidden,154)
const caught=stageTime({x:466,taken:[1,2]})
assert.equal(caught.hidden,404)
assert.deepEqual(caught.taken,[1,2])
assert(!caught.done && stageAt(caught,'hide').grace>0)
assert(stageTime({x:470,hidden:470,stay:1.59}).cat)
assert(stageTime({x:668}).bump>0)
assert(!stageTime({x:668,y:60}).bump)
assert.equal(stageTime({x:663,t:2},.05,1).x,663)
assert(stageTime({x:663,t:2,y:60},.05,1).x>663)
assert(stageTime({x:273}).spin>0)
assert(stageAt({x:21,mirror:2},'mirror').poster)
assert(stageAt({x:85,taken:[1]},'lip').makeup>0)
assert.equal(stageTime({x:751},.05,1).phase,'gate')
assert.equal(stageAt({phase:'gate'},'find').x,play.props[0][0]-25)
assert.equal(stageAt({phase:'gate'},'dance').phase,'dance')
const lastBeat={phase:'dance',step:3,clock:1.3,streak:3,taken:scriptAndTickets}
assert(!stageAt(lastBeat,'pose:2').streak)
assert.equal(stageAt(lastBeat,'pose:2').step,3)
assert.equal(stageAt({...lastBeat,clock:.2},'pose:3').step,3)
assert.equal(stageTime({...lastBeat,clock:1.99}).streak,0)
assert.equal(stageTime({...lastBeat,clock:1.99,hit:true}).streak,3)
assert(!stageAt({...lastBeat,taken:[]},'pose:3').perfect)
assert(!stageAt({...lastBeat,streak:2},'pose:3').perfect)
assert(stageAt(lastBeat,'pose:3').perfect)
assert(!stageAt(lastBeat,'pose:3').secret)
assert(stageAt({...lastBeat,taken:allProps},'pose:3').secret)
assert(stageTime({phase:'bow',poseTime:.01}).done)
assert.equal(stageTime({phase:'bow',free:true,poseTime:.01}).phase,'closet')
assert.deepEqual(stageAt(play.visit(),'place:3').slots,[3,1,2,0])
assert.deepEqual(stageAt(play.visit(),'style:2').style,[0,0,1])
assert.equal(stageAt(play.visit(),'day').day,0)
assert.equal(stageAt(play.visit(),'lights').lit,false)
// 萧府只测规则状态，不加载页面。旧档中霍染的 escape 不会误解锁新第三幕。
const lamps=require('../src/core/lantern.js')
// 五景的名牌和物件共用一个触点。静态核对不同屏宽下的横向间距与纵向覆盖。
{
  const {lanternSpots,lanternSlots,riddleColumns,arrayColumns}=require('../src/view/lantern-art.js')
  const {lanternTarget}=require('../src/view/lantern.js')
  assert.equal(lanternSpots.length,lamps.places.length)
  for(const [area,points] of lanternSpots.entries()){
    assert.equal(points.length,lamps.places[area].objects.length)
    points.forEach(([x,y],i)=>{
      const {top,height}=lanternTarget(area,i,y)
      assert(top>=20 && top<y && top+height>=y && top+height<=96)
      for(const width of [320,390,480,844,1344]){
        const center=x*width/192,button=Math.max(44,width*.16)
        assert(center>=button/2 && center<=width-button/2)
        if(i)assert(center-points[i-1][0]*width/192>=button)
      }
    })
  }
  assert.equal(riddleColumns.length,lamps.riddles.length)
  assert.equal(arrayColumns.length,lamps.symbols.length)
  assert.equal(lanternSlots.length,lamps.freeVisit([1]).decor.length)
  for(const columns of [lanternSlots,riddleColumns,arrayColumns])
    assert(columns.every((x,i)=>x>0 && x<192 && (!i || x>columns[i-1])))
}
const manor=(given,key)=>transition('lantern',Object.assign({mode:'explore'},given),key)
assert.equal(lamps.places.length,5)
assert.equal(fresh('lantern').mode,'intro')
for(const [area,p] of lamps.places.entries()){
  assert.equal(p.objects.length,p.clues.length)
  const hint=manor({area},'hint')
  assert.equal(hint.hintTarget,p.page)
  assert(hint.tip.includes(p.objects[p.page]))
  assert.deepEqual(hint.pages,[])
  assert.equal(manor(manor(hint,'book'),'back').hintTarget,p.page)
  assert.equal(manor(hint,'go:'+((area+1)%5)).hintTarget,-1)
  assert.equal(manor(hint,'inspect:'+p.page).hintTarget,-1)
  assert.deepEqual(manor({area},'inspect:'+p.page).pages,[area])
  assert.deepEqual(manor({area,pages:[area]},'inspect:'+p.page).pages,[area])
  assert.deepEqual(manor({area},'inspect:'+((p.page+1)%p.objects.length)).pages,[])
}
assert.equal(manor({},'make').mode,'explore')
assert.equal(manor({pages:[0]},'make').mode,'make')
for(let stage=0;stage<5;stage++){
  assert.equal(manor({mode:'make',stage},'step:'+stage).stage,stage+1)
  assert.equal(manor({mode:'make',stage},'step:'+((stage+1)%5)).stage,stage)
}
assert.equal(manor({area:1,pages:[1],stage:4},'guess').mode,'explore')
assert.equal(manor({area:1,pages:[1],stage:5},'guess').mode,'guess')
for(let riddle=0;riddle<3;riddle++){
  assert.deepEqual(manor({mode:'guess',riddle},'answer:'+riddle).solved,[riddle])
  assert.deepEqual(manor({mode:'guess',riddle},'answer:'+((riddle+1)%3)).solved,[])
}
const ready={area:2,pages:[0,1,2,3],stage:5,solved:[0,1,2],placed:[]}
assert.equal(manor(ready,'array').mode,'array')
assert.equal(manor(Object.assign({},ready,{pages:[0,1,2]}),'array').mode,'explore')
assert.deepEqual(lamps.symbols,['月','水','花','风','星'])
assert.deepEqual(manor({mode:'array',placed:[0]},'symbol:2').placed,[0])
assert.equal(manor({mode:'array',placed:[0,1,2,3]},'symbol:4').mode,'explore')
const litManor=Object.assign({},ready,{placed:[0,1,2,3,4]})
assert(!manor(ready,'light').done)
assert.deepEqual(lamps.route.map(i=>lamps.places[i].name),['制灯坊','灯楼','藏书阁','庭院灯会','河边放灯处'])
assert.equal(lamps.destination(lamps.fresh()),0)
assert.equal(lamps.destination({...ready,solved:[]}),1)
assert.equal(lamps.destination({...ready,pages:[0,1]}),3)
assert.equal(lamps.destination(ready),2)
assert.equal(lamps.destination(litManor),4)
assert(!manor(litManor,'light').done)
assert(!manor({...ready,mode:'array',placed:[0,1,2,3]},'symbol:4').done)
assert(!manor(litManor,'pass').done)
assert(!manor({area:3},'inspect:1').note)
assert(!manor({...litManor,area:3},'inspect:1').note)
const extra=lamps.epilogue()
assert.equal(lamps.places[extra.area].objects[manor(extra,'hint').hintTarget],'卷轴')
assert(!manor(extra,'pass').done)
assert(manor(extra,'inspect:1').note)
const bonus=manor({...extra,note:true},'pass')
assert.equal(bonus.ending,2)
assert.deepEqual(lamps.memories(bonus),[2])
const shore=Object.assign({},litManor,{area:4})
assert.equal(manor(shore,'wish').mode,'explore')
assert(!manor({...shore,mode:'wish'},'release').done)
const writing=manor({...shore,pages:[0,1,2,3,4]},'wish')
assert.equal(writing.mode,'wish')
assert.equal(writing.draft,'王一菲出道十周年快乐')
for(const draft of [...lamps.wishes,'  心愿: <平安> 🏮  ','🏮'.repeat(32)]){
  const wish=manor({...writing,draft},'release')
  assert.equal(wish.ending,1)
  assert.equal(wish.wish,draft.trim())
  assert.deepEqual(lamps.memories(wish),[0,1])
  assert.deepEqual(lamps.memories({...wish,review:true}),[])
}
for(const draft of ['',null,'  ','\t\u200b','月'.repeat(33)]){
  const invalid=manor({...writing,draft},'release')
  assert(!invalid.done)
  assert.equal(invalid.flow,0)
  assert.equal(invalid.mode,'wish')
}
const {lanternDismiss}=require('../src/view/lantern.js')
assert.deepEqual(lanternDismiss('book'),{key:'back',label:'合上线索册'})
for(const mode of ['intro','explore','end'])assert.equal(lanternDismiss(mode),null)
for(const mode of ['array','guess','make','wish','explore']){
  const book=manor({...writing,mode,draft:'尚未写完',tip:'原提示'},'book')
  assert.equal(book.mode,'book')
  const back=manor(book,lanternDismiss(book.mode).key)
  assert.equal(back.mode,mode)
  assert.equal(back.tip,'原提示')
  assert.equal(back.draft,'尚未写完')
  if(mode!=='explore'){
    const scene=manor(back,lanternDismiss(back.mode).key)
    assert.equal(scene.mode,'explore')
    assert.equal(scene.draft,'尚未写完')
    assert.equal(scene.area,writing.area)
  }
}
const halfArray=manor({...ready,mode:'array',placed:[0,1]},'book')
const resumed=manor(manor(halfArray,'page:3'),lanternDismiss('book').key)
assert.equal(resumed.mode,'array')
assert.deepEqual(resumed.placed,[0,1])
assert.deepEqual(resumed.pages,ready.pages)
assert.deepEqual(resumed.solved,ready.solved)
assert.equal(resumed.stage,5)
assert.deepEqual(lamps.collection([1,1,7,0,'2']),[0,1])
assert.deepEqual(lamps.collection(null),[])
const visit=lamps.freeVisit([1])
assert.equal(visit.skin,2)
assert(!manor(visit,'light').done)
assert.equal(manor(visit,'day').day,0)
assert.equal(manor(visit,'slot:4').walker,4)
assert.equal(manor(Object.assign({},visit,{tool:2}),'slot:0').decor[0],2)
const drift=manor({...visit,area:4,mode:'wish',draft:'万家灯火'},'release')
assert(!drift.done)
assert.equal(drift.flow,1)
assert.equal(drift.wish,'万家灯火')
assert.deepEqual(lamps.memories(drift),[])
for(const scenic of [drift,manor({...visit,tool:2},'slot:0')]){
  const back=lanternDismiss(scenic.mode,true)
  assert.deepEqual(back,lanternDismiss('scenery'))
  const resumed=manor({...scenic,scenery:true},back.key)
  assert(!resumed.scenery && resumed.free && !resumed.done)
  assert.equal(resumed.area,scenic.area)
  assert.equal(resumed.wish,scenic.wish)
  assert.deepEqual(resumed.decor,scenic.decor)
}
// 霍染保留旧片目 ID。只检查独立规则快照，不加载游戏。
{
  const huo=require('../src/core/huo.js')
  assert.deepEqual(huo.chapters.map(c=>c.goal),[6,8,5])
  for(const [chapter,scene] of huo.chapters.entries()){
    const step=chapter===2?1:2
    for(let hits=0;hits<scene.goal;hits+=step){
      const targets=huo.targetsFor(chapter,hits)
      assert.equal(targets.filter(t=>!t.fake).length,step)
      assert.equal(new Set(targets.map(t=>t.x+','+t.y)).size,targets.length)
      for(const t of targets){
        const span=[18,9,0][chapter]
        assert(t.x-span>=10 && t.x+span<=182 && t.y>=10 && t.y<=98,'整段移动范围均可对准')
        if(chapter===2)assert(huo.windows.some(([x,y])=>t.x===x && t.y===y))
      }
    }
  }
  const range=transition('escape',{},'start')
  assert.equal(range.targets.length,2)
  const p=range.targets[0]
  assert.equal(huo.targetAt(range,p.x+10,p.y),p)
  assert.equal(huo.targetAt(range,p.x+11,p.y),undefined)
  const scope={...range,scope:true,aim:{x:p.x,y:p.y}}
  assert.deepEqual(huo.project(scope,100,50),{x:p.x+2,y:p.y-2})
  assert.equal(huo.project(scope,0,0),null)
  const held=transition('escape',{...range,aim:p},'scope')
  huo.tick(held,.1);huo.tick(held,.1)
  assert(held.scope && !held.shots)
  assert.equal(transition('escape',held,'release').shots,0,'拖动松手不再击发')
  assert.equal(transition('escape',{...range,aim:p},'fire').shots,0,'广角找目标时不击发')
  for(const key of ['cancel','pause','scope']){
    const stopped=transition('escape',held,key)
    assert(!stopped.scope && !stopped.holdTime && !stopped.shots)
    assert.equal(transition('escape',stopped,'fire').shots,0)
  }
  const spent=transition('escape',held,'fire')
  assert(spent.bolt && spent.shots===1 && spent.hits===1 && !spent.scope)
  assert.equal(transition('escape',{...spent,cool:0},'fire').shots,1)
  const ready=transition('escape',spent,'reload')
  assert(!ready.bolt && ready.eject>0 && ready.ammo===4)
  const raised=transition('escape',ready,'scope')
  assert(!raised.scope && raised.cool>0)
  assert.equal(transition('escape',raised,'fire').shots,1)
  assert(!transition('escape',{...held,easy:true},'fire').bolt)
  const hit=transition('escape',{...scope,ammo:1,stones:2},'fire')
  assert.equal(hit.hits,1)
  assert.equal(hit.stones,3)
  assert(hit.reload>0 && hit.ammo===0)
  const slow=transition('escape',hit,'focus')
  huo.tick(slow,.1)
  assert(slow.time<.1 && slow.stones===0)
  const frozen=transition('escape',hit,'pause')
  huo.tick(frozen,.1)
  assert.equal(frozen.time,0)
  const dock=transition('escape',{phase:'clear',chapter:0},'next')
  assert.equal(dock.chapter,1)
  assert(dock.covered && !transition('escape',dock,'fire').shots)
  const exposed=transition('escape',dock,'peek')
  assert(!exposed.covered)
  const peek=transition('escape',dock,'scope')
  assert(peek.scope && !peek.covered)
  const hidden=transition('escape',{...peek,ammo:2},'hide')
  assert(hidden.covered && !hidden.scope && hidden.reload>0)
  assert(transition('escape',peek,'cancel').covered)
  assert(transition('escape',exposed,'pause').covered)
  const saved=transition('escape',{...peek,age:4.79,aim:dock.targets[0]},'fire')
  assert(saved.covered && !saved.scope)
  huo.tick(saved,.05)
  assert.equal(saved.hp,3)
  assert.equal(saved.targets.length,1)
  assert.equal(saved.age,.05)
  for(const protectedBy of ['easy','covered','none']){
    const s={...exposed,age:4.79,hp:1,[protectedBy]:true}
    huo.tick(s,.05)
    assert.equal(s.phase,protectedBy==='none'?'lost':'play')
    if(s.phase==='lost')assert.equal(transition('escape',s,'retry').chapter,1)
  }
  const tower=transition('escape',{phase:'clear',chapter:1},'next')
  const breathing=transition('escape',tower,'scope')
  for(let i=0;i<4;i++)huo.tick(breathing,.08)
  huo.aim(breathing,tower.targets[0].x,tower.targets[0].y)
  assert(huo.sight(breathing).y!==breathing.aim.y)
  assert.deepEqual(huo.project(breathing,96,54),huo.sight(breathing))
  assert.deepEqual(huo.sight({...breathing,still:true}),breathing.aim)
  const steady={...breathing}
  for(let i=0;i<5;i++)huo.tick(steady,.09)
  assert.deepEqual(huo.sight(steady),steady.aim)
  const covered=transition('escape',steady,'cover')
  assert(covered.covered && !covered.scope && !covered.holdTime)
  assert(!transition('escape',covered,'scope').scope)
  const bonus=transition('escape',steady,'fire')
  assert(bonus.result.perfect && bonus.score===200 && bonus.hits===1)
  const falseHit=transition('escape',{...tower,scope:true,aim:tower.targets[1]},'fire')
  assert(!falseHit.done && falseHit.hits===0 && falseHit.ammo===4)
  const end=transition('escape',{...tower,scope:true,hits:4,shots:4,aim:tower.targets[0]},'fire')
  assert(end.done && end.records.length===1)
  assert.equal(huo.totals(end.records).rank,'S')
  // 对照三幕快照核对可见按键，不创建界面或派发事件。
  const {huoControls,huoAimPoint,huoFieldPoint,huoStickVector,huoStickStep}=require('../src/view/huo.js')
  const viewport=require('../src/view/viewport.js')
  const panel=s=>huoControls(s,huo.steady(s))
  assert.equal(panel(range).scope,'瞄准')
  assert(panel(range).blocked && !panel(range).lockScope)
  assert.equal(panel(scope).scope,'收镜')
  assert(!panel(scope).blocked)
  assert.equal(panel(spent).fire,'拉栓')
  assert.equal(panel(hit).fire,'换弹中')
  assert(panel(hit).blocked)
  assert.equal(panel(dock).side,'探身')
  assert(!panel(dock).lockScope && panel(dock).blocked)
  assert.equal(panel(exposed).side,'躲避')
  assert.equal(panel(tower).side,'掩护')
  assert.equal(panel({...tower,covered:true}).side,'起身')
  assert(panel({...tower,covered:true}).blocked)
  assert(panel(breathing).breathing && !panel(breathing).steady)
  assert(panel(steady).steady && panel(steady).fire==='射击')
  for(const s of [range,dock,tower])assert.equal(panel({...s,easy:true}).side,'')
  const drag={origin:{x:80,y:38},start:{x:165,y:140}}
  const point={x:157,y:146}
  assert.deepEqual(huoAimPoint(drag,point,1),{x:72,y:44})
  assert.deepEqual(huoAimPoint(drag,point,huo.zoom),{x:76,y:41})
  // 仅计算摇杆偏转和位移，静止与死区不改变瞄准点，斜推不叠加两轴速度。
  for(const v of [huoStickVector(0,0,40),huoStickVector(3,-4,40),huoStickVector(5,2,0)]){
    assert.equal(v.power,0)
    assert.deepEqual(huoStickStep(drag.origin,v,.05,1),drag.origin)
  }
  const full=huoStickVector(40,0,40),half=huoStickVector(20,0,40)
  assert(half.power>0 && half.power<.5 && full.power===1)
  assert.deepEqual(huoStickVector(160,0,40),full)
  const diagonal=huoStickVector(-60,80,40)
  const moved=huoStickStep(drag.origin,diagonal,.1,1)
  assert(moved.x<drag.origin.x && moved.y>drag.origin.y)
  assert(Math.abs(Math.hypot(moved.x-drag.origin.x,moved.y-drag.origin.y)-11.2)<1e-9)
  const step=huoStickStep(drag.origin,full,.05,1)
  assert.deepEqual(huoStickStep(drag.origin,full,.1,huo.zoom),step)
  assert(Math.abs(huoStickStep(step,full,.05,1).x-huoStickStep(drag.origin,full,.1,1).x)<1e-9)
  for(const [w,h] of [[320,480],[390,844],[844,390],[1440,810],[480,320],[768,1024]]){
    const v=huo.view(w,h)
    assert(Math.abs(v.cx*h-v.cy*w)<Math.max(w,h))
    assert(v.radius+3<Math.min(v.cx,v.cy))
    for(const s of [range,scope,dock,peek,tower,breathing,steady]){
      assert.deepEqual(huo.project(s,v.cx,v.cy,v),huo.sight(s))
      if(s.scope)assert.equal(huo.project(s,v.cx+v.radius+1,v.cy,v),null)
    }
    // 画面向右、向下各移动对应边长的 1/16。手动横屏时物理坐标顺时针旋转。
    for(const turned of w>h?[false,true]:[false]){
      const rect={left:14,top:27,width:turned?h:w,height:turned?w:h}
      const x=rect.left+rect.width/2,y=rect.top+rect.height/2
      const field=(a,b)=>huoFieldPoint(viewport.point(rect,a,b,turned),rect,turned,v)
      const start=field(x,y)
      assert.deepEqual(start,{x:v.cx,y:v.cy})
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const end=turned?field(x-dy*h/16,y+dx*w/16):field(x+dx*w/16,y+dy*h/16)
        const offset=viewport.delta(turned?-dy*40:dx*40,turned?dx*40:dy*40,turned)
        const stick=huoStickVector(offset.x,offset.y,40)
        for(const s of [range,scope,dock,peek,tower,breathing]){
          const distance=s.scope?2.8:5.6
          assert.deepEqual(huoStickStep(s.aim,stick,.05,s.scope?huo.zoom:1),
            {x:s.aim.x+dx*distance,y:s.aim.y+dy*distance})
          const aim=huoAimPoint({origin:s.aim,start},end,s.scope?huo.zoom:1)
          const divisor=s.scope?16:8
          assert.deepEqual(aim,{x:s.aim.x+dx*v.cx/divisor,y:s.aim.y+dy*v.cy/divisor})
        }
      }
    }
  }
}
// 穗禾与姒婴共用的单轴摇杆。只算画面位移，不创建页面或派发触摸事件。
{
  const {stickAxis}=require('../src/view/stick.js')
  const {delta}=require('../src/view/viewport.js')
  assert.deepEqual(stickAxis(0,50),{offset:0,direction:0})
  assert.equal(stickAxis(8,50).direction,0)
  assert.equal(stickAxis(-9,50).direction,-1)
  assert.deepEqual(stickAxis(94,50),{offset:1,direction:1})
  assert.deepEqual(stickAxis(-94,50),{offset:-1,direction:-1})
  assert.equal(stickAxis(10,0).direction,0)
  for(const turned of [false,true]){
    const vertical=turned?delta(80,0,true):delta(0,-80,false)
    const right=turned?delta(0,25,true):delta(25,0,false)
    assert.equal(stickAxis(vertical.x,50).direction,0)
    assert.deepEqual(stickAxis(right.x,50),{offset:.5,direction:1})
  }
}
// 姒婴实时版只检查独立规则边界。原回合练习继续走原断言。
const fight=require('../src/core/siying.js')
function combat(fields,key,guard=false){
  const s=Object.assign(fight.newRun(),fields)
  if(key)fight.action(s,key)
  else fight.tick(s,0,guard)
  return s
}
assert.equal(combat({x:516}).mode,'clear')
assert.equal(combat({mode:'pause',elapsed:42}).elapsed,42)
assert.equal(combat({x:111,chain:2,chainLife:9},'sword').enemies[0].hp,6)
assert.equal(combat({x:111,chain:2,chainLife:0},'sword').enemies[0].hp,17)
assert.equal(combat({x:111,hp:60,red:6},'sword').hp,64)
assert.equal(combat({energy:100},'field').field,0)
assert.equal(combat({number:1,energy:59},'field').field,0)
assert.equal(combat({number:1,energy:60},'field').energy,0)
assert.equal(combat({field:25,fieldX:116}).enemies[0].hp,21)
assert.equal(combat({field:25,fieldX:116}).enemies[0].wait,36)
assert.equal(combat({field:25,fieldX:23}).enemies[0].wait,35)
const bolt=()=>({shots:[{x:26,y:12,vx:-1,vy:0,life:70}]})
assert.equal(combat(bolt()).hp,88)
assert.equal(combat(bolt(),null,true).hp,100)
const bounced=combat({...bolt(),parry:5})
assert(bounced.shots[0].friendly && bounced.shots[0].vx>0)
assert.equal(combat({x:248,taken:1,drops:[305,454]}).post.x,248)
const revive=combat({mode:'out',taken:3,kills:5,post:{x:248,kills:2,taken:1,drops:[305,454],defeated:[]}},'retry')
assert.deepEqual([revive.x,revive.taken,revive.kills,revive.hp],[248,1,2,100])
assert.deepEqual(revive.drops,[305,454])
assert(revive.enemies.every(e=>e.x>248))
function siege(x){
  const s=combat({mode:'clear'},'next')
  s.x=x
  return s
}
assert.equal(combat(siege(110),'sword').enemies[0].hp,38)
assert.equal(combat(siege(138),'sword').enemies[0].hp,29)
assert.equal(combat(siege(578)).mode,'play')
const challenge=fight.newRun(true)
assert.deepEqual(challenge.enemies.map(e=>e.type),['general'])
function palace(hp){
  const s=combat({...challenge,mode:'clear'},'next')
  fight.boss(s).hp=hp
  return s
}
assert.equal(combat(palace(55),'finish').mode,'play')
assert.equal(combat(palace(54),'finish').mode,'finish')
assert.equal(combat({...palace(1),mode:'finish',burst:1}).mode,'won')
assert.equal(fight.boss(combat({...palace(1),x:130},'sword')).hp,1)
assert.equal(combat({...palace(1),mode:'out',taken:3},'retry').taken,0)
assert.equal(transition('duel',{energy:2},'burst').turn,0)
assert.equal(transition('duel',{turn:1},'umbrella').enemy,3)
assert.equal(transition('duel',{wave:1,turn:1},'evade').energy,1)
assert.equal(transition('duel',{hp:1},'umbrella').hp,0)
assert.equal(transition('duel',{wave:1,hp:0},'retry').wave,1)
assert.equal(transition('duel',{wave:0,enemy:1},'sword').wave,1)
assert(transition('duel',{wave:2,enemy:3,energy:3},'burst').done)
// 只取单步边界状态，验证云桥落点、空中拾羽、风团与不同完成度的结算。
const {cloudOpening,cloudReport}=require('../src/view/cloud.js')
const {feathers,winds,windAt,plumeAt,readFan,bestFan,fanColors,rack,cloudKeepsake,
  jumpSpeed,gravity,speed,stretches,moving,fading,currents,cloudAt,cloudAim,cloudFade,
  fadeDuration,returnDelay,cloudTravel,glideSpeed,gustLift,ferries,ferryReady,highJumps,peacockCloud}=require('../src/core/reels.js')
const cloud=fields=>Object.assign(fresh('cloud'),fields)
const lastCloud=platforms.length-1
assert.equal(platforms.length,28)
assert.deepEqual(stretches.map(v=>v.start),[0,8,18])
assert(rack>platforms[lastCloud][0]+16 && rack<platforms[lastCloud][1]-16)
assert.equal(cloudAim(cloud(),platforms[lastCloud][0]).x,rack)
assert.equal(new Set([...moving,...fading,...winds,...currents]).size,moving.length+fading.length+winds.length+currents.length)
for(const {start} of stretches)assert(!moving.includes(start) && !fading.includes(start))
for(const i of moving){
  const [a,b,y]=cloudAt(i,1)
  const rider=cloud({time:1,x:(a+b)/2,y,ground:i,check:i-1})
  const target=cloudAim(rider,rider.x)
  assert.equal(target.index,i)
  assert.equal(target.x,(platforms[i][0]+platforms[i][1])/2)
  fly(rider,0,.1)
  assert.equal(rider.check,i-1)
  assert.equal(rider.ground,i)
  assert(Math.abs(rider.x-cloudAt(i,rider.time)[0]-(b-a)/2)<1e-6)
}
for(const i of fading){
  const [a,b,y]=platforms[i]
  const faint=cloud({x:(a+b)/2,y,ground:i,check:i-1,taken:[1]})
  fly(faint,0,.02)
  assert(cloudFade(faint,i)>0 && cloudFade(faint,i)<1)
  faint.time=faint.fades[i]+fadeDuration
  fly(faint,0,.01)
  assert.equal(faint.ground,-1)
  assert.equal(cloudAim(faint,faint.x),null)
  faint.y=124
  fly(faint,0,.01)
  assert.equal(faint.ground,i-1)
  assert.deepEqual(faint.taken,[1])
  faint.time+=returnDelay
  assert.equal(cloudFade(faint,i),0)
  assert.equal(cloudAim(faint,(a+b)/2).index,i)
}
const glider=cloud({ground:-1,y:36,vy:80})
fly(glider,0,.02,true)
assert(glider.gliding && glider.vy===glideSpeed)
fly(glider,0,.02,false)
assert(!glider.gliding && glider.vy>glideSpeed)
for(const i of currents){
  const [a,b,y]=platforms[i]
  const lifted=cloud({x:(a+b)/2,y,ground:i,buffer:.13})
  fly(lifted,0,.01,true)
  assert(lifted.vy < -jumpSpeed)
}
{
  // 长按起跳前 0.2 秒的重力为 135。用顶点与下降速度上限核对花径和最后一跳的余量。
  const apex=v=>v*.2-135*.2*.2/2+(v-135*.2)**2/(2*gravity)
  const gold=feathers[1], [x,y]=plumeAt(gold)
  const rise=platforms[gold.cloud][2]-y-34
  assert(currents.includes(gold.cloud) && apex(jumpSpeed)<rise && apex(jumpSpeed+gustLift)>rise+2)
  assert.equal(cloudAim(cloud({ground:gold.cloud}),x).index,gold.cloud+1)
  const launch=platforms[lastCloud-1]
  const airTime=.2+(jumpSpeed+gustLift-135*.2)/gravity
  const descent=apex(jumpSpeed+gustLift)-2-(launch[2]-platforms[lastCloud][2])
  assert(currents.includes(lastCloud-1) && (airTime+descent/glideSpeed)*speed>rack-(launch[1]-6))
  // 按长按起跳、下降限速和离沿宽限核对可达范围，不运行关卡。
  const reach=(rise,v=jumpSpeed)=>{
    const drop=apex(v)-rise
    if(drop<0)return 0
    const cap=glideSpeed**2/(2*gravity)
    const down=drop<cap?Math.sqrt(2*drop/gravity):glideSpeed/gravity+(drop-cap)/glideSpeed
    return speed*(.2+(v-135*.2)/gravity+down)
  }
  const margin=.105*speed+4+2 // 两边各 2 格落脚容差，另留 2 格积分误差。
  assert.deepEqual(highJumps,[21,26])
  for(const i of highJumps){
    const [a,b,y]=platforms[i],[next,,h]=platforms[i+1]
    assert(currents.includes(i))
    assert(y-h>apex(jumpSpeed)+2 && y-h>(jumpSpeed+gustLift)**2/(2*gravity))
    assert(next-(a+b)/2+2<reach(y-h,jumpSpeed+gustLift))
    assert(next-platforms[i-1][1]>reach(platforms[i-1][2]-h)+margin)
    if(platforms[i+2])assert(platforms[i+2][0]-b>reach(y-platforms[i+2][2])+margin)
  }
  assert.deepEqual(ferries,[15,24])
  for(const i of ferries){
    const [a,b,y]=platforms[i],[start,,h]=platforms[i+1]
    const far=(10*Math.PI-i)/1.1,near=far+Math.PI/2.2
    assert(!ferryReady(i,far) && ferryReady(i,near))
    assert(start-cloudAt(i,far)[1]>reach(y-h)+margin,'蓝云尚在中间时，离沿长跳也够不到')
    assert(start-(a+b)/2-40+2<reach(y-h),'亮边后从云中央向右长跳可落地')
    assert(start-platforms[i-1][1]>reach(platforms[i-1][2]-h)+margin)
    assert(platforms[i+2][0]-b>reach(y-platforms[i+2][2])+margin)
    // 点向对岸也立即起跳，不替玩家等待。
    const early=cloud({time:far,x:b-4,y,ground:i,buffer:.13})
    early.aim=cloudAim(early,start+10)
    fly(early,0,.02)
    assert(early.ground<0 && early.vy<0 && !ferryReady(i,early.time))
  }
}
const bird=cloud({x:platforms[peacockCloud][0]-12,y:63,ground:-1,time:20})
fly(bird,0,.02)
assert(bird.peacockAt>=20)
const reveal=bird.peacockAt
fly(bird,0,.05)
assert.equal(bird.peacockAt,reveal)
const ground=cloud({x:79,y:76,vy:60,ground:-1})
fly(ground,0,.05)
assert.equal(ground.y,77)
assert.deepEqual(ground.taken,[1])
assert.equal(ground.check,1)
const plain=cloud({x:120,y:87,ground:2,taken:[1],shield:.5})
fly(plain,0,.02)
assert.equal(plain.check,2)
plain.y=123
fly(plain,0,.01)
assert.equal(plain.ground,2)
assert.equal(plain.y,platforms[2][2])
assert.deepEqual(plain.taken,[1])
assert(plain.shield>0 && !plain.gust)
for(const f of feathers) {
  const [x,y]=plumeAt(f)
  const air=cloud({x,y:y+16,ground:-1,vy:-20})
  fly(air,0,.02)
  assert.deepEqual(air.taken,[f.cloud])
  assert.equal(air.ground,-1)
}
const short=cloud({buffer:.12}), long=cloud({buffer:.12})
fly(short,0,.1,false)
fly(long,0,.1,true)
assert(long.y<short.y && long.vy<short.vy)
assert.equal(short.lift,0)
assert(long.lift>0)
for(const i of winds) {
  const [x]=windAt(i,0)
  const atWind=cloud({x,ground:i,y:platforms[i][2]})
  fly(atWind,0,.1)
  assert(atWind.x<x && atWind.x>x-8 && atWind.shield>1 && atWind.gust>0)
  const clear=cloud({x,ground:-1,y:platforms[i][2]-20})
  fly(clear,0,.1)
  assert.equal(clear.gust,0)
  const guarded=cloud({x,ground:i,y:platforms[i][2],shield:1})
  fly(guarded,0,.1)
  assert.equal(guarded.x,x)
  const waiting=cloud({x,ground:i,y:platforms[i][2],windLock:i})
  fly(waiting,0,.1)
  assert.equal(waiting.x,x)
  const edge=cloud({x:platforms[i][0]+1,ground:i,y:platforms[i][2],gust:.13,windLock:i})
  fly(edge,0,.1)
  assert.equal(edge.ground,i)
}
assert.equal(cloudKeepsake([],['白']),null)
assert.deepEqual(cloudKeepsake(['cloud'],null),[])
assert.deepEqual(cloudKeepsake(['cloud'],['白','粉']),['白','粉'])
assert.equal(cloudOpening(3),1)
for(let i=0;i<3;i++)assert(cloudOpening(i)>=0 && cloudOpening(i)<cloudOpening(i+1))
for(let mask=0;mask<8;mask++) {
  const taken=feathers.filter((f,i)=>mask & (1<<i)).map(f=>f.cloud)
  const gate=cloud({x:rack,y:platforms[lastCloud][2],ground:lastCloud,taken})
  fly(gate,0,.02)
  assert(gate.done)
  assert.equal(gate.tip,'穗羽扇，完成！')
  assert.equal(cloudReport(gate,true).feathers==='三羽齐聚',mask===7)
  assert(cloudReport(gate,true).play)
  assert.equal(cloudReport(gate,true).title,'新收藏 · 角色珍藏')
  assert(!cloudReport({...gate,still:true},true).play)
  assert(!cloudReport({...gate,review:true},false).play)
  assert.equal(cloudReport(gate,false).title,'已收藏 · 角色珍藏')
  assert.equal(fanColors(gate.taken).length,taken.length)
  assert.deepEqual(cloudKeepsake(collection(['cloud','cloud']),fanColors(gate.taken)),fanColors(taken))
}
const before=cloud({x:rack-10,y:platforms[lastCloud][2],ground:lastCloud})
fly(before,0,.02)
assert(!before.done)
assert.deepEqual(feathers.map(f=>f.name),['白','金','白'])
assert.deepEqual(feathers.map(f=>f.cloud),[1,12,23])
assert.deepEqual(feathers.filter(f=>readFan(['粉']).includes(f.key)).map(f=>f.cloud),[23])
assert.deepEqual(readFan(fanColors([1,23])),['白','粉'])
assert.deepEqual(fanColors([23,1,12]),['白','金','粉'])
assert.deepEqual(readFan(['粉','粉','白']),['白','粉'])
assert.equal(readFan(undefined),null)
assert.equal(readFan(['蓝']),null)
assert.deepEqual(bestFan(null,[]),[])
assert.deepEqual(bestFan(['金'],['白','粉']),['白','粉'])
assert.deepEqual(bestFan(['白','金','粉'],['白']),['白','金','粉'])
for (let i=1;i<platforms.length;i++) {
  const [start,,y]=platforms[i], [,end,prev]=platforms[i-1]
  const rise=Math.abs(y-prev)
  const travel=cloudTravel(i)+cloudTravel(i-1)
  assert(start-end-travel>0,'云台不可重叠')
  if(highJumps.includes(i-1))continue // 上方已单独核对借风高度及水平距离。
  assert(rise<jumpSpeed*jumpSpeed/(2*gravity))
  const reach=speed*(jumpSpeed+Math.sqrt(jumpSpeed*jumpSpeed-2*gravity*rise))/gravity
  if(ferries.includes(i)||ferries.includes(i-1)){
    assert(start-end-travel<reach,'长程蓝云靠岸时可双向通行')
  }else assert(start-end+travel<reach,'普通云朵移动到最远时两侧仍可互跳')
}
// 番外不挤占正片编号。只核对规则快照，不启动剧场。
{
  const heart=require('../src/core/heart.js')
  assert.deepEqual(collection(['kiss','date','bag','neon']),['neon'])
  assert.deepEqual(heart.read(),{scenes:0,gifts:[0,0,0,0,0]})
  assert.deepEqual(heart.read({scenes:10,gifts:[-1,3,'5',999,3.5,4]}),
    {scenes:5,gifts:[0,3,0,6,0]})
  const s=Object.assign(heart.scene(0),{time:3.4,near:1,charge:.5})
  heart.tick(s,true,.1)
  assert.equal(s.phase,'warning')
  assert.equal(s.charge,.5)
  s.time=4.5
  heart.tick(s,true,.1)
  assert.equal(s.phase,'visit')
  assert.equal(s.near,0)
  assert.equal(s.charge,.38)
  heart.tick(s,true,.1)
  assert.equal(s.charge,.38)
  const safe=Object.assign(heart.scene(0),{time:4.5,charge:.5})
  heart.tick(safe,false,.1)
  assert.equal(safe.charge,.5)
  const wheel=Object.assign(heart.scene(4),{time:4.5,near:1,charge:.99})
  heart.tick(wheel,true,.1)
  assert.equal(wheel.phase,'quiet')
  assert(wheel.complete)
  assert(!heart.adjacent(4,5))
  assert(!heart.adjacent(0,-1))
  assert(heart.adjacent(19,24))
  const cross=[1,2,0,3,4, 2,4,0,1,3, 3,0,0,0,2, 4,1,2,3,0, 0,3,4,2,1]
  assert.deepEqual(heart.matches(cross).sort((a,b)=>a-b),[2,7,11,12,13])
  const base=[0,1,0,3,4, 1,0,2,4,3, 2,3,4,0,1, 3,4,1,2,0, 4,2,3,1,2]
  const book=heart.read({scenes:3,gifts:[3,0,0,0,0]})
  const options=base.slice()
  options[17]=options[19]=options[23]=4
  assert.deepEqual(heart.matches(options),[])
  for(const theme of [0,4]){
    const pair=heart.hint(options,theme)
    const first=heart.swap(options,...pair,()=>.5).rounds[0]
    assert(first.hit.some(i=>first.board[i]===theme))
  }
  assert(!heart.swap(base,3,4))
  const result=heart.swap(base,1,6,()=>0)
  assert(result.redeal && result.rounds.length>1)
  assert.deepEqual(heart.nextDate(book.gifts),{index:0,points:18,moves:0})
  const chain=heart.dateMove(book,result.rounds)
  assert.deepEqual(chain.level,{index:0,points:36,moves:1})
  assert.deepEqual(chain.gifts,book.gifts)
  assert.equal(book.gifts[0],3)
  assert.equal(chain.scenes,3)
  assert.equal(heart.dateMove(chain,[]),chain)
  assert.deepEqual(heart.read(chain),chain)
  const two=heart.dateMove(chain,result.rounds)
  assert(!heart.cleared(0,two.level))
  assert.equal(two.level.moves,2)
  const old=heart.read({gifts:[0,6,0,6,0]})
  assert.deepEqual(heart.nextDate(old.gifts),{index:0,points:0,moves:0})
  const won=heart.dateMove({...old,level:{index:0,points:35,moves:4}},result.rounds)
  assert.deepEqual(won.gifts,[6,6,0,6,0])
  assert.deepEqual(heart.nextDate(won.gifts),{index:2,points:0,moves:0})
  assert.deepEqual(heart.read(won),won)
  assert.equal(heart.dateMove(won,result.rounds),won)
  assert.equal(heart.nextDate([6,6,6,6,6]),null)
  assert(!heart.read({...old,level:{index:2,points:12,moves:3}}).level)
  for(let index=0;index<5;index++){
    const need=heart.target(index)
    const gifts=heart.dates.map((_,k)=>k<index?heart.goal:0)
    const level={index,moves:need.moves-1,points:need.points-1}
    const next=heart.dateMove({gifts,level},result.rounds)
    assert.equal(next.gifts[index],heart.goal)
    assert.equal(next.gifts.filter(n=>n===heart.goal).length,index+1)
    assert.deepEqual(heart.read(next).level,next.level)
  }
  assert.equal(base[1],1)
  for(const board of [result.board,heart.deal(()=>0),heart.deal(()=>.53),heart.deal(()=>.99)]){
    assert.equal(board.length,25)
    assert.deepEqual(heart.matches(board),[])
    const pair=heart.hint(board)
    assert(pair && heart.swap(board,...pair,()=>.7))
  }
}
// 旧档已攒够的未读故事保留。新积分和步数按关计算，一次连消只能解锁一幕。
{
  const d=require('../src/core/detour.js')
  assert(!ids.includes('detour') && !program.some(p=>p.id==='detour'))
  assert.equal(d.chapters.length,8)
  assert.equal(d.tokens.length,require('../src/core/heart.js').dates.length)
  for(const c of d.chapters){
    assert(d.tokens[c.bonus] && c.title && c.where && c.action && c.before && c.after && c.detail)
  }
  const heart=require('../src/core/heart.js')
  const blank={points:0,moves:0,seen:0}
  assert.deepEqual(d.read({scenes:5,gifts:[6,6,6,6,6]}),blank)
  assert.deepEqual(d.read({points:-5,seen:7}),blank)
  assert.deepEqual(d.read({points:12,seen:8}),{points:0,moves:0,seen:1})
  const saved=d.read({points:27,seen:0})
  assert(d.ready(saved))
  assert.deepEqual(d.read(saved),saved)
  const second=d.finish(saved)
  assert(d.ready(second))
  assert.deepEqual(d.finish(second),{seen:2,moves:0,points:11})
  assert(!d.ready(d.finish(second)))
  assert.deepEqual(d.read({points:96,seen:8}),{points:0,moves:0,seen:8})
  assert.equal(d.finish(blank),blank)
  const normal={board:[2,2,2],hit:[0,1,2]}
  const bonus={board:[0,0,0,0],hit:[0,1,2,3]}
  assert.deepEqual(d.earn(blank,[normal,bonus]),{points:11,seen:0,moves:1})
  const earned=d.earn(blank,[bonus,bonus,bonus,normal])
  assert.deepEqual(earned,{points:27,seen:0,moves:1})
  assert(!d.ready(earned))
  assert.deepEqual(d.read(earned),earned)
  assert.equal(d.finish(earned),earned)
  assert.equal(d.earn(earned,[]),earned)
  const huge=Array(20).fill(bonus)
  for(let seen=0;seen<8;seen++){
    const need=heart.target(seen)
    assert(need.moves>=5 && need.points>=36)
    const twice=d.earn(d.earn({...blank,seen},huge),huge)
    assert(!d.ready(twice))
    assert.equal(twice.moves,2)
    assert.equal(twice.points,need.points)
    assert(!d.ready({seen,moves:need.moves,points:need.points-1}))
    const last=d.earn({seen,moves:need.moves-1,points:need.points-1},huge)
    assert(d.ready(last))
    assert.deepEqual(d.read(last),last)
    assert.equal(d.earn(last,[normal]),last)
    const next=d.finish(last)
    assert.deepEqual(next,{points:0,moves:0,seen:seen+1})
    assert(!d.ready(next))
    assert.deepEqual(d.read(next),next)
  }
}
// 单曲的谱面、时值、判定与存档。只检查纯数据和规则，不驱动页面。
{
  const q=require('../src/core/qin.js')
  const art=require('../src/view/qin-art.js')
  const row=require('../art-source/pixel/characters.json').characters.findIndex(c=>c.name==='琴姬')
  const sheet={}, sprites=[]
  const canvas={getContext:()=>({fillRect(){},drawImage(...args){sprites.push(args)}})}
  const playing=Object.assign(q.fresh(),{lights:[2,0,0,0]})
  art.draw(canvas,sheet,null,0,true)
  art.draw(canvas,sheet,playing,1.5)
  art.draw(canvas,sheet,playing,1.5,true)
  assert.deepEqual(sprites,[
    [sheet,0,row*44,33,44,52,2,66,88],
    [sheet,66,row*44,33,44,-5,41,33,44],
    [sheet,0,row*44,33,44,-5,41,33,44]
  ],'琴台应复用相册原画，演奏时在左岸眨眼，减少动效时保持原画')
  // 在同一拍检查三个音符的底色，取星标和箭头左侧的像素。
  const colors=[]
  const brush={fillRect(x,y,w,h){
    if(y<=84 && y+h>84)[35,71,107].forEach((px,i)=>{
      if(x<=px && x+w>px)colors[i]=this.fillStyle
    })
  }}
  const notes=[{},{hold:.5},{slide:1}].map((n,lane)=>({...n,lane,at:1.5,status:'new'}))
  art.draw({getContext:()=>brush},null,{...playing,notes},1.5,true)
  assert.deepEqual(colors,[art.noteColors.tap,art.noteColors.hold,art.noteColors.slide],'轻点、长按、滑音与图例使用相同的三色')
  assert.equal(new Set(colors).size,3,'三种操作的音符颜色要有区别')
  assert.equal(filmNumber('qin'),'08')
  assert.deepEqual(collection(['qin']),[],'无完奏记录时不能只凭片目 ID 获得琴姬胶片')
  assert.equal(q.read(),null)
  assert.equal(q.read({score:1001}),null)
  assert.deepEqual(q.read({score:713,full:true}),{score:713,full:true})
  assert(q.end>89 && q.end<91 && q.notes.length>75)
  assert(q.backing.length>100 && q.backing.every(n=>n.at<q.end && Number.isFinite(n.pitch)))
  assert(q.notes.some(n=>n.slide) && q.notes.some(n=>n.hold))
  assert(q.notes.some((n,i)=>i && n.at===q.notes[i-1].at))
  for(const [i,n] of q.notes.entries()){
    assert(Number.isFinite(n.pitch) && n.lane>=0 && n.lane<4)
    assert(n.lane+n.slide>=0 && n.lane+n.slide<4 && n.at+n.hold<q.end)
    if(i)assert(q.notes[i-1].at<=n.at)
    const next=q.notes.slice(i+1).find(m=>m.lane===n.lane)
    if(next)assert(next.at>n.at+n.hold+.18)
  }
  const isolated=n=>Object.assign(q.fresh(),{notes:[Object.assign({status:'new'},n)]})
  const first=q.notes[0], on=isolated(first)
  assert.equal(q.press(on,first.lane,first.at-.3,0),null)
  assert.equal(q.press(on,first.lane,first.at,0),first.pitch)
  assert.equal(q.press(on,first.lane,first.at,0),null)
  assert.equal(on.perfect,1)
  const hold=q.notes.find(n=>n.hold), hit=isolated(hold)
  q.press(hit,hold.lane,hold.at+.12,1)
  q.release(hit,0,hold.at+.14)
  q.advance(hit,hold.at+hold.hold)
  assert.equal(hit.good,1)
  const early=isolated(hold)
  q.press(early,hold.lane,hold.at,1)
  q.release(early,1,hold.at+.03)
  assert.equal(early.miss,1)
  assert.equal(early.feedback,'早松')
  assert.equal(early.missedLane,hold.lane)
  const slide=q.notes.find(n=>n.slide), move=isolated(slide)
  const {crossedStrings,qinLatency,qinInputTime,qinClockState,qinInterrupted}=require('../src/view/qin.js')
  // 仅测时钟换算与判定边界，不打开音频设备。
  assert.equal(qinClockState('running',0,300),'waiting')
  assert.equal(qinClockState('running',.06,70),'ready')
  assert.equal(qinClockState('suspended',.1,200),'waiting')
  assert.equal(qinClockState('suspended',0,2500),'retry')
  assert.equal(qinClockState('running',0,2700),'retry')
  assert.equal(qinClockState('closed',0,1),'retry')
  assert.equal(qinLatency(5,undefined,900,.12),.12)
  assert.equal(qinLatency(5,{contextTime:0,performanceTime:0},900,undefined),0)
  assert(Math.abs(qinLatency(5,{contextTime:4.8,performanceTime:850},900,0)-.15)<1e-8)
  assert.equal(qinInputTime(2,1700000000000,940),2)
  assert.equal(qinInputTime(2,0,940),2)
  assert.equal(qinInputTime(2,800,940),2)
  assert.equal(qinInterrupted(1,1.05),false)
  assert.equal(qinInterrupted(1,1.4),true)
  assert.equal(qinInterrupted(2,1),true)
  assert(q.backing.every((n,i)=>!i || n.at>=q.backing[i-1].at),'分批预排要求伴奏按时间排序')
  const queued=isolated(first)
  const delayed=first.at+.21
  q.advance(queued,delayed-.06)
  assert.equal(q.press(queued,first.lane,qinInputTime(delayed,901,950),1),first.pitch)
  assert.equal(queued.miss,0)
  const late=isolated(first)
  assert.equal(q.press(late,first.lane,qinInputTime(delayed,950,950),1),null)
  assert.equal(late.miss,1)
  assert.equal(late.feedback,'漏音')
  const slipped=isolated(slide)
  q.press(slipped,slide.lane,slide.at,1)
  q.release(slipped,1,slide.at+.09)
  assert.equal(slipped.feedback,'未滑到')
  assert.equal(slipped.miss,1)
  assert.deepEqual(crossedStrings(0,3),[1,2,3])
  assert.deepEqual(crossedStrings(3,1),[2,1])
  assert.deepEqual(crossedStrings(1,1),[])
  for(const n of q.notes){
    if(n.slide)assert(Number.isFinite(n.to),'每个滑音都要有可播放的目标音')
    for(const [error,grade] of [[-.18,'good'],[.18,'good'],[-.085,'perfect'],[.085,'perfect']]){
      const test=isolated(n)
      assert.equal(q.press(test,n.lane,n.at+error,0),n.pitch)
      assert.equal(test.notes[0].grade,grade)
    }
  }
  const pair=q.notes.find((n,i)=>i && n.at===q.notes[i-1].at)
  const waiting=isolated(pair)
  assert.equal(q.rewindHeld(waiting,pair.at+.15),pair.at,'恢复时同拍漏按的一弦还有完整判定窗口')
  const close=isolated(first)
  close.notes.push(Object.assign({},close.notes[0],{at:first.at+q.unit}))
  q.press(close,first.lane,first.at+q.unit-.17,1)
  assert.deepEqual(close.notes.map(n=>n.status),['new','good'],'判定窗口重叠时匹配较近的音')
  q.press(move,slide.lane,slide.at,1)
  assert.equal(q.rewindHeld(move,slide.at+.05),slide.at)
  assert.equal(move.notes[0].owner,undefined)
  assert.equal(move.notes[0].grade,undefined)
  assert.equal(move.miss,0)
  q.press(move,slide.lane,slide.at,2)
  assert.equal(q.glide(move,1,slide.lane+slide.slide,slide.at+.2),null)
  assert.equal(q.glide(move,2,slide.lane+slide.slide,slide.at+.2),slide.to)
  assert.equal(move.perfect,1)
  const empty=q.fresh()
  q.advance(empty,q.end)
  assert.equal(empty.miss,q.notes.length)
  assert.equal(q.result(empty).score,0)
  assert.deepEqual(q.result({perfect:q.notes.length,good:0,best:q.notes.length}),
    {score:1000,full:true,title:'天籁之音'})
}
for(const xhs of [false,true]) {
  const files=collect(xhs), html=files.get('index.html').toString()
  assert.match(html, /<div id="screening"[^>]*tabindex="-1"/, '剧场操作区需要可恢复的键盘焦点')
  for(const name of ['src/core/finale.js','src/view/finale-art.js','src/view/finale.js','src/view/finale.css'])
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/theatre.js'))
  assert(files.get('src/view/home.js').toString().includes("'#finale'"))
  const islandMap=files.get('src/view/map.js').toString()
  assert(islandMap.includes("if(position.id==='escape')go(onward(position).next)"),'钟楼先步行去独立舞台')
  assert(!islandMap.includes("theatre.open('finale')"),'钟楼不能直接替舞台开演')
  assert(islandMap.includes('theatre.open(showing)') && islandMap.includes('stops.find(stop=>stop.id===progress.locationFor(id))'),'开演与返回按片目地标定位')
  assert(islandMap.includes('progress.premiere(state,showing,position.id)'))
  assert.equal((files.get('src/view/theatre.js').toString().match(/!progress\.unlocked\(state,id\)/g)||[]).length,2,'直达和剧场入口均需解锁')
  const homeProgress=files.get('src/view/home.js').toString()
  assert(html.includes('id="anniversary-years"') && homeProgress.includes('FinaleRules.anniversary.range'))
  const finaleArt=files.get('src/view/finale-art.js').toString()
  assert(finaleArt.includes('FinaleRules.anniversary.stars') && finaleArt.includes('FinaleRules.anniversary.range'))
  assert(islandMap.includes('FinaleRules.anniversary.stage'))
  assert.match(files.get('src/view/theatre.js').toString(),/edition=item\?'胶片 '\+item\.film:/)
  assert.doesNotMatch(html,/年份通关|年份解锁|历年足迹|年份地标/)
  for(const page of ['theatre','selection','home','map','life','opening','finale']){
    const view=files.get('src/view/'+page+'.js').toString()
    assert.doesNotMatch(view,/\.year\b|\{id,year\b|个年份|地图上的年份|第一年遇见|年的照片/,page+' 关卡入口和提示使用胶片序号')
  }
  assert(homeProgress.includes('progress.restoreOpened(state,saved.opened)') && homeProgress.includes('progress.reset(state)'))
  for(const key of ['reset-check','reset-request','reset-cancel','reset-accept','progress-totals','bill-reward'])assert(html.includes('id="'+key+'"'))
  const leaves=[...html.matchAll(/<button data-leaf="(\w+)".*?<strong id="progress-(\w+)"/g)]
  assert.equal(leaves.length,7)
  assert.deepEqual(new Set(leaves.map(m=>m[1])),new Set(['films','extras','keepsakes','box','schools','scenes']))
  for(const [,tab,metric] of leaves){
    assert(html.includes('data-album="'+tab+'"'))
    assert(homeProgress.includes("tally('"+metric+"',"))
  }
  assert(homeProgress.includes('archive(button.dataset.leaf)'))
  assert(homeProgress.includes("who+' · '+name"))
  assert(files.get('src/view/theatre.js').toString().includes('progress.filmRoll.find'),'终章与其他胶片统一编号')
  assert(html.includes('id="film-viewer"'))
  for(const path of ['src/view/film-cards.js','src/view/film-cards.css'])assert(files.has(path) && html.includes('./'+path))
  assert(files.get('src/view/life.js').toString().includes('theatre.cards.thumbnail'))
  assert(files.get('src/view/theatre.js').toString().includes('finale.show(art.people)'))
  assert(homeProgress.includes('FinaleRules.readPhoto(saved.finalePhoto,IslandAlbum.people.length)'))
  assert(files.get('src/view/life.js').toString().includes("theatre.open('finale','photo')"))
  assert(files.get('src/view/theatre.js').toString().includes("start(id,'photo')"))
  const river=files.get('src/view/finale.js').toString()
  assert.doesNotMatch(river,/上一片|下一片|滑动翻页/,'星河全员同屏')
  assert(river.includes('finaleOrbit(width,height,actors.length)') && river.includes('一键点亮'))
  assert.match(files.get('src/view/huo.css').toString(), /\.huo-play #reel-sound\s*\{\s*display:\s*none/, '霍染作战时仅显示局内静音键')
  for(const name of ['src/core/detour.js','src/view/detour-art.js','src/view/detour.js','src/view/detour.css'])
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/theatre.js'))
  assert(files.get('src/view/theatre.js').toString().includes('detour.show(art.people)'))
  const puzzleCss=files.get('src/view/detour.css').toString()
  assert.match(puzzleCss,/"message\s+message\s+board"\s+max-content\s+"footer\s+footer\s+board"\s+max-content/,'横屏反馈和底栏分别按内容分配行高')
  assert.match(puzzleCss,/\.compact #theatre\.detour-fit #cue\s*\{\s*grid-area:message;/)
  assert.match(puzzleCss,/\.compact #theatre\.detour-fit \.reel-foot\s*\{\s*grid-area:footer;/)
  assert.match(puzzleCss,/#theatre\.detour-fit #reel-desk\s*\{[^}]*max-height:none;[^}]*overflow:visible/,'手账规则随文字增高')
  assert.match(puzzleCss,/#theatre\.detour-fit #cue\s*\{[^}]*min-height:2\.8em;[^}]*line-height:1\.4/,'为两行交换反馈留出空间')
  assert(!files.get('src/view/home.js').toString().includes('#detour'))
  for(const name of ['src/core/qin.js','src/view/qin-art.js','src/view/qin-tone.js','src/view/qin.css','src/view/qin.js'])
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/theatre.js'))
  const tone=files.get('src/view/qin-tone.js').toString().match(/const QinTone='([A-Za-z0-9_=-]+)'/)
  assert(tone && Buffer.from(tone[1],'base64').length===80000)
  // 片头可先解码，首次手势取得时钟后再建缓冲。失败重试与重玩不重复解码。
  let reads=0
  const prepare=require('../src/view/qin.js').createQinSample(()=>{reads++;return tone[1]})
  assert.equal(prepare(),undefined)
  assert.equal(reads,1)
  assert.throws(()=>prepare({createBuffer(){throw Error('busy')}}),/busy/)
  const data=new Float32Array(40000)
  const sample=prepare({createBuffer(channels,length,rate){
    assert.deepEqual([channels,length,rate],[1,data.length,16000])
    return {getChannelData:()=>data}
  }})
  assert.strictEqual(prepare({}),sample)
  assert.equal(reads,1)
  const pcm=Buffer.from(tone[1],'base64')
  assert(data.every((value,i)=>value===pcm.readInt16LE(i*2)/32768))
  assert(files.get('src/view/home.js').toString().includes("'#qin'"))
  for(const path of ['src/core/huo.js','src/view/huo-art.js','src/view/huo.js','src/view/huo.css'])
    assert(files.has(path) && html.indexOf(path)>0 && html.indexOf(path)<html.indexOf('src/view/theatre.js'))
  assert(html.indexOf('src/core/huo.js')<html.indexOf('src/core/reels.js'))
  assert(html.indexOf('src/view/huo-art.js')<html.indexOf('src/view/reel-art.js'))
  const painter=files.get('src/view/reel-art.js').toString()
  for(const name of ['Huo','Lantern','Curtain','Peach','Cloud','Siying'])
    assert(painter.includes('create'+name+'Painter('),'剧场缺少绘制入口 '+name)
  assert(files.get('src/view/home.js').toString().includes("'#huo'"))
  for(const name of ['src/core/heart.js','src/view/heart.js','src/view/heart-art.js','src/view/heart.css'])
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/theatre.js'))
  for(const name of ['src/core/reels.js','src/view/reel-art.js','src/view/theatre.js','src/view/theatre.css']) {
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/home.js'))
  }
  const code=files.get('src/view/theatre.js').toString()
  for(const name of ['src/view/opening.js','src/view/opening.css']){
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/theatre.js'))
  }
  const styles=files.get('src/view/opening.css').toString()
  assert(html.includes('id="closing-credit" role="status"'))
  assert.doesNotMatch(styles,/opening-poster/,'片头不能再用旧海报盖住实际画布')
  const entrance=files.get('src/view/theatre.js').toString()
  assert(entrance.includes('drawEntrance(canvas,') && entrance.includes('drawEntrance(target,createReelPainter('))
  const billSource=files.get('src/view/selection.js').toString()
  assert(billSource.includes('paintPoster(frame,id)'))
  assert.match(html,/id="bill-grid"[^>]* hidden>/,'剧场初始不铺开海报')
  assert.match(html,/id="bill-mode"[^>]*>海报总览</)
  assert.match(billSource,/show:id=>\{setGrid\(false\);show\(id \|\| selected \|\| years\[0\]\)/,'打开和返回选片默认看当前影片详情')
  assert.match(billSource,/setGrid\(grid.hidden\)\s+choose\(selected\)/,'切换总览与详情保留当前片目')
  for(const key of ['map-theatre','arrival-item','bill-mode','bill-grid'])assert(html.includes('id="'+key+'"'),key)
  for(const id of Object.keys(require('../src/view/opening.js').openingFilms)){
    assert(styles.includes('[data-opening="'+id+'"]'),id+' 缺少片头配色')
    assert(styles.includes('[data-reel="'+id+'"]'),id+' 未将片头配色传给游戏和谢幕')
  }
  assert(code.includes('resetReelCanvas(canvas)'),'剧场换片前需要重置画布')
  for(const name of ['src/core/neon.js','src/view/neon.js','src/view/neon-art.js','src/view/neon.css'])
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/theatre.js'))
  assert(html.indexOf('src/core/neon.js')<html.indexOf('src/core/reels.js'))
  assert(files.get('src/view/home.js').toString().includes("'#neon'"))
  for(const clip of ['jazz','shutter','pearls']){
    const sound=files.get((xhs?'critical/':'assets/')+'neon/'+clip+'.wav')
    assert(sound && sound.readUInt32LE(40)===sound.length-44)
  }
  for(const name of ['src/core/siying.js','src/view/siying.js','src/view/siying-art.js','src/view/siying.css'])
    assert(files.has(name) && html.indexOf(name)>0 && html.indexOf(name)<html.indexOf('src/view/theatre.js'))
  assert(html.indexOf('src/view/siying-art.js')<html.indexOf('src/view/reel-art.js'))
  assert(files.get('src/view/home.js').toString().includes("'#siying'"))
  for(const path of ['src/core/curtain.js','src/view/curtain-art.js','src/view/curtain.js','src/view/curtain.css'])
    assert(files.has(path) && html.indexOf(path)>0 && html.indexOf(path)<html.indexOf('src/view/theatre.js'))
  assert(html.indexOf('src/core/curtain.js')<html.indexOf('src/core/reels.js'))
  assert(files.get('src/view/home.js').toString().includes("'#curtain'"))
  for(const path of ['src/view/hongluan-art.js','src/view/hongluan.js','src/core/hongluan.js','src/view/hongluan.css'])
    assert(files.has(path) && html.includes(path))
  const peachView=files.get('src/view/hongluan.js').toString()
  const peachCss=files.get('src/view/hongluan.css').toString()
  const limit=peachCss.match(/max-width:clamp\((\d+)px,\(var\(--usable-height\) - (\d+)px\) \* 16 \/ 9,100%\)/)
  assert(limit,'竖屏食铺按安全区内的高度给量表和底栏留空间')
  for(const [w,h] of [[375,667],[393,852],[375,595],[320,568]]){
    const frame=Math.min(w-16,Math.max(Number(limit[1]),(h-Number(limit[2]))*16/9))
    // 上下栏、边距与行距、食材、步骤、食笺和量表、目标、按钮、两行提示。
    const chrome=96+30+46+26+106+25+56+40
    assert((frame-12)*9/16+12+chrome<=h,'桃花糕有量表时保留完整底栏 '+w+'×'+h)
  }
  assert(peachView.includes('搅拌次数') && !peachView.includes('绿区搅拌'))
  const wardrobe=files.get('src/view/neon.js').toString()
  assert(wardrobe.includes("element('span',note,'neon-reminder',s.tip)") && wardrobe.includes('neon-suggested'))
  const mirrorCss=files.get('src/view/neon.css').toString()
  assert(wardrobe.includes("desk.classList.add('neon-album')") && wardrobe.includes("element('button',note,'result-map'"))
  assert(wardrobe.includes('replaceChild(link,trigger)'),'下载链接替换导出按钮，不新增一行')
  assert.match(mirrorCss,/\.neon-album \.neon-tools,[^{]+\{[^}]*grid-auto-flow:column/,'相册工具横向排列')
  assert.match(mirrorCss,/#commands\.neon-album :is\(button,\.neon-file\)[^{]*\{[^}]*min-height:44px/)
  for(const [w,h] of [[320,568],[568,320],[375,667],[667,375],[852,393]]){
    const wide=w>h
    const inner=wide?Math.min(432,Math.max(304,(w-16)*.49))-4:w-20
    const image=(Math.min(w-16,Math.max(224,(h-465)*16/9))-14)*9/16+30
    const available=wide?h-48-45-8-4:h-96-18-image-4
    const gap=wide?4:5
    // 标题、三排按钮、两行动态反馈。隐藏海报与确认移除均不增加行数。
    assert(24+3*44+2*gap+(wide?8:12)+2*19<=available,'衣橱相册底栏前的空间 '+w+'×'+h)
    assert((inner-12)/3>=6*14+6 && (inner-6)*.6>=8*14+6,'工具排放下查看隐藏海报、下一步排放下确认移除')
    assert(3*54+2*gap<=available,'五个主题和自由搭配分三排')
    if(wide)assert(3*44+8+5+48<=h-12-48-45-8,'四季手账已读目录和继续操作')
  }
  assert.match(mirrorCss,/\.compact\) \[data-reel=neon\] \.neon-grid\.tabs\s*\{ grid-template-columns:repeat\(6,/)
  assert.match(mirrorCss,/\.compact .*\.neon-grid:is\(\.formats,\.titles\)\s*\{\s*grid-template-columns:repeat\(5,/)
  const posterGrid=mirrorCss.match(/\.stacked\.narrow\.short [^{]+\.neon-grid:is\(\.formats,\.titles\)[^{]*\{\s*grid-template-columns:repeat\((\d+),[^;]+; gap:(\d+)px/)
  assert(posterGrid,'短竖屏海报版式和题字共用紧凑网格')
  const columns=Number(posterGrid[1]), gap=Number(posterGrid[2])
  for(const [w,h] of [[320,568],[320,536],[360,640]]){
    const panel=w-16-4
    const cell=(panel-gap*(columns-1))/columns
    const options=[closet.formats,closet.captions]
    assert(options.every(list=>list.length<=columns) && cell>=44)
    assert(options.every(list=>list.every(label=>label.length<=2*Math.floor((cell-8)/14))),'最长名称可按 14px 排两行')
    assert(closet.frames.length*(52+4)<=panel+4,'全部解锁后五种边框仍能同排')
    const mirror=Math.min(w-16,Math.max(224,(h-465)*16/9))
    const available=h-2*48-18-((mirror-14)*9/16+30)-4
    // 标题、三行触点、两行小标题、组间距、外边距和保存说明。
    assert(24+3*44+2*18+4*5+12+25<=available,'小屏暗房底栏上方保留完整边框 '+w+'×'+h)
  }
  for(const [w,h] of [[667,375],[852,393],[758,372]]){
    // 横屏试衣镜右栏。扣除面板内边距后，分类和版式按钮应保留 44px。
    const panel=Math.min(432,Math.max(304,(w-16)*.49))-4
    assert((panel-5*4)/6>=44 && (panel-4*4)/5>=44)
    const available=h-48-45-8-4
    const title=22, outer=8
    assert(title+outer+44*4+4+3*4+44<=available,'分类、两行衣物、动作和提示入口')
    assert(title+outer+44*3+18*2+4*4+20<=available,'版式、题字、边框和保存说明')
  }
  assert(peachView.includes("element('li',steps,") && !peachView.includes('button(steps,'),'桃花糕步骤栏只展示进度')
  assert(!files.has('src/view/yunxi-art.js'))
  assert(html.indexOf('src/view/hongluan-art.js')<html.indexOf('src/view/reel-art.js'))
  assert(html.indexOf('src/core/hongluan.js')<html.indexOf('src/core/reels.js'))
  assert(files.get('src/view/home.js').toString().includes("'#hongluan'"))
  assert(files.get('src/view/home.js').toString().includes("'#yunxi'"))
  for(const clip of ['record','clap','cloth','skirt','final']){
    const sound=files.get((xhs?'critical/':'assets/')+'curtain/'+clip+'.wav')
    assert(sound && sound.readUInt32LE(40)===sound.length-44)
  }
  for(const path of ['src/core/lantern.js','src/view/lantern-art.js','src/view/lantern.js','src/view/lantern.css'])
    assert(files.has(path) && html.indexOf(path)>0 && html.indexOf(path)<html.indexOf('src/view/theatre.js'))
  assert(html.indexOf('src/core/lantern.js')<html.indexOf('src/core/reels.js'))
  assert(files.get('src/view/home.js').toString().includes("'#lantern'"))
  for(const clip of ['night','ding','page','river','final']){
    const sound=files.get((xhs?'critical/':'assets/')+'lantern/'+clip+'.wav')
    assert(sound && sound.readUInt32LE(40)===sound.length-44)
  }
  assert.equal((html.match(/\brotate-view\b/g)||[]).length,3,'首页与地图、档案与设置、剧场各一个方向开关')
  assert(files.has('src/view/viewport.js') && html.indexOf('src/view/viewport.js')<html.indexOf('src/view/theatre.js'))
  const viewportCss=files.get('src/view/viewport.css').toString()
  const viewportJs=files.get('src/view/viewport.js').toString()
  const curtainInput=files.get('src/view/curtain.js').toString()
  for(const id of ['curtain-leave','curtain-continue','curtain-discard'])
    assert(html.includes('id="'+id+'"') && curtainInput.includes("'"+id+"'"))
  for(const action of ['exit','menu','restart'])assert(code.includes("curtain.confirmLeave('"+action+"'"))
  assert(curtainInput.includes("confirmLeave('restart'") && curtainInput.includes("leave.addEventListener('cancel'"))
  const editorCss=files.get('src/view/editor.css').toString()
  assert.match(editorCss,/\.film-gate\s*\{[^}]*grid-area:1\s*\/\s*2;/,'工位独占画面列')
  assert.match(editorCss,/#reel-desk\s*\{[^}]*grid-area:1\s*\/\s*4;/,'笔记本与工位之间隔一列')
  assert.match(editorCss,/\.stacked \.editor-list\s*\{[^}]*repeat\(2,minmax\(0,1fr\)\)/,'竖屏双列清单')
  const selectionCss=files.get('src/view/selection.css').toString()
  assert.match(selectionCss,/#bill-grid\[data-group="years"\] \.program-card\s*\{[^}]*display:grid;grid-template-columns:[^;]* minmax\(0,1fr\)/,'正片海报图文分列')
  assert.match(selectionCss,/#bill-grid\[data-group="years"\] \.program-art\s*\{[^}]*position:relative/,'正片插画限制在自己的列内')
  assert.match(selectionCss,/#bill-grid\[data-group="finale"\]\s*\{[^}]*display:flex/,'终章不占用正片网格')
  assert.match(selectionCss,/#bill-grid\[data-group="finale"\] \.program-art\s*\{[^}]*aspect-ratio:16\/9/)
  assert.match(files.get('src/view/life.css').toString(),/#leaf-nav\s*\{[^}]*minmax\(0,1fr\) max-content/,'页码在纸签滚动区外独占一列')
  const duelCss=files.get('src/view/siying.css').toString()
  const frameFor=require('../src/view/siying-art.js')
  assert(!duelCss.includes('--rail') && duelCss.includes('width:var(--usable-width); height:var(--room)'))
  const buttons=[...duelCss.matchAll(/html:not\(\.stacked\) #theatre #commands\.sy-pad \.sy-(\w+) \{([^}]+)\}/g)]
  assert.equal(buttons.length,5)
  const pads=buttons.map(([,name,style])=>{
    const factor=key=>Number(style.match(new RegExp(key+':calc\\(([.0-9]+) '))?.[1])
    return {name,x:factor('right'),y:factor('bottom'),size:factor('--size') || 1}
  })
  for(const [w,h] of [[568,320],[667,375],[667,303],[852,393],[758,372],[1246,732],[1024,768]]){
    const frame=frameFor(measure(w,h,false))
    assert.deepEqual(frame,frameFor(measure(h,w,true)), '手动横屏取景一致')
    const {key,bar,hud,floor,width,height,margin}=frame
    const scale=h/height,road=floor*scale
    assert(w>=384 && key>=44 && Math.abs(width*scale-w)<scale)
    assert(road-70*scale>=bar,'跳跃时冠顶避开导航')
    assert(road-43*scale>=bar+hud,'地面敌人警示在血条下方')
    assert(road+4<h-(2.17+.18)*key,'摇杆在路面下方')
    for(const a of pads){
      assert(road+4<h-(a.y+a.size)*key,a.name+' 不挡路面和金旗')
      for(const b of pads)if(a!==b){
        assert(a.x+a.size<=b.x || b.x+b.size<=a.x || a.y+a.size<=b.y || b.y+b.size<=a.y,
          a.name+' 与 '+b.name+' 触区独立')
      }
    }
    for(const {length,foes} of [...fight.chapters,{length:192,foes:[['general',145]]}]){
      const at=x=>fight.camera({length,x},width,margin)
      const foe=foes[0][1]-at(25)
      assert(foe>18 && foe<=width-18,'首个敌人完整入镜')
      for(const x of [9,25,length*.9,length-10]){
        const hero=x-at(x)
        assert(hero-12>=width*.30 && hero+12<=width*.70,'跳跃时人物不穿过两侧血条')
      }
      const flag=length-10-at(length*.9)
      assert(flag>=14 && flag<width-3,'九成路程时可见金旗')
    }
  }
  for(const [w,h] of [[320,536],[320,568],[375,667],[393,852]]){
    const {width,margin}=frameFor(measure(w,h,false))
    assert.equal(width,192)
    assert(9-fight.camera({length:528,x:9},width,margin)>16)
    assert(518-fight.camera({length:528,x:518},width,margin)<width-16)
    const book=Math.max(330,Math.min(h-172,390))
    assert(56+book+8+44*2+4+6<=h,'萧情六张页签完整可见')
  }
  const closetCss=files.get('src/view/curtain.css').toString()
  assert.match(closetCss,/\[data-curtain=closet\] #commands\s*\{\s*grid-template-columns:repeat\(4,/)
  const slots=2*2+3+3+2+require('../src/core/curtain.js').furniture.length
  const rows=Math.ceil(slots/4)
  assert(46*2+12+12+rows*44+(rows-1)*5<=320,'横屏探班四排操作及上下栏')
  const finaleLayout=files.get('src/view/finale.js').toString()
  assert.match(finaleLayout,/toggle\('finale-options',.*'write'.*'ticket'.*'photo'/)
  for(const h of [303,320,375,393]){
    assert(48+45+8+44+56+2*44+3*4<=h,'横屏票根填写、保存、重选与跳过')
  }
  assert(viewportJs.includes('.curtain-pad .hide') && curtainInput.includes("pad('hide',"),
    '躲藏和跳跃共用可双指操作的按键路径')
  const huoInput=files.get('src/view/huo.js').toString()
  const command=huoInput.slice(huoInput.indexOf('function command(key)'),huoInput.indexOf('function pause()'))
  assert(command.includes('drag.outside=false') && !/drag\s*=\s*null/.test(command),
    '开镜或射击只取消镜外轻点，保留瞄准手指的拖动')
  for(const id of ['explore','theatre'])
    assert(viewportJs.includes("guardPlayArea(document.getElementById('"+id+"'))"))
  for(const control of ['.cloud-stick','.cloud-jump','.huo-stick','.huo-key','.qin-keys','.heart-board'])
    assert(viewportJs.includes(control),control)
  assert.match(viewportCss,/#screening \*[^{}]*\{[^{}]*-webkit-user-select:none[^{}]*-webkit-touch-callout:none/)
  for(const exception of ['input','textarea','select','.neon-export','.finale-print']){
    assert(viewportJs.includes(exception))
    assert(viewportCss.split('#screening '+exception).pop().split('}')[0].includes('-webkit-touch-callout:default'),exception)
  }
  assert(viewportCss.includes('rotate(90deg)'))
  assert.doesNotMatch(html, /<meta\b[^>]*\b(?:maximum-scale|user-scalable)\s*=/i, '不能全局限制用户缩放')
  assert.match(viewportCss,/\.stage\b[^{}]*\{[^{}]*touch-action:\s*manipulation\b/, '首页保留阅读缩放')
  for(const area of ['.stage.exploring','#screening']){
    assert.match(viewportCss,new RegExp(area.replaceAll('.','\\.')+'\\b[^{}]*\\{[^{}]*touch-action:\\s*pan-x\\s+pan-y\\b'),area+' 防捏合并保留两轴滚动')
  }
  for(const mode of ['cloud-run','curtain-live','siying-run','huo-play']){
    assert.match(viewportCss,new RegExp('\\.'+mode+'\\s+#screening\\b[^{}]*\\{[^{}]*touch-action:\\s*none\\b'),mode+' 双手操作覆盖按键间隙')
  }
  assert(files.has('src/view/cloud-art.js') && html.indexOf('src/view/cloud-art.js')>0)
  for(const path of ['src/view/cloud.css','src/view/cloud.js','src/view/stick.js'])
    assert(files.has(path) && html.includes(path))
  assert(html.indexOf('src/view/stick.js')<html.indexOf('src/view/siying.js'))
  assert(html.indexOf('src/view/cloud.js')<html.indexOf('src/view/theatre.js'))
  for(const path of ['src/view/keepsakes.js','src/view/keepsakes.css'])
    assert(files.has(path) && html.includes(path) && html.indexOf(path)<html.indexOf('src/view/theatre.js'))
  const receipts=files.get('src/view/keepsakes.js').toString()
  assert(receipts.includes("tag.textContent='新收藏'") && receipts.includes("setAttribute('role','status')"))
  for(const [view,section] of [['albums','旅行影集'],['life','菲菲的百宝箱'],['detour','番外手账'],['finale','银幕足迹']]){
    assert(files.get('src/view/'+view+'.js').toString().includes("collectionNotice('"+section+"'"),section)
    assert(html.includes('>'+section+'</button>'),section+' 有对应的纪念册入口')
  }
  assert(receipts.includes('小岛纪念册 › 角色珍藏'))
  assert(/\.collection-notices\s*\{[^}]*pointer-events:none/.test(files.get('src/view/albums.css').toString()))
  assert(html.includes('<template id="result-retry-icon">'))
  for(const name of ['theatre','cloud','qin','neon','detour','heart','finale']){
    const page=files.get('src/view/'+name+'.js').toString()
    assert(page.includes('回到地图') && page.includes('toMap'),name)
    assert(page.includes('result-map'),name+' 返回地图沿用帆船导航')
    assert(page.includes('result-retry'),name+' 重玩沿用回转图标')
    assert(!/addNext|nextReel|['"]下一幕['"]/.test(page),name)
  }
  assert(html.indexOf('src/view/cloud-art.js')<html.indexOf('src/view/reel-art.js'))
  assert(files.get('src/view/home.js').toString().includes("'#cloud'"))
  const office=files.get('src/view/editor-art.js').toString()
  for (const key of material.concat(snacks,Object.keys(editor.breaks))) assert(office.includes("['"+key+"',"),key+' 工位缺少点击区域')
  for (const file of ['src/core/editor.js','src/view/editor.js','src/view/editor.css','src/view/editor-art.js'])
    assert(files.has(file) && html.indexOf(file)>0 && html.indexOf(file)<html.indexOf('src/view/theatre.js'))
  assert(html.indexOf('src/core/editor.js')<html.indexOf('src/core/reels.js'))
  assert(files.get('src/view/home.js').toString().includes("'#editor'"))
  const sprite=files.get((xhs?'critical/':'assets/')+'pixel/characters/motion.png')
  assert.equal(sprite.readUInt32BE(16),21*33)
  assert(sprite.readUInt32BE(20)>=4*44 && sprite.readUInt32BE(20)%44===0)
  assert.match(files.get('src/view/albums.css').toString(),/\.portrait\s*\{[^}]*background-size:2100% auto/)
  assert.match(files.get('src/view/selection.css').toString(),/\.poster-people>span\s*\{[^}]*background-size:2100% 2700%/)
  for (const id of ids) assert(code.includes(id+':['),'选片页缺少 '+id)
  assert(!code.includes("bag:['陆筱杉'"),'已移除的手作关不能再分配地图入口')
  for (const m of code.matchAll(/\$\('([\w-]+)'\)/g)) assert(html.includes('id="'+m[1]+'"'),m[1])
}
console.log('剧场检查通过：正片、恋爱番外、古琴谱面与判定、横竖屏布局与落点换算、胶片兼容、资源与入口。')
