/**
 * 生成搜索索引：把 src/pages/<页面>/template.html 抽成 JSON。
 *
 * 为什么在构建前跑：页面内容是静态 HTML，索引也应该是静态的——
 * 不在浏览器里抓 DOM，就不用等页面渲染完再建索引。
 *
 * 输出：src/data/search-index.json
 * 一条记录 = 一个页面的一个小节（h2），字段 page / pageTitle / section / text
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const PAGES_DIR = path.join(ROOT, 'src', 'pages')
const OUT = path.join(ROOT, 'src', 'data', 'search-index.json')

const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")

const plain = (html) =>
  decode(
    html
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/?(td|th|li|tr|p|div|table|ul|ol)[^>]*>/gi, ' ')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/\s+/g, ' ')
    .trim()

const pick = (html, re) => {
  const m = html.match(re)
  return m ? plain(m[1]) : ''
}

function buildOne(dir) {
  const file = path.join(PAGES_DIR, dir, 'template.html')
  if (!fs.existsSync(file)) return null

  // 表格首行是表头（步骤/做什么/谁受影响…），进了索引只会让摘要变噪音
  const html = fs.readFileSync(file, 'utf8').replace(/<tr>\s*<th[\s\S]*?<\/tr>/gi, '')
  const title = pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/) || dir
  const lede = pick(html, /<p\s+class="lede"[^>]*>([\s\S]*?)<\/p>/)

  // 按 h2 切片：每片 = 一个小节
  const sections = []
  const re = /<h2[^>]*>([\s\S]*?)<\/h2>/g
  const heads = []
  let m
  while ((m = re.exec(html))) {
    heads.push({ title: plain(m[1]), start: m.index, bodyStart: m.index + m[0].length })
  }

  if (!heads.length) {
    sections.push({ title: '', text: plain(html) })
  } else {
    heads.forEach((h, i) => {
      const end = i + 1 < heads.length ? heads[i + 1].start : html.length
      const text = plain(html.slice(h.bodyStart, end))
      sections.push({ title: h.title, text })
    })
  }

  return {
    page: dir,
    title,
    lede,
    sections: sections.filter((s) => s.text || s.title),
  }
}

const dirs = fs
  .readdirSync(PAGES_DIR)
  .filter((d) => d !== 'App' && fs.statSync(path.join(PAGES_DIR, d)).isDirectory())

const pages = dirs.map(buildOne).filter(Boolean)

fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), pages }, null, 2))

const entries = pages.reduce((n, p) => n + p.sections.length, 0)
console.log(`search-index: ${pages.length} 页 / ${entries} 条 → ${path.relative(ROOT, OUT)}`)
