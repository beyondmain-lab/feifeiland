// 终章独立于年份节目单。每题只在首次答对时推进一格，旁白页不再接收答案。
const FinaleRules=(()=>{
  'use strict'
  const title='十年归途'
  const skin='十年归途·星光菲'
  // 周年跨度独立于年度胶片，不能用节目单长度推算终章年份。
  const startYear=2017,endYear=2027
  const anniversary={
    range:startYear+' — '+endYear,
    stars:[startYear,endYear].map(year=>String(year).split('').join(' ')).join('   ·   '),
    stage:'十周年',
    edition:'终章',
    line:'从'+startYear+'到'+endYear+'，我们一起走过了十年。'
  }
  const opening='转眼间，我们已经一起走过十年了。\n那些走过的路、演过的角色、等待过的时刻，都在这里。\n这一次，我想把十年的答案，认真说给你听。'
  const ending='十盏灯都亮了。\n菲菲，谢幕的时候，\n记得多听一会儿掌声。'
  const farewell='王一菲，出道十周年快乐！'
  const retry='这段回忆还没有完全点亮，再试一次吧。'
  const questions=[
    {group:'少年与北京',ask:'少年时期，我曾在寄宿学校生活。后来，我走上舞蹈之路，考入了哪一所舞蹈附中？',
      options:['上海戏剧学院附属舞蹈学校','北京舞蹈学院附属中学','中央民族大学附属中学'],answer:1,
      line:'是的，那是我最初的热爱。'},
    {group:'少年与北京',ask:'我考入北京舞蹈学院附属中学后，在北京这座城市开启了怎样的少年生活？',
      options:['寄宿学习与独立成长','每天往返家中走读','直接进入影视剧组拍戏'],answer:0,
      line:'离开熟悉的环境，独自面对学习与生活，也让我更早学会了坚持和独立。'},
    {group:'艺考与北电',ask:'完成舞蹈附中的学习后，我通过艺考考入了哪所影视院校？',
      options:['中央戏剧学院','北京电影学院','中国传媒大学'],answer:1,
      line:'北京电影学院。那场艺考，带我走进了新的校园。'},
    {group:'艺考与北电',ask:'在北京电影学院就读期间，我从舞蹈领域转向了什么方向？',
      options:['导演','表演','编剧'],answer:1,
      line:'从舞蹈到表演，是我勇敢选择的新方向。'},
    {group:'香蜜岁月',ask:'毕业后，我参演的爆款古装剧是？',
      options:['《香蜜沉沉烬如霜》','《她独美》','《二十九》'],answer:0,
      line:'《香蜜沉沉烬如霜》。还记得云海里的那把羽扇吗？'},
    {group:'香蜜岁月',ask:'在《香蜜沉沉烬如霜》中，我饰演的角色是？',
      options:['锦觅','穗禾','润玉'],answer:1,
      line:'穗禾让更多人看见了我。'},
    {group:'重新被看见',ask:'在都市情感短剧《二十九》中，我饰演的角色是？',
      options:['袁裴','陆筱杉','庄皓'],answer:1,
      line:'是陆筱杉。翻开四季手账，还能看见那段顺路的故事。'},
    {group:'重新被看见',ask:'在《以她之韧》中，我饰演的角色是？',
      options:['霍染','穗禾','韩雪'],answer:0,
      line:'陆筱杉和霍染，都是我认真走过的角色。'},
    {group:'生日单曲',ask:'31 岁生日时，我发行的生日特别单曲叫什么名字？',
      options:['《安全岛》','《借我一片月》','《褪色港湾》'],answer:0,
      line:'我不再只是等待靠岸的船，我想成为自己的安全岛。'},
    {group:'终局题',ask:'回望十年旅程，对于未来，我最想对自己说的一句话是？',
      options:['只要等待，机会自然会来','要站在光里，不要光站在那里','过去的成绩已经足够，不必再向前'],answer:1}
  ]
  function begin(){
    return {phase:'question',lit:0,wrong:false}
  }
  function answer(s,choice){
    const q=questions[s.lit]
    if(s.phase!=='question' || !q || !Number.isInteger(choice) || choice<0 || choice>=q.options.length)return s
    if(choice!==q.answer)return {phase:'question',lit:s.lit,wrong:true}
    const lit=s.lit+1
    return {phase:lit===questions.length?'end':'memory',lit,wrong:false}
  }
  function next(s){
    return s.phase==='memory'?{phase:'question',lit:s.lit,wrong:false}:s
  }
  // 题间停留不改变灯数，跳过和完成都回到相同的下一题。
  function interlude(lit){
    return lit===4?'album':lit===questions.length-1?'stars':null
  }
  const meetings=[
    ['穗禾','云海里的那把扇子，还记得我们初见的那一天。'],
    ['陆筱杉','绕了一点路，刚好遇见你。'],
    ['姒婴','那天撑开的赤伞，也为你留了一半。'],
    ['另一个角色','原来，故事里还有一个属于你的开场。'],
    ['一次偶遇','谢谢那一次偶然，让我们在小岛重逢。'],
    ['今天','那么，从今天开始认识，也刚刚好。'],
    ['霍染','云城的钟声一响，我就想起了初见你的那一刻。']
  ]
  // 票根保存的是原始序号。旧票根的「今天」仅供回看，新选项按展示顺序排列。
  const meetingChoices=[0,1,2,6,3,4]
  const wish='愿你永远自由，永远热烈。'
  function clean(text,max){
    return Array.from(text.replace(/[\u0000-\u001f\u007f]/g,' ').trim()).slice(0,max).join('')
  }
  function readTicket(data){
    if(!data || !Number.isInteger(data.met) || !meetings[data.met] ||
      typeof data.name!=='string' || typeof data.message!=='string')return null
    return {met:data.met,name:clean(data.name,12)||'岛上旅人',message:clean(data.message,36)||wish}
  }
  function read(saved){return saved===true}
  // 按图集行号记录姿势，不保存图片，也不使用会因展示排序变化的相册下标。
  const poses=[0,4,7,14,20]
  function readPhoto(saved,count){
    if(!Array.isArray(saved) || !saved.length || saved.length>count)return null
    const photo=Array(count).fill(0)
    for(let i=0;i<saved.length;i++){
      if(!poses.includes(saved[i]))return null
      photo[i]=saved[i]
    }
    return photo
  }
  return {title,skin,anniversary,opening,ending,farewell,retry,questions,begin,answer,next,read,
    interlude,meetings,meetingChoices,wish,readTicket,poses,readPhoto}
})()
if(typeof module!=='undefined')module.exports=FinaleRules
