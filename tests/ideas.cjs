// 静态检查设计预览，不执行页面脚本。
const assert = require('node:assert/strict')
const { preview } = require('../tools/ideas.cjs')
const { collect, readSource } = require('../tools/release.cjs')
const draft = 'docs/ideas/anniversary.md'
const headings = [...readSource(draft).toString().matchAll(/^## (.+)$/gm)].map(m=>m[1])
const files = preview()
const html = files.get('index.html').toString()
assert.deepEqual([...html.matchAll(/<summary>(.*?)<\/summary>/g)].map(m=>m[1]),headings)
assert(html.includes('data-album="ideas"') && files.has('src/view/ideas.css'))
const sample = preview(name => name === draft ?
  Buffer.from('## 示例\n\n<script>危险</script>\n\n| 地点 | 说明 |\n| --- | --- |\n| 小岛 | A & B |') : readSource(name))
const escaped = sample.get('index.html').toString()
assert(escaped.includes('&lt;script&gt;危险&lt;/script&gt;'))
assert(escaped.includes('A &amp; B'))
for (const bundle of [collect(), collect(true)]) {
  const page = bundle.get('index.html').toString()
  assert(!page.includes('data-album="ideas"') && !page.includes('id="ideas"'))
  assert(!bundle.has('src/view/ideas.css'))
  for (const name of headings) assert(!page.includes('<summary>' + name + '</summary>'))
}
console.log('文字脑洞共 %d 节，正文转义与正式包隔离检查通过。', headings.length)
