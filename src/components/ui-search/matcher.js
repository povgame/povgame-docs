/**
 * 搜索的纯逻辑（不碰 DOM、不碰 zipaper），方便单独测：
 *   node -e "const s=require('./src/components/ui-search/matcher.js'); console.log(s.search('打包'))"
 *
 * 索引由 scripts/gen-search-index.js 生成，随页面内容一起提交。
 */
const index = require('../../data/search-index.json')

// 把 {page:{title,sections}} 摊平成可检索的记录
const records = []
index.pages.forEach((p) => {
  p.sections.forEach((s) => {
    records.push({
      page: p.page,
      pageTitle: p.title,
      section: s.title,
      text: s.text,
      hay: (p.title + ' ' + s.title + ' ' + s.text + ' ' + p.lede).toLowerCase(),
    })
  })
})

const tokensOf = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean)

/** 取一段包含首个命中的摘要，前后各留一点上下文 */
function snippetOf(text, tokens) {
  if (!text) return ''
  const lower = text.toLowerCase()
  let at = -1
  for (const t of tokens) {
    const i = lower.indexOf(t)
    if (i >= 0 && (at < 0 || i < at)) at = i
  }
  if (at < 0) at = 0
  const start = Math.max(0, at - 46)
  const end = Math.min(text.length, start + 150)
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '')
}

/**
 * @param {string} q 查询串，空格分词，全部命中才算命中
 * @param {number} limit
 * @returns {{page:string,pageTitle:string,section:string,text:string,snippet:string}[]}
 */
function search(q, limit = 8) {
  const tokens = tokensOf(q)
  if (!tokens.length) return []

  const hits = []
  for (const r of records) {
    let score = 0
    let ok = true
    for (const t of tokens) {
      if (r.hay.indexOf(t) < 0) {
        ok = false
        break
      }
      if (r.section.toLowerCase().indexOf(t) > -1) score += 60
      if (r.pageTitle.toLowerCase().indexOf(t) > -1) score += 90
      score += 12
    }
    if (!ok) continue
    hits.push({ r, score, snippet: snippetOf(r.text, tokens) })
  }

  hits.sort((a, b) => b.score - a.score)
  return hits.slice(0, limit).map(({ r, snippet }) => ({
    page: r.page,
    pageTitle: r.pageTitle,
    section: r.section,
    text: r.text,
    snippet,
  }))
}

/** 全部页面（导航用：空查询状态给入口，搜不到时给建议） */
const pages = index.pages.map((p) => ({ page: p.page, title: p.title, lede: p.lede }))

module.exports = { search, tokensOf, pages, count: records.length }
