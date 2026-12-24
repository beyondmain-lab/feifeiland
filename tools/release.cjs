// 仅在本地生成静态文件。校验和打包都不执行页面脚本。
const fs = require('node:fs')
const path = require('node:path')
const { Script } = require('node:vm')
const zip = require('./zip.cjs')
const root = path.resolve(__dirname, '..')
const dist = path.join(root, 'dist')
const webAdapter = 'src/platform/web.js'
const xhsAdapter = 'src/platform/xhs.js'

function readSource(name) {
  let location = root
  for (const part of name.split('/')) {
    if (!fs.readdirSync(location).includes(part)) throw Error('缺失文件或大小写不符 ' + name)
    location = path.join(location, part)
    if (fs.lstatSync(location).isSymbolicLink()) throw Error('禁止打包链接 ' + name)
  }
  return fs.readFileSync(location)
}

// 仅支持当前静态站点的引用形式。新增资源加载方式时同步扩展校验和测试。
function references(name, source, xhs) {
  const fail = reason => { throw Error(name + ' ' + reason) }
  if (/(?:https?:|wss?:)?\/\/[a-z0-9.-]+[./]|\bjavascript\s*:/i.test(source)) fail('禁止外部地址')
  let refs
  if (name === 'index.html') {
    if (/<(?:base|iframe|object|embed|frame|style)\b|\s(?:on\w+|srcset|style)\s*=/i.test(source)) fail('含不支持的标签或属性')
    const scripts = [...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
    if (scripts.length !== (source.match(/<script\b/gi) || []).length ||
        scripts.some(m => !/\bsrc\s*=/i.test(m[1]) || m[2].trim())) fail('禁止内联脚本')
    const adapter = './' + (xhs ? xhsAdapter : webAdapter)
    if (!scripts[0] || !scripts[0][1].includes('"' + adapter + '"') ||
        !scripts.some(m => m[1].includes('"./src/view/home.js"'))) fail('检查平台与首页脚本的加载顺序')
    refs = [...source.matchAll(/\s(?:src|href|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)]
      .map(m => m[1] || m[2] || m[3] || '')
  } else if (name.endsWith('.css')) {
    if (/@import\b/i.test(source)) fail('请直接引用包内样式表')
    refs = [...source.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)].map(m => m[2])
  } else {
    new Script(source, { filename: name }) // 仅编译
    if (/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|Worker|SharedWorker|serviceWorker|WebAssembly|eval|Function|import)\b/.test(source)) fail('禁止联网、动态执行或不支持的 API')
    if (/\?\.|\?\?|\bcatch\s*\{|\breplaceChildren\b|\bBigInt\b|\{\s*\.\.\./.test(source)) fail('检查 ES2017 兼容性')
    if (name.startsWith('src/view/') && /\b(?:localStorage|sessionStorage|indexedDB|xhs|miniTool)\b/.test(source)) fail('平台调用必须放入适配器')
    if (xhs && /\b(?:localStorage|sessionStorage|indexedDB|cookie|caches)\b/.test(source)) fail('小工具禁止浏览器存储')
    refs = [...source.matchAll(/['"]([^'"\n]*\.(?:png|webp|jpe?g|gif|svg|json|wav|mp3|mp4))['"]/gi)].map(m => m[1])
  }
  return refs.map(ref => {
    if (!/^(?:\.\.?\/)+[a-zA-Z0-9_./-]+$/.test(ref) || ref.includes('//')) fail('需要明确的相对路径 ' + ref)
    // JS 设置的图片地址相对文档，而 CSS url 相对所在样式表。
    const target = path.posix.join(name.endsWith('.css') ? path.posix.dirname(name) : '.', ref)
    if (target.startsWith('../') || target === '..') fail('资源越界 ' + ref)
    return target
  })
}

function collect(xhs = false, read = readSource, design = false) {
  const files = new Map()
  const pending = new Set(['index.html'])
  let total = 0
  for (const name of pending) {
    const asset = xhs ? 'critical/' : 'assets/'
    const image = name.startsWith(asset) && /\.png$/.test(name)
    if (!image && name !== 'index.html' && name !== (xhs ? xhsAdapter : webAdapter) &&
        !/^src\/view\/[\w/-]+\.(js|css)$/.test(name)) throw Error('非运行文件 ' + name)
    const original = image ? 'assets/' + name.slice(asset.length) : name
    let data = read(original)
    if (image) {
      if (data.length < 33 || data.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw Error('无效 PNG ' + name)
    } else {
      let source = data.toString('utf8').replace(/\r\n/g, '\n')
      // 先排除设计专用资源，再收集依赖。正式包不读取草稿或派生脚本。
      if (name === 'index.html' && !design) {
        source = source.replace(/^[ \t]*<(?:link|script)\b[^>]*\sdata-design-only>(?:<\/script>)?[ \t]*\n/gm, '')
        if (/data-design-only|data-album=["']ideas|ideas\.(?:generated\.js|css)/.test(source))
          throw Error('正式入口仍引用本地脑洞')
      }
      if (xhs) {
        source = source.replaceAll('/assets/', '/critical/')
        if (name === 'index.html') source = source.replace(webAdapter, xhsAdapter).replace('<html ', '<html data-platform="xhs" ')
      }
      for (const ref of references(name, source, xhs)) pending.add(ref)
      data = Buffer.from(source)
    }
    total += data.length
    if (!data.length || name.length > 240 || data.length > 200000000 || total > 500000000 || pending.size > 1000)
      throw Error('空文件或超出静态包限制 ' + name)
    files.set(name, data)
  }
  return files
}

// 禁止沿链接写出。目录中出现旧文件时报告路径，由开发者核实，不自动递归删除。
function checkOutput(dir, files, prefix = '') {
  if (!fs.existsSync(dir)) return
  const stat = fs.lstatSync(dir)
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw Error('输出目录异常 ' + dir)
  for (const entry of fs.readdirSync(dir, { withFileTypes:true })) {
    const key = prefix + entry.name
    if (entry.isDirectory()) checkOutput(path.join(dir, entry.name), files, key + '/')
    else if (!entry.isFile() || !files.has(key) || fs.lstatSync(path.join(dir,entry.name)).nlink !== 1)
      throw Error('请先核实输出目录中的额外文件或链接 ' + path.join(dir,entry.name))
  }
}

function writeOutput(dirs, archives = {}) {
  fs.mkdirSync(dist, { recursive:true })
  if (fs.lstatSync(dist).isSymbolicLink()) throw Error('输出目录不能是链接')
  for (const [dir, files] of Object.entries(dirs)) checkOutput(path.join(dist, dir), files)
  for (const name of Object.keys(archives)) {
    const stat = fs.lstatSync(path.join(dist,name), { throwIfNoEntry:false })
    if (stat && (!stat.isFile() || stat.nlink !== 1)) throw Error('输出文件异常 ' + name)
  }
  for (const [dir, files] of Object.entries(dirs)) {
    for (const [name, data] of files) {
      const target = path.join(dist, dir, name)
      fs.mkdirSync(path.dirname(target), { recursive:true })
      fs.writeFileSync(target, data)
    }
  }
  for (const [name, data] of Object.entries(archives)) fs.writeFileSync(path.join(dist,name), data)
}

function build(checkOnly) {
  const web = collect(), xhs = collect(true)
  const archives = { 'itch.zip': zip(web), 'xhs.zip': zip(xhs) }
  if (!checkOnly) writeOutput({ web, xhs }, archives)
  console.log('网页与 itch.io 共用 %d 个文件，小红书 %d 个文件。', web.size, xhs.size)
  console.log(checkOnly ? '预检通过，未写入文件。' : '已生成 dist/web/、dist/itch.zip、dist/xhs/、dist/xhs.zip，未发布。')
}

module.exports = { collect, readSource, writeOutput }
if (require.main === module) {
  const args = process.argv.slice(2)
  if (args.length && (args.length !== 1 || args[0] !== '--check')) throw Error('用法 node tools/release.cjs [--check]')
  build(args.length === 1)
}
