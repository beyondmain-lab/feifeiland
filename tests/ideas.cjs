// 只编译脚本并检查内容，不执行页面脚本。
const assert = require('node:assert/strict')
const { Script } = require('node:vm')
const { ideasScript } = require('../tools/ideas.cjs')
const { collect, readSource } = require('../tools/release.cjs')
const draft = 'docs/ideas/anniversary.md'
const generated = 'src/view/ideas.generated.js'
const style = 'src/view/ideas.css'
const source = name => readSource(name).toString().replace(/\r\n/g,'\n')
const headings = [...source(draft).matchAll(/^## (.+)$/gm)].map(m => m[1])

function chapters(script) {
  new Script(script, { filename:generated })
  const parts = [...script.matchAll(/^document\.getElementById\('ideas'\)\.insertAdjacentHTML\('beforeend', (".*")\)$/gm)]
  assert.equal(parts.length, 1)
  return JSON.parse(parts[0][1])
}

function checkPage(page) {
  const tabs = [...page.matchAll(/data-album="(\w+)"/g)].map(m => m[1])
  assert.deepEqual(tabs, ['films','keepsakes','box','schools','extras','souvenirs','scenes','people','ideas'])
  assert.equal((page.match(/id="ideas"/g) || []).length, 1)
  assert(page.includes('href="./' + style + '"'))
  assert.equal(page.split('src="./' + generated + '"').length, 2)
  assert(page.indexOf(generated) < page.indexOf('src/view/albums.js'))
  assert(!page.includes('data-design-only'))
}

const script = source(generated)
assert.equal(script, ideasScript(), '文字脑洞已变化，请执行 node tools/ideas.cjs')
const html = chapters(script)
assert.deepEqual([...html.matchAll(/<details><summary>(.*?)<\/summary>/g)].map(m => m[1]), headings)
checkPage(source('index.html'))
const escaped = chapters(ideasScript(() =>
  Buffer.from('## 示例\n\n<script>危险</script>\n\n| 地点 | 说明 |\n| --- | --- |\n| 小岛 | A & B |')))
assert(escaped.includes('&lt;script&gt;危险&lt;/script&gt;'))
assert(escaped.includes('A &amp; B'))
for (const bundle of [collect(), collect(true)]) {
  checkPage(bundle.get('index.html').toString())
  assert.equal(bundle.get(generated).toString(), script)
  assert.equal(bundle.get(style).toString(), source(style))
  assert(!bundle.has(draft))
}
console.log('文字脑洞共 %d 节，正文转义、页签与三平台资源一致性检查通过。', headings.length)
