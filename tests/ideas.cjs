// 静态检查设计预览，不执行页面脚本。
const assert = require('node:assert/strict')
const { Script } = require('node:vm')
const { preview, localScript } = require('../tools/ideas.cjs')
const { collect, readSource } = require('../tools/release.cjs')
const draft = 'docs/ideas/anniversary.md'
const headings = [...readSource(draft).toString().matchAll(/^## (.+)$/gm)].map(m=>m[1])
const files = preview()
const html = files.get('index.html').toString()
assert.deepEqual([...html.matchAll(/<summary>(.*?)<\/summary>/g)].map(m=>m[1]),headings)
assert(html.includes('data-album="ideas"') && files.has('src/view/ideas.css'))
const generated = 'src/view/ideas.generated.js'
const root = readSource('index.html').toString()
const script = readSource(generated).toString().replace(/\r\n/g,'\n')
new Script(script, { filename:generated }) // 只编译，不加载页面
assert.equal(script, localScript(), '文字脑洞已变化，请执行 node tools/ideas.cjs')
assert(root.includes('./src/view/ideas.css') && root.includes('./' + generated))
assert(root.indexOf(generated) < root.indexOf('src/view/albums.js'), '应在相册绑定页签前加入脑洞')
assert(!files.has(generated), '独立预览不应重复插入文字脑洞')
const tabs = page => [...page.matchAll(/data-album="(\w+)"/g)].map(m => m[1])
assert.deepEqual(tabs(root), ['souvenirs','scenes','people'])
assert.deepEqual(tabs(html), [...tabs(root),'ideas'])
const parts = [...script.matchAll(/insertAdjacentHTML\('[a-z]+', (".*")\)$/gm)].map(m => JSON.parse(m[1]))
assert.equal(parts.length, 2)
assert.deepEqual(tabs(parts[0]), ['ideas'])
assert(parts[1].includes('id="ideas"') && parts.every(part => html.includes(part)))
const sample = preview(name => name === draft ?
  Buffer.from('## 示例\n\n<script>危险</script>\n\n| 地点 | 说明 |\n| --- | --- |\n| 小岛 | A & B |') : readSource(name))
const escaped = sample.get('index.html').toString()
assert(escaped.includes('&lt;script&gt;危险&lt;/script&gt;'))
assert(escaped.includes('A &amp; B'))
for (const bundle of [collect(), collect(true)]) {
  const page = bundle.get('index.html').toString()
  assert(!page.includes('data-album="ideas"') && !page.includes('id="ideas"'))
  assert(!bundle.has('src/view/ideas.css') && !bundle.has(generated) && !page.includes('data-design-only'))
  assert.deepEqual(tabs(page), tabs(root))
  for (const name of headings) assert(!page.includes('<summary>' + name + '</summary>'))
}
console.log('文字脑洞共 %d 节，正文转义与正式包隔离检查通过。', headings.length)
