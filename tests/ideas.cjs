// 设计草稿仅保留在仓库，检查页面和两个独立的打包文件集。
const assert = require('node:assert/strict')
const { collect, readSource } = require('../tools/release.cjs')
const draft = 'docs/ideas/anniversary.md'

function checkPage(page) {
  const tabs = [...page.matchAll(/data-album="(\w+)"/g)].map(m => m[1])
  assert.deepEqual(tabs, ['films','keepsakes','box','schools','extras','scenes','people'])
  assert(!page.includes('id="souvenirs"'))
  assert(!page.includes('id="ideas"'))
  assert(!page.includes('文字脑洞'))
  assert(!page.includes('data-design-only'))
}

checkPage(readSource('index.html').toString())
for (const bundle of [collect(), collect(true)]) {
  checkPage(bundle.get('index.html').toString())
  for (const [name,bytes] of bundle) {
    assert(!/\/ideas\.(generated\.js|css)$/.test(name),name)
    if (/\.(js|css|html)$/.test(name)) {
      assert(!/文字脑洞|设计草稿 · 玩法待定|ideas\.generated\.js|#ideas\b/.test(bytes.toString()),name)
    }
  }
  assert(!bundle.has(draft))
}
console.log('纪念册七个页签及三平台设计草稿隔离检查通过。')
