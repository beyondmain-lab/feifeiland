// 仅加载适配器，使用普通对象模拟宿主。禁止在这里加载首页脚本或控制浏览器。
const assert = require('node:assert/strict')
const vm = require('node:vm')
const { collect, readSource } = require('../tools/release.cjs')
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

function testPackages() {
  const web = collect(), xhs = collect(true)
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
  corrupt('index.html', './assets/island/title.png', '../title.png', /越界/)
  corrupt('index.html', 'title.png', 'Title.png', /大小写/)
  corrupt('index.html', '<head>', '<head><script>alert(1)</script>', /内联/)
  corrupt('index.html', './assets/', 'https://example.org/', /外部地址/)
  corrupt('src/view/home.css', 'clouds.png', 'missing.png', /缺失/)
  corrupt('src/view/home.js', 'flowers.png', 'missing.png', /缺失/)
  corrupt('src/view/lantern.js', 'river.wav', 'missing.wav', /非运行文件/)
  corrupt('assets/lantern/page.wav', 'RIFF', 'BAD!', /无效灯会 WAV/)
  corrupt('src/view/curtain.js', 'record.wav', 'missing.wav', /非运行文件/)
  corrupt('assets/curtain/record.wav', 'RIFF', 'BAD!', /无效舞台 WAV/)
  corrupt('src/view/neon.js', 'jazz.wav', 'unknown.wav', /非运行文件/)
  corrupt('assets/neon/pearls.wav', 'RIFF', 'BAD!', /无效衣橱 WAV/)
  corrupt('src/view/home.js', 'use strict', 'use strict\'; fetch("x");\'', /联网/)
  corrupt('src/platform/xhs.js', 'window.xhs', 'window.localStorage', /浏览器存储/)
}

async function run() {
  await testAdapters()
  testPackages()
  console.log('平台适配器和打包规则测试通过。')
}

run().catch(error => { console.error(error); process.exitCode = 1 })
