// 同一份转义过的正文供直接打开的首页和独立设计预览使用。
const fs = require('node:fs')
const path = require('node:path')
const { collect, readSource, writeOutput } = require('./release.cjs')
const source = 'docs/ideas/anniversary.md'

function text(value) {
  return value.replace(/\[([^\]]+)\]\(#[^)]+\)/g, '$1')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
}

// 只解释原稿使用的段落、标题、列表、引用和表格。表格转为窄屏也能顺读的文字。
function body(section) {
  return section.trim().split(/\n\s*\n/).map(block => {
    if (block.startsWith('### ')) return '<h4>' + text(block.slice(4)) + '</h4>'
    const lines = block.split('\n')
    if (block.startsWith('|')) {
      const rows = lines.map(line => line.slice(1,-1).split('|').map(s=>s.trim()))
      const headers = rows[0]
      return rows.slice(2).map(row => {
        if (row.length !== headers.length) throw Error('请核对草稿表格 ' + row[0])
        const contents = row.slice(1).map((cell,i) =>
          (row.length > 2 ? text(headers[i+1]) + '　' : '') + text(cell))
        return '<p><strong>' + text(row[0]) + '</strong>　' + contents.join('<br>') + '</p>'
      }).join('\n')
    }
    if (/^(?:- |\d+\. )/.test(block)) {
      const tag = block.startsWith('- ') ? 'ul' : 'ol'
      const items = lines.map(line => '<li>' + text(line.replace(/^(?:- |\d+\. )/,'')) + '</li>')
      return '<' + tag + '>' + items.join('') + '</' + tag + '>'
    }
    if (block.startsWith('>')) return '<blockquote>' + lines.filter(l=>l!=='>')
      .map(line=>text(line.replace(/^> ?/,''))).join('<br>') + '</blockquote>'
    return '<p>' + text(block) + '</p>'
  }).join('\n')
}

const tab = '<button type="button" data-album="ideas" aria-pressed="false">文字脑洞</button>'
function content(read) {
  const markdown = read(source).toString('utf8').replace(/\r\n/g,'\n')
  const chapters = markdown.split(/^## /m).slice(1)
  if (!chapters.length) throw Error('未找到文字脑洞章节')
  const notes = chapters.map(chapter => {
    const [title, ...lines] = chapter.trim().split('\n')
    return '<details><summary>' + text(title) + '</summary>' + body(lines.join('\n')) + '</details>'
  }).join('\n')
  return '<div id="ideas"><p>设计草稿 · 玩法待定</p>' + notes + '</div>'
}

// file:// 无需网络或服务器。在相册绑定按钮前插入第四个页签。
function localScript(read = readSource) {
  return [
    '// 由 node tools/ideas.cjs 从 ' + source + ' 生成，请勿手改。',
    "document.getElementById('album-tabs').insertAdjacentHTML('beforeend', " + JSON.stringify(tab) + ')',
    "document.getElementById('souvenirs').insertAdjacentHTML('beforebegin', " + JSON.stringify(content(read)) + ')',
    ''
  ].join('\n')
}

function preview(read = readSource) {
  const page = read('index.html').toString('utf8')
  const tabs = /<div id="album-tabs"[^>]*>[\s\S]*?(?=<\/div>)/
  const script = '<script defer src="./src/view/ideas.generated.js" data-design-only></script>'
  if (!tabs.test(page) || !page.includes(script)) throw Error('找不到档案入口')
  const html = page.replace(script, '').replace(tabs, group => group + tab)
    .replace('<div id="souvenirs">', marker => content(read) + '\n' + marker)
  if (!html.includes('id="ideas"')) throw Error('找不到文字脑洞正文位置')
  return collect(false, name => name === 'index.html' ? Buffer.from(html) : read(name), true)
}

if (require.main === module) {
  writeOutput({ design:preview() })
  fs.writeFileSync(path.join(__dirname, '../src/view/ideas.generated.js'), localScript())
  console.log('根目录首页和 dist/design/index.html 已同步文字脑洞，草稿仅供本地预览。')
}
module.exports = { preview, localScript }
