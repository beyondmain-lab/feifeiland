// 相册按取景地组织，只提供绘图参数，不读取玩家的存档、相机或解锁状态。
function islandSceneList(stills,lantern,curtain,neon,huo,heart,detour){
  const pictures=[]
  const add=(group,name,id,index=0)=>pictures.push({group,name,id,index})
  const location=(group,name,image)=>pictures.push({group,name,image})
  const island='海岛漫游'
  location(island,'灯塔海岸 · 白昼','./assets/island/cape-wide0.png')
  location(island,'灯塔海岸 · 暮色','./assets/island/cape-wide1.png')
  location(island,'登岛码头','./assets/island/life-dock.png')
  location(island,'北舞附中','./assets/island/life-dance.png')
  location(island,'北京电影学院','./assets/island/life-academy.png')
  location(island,'海边小铺','./assets/island/life-shop.png')
  location(island,'湖畔栈台','./assets/island/life-lake.png')
  const tea='肥肥茶话会'
  location(tea,'海风下午茶 · 昼','./assets/island/tea-day.png')
  location(tea,'海风下午茶 · 夜','./assets/island/tea-night.png')
  location(tea,'沙发放映夜 · 昼','./assets/island/tea-sofa-day.png')
  location(tea,'沙发放映夜 · 夜','./assets/island/tea-sofa-night.png')
  location(tea,'树影手工房 · 昼','./assets/island/tea-studio-day.png')
  location(tea,'树影手工房 · 夜','./assets/island/tea-studio-night.png')
  add('韩雪','时尚编辑部','cover')
  const skies=['晴空云桥','云上花林','落日扇架']
  skies.forEach((name,i)=>add('穗禾',name,'cloud',i))
  lantern.places.forEach((p,i)=>add('萧情',p.name,'lantern',i))
  curtain.rooms.forEach((name,i)=>add('柳如烟',name,'curtain',i))
  add('红鸾','桃林食铺','hongluan')
  neon.options[5].forEach((name,i)=>add('肖宝丽',name,'neon',i))
  for(const photo of stills)if(photo.id==='duel')pictures.push({group:'姒婴',...photo})
  add('琴姬','月下琴台','qin')
  huo.chapters.forEach((c,i)=>add('霍染',c.name,'escape',i))
  heart.places.forEach(([name],i)=>add('偷偷心动',name,'kiss',i))
  heart.dates.forEach(([,name],i)=>add('今天约会去',name,'date',i))
  detour.chapters.forEach((c,i)=>add('顺路而已',c.where,'detour',i))
  for(const photo of stills)if(!photo.id)pictures.push({group:'记忆长廊',...photo})
  add('十年归途','星光舞台','finale')
  return pictures
}
// 完整取景目录仍供画师和资源检查使用。影集只选代表画面，存档用稳定的地点键。
islandSceneList.travel=function(sources){
  const photos=[]
  function add(key,item,hint,extra){
    photos.push(Object.assign({},item,{key,hint},extra))
  }
  function pair(key,group,index,hint){
    const items=sources.filter(v=>v.group===group)
    add(key,items[index],hint,{name:items[index].name.split(' · ')[0],night:items[index+1].image})
  }
  pair('cape','海岛漫游',0,'')
  const island=sources.filter(v=>v.group==='海岛漫游')
  ;['dock','dance','academy','shop','lake'].forEach((key,i)=>{
    const site=island[i+2]
    add(key,site,'到访'+site.name)
  })
  ;['tea','sofa','studio'].forEach((key,i)=>{
    pair(key,'肥肥茶话会',i*2,'去肥肥茶话会的'+['露台','客厅','手工房'][i]+'坐坐')
    photos[photos.length-1].room=i
  })
  function reel(key,id,index,hint){
    const item=sources.filter(v=>v.id===id)[index]
    add(key,item,hint || '进入'+item.group+'的故事',{index})
  }
  reel('cover','cover',0)
  reel('cloud','cloud',0)
  reel('fan','cloud',2,'和穗禾一起抵达扇架')
  reel('yard','lantern',2,'到萧府庭院看花灯')
  reel('lotus','lantern',4,'去萧府河边看莲灯')
  reel('curtain','curtain',4,'跟柳如烟走上谢幕舞台')
  reel('hongluan','hongluan',0)
  reel('neon','neon',0,'在衣橱里选用霓虹舞厅背景')
  reel('duel','duel',0,'和姒婴踏入枯河')
  reel('palace','duel',2,'与姒婴闯到魔神大殿')
  reel('qin','qin',0,'在月下琴台开始演奏或自由拨弦')
  reel('escape','escape',1,'到霍染的第二幕看看')
  reel('kiss','kiss',4,'读到《偷偷心动》第五幕')
  reel('date','date',3,'读到《今天约会去》的雨伞故事')
  reel('detour','detour',1,'读到《顺路而已》的海洋馆故事')
  add('fireworks',{group:'特别纪念',name:'烟花夜',image:island[1].image},'入夜后去西岸放一次烟花')
  reel('finale','finale',0,'进入《十年归途》的星光舞台')
  return photos
}

// 旧版直达北电可能只存了场记板。其余地点仅在旧档没有影集时推断到访。
islandSceneList.restore=function(photos,state,progress,goal){
  const saved=Array.isArray(state.travel)?state.travel:null
  const known=new Set(saved || [])
  if(state.life.items.includes(progress.treasures.academy))known.add('academy')
  if(!saved){
    for(const site of ['dance','shop','lake','studio']){
      if(state.life.items.includes(progress.treasures[site]))known.add(site)
    }
    if(known.has('studio') || state.life.items.includes('hat'))known.add('tea')
    for(const photo of photos){
      if(photo.id && progress.cleared(state,photo.id) && photo.key!=='lotus' && photo.key!=='neon')known.add(photo.key)
    }
    if(state.festival.includes(1))known.add('lotus')
    if(state.neon.looks.some(look=>look && look.wear[5]===0) ||
       state.neon.photos.some(p=>p.look.wear[5]===0))known.add('neon')
    if(state.heart.gifts[3]===goal)known.add('date')
    if(state.detour.seen>=2)known.add('detour')
  }
  return photos.map(p=>p.key).filter(k=>k==='cape'||k==='dock'||known.has(k))
}
if(typeof module!=='undefined')module.exports=islandSceneList
