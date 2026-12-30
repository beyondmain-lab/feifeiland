// 霓虹衣橱。只保存可重绘的造型和版式，照片不写入大块图像数据。
const NeonRules=(()=>{
  'use strict'
  const names=['旗袍','发型','首饰','口红','手持','背景']
  const options=[
    ['酒红','墨绿','月白','香槟金','雾蓝','素色'],
    ['波浪卷','手推波纹','低盘发','短发','简单盘发'],
    ['不佩戴','珍珠项链','翡翠耳坠','羽毛发饰','蕾丝手套','小珍珠耳坠'],
    ['正红','豆沙','橘红','玫红','淡粉','自然妆'],
    ['空手','羽毛扇','复古手包','剧本','相机','鲜花'],
    ['霓虹舞厅','电影片场','化妆间','老上海街道','晨光窗边','晨光街道']
  ]
  const themes=['霓虹女明星','温婉故人','片场名伶','人间烟火','自有光芒']
  const rewards=['金色边框 · 女明星造型','温柔边框 · 月白旗袍','胶片边框 · 扇羽毛扇','花朵边框 · 日常造型','隐藏海报 · 专属头像框']
  const frames=['金色','温柔','胶片','花朵','光芒']
  const formats=['复古报纸封面','电影海报','胶片剧照','杂志封面','黑白老照片']
  const captions=['肖宝丽','霓虹入梦','人间烟火','自有光芒','不加文字']
  const times=['白天','黄昏','夜晚']
  const lighting=[2,1,1,2,0,0]
  const tasks=[
    [[0,0,3],[1,0],[2,1],[3,0],[5,0]],
    [[0,2,4],[1,2],[2,2],[3,1],[5,4]],
    [[0,1],[1,1],[4,1],[4,2],[5,1]],
    [[0,5],[1,3,4],[2,5],[3,4],[5,3]],
    [[0,2],[1,4],[2,0,5],[3,5],[5,5]]
  ]
  const limit=24
  const available=(list,i)=>Number.isInteger(i) && i>=0 && i<list.length
  function checklist(s){
    return (tasks[s.theme]||[]).map(([tab,...matches])=>({
      tab,matches,label:matches.map(i=>options[tab][i]).join('或'),
      ok:tab===4?matches.some(i=>s.look.hands.includes(i)):matches.includes(s.look.wear[tab])
    }))
  }
  function fresh(){
    return {mode:'dress',tab:0,side:0,theme:0,index:0,confirm:false,tip:'',
      look:{wear:[0,0,0,5,0,0],hands:[0,0],time:2},format:1,caption:1,frame:0}
  }
  function copyLook(o){return {wear:o.wear.slice(),hands:o.hands.slice(),time:o.time}}
  function validLook(o){
    return !!o && Array.isArray(o.wear) && o.wear.length===6 && o.wear[4]===0 &&
      options.every((list,i)=>available(list,o.wear[i])) && available(times,o.time) &&
      Array.isArray(o.hands) && o.hands.length===2 && o.hands.every(i=>available(options[4],i)) &&
      (!o.hands[0] || o.hands[0]!==o.hands[1])
  }
  function photo(s){
    return {look:copyLook(s.look),theme:s.theme,caption:s.caption,frame:s.frame,format:s.format}
  }
  function current(s){
    if(s.mode==='bonus')return {look:s.book.looks[4],theme:4,caption:3,frame:4,format:1}
    return s.mode==='album'?s.book.photos[s.index]:s
  }
  function validPhoto(p){
    return !!p && validLook(p.look) && (p.theme===-1 || available(themes,p.theme)) &&
      available(captions,p.caption) && available(frames,p.frame) && available(formats,p.format) &&
      checklist(p).every(row=>row.ok)
  }
  const cleared=b=>b.looks.slice(0,4).every(Boolean)
  const hidden=b=>cleared(b) && b.seen.length===options[2].length-1
  function read(raw){
    const data=raw||{}
    const b={looks:themes.map(()=>null),seen:[],photos:[]}
    if(Array.isArray(data.seen))b.seen=options[2].map((_,i)=>i).filter(i=>i && data.seen.includes(i))
    if(Array.isArray(data.looks))themes.forEach((_,i)=>{
      const look=data.looks[i]
      if(validLook(look) && (i<4 || hidden(b)) && checklist({look,theme:i}).every(row=>row.ok))b.looks[i]=copyLook(look)
    })
    if(Array.isArray(data.photos))b.photos=data.photos.filter(p=>validPhoto(p) && b.looks[p.frame] &&
      (p.theme===-1?cleared(b):b.looks[p.theme])).slice(0,limit).map(photo)
    return b
  }
  function select(s,b,i){
    if(i===-1?!cleared(b):!available(themes,i) || (i===4&&!hidden(b)))return
    s.theme=i;s.mode='dress';s.tab=0;s.side=0;s.confirm=false;s.tip=''
    if(b.looks[i])s.look=copyLook(b.looks[i])
    if(i>=0){s.look.time=lighting[s.look.wear[5]];s.frame=i;s.caption=[1,0,0,2,3][i];s.format=[1,3,2,0,1][i]}
    else {s.frame=b.looks.findIndex(Boolean);if(!hidden(b))s.tab=2}
  }
  function open(b){
    const s=fresh()
    const next=b.looks.findIndex((look,i)=>!look && (i<4 || hidden(b)))
    select(s,b,next<0?-1:next)
    return s
  }
  // 返回 true 仅表示需要写存档。换衣、试镜与翻相册只更新会话。
  function act(s,b,key){
    const [a,v]=key.split(':'),i=Number(v)
    s.tip='';s.suggested=null
    if(a!=='remove')s.confirm=false
    if(a==='themes'){s.mode='themes';return false}
    if(a==='bonus' && b.looks[4]){s.mode='bonus';return false}
    if(a==='theme'){select(s,b,i);return false}
    if(a==='dress'){s.mode='dress';return false}
    if(a==='album' && b.photos.length){s.index=0;s.mode='album';return false}
    if(s.mode==='album'){
      if(a==='page' && available(b.photos,i))s.index=i
      if(a==='remove'){
        if(!s.confirm){s.confirm=true;return false}
        b.photos.splice(s.index,1);s.confirm=false;s.index=0
        if(!b.photos.length)s.mode='dress'
        return true
      }
      if(a==='wear' && cleared(b)){
        const p=b.photos[s.index]
        select(s,b,-1);s.look=copyLook(p.look);s.frame=p.frame;s.format=p.format;s.caption=p.caption
      }
      return false
    }
    if(s.mode==='dress'){
      if(a==='tab' && available(names,i))s.tab=i
      if(a==='side' && (i===0 || i===1))s.side=i
      if(a==='time' && s.theme===-1)s.look.time=(s.look.time+1)%3
      if(a==='pick' && available(options[s.tab],i)){
        const {wear,hands}=s.look
        if(s.tab===4){
          if(i && hands[1-s.side]===i)hands[1-s.side]=0
          hands[s.side]=i
          if(i && !hands[1-s.side])s.side=1-s.side
        }else wear[s.tab]=i
        if(s.tab===5)s.look.time=lighting[i]
        if(s.tab===2 && i && !b.seen.includes(i)){
          b.seen.push(i);s.tip='首饰入册 · '+b.seen.length+' / 5';return true
        }
      }
      if(a==='shoot'){
        const need=checklist(s).find(t=>!t.ok)
        if(need){s.tab=need.tab;s.suggested=need.matches;s.tip='再试试'+need.label}
        else s.mode='edit'
      }
      return false
    }
    if(s.mode!=='edit')return false
    if(a==='format' && available(formats,i))s.format=i
    if(a==='caption' && available(captions,i))s.caption=i
    if(a==='frame' && available(frames,i) && (b.looks[i] || s.theme===i))s.frame=i
    if(a!=='save'||!validPhoto(s) || (s.theme===-1&&!cleared(b)) || (s.theme===4&&!hidden(b)))return false
    if(b.photos.length>=limit){s.tip='相册已满，请先移除一张海报。';return false}
    const first=s.theme>=0 && !b.looks[s.theme]
    if(s.theme>=0)b.looks[s.theme]=copyLook(s.look)
    b.photos.unshift(photo(s));s.mode='album';s.index=0
    s.tip=first?'解锁 '+rewards[s.theme]:'海报已收入相册'
    return true
  }
  return {names,options,tasks,themes,rewards,frames,formats,captions,times,lighting,limit,checklist,read,cleared,hidden,
    fresh,open,photo,current,act}
})()
if(typeof module!=='undefined')module.exports=NeonRules
