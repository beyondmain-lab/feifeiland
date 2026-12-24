// 本地首页和三个发布包使用同一份转义过的正文。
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

function ideasScript(read = readSource) {
  const markdown = read(source).toString('utf8').replace(/\r\n/g,'\n')
  const chapters = markdown.split(/^## /m).slice(1)
  if (!chapters.length) throw Error('未找到文字脑洞章节')
  const notes = chapters.map(chapter => {
    const [title, ...lines] = chapter.trim().split('\n')
    return '<details><summary>' + text(title) + '</summary>' + body(lines.join('\n')) + '</details>'
  }).join('\n')
  return [
    '// 由 node tools/ideas.cjs 从 ' + source + ' 生成，请勿手改。',
    "document.getElementById('ideas').insertAdjacentHTML('beforeend', " + JSON.stringify(notes) + ')',
    ''
  ].join('\n')
}

if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, '../src/view/ideas.generated.js'), ideasScript())
  writeOutput({ design:collect() })
  console.log('文字脑洞已生成，dist/design/index.html 使用与网页包相同的页面。')
}
module.exports = { ideasScript }
