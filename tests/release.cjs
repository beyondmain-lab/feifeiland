// 用普通对象检查适配器和声音配置。禁止在这里加载首页脚本或控制浏览器。
const assert = require('node:assert/strict')
const vm = require('node:vm')
const { collect, collectPreview, readSource } = require('../tools/release.cjs')
const zip = require('../tools/zip.cjs')

function adapter(name, window) {
  vm.runInNewContext(readSource('src/platform/' + name + '.js').toString(), { window, setTimeout, clearTimeout })
  return window.islandPlatform
}

async function testAdapters() {
  const top = {}
  const denied = { get localStorage() { throw Error('denied') }, top, self:{} }
  const embed = await adapter('web', denied).connect()
  assert.equal(embed.fullscreen, false)
  await assert.rejects(embed.read('k'), /denied/)
  await assert.rejects(embed.write('k', 'v'), /denied/)
  const saved = new Map()
  const web = await adapter('web', { top, self:top, localStorage:{
    getItem: k => saved.get(k), setItem: (k,v) => saved.set(k,v)
  }}).connect()
  assert.equal(web.fullscreen, true)
  assert.equal(web.localAudio,undefined)
  await web.write('k','content')
  assert.equal(await web.read('k'), 'content')

  let browserAccess = 0
  function host(buildVersion, miniTool) {
    return adapter('xhs', {
      xhs:{ launchOptions:{ miniToolEnv:{ buildVersion } }, miniTool },
      addEventListener() {},
      get localStorage() { browserAccess++; throw Error('禁止回退') }
    })
  }
  const sdk = {
    async getStorage({ key }) { return { errMsg:'getStorage:ok', data:saved.get(key) || '' } },
    async setStorage({ key, data }) { saved.set(key,data); return { errMsg:'setStorage:ok' } }
  }
  for (const version of [null, '9.50.0', 9459999, '9460000x']) {
    await assert.rejects(host(version, sdk).connect(), /不可用/)
  }
  await assert.rejects(host(9460000, {}).connect(), /不可用/)
  const xhs = await host('9460000', sdk).connect()
  assert.equal(xhs.fullscreen, false)
  assert(!xhs.localAudio)
  assert.equal(await xhs.read('empty'), null)
  await xhs.write('k','{"demo":1}')
  assert.equal(await xhs.read('k'), '{"demo":1}')
  const bad = await host(9490000, {
    async getStorage() { throw Error('denied') },
    async setStorage() { return { errMsg:'setStorage:fail' } }
  }).connect()
  await assert.rejects(bad.read('k'), /denied/)
  await assert.rejects(bad.write('k','v'), /failed/)
  assert.equal(browserAccess, 0)

  let insets
  await host(null, {
    ...sdk,
    async getLaunchOptions() { return { errMsg:'getLaunchOptions:ok', miniToolEnv:{ buildVersion:9550000 } } },
    async getWindowInfo() {
      return { errMsg:'getWindowInfo:ok', windowHeight:800, windowWidth:400,
        safeArea:{ top:34, bottom:780, left:0, right:400 }, gestureArea:{ right:12 },
        menuButtons:{ capsule:{ width:80, height:30, bottom:68 }, back:{ width:32, height:32, bottom:75 } } }
    }
  }).connect(result => { insets = result })
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual({ ...insets }, { top:68, bottom:20, side:12 })
}

function testSound() {
  const sound = require('../src/view/audio.js')
  const defaults = { music:70, fx:85, sea:45, muted:false }
  assert.deepEqual(sound.read(), defaults)
  assert.deepEqual(sound.read({ music:'0', fx:Infinity, muted:'false' }), defaults)
  assert.deepEqual(sound.read({ music:0, fx:140, sea:-1, muted:true }), { music:0, fx:100, sea:0, muted:true })
  const silent = {track:null, sea:0, fx:0}
  assert.deepEqual(sound.mix('map', defaults, false), silent)
  assert.deepEqual(sound.mix('cloud', {...defaults, muted:true}, true), silent)
  const home = sound.mix('home', defaults, true)
  assert.deepEqual(home, {track:'./assets/sound/island.wav', sea:.45, fx:.85})
  assert.deepEqual(sound.mix('map', defaults, true), home)
  assert.equal(sound.mix('menu', defaults, true).sea, 0)
  // 仅记录资源请求，不创建浏览器或音频设备。预取不得调用 play。
  const pending=new Set(), requests=[]
  let allowed=true
  const loader=sound.createMusicLoader(()=>allowed,()=>({
    set src(path){assert.equal(this.preload,'auto');requests.push(path)}
  }),fn=>{pending.add(fn);return fn},fn=>pending.delete(fn))
  loader.prepare('home')
  loader.prepare('map')
  loader.prepare('menu')
  assert.deepEqual(requests,[home.track])
  loader.queue('cloud')
  loader.queue('cover')
  assert.equal(pending.size,1)
  allowed=false
  for(const run of pending)run()
  loader.prepare('duel')
  assert.deepEqual(requests,[home.track])
  allowed=true
  loader.queue('cover')
  loader.queue(null)
  assert.equal(pending.size,0)
  loader.queue('kiss')
  for(const run of pending)run()
  loader.prepare('date')
  loader.prepare('detour')
  assert.deepEqual(requests,[home.track,'./assets/sound/date.wav'])
  const cache={}
  const load=loader.library('neon',cache,{jazz:'theme',shutter:'effect'},'jazz')
  loader.prepare('neon')
  assert.equal(requests.length,3)
  assert.deepEqual(cache,{})
  const firstTrack=load('jazz')
  assert.strictEqual(load('jazz'),firstTrack)
  firstTrack.error={code:2}
  assert.notStrictEqual(load('jazz'),firstTrack)
  load('shutter')
  assert.deepEqual(requests.slice(2),['theme','theme','effect'])
  const unsupported=sound.createMusicLoader(()=>true,()=>{throw Error('unsupported')})
  assert.doesNotThrow(()=>unsupported.prepare('home'))
  // 只检查排程和采样，不创建音频设备、不播放声音。
  for (const random of [0, .5, 1]) {
    const sources = []
    const engine = {
      currentTime:2, sampleRate:100,
      createGain:()=>({gain:{}, connect(){}, disconnect(){}}),
      createBuffer(_, n){
        const data = new Float32Array(n)
        return {getChannelData:()=>data}
      },
      createBufferSource(){
        const node = {connect(){}, start(time){this.time=time}, stop(){this.stopped=true}}
        sources.push(node)
        return node
      }
    }
    const sea = sound.sea(engine, ()=>random)
    const first = sources[0], interval = 20+15*random
    assert.equal(first.time, 2+interval)
    const samples = first.buffer.getChannelData(0)
    assert.equal(samples.length, (4+2*random)*engine.sampleRate)
    assert(samples.every(v=>Math.abs(v)<=.1921))
    assert(Math.abs(samples[0])+Math.abs(samples[samples.length-1])<1e-6)
    if(random!==.5) assert(Math.abs(samples[samples.length/2])>.19)
    engine.currentTime = first.time+4+2*random
    first.onended()
    assert.equal(sources[1].time, first.time+interval)
    sea.stop()
    assert(sources[1].stopped)
    assert.equal(sources[1].onended, null)
    let generate
    engine.currentTime=2
    const deferred=sound.sea(engine,()=>random,fn=>{generate=fn})
    assert.equal(sources.length,2)
    engine.currentTime++
    generate()
    assert.equal(sources[2].time,first.time)
    deferred.stop()
    assert(sources[2].stopped)
  }
  assert.equal(sound.mix('map', {...defaults, music:0}, true).track, null)
  for (const id of ['qin','hongluan','neon','lantern','curtain'])
    assert.deepEqual(sound.mix(id, defaults, true), {track:null, sea:0, fx:.85})
  for (const id of ['cover','cloud','duel','escape','kiss','date','detour']) {
    const mix = sound.mix(id, defaults, true)
    assert.match(mix.track, /^\.\/assets\/sound\/\w+\.wav$/)
    assert.equal(mix.sea, 0)
  }
  const track = {}
  sound.volume(track, 'music', .5)
  assert.deepEqual(track, { muted:false, volume:.35 })
  sound.volume(track, 'fx', 0)
  assert.deepEqual(track, { muted:true, volume:0 })
}

// 只核对静态入口和 PNG 头。昼暮图必须成对，转屏后仍使用相同的逻辑画幅。
function testCinema(files) {
  const html = files.get('index.html').toString()
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
  assert.equal(new Set(ids).size, ids.length, '页面存在重复 ID')
  for (const id of ['start','showtime','archives','prefs','time','fullscreen','collection','map-prefs',
    'here','directions','next-stop','next-cast','onward','arrival-play','arrival-side','overview','locate',
    'reel-back','reel-close','reel-sound','commands','cue','replay']) assert(ids.includes(id), id)
  for(const id of ['island-post','welcome-letter','guide-open','play-guide','about-island','post-skip','post-done'])
    assert(ids.includes(id),id)
  assert.match(html,/<div id="terrain">[^]*?id="guide-open"[^>]*>登岛须知<\/button>\s*<\/div>/)
  const handbook=html.match(/<section id="island-post"[^>]*>([^]*?)<\/section>/)[1]
  const tabs=handbook.match(/<div id="post-tabs" role="tablist"[^>]*>([^]*?)<\/div>/)[1]
  const links=[...tabs.matchAll(/<button id="([^"]+)" role="tab" aria-controls="([^"]+)"[^>]*>([^<]+)<\/button>/g)]
  assert.deepEqual(links.map(([, ,page,label])=>[page,label]),[
    ['welcome-letter','给你的信'],['play-guide','登岛须知'],['about-island','关于菲来岛']
  ])
  for(const [,tab,page] of links){
    assert(handbook.includes(`id="${page}" role="tabpanel" aria-labelledby="${tab}" tabindex="0"`),page)
  }
  assert(handbook.indexOf('id="post-tabs"')<handbook.indexOf('id="post-paper"'),'页签在正文滚动区外')
  const guide = html.match(/<article id="play-guide"[^>]*>([^]*?)<\/article>/)[1]
  assert.match(guide,/<p>本岛可能存在少量 BUG，以及大量偏爱。<\/p>\s*<small>—— 菲来岛管理处<\/small>/)
  assert(guide.includes('点击地图右上角的转屏图标，横屏体验效果更佳。'))
  assert(guide.includes('想集齐全部菲光胶片？别忘了前往北岸星光舞台，最后一张藏在终章《十年归途》里。'))
  assert.match(guide,/「设置」→「进度」→「重置全部内容」→「确认重置」[^]*?无法恢复/)
  assert.match(html,/id="turn-tip"[^>]*hidden>\s*<span class="turn-note">\s*<svg aria-hidden="true"/)
  const home=files.get('src/view/home.js').toString()
  assert(home.includes("if(!state.letterReceived)readPost('welcome')"))
  assert.match(home,/readPost\('welcome'\)\s*if\(panel.open\)panel.addEventListener\('close',showTurnTip,\{once:true\}\)\s*else showTurnTip\(\)/,'收到信后再提示，后续登岛直接提示')
  assert(home.includes('setTimeout(hideTurnTip,6000)'))
  assert(home.includes("letter:['welcome-letter'") && home.includes("welcome:['welcome-letter'"),'首次和重读共用信件')
  assert(home.includes("about:['about-island','返回设置']") && home.includes("guide:['play-guide','回到地图']"))
  assert(home.includes("page==='welcome-letter' && !state.letterReceived"),'翻到信件后才记录首次收信')
  assert(home.includes("source==='welcome' && page==='welcome-letter'"),'只有首次登岛的来信可跳过')
  assert(files.get('src/view/life.js').toString().includes("letter.id='letter-open'"))
  for (const style of ['cape','cinema','map','theatre','albums','scrapbook','life','viewport','settings','post'])
    assert(files.has('src/view/'+style+'.css'), style)
  const controls = html.match(/<section id="settings"[^>]*>([\s\S]*?)<\/section>/)[1]
  const log = html.match(/<section id="island-progress"[^>]*>([\s\S]*?)<\/section>/)[1]
  for (const id of ['night','still','audio-muted','progress-open','progress-stars','about-open']) assert(controls.includes('id="'+id+'"'),id)
  assert(controls.includes('id="pref-count"'))
  for (const group of ['快捷开关','音量']) assert(controls.includes('role="group" aria-label="'+group+'"'),group)
  assert.equal((controls.match(/role="switch"/g)||[]).length,3)
  assert.equal((controls.match(/<svg viewBox="0 0 24 24" aria-hidden="true"/g)||[]).length,7)
  const prefs=files.get('src/view/settings.css').toString()
  assert(prefs.includes('.stage.prefs-active::after') && prefs.includes('#panel.prefs-open::backdrop { background:transparent }'))
  const coast=files.get('src/view/cape.css').toString()
  for (const i of [0,1]) assert(coast.includes('cape-wide'+i+'.png'),'设置与首页共用的昼暮实景需要随包提供')
  for (const channel of ['music','fx','sea']) {
    assert(controls.includes('id="audio-'+channel+'" type="range" min="0" max="100"><output for="audio-'+channel+'"'),channel)
  }
  for (const id of ['progress-back','progress-years','progress-finale','reset-request']) assert(log.includes('id="'+id+'"'),id)
  assert(!controls.includes('reset-request'),'常用开关与重置进度分开')
  assert.match(html, /<dialog id="reset-check"[^>]*>[\s\S]*?<button id="reset-cancel" autofocus>/,'默认保留进度')
  assert.match(html, /id="reset-warning"[^>]*>[^<]*地图人物恢复为王一菲，声音和画面设置恢复默认/)
  const reset=home.slice(home.indexOf("$('#reset-accept').addEventListener"),home.indexOf('function dismissPanel()'))
  for(const step of ['resetState()','IslandSound.reset(state.audio)','applySettings()','viewport.reset()',
    'IslandAlbum.resetTravel()','theatre.reset()','map.reset()','explore(false,true)','await store()']){
    assert(reset.includes(step),'重置遗漏 '+step)
  }
  const checkSize = (name,w,h) => {
    const png = files.get('assets/island/cape-'+name+'.png')
    assert(png, name)
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)], [w,h], name)
  }
  for (const [name,w,h] of [['wide',480,270],['phone',248,452],['square',344,344],['pan',576,248]]) {
    checkSize(name+'0',w,h)
    checkSize(name+'1',w,h)
    assert(!files.get('assets/island/cape-'+name+'0.png').equals(files.get('assets/island/cape-'+name+'1.png')))
  }
  checkSize('logo',111,16)
  checkSize('ferry',300,90)
  checkSize('sail',19,20)
  checkSize('rotate',24,26)
  checkSize('jetty0',200,220)
  checkSize('jetty1',200,220)
  checkSize('kitten',120,30)
  assert(!files.get('assets/island/cape-jetty0.png').equals(files.get('assets/island/cape-jetty1.png')))
  assert.match(html, /class="cape-host"><img src="\.\/assets\/pixel\/characters\/motion\.png"/)
  assert.match(html, /id="cape-sound"[^>]*aria-pressed="false"/)
  assert(coast.includes('.exploring #cape-sound') && coast.includes('.prefs-active .cape-welcome'))
  assert(coast.includes('prefers-reduced-motion:reduce'))
}

function testPackages() {
  const web = collect(), xhs = collect(true)
  for(const files of [web,xhs]){
    assert(!files.has('src/view/preview-finale.js'))
    assert(!files.get('index.html').toString().includes('preview-finale'))
  }
  testCinema(web)
  assert(web.has('src/platform/web.js') && !web.has('src/platform/xhs.js'))
  assert(xhs.has('src/platform/xhs.js') && !xhs.has('src/platform/web.js'))
  assert.match(xhs.get('index.html').toString(), /data-platform="xhs"/)
  for (const [name, data] of web) {
    if (name.startsWith('assets/')) assert.deepEqual(xhs.get(name.replace('assets/', 'critical/')), data)
  }
  assert.deepEqual(zip(web), zip(new Map([...web].reverse())))
  const corrupt = (file, from, to, reason) => {
    assert.throws(() => collect(true, name => {
      const bytes = readSource(name)
      return name === file ? Buffer.from(bytes.toString().replace(from, to)) : bytes
    }), reason)
  }
  corrupt('index.html', './assets/island/cape-logo.png', '../cape-logo.png', /越界/)
  corrupt('index.html', 'cape-logo.png', 'Cape-logo.png', /大小写/)
  corrupt('index.html', '<head>', '<head><script>alert(1)</script>', /内联/)
  corrupt('index.html', './assets/', 'https://example.org/', /外部地址/)
  corrupt('src/view/cape.css', 'cape-wide0.png', 'missing.png', /缺失/)
  corrupt('src/view/home.js', 'academy.png', 'missing.png', /缺失/)
  let thumbBytes=0
  for(const file of ['cloud/suihe.jpg','cloud/behind.jpg','siying/portrait.jpg']){
    const thumb=file.replace('/','/thumb/')
    for(const version of [file,thumb]){
      const photo='assets/'+version
      assert.deepEqual(web.get(photo),readSource(photo))
      assert.deepEqual(xhs.get('critical/'+version),readSource(photo))
      assert.throws(()=>collect(false,name=>name===photo?readSource(photo).subarray(0,64):readSource(name)),/无效拍立得 JPEG/)
    }
    const small=web.get('assets/'+thumb),large=web.get('assets/'+file)
    assert(small.length<large.length && large.length<=400*1024,file)
    thumbBytes+=small.length
  }
  assert(thumbBytes<64*1024,'角色珍藏三张缩略图合计应小于 64 KiB')
  for(const files of [web,xhs]) {
    assert(![...files.keys()].some(name=>name.startsWith('art-source/')))
    const rewards=files.get('src/view/keepsakes.js').toString()
    assert(rewards.includes('image.src=item.thumb') && rewards.includes('photo.src=item.src'))
    assert(files.get('src/view/siying.js').toString().includes("item.id==='duel').thumb"))
  }
  corrupt('src/view/keepsakes.js','suihe.jpg','other.jpg',/非运行文件/)
  corrupt('src/view/keepsakes.js','thumb/portrait.jpg','thumb/other.jpg',/非运行文件/)
  corrupt('src/view/campus.js','academy-6.jpg','academy-5.jpg',/非运行文件/)
  corrupt('src/view/campus.js','thumb/dance-1.jpg','thumb/dance-7.jpg',/非运行文件/)
  assert.throws(()=>collect(false,name=>name==='assets/campus/dance-2.jpg'?readSource(name).subarray(0,64):readSource(name)),/无效校园照片 JPEG/)
  const html = web.get('index.html').toString()
  const entry = html.indexOf('src/view/audio.js')
  assert(entry > 0 && entry < html.indexOf('src/view/theatre.js'))
  for (const channel of ['music','fx','sea','muted']) assert(html.includes('id="audio-'+channel+'"'))
  for (const id of ['island','office','cloud','peach','battle','tower','date']) {
    const track = web.get('assets/sound/'+id+'.wav')
    assert(track && track.length > 16 * 32000 && track.length < 37 * 32000)
    assert.equal(track.readUInt32LE(40), track.length-44)
  }
  corrupt('src/view/audio.js', 'office.wav', 'unknown.wav', /非运行文件/)
  const pendant=readSource('assets/sound/pendant.wav')
  assert.deepEqual(web.get('assets/sound/pendant.wav'),pendant)
  assert.deepEqual(xhs.get('critical/sound/pendant.wav'),pendant)
  assert(pendant.length>32000 && pendant.length<64000)
  corrupt('assets/sound/pendant.wav','RIFF','BAD!',/无效配乐 WAV/)
  corrupt('assets/sound/island.wav', 'RIFF', 'BAD!', /无效配乐 WAV/)
  corrupt('src/view/lantern.js', 'river.wav', 'missing.wav', /非运行文件/)
  corrupt('assets/lantern/page.wav', 'RIFF', 'BAD!', /无效灯会 WAV/)
  corrupt('src/view/curtain.js', 'record.wav', 'missing.wav', /非运行文件/)
  corrupt('assets/curtain/record.wav', 'RIFF', 'BAD!', /无效舞台 WAV/)
  corrupt('src/view/neon.js', 'jazz.wav', 'unknown.wav', /非运行文件/)
  corrupt('assets/neon/pearls.wav', 'RIFF', 'BAD!', /无效衣橱 WAV/)
  corrupt('src/view/home.js', 'use strict', 'use strict\'; fetch("x");\'', /联网/)
  corrupt('src/platform/xhs.js', 'window.xhs', 'window.localStorage', /浏览器存储/)
}

async function testFinalePreview() {
  const preview = collectPreview()
  const name = 'src/view/preview-finale.js'
  const html = preview.get('index.html').toString()
  assert(html.indexOf(name) > html.indexOf('src/core/reels.js'))
  assert(html.indexOf(name) < html.indexOf('src/view/home.js'))
  const ReelRules = require('../src/core/reels.js'), QinScore = require('../src/core/qin.js')
  // 仅测试预览适配器和存档快照，不加载首页或创建页面。
  const saves = new Map([['progress','{"finale":true}']])
  const window = {location:{hash:''},islandPlatform:{async connect(){
    return {read:key=>saves.get(key),write:(key,value)=>saves.set(key,value)}
  }}}
  vm.runInNewContext(preview.get(name).toString(), {window, ReelRules, QinScore})
  assert.equal(window.location.hash,'#finale')
  const local = await window.islandPlatform.connect()
  const seed = Object.assign(ReelRules.progress.reset({}), JSON.parse(await local.read('progress')))
  seed.films = ReelRules.collection(seed.films)
  seed.qin = QinScore.read(seed.qin)
  ReelRules.progress.restoreOpened(seed,seed.opened)
  assert(ReelRules.progress.unlocked(seed,'finale'))
  assert(!seed.finale)
  await local.write('progress','{"finale":true,"finaleTicket":{"met":2}}')
  assert.equal(JSON.parse(await local.read('progress')).finaleTicket.met,2)
  assert.equal(saves.get('progress'),'{"finale":true}')
}

async function run() {
  await testAdapters()
  await testFinalePreview()
  testSound()
  testPackages()
  console.log('平台适配器和打包规则测试通过。')
}

run().catch(error => { console.error(error); process.exitCode = 1 })
