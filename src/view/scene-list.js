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
if(typeof module!=='undefined')module.exports=islandSceneList
