// 《顺路而已》沿用 HeartRules 的五色棋盘，只记录这一卷自己的进度。
const DetourRules=(()=>{
  'use strict'
  const tokens=['冰淇淋','水母','画笔','相机','猫爪']
  const chapters=[
    {
      season:'春',title:'多坐三站',where:'半山恰 · 街角',bonus:0,
      before:'陆筱杉：半山恰的冰淇淋？你怎么跑那么远？\n黎雯：顺路。快吃，要化了。',
      action:'把另一支递给她',after:'陆筱杉：下回我也顺个路。哪站下？\n黎雯：……你家那站再往回坐三站。',
      detail:'两支冰淇淋，一支已经沿着脆筒滴到了黎雯的手上。'
    },
    {
      season:'夏',title:'玻璃那边',where:'海洋馆 · 水母缸',bonus:1,
      before:'陆筱杉：这只水母像不像一盏小台灯？\n黎雯：嗯。\n陆筱杉：你看的是哪只？',
      action:'等水母游开',after:'水母游远了，玻璃映出两个人。\n陆筱杉：黎雯，我在你左边。\n黎雯：我知道。',
      detail:'玻璃里，黎雯的脸一直朝着陆筱杉那边。'
    },
    {
      season:'夏',title:'画纸的另一半',where:'周末画室',bonus:2,
      before:'说好各画一张那天的海洋馆。\n陆筱杉：你那边怎么只画了半只水母？\n黎雯：你的画借我一下。',
      action:'把两张画并起来',after:'水母的触须越过纸缝，正好落在另一幅画里。\n陆筱杉：这怎么裱？\n黎雯：买一个大点的框。',
      detail:'两张蓝色的画纸拼成了一只粉色水母。'
    },
    {
      season:'秋',title:'谁先回头',where:'动物园 · 孔雀园',bonus:2,
      before:'孔雀背对她们走了三圈。\n陆筱杉：它是不是得看见喜欢的才开屏？\n黎雯：那你试试。',
      action:'叫一声「黎雯」',after:'孔雀慢吞吞地展开尾羽。\n陆筱杉：我可记住了。\n黎雯：记住什么？\n陆筱杉：你比它先回头。',
      detail:'黎雯先回过头，孔雀在身后开了屏。'
    },
    {
      season:'秋',title:'取景框外',where:'银杏路 · 傍晚',bonus:3,
      before:'陆筱杉：往后站一点，拍得到整条街。\n黎雯举起相机，又往前走了两步。',
      action:'替黎雯按下快门',after:'陆筱杉：说好拍秋天的，树呢？\n黎雯：拍到了。\n陆筱杉：哪儿？\n黎雯：你头发上。',
      detail:'相片里只有陆筱杉，和她发梢的一片银杏叶。'
    },
    {
      season:'初冬',title:'第三位住户',where:'家里 · 玄关',bonus:4,
      before:'两个人一起养的德文卷毛猫，今天到家了。\n陆筱杉：咱俩一人叫一次，看它跟谁走。\n黎雯：行。',
      action:'一起喊「Seven」',after:'Seven 在两双拖鞋中间趴下了。\n陆筱杉：它倒是谁也不得罪。\n黎雯：那我们都别动了。',
      detail:'大耳朵的卷毛小猫把两人的拖鞋都压住了。'
    },
    {
      season:'冬',title:'上次看到哪儿',where:'家里 · 客厅',bonus:4,
      before:'那幅水母挂上了墙，Seven 占了半张沙发。\n陆筱杉：这电影咱俩是不是看过？\n黎雯：看过三次开头。',
      action:'关灯，继续放映',after:'银幕里的海一点点亮了。\n陆筱杉：冬天的阿那亚真有这么好看？\n黎雯：明早五点，起得来吗？',
      detail:'两个人挤在一条毯子下。电影还没放完，闹钟先定好了。'
    },
    {
      season:'冬',title:'顺路而已',where:'阿那亚 · 冬日海边',bonus:3,
      before:'风把两条围巾吹向同一边。\n陆筱杉：今天不拍照了？\n黎雯：拍。相机搁那儿了。',
      action:'按下定时快门',after:'这回，照片里有海、有日出，也有她们两个。\n陆筱杉：回去还顺路吗？\n黎雯：现在是了。',
      detail:'手机上弹出一条提醒。回家路上，给 Seven 带猫粮。'
    }
  ]
  const match=typeof module!=='undefined'?require('./heart.js'):HeartRules
  const legacyStep=12
  // 只为升级前已经攒下、尚未阅读的幕数保留旧积分。新关不结转。
  function start(seen,credit=0){
    const run={seen,points:0,moves:0}
    if(seen===chapters.length)return run
    if(credit>=legacyStep){
      Object.assign(run,match.target(seen))
      if(credit>legacyStep)run.credit=credit-legacyStep
    }else run.points=Math.floor(match.target(seen).points*credit/legacyStep)
    return run
  }
  function read(raw){
    if(!raw)return start(0)
    const seen=Number.isInteger(raw.seen)?Math.max(0,Math.min(chapters.length,raw.seen)):0
    if(raw.moves===undefined){
      const points=Number.isInteger(raw.points)?Math.max(0,Math.min(legacyStep*chapters.length,raw.points)):0
      const pages=Math.min(seen,Math.floor(points/legacyStep))
      return start(pages,points-pages*legacyStep)
    }
    if(seen===chapters.length)return start(seen)
    const run=Object.assign({seen},match.progress(seen,raw))
    if(ready(run) && Number.isInteger(raw.credit) && raw.credit>0)
      run.credit=Math.min(raw.credit,(chapters.length-seen-1)*legacyStep)
    return run
  }
  function ready(run){
    return run.seen<chapters.length && match.cleared(run.seen,run)
  }
  function earn(run,rounds){
    const chapter=chapters[run.seen]
    if(!chapter || ready(run) || !rounds.length)return run
    return Object.assign({seen:run.seen},match.earn(run.seen,run,rounds,chapter.bonus))
  }
  function finish(run){
    return ready(run)?start(run.seen+1,run.credit):run
  }
  return {tokens,chapters,read,ready,earn,finish}
})()
if(typeof module!=='undefined')module.exports=DetourRules
