import { defineElement, ref } from 'zipaper'
import template from './template.html'
import css from './style.scss'
import matcher from './matcher.js'

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ESC[c])
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** 空态/首屏推荐的入口：一条主线读下来最该先看的几页 */
const PICKS = ['product', 'overview', 'request', 'login', 'api', 'env']

/** 单次替换做高亮：多个词合成一个正则，避免「替换结果被再次替换」把自己套娃 */
function highlight(text, tokens) {
  let out = esc(text)
  if (!tokens.length) return out
  const re = new RegExp('(' + tokens.map(escRe).join('|') + ')', 'gi')
  return out.replace(re, '<mark>$1</mark>')
}

export default defineElement({
  template,

  // 组件自带样式：框架在挂载时注入一次，卸载后仍留着（无副作用）
  style: {
    content: css,
  },

  data() {
    return {
      q: ref(''),
      open: ref(false),
      html: ref(''),
      hint: ref(''),
      active: ref(0),
    }
  },

  created() {
    // 组件自己管 ⌘K：App 不需要知道搜索框在哪
    this._docKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (this._ref.input) this._ref.input.focus()
      }
    }
    document.addEventListener('keydown', this._docKey)
  },

  beforeDestroy() {
    document.removeEventListener('keydown', this._docKey)
  },

  methods: {
    onFocus() {
      this.open = true
      this.render()
    },

    onBlur() {
      // 延迟关闭：先让面板上的 click 走完
      setTimeout(() => {
        this.open = false
      }, 160)
    },

    onInput(event) {
      this.q = event.target.value
      this.active = 0
      this.open = true
      this.render()
    },

    onKey(event) {
      if (event.key === 'Escape') {
        this.open = false
        this.q = ''
        this.render()
        return
      }
      if (!this.results || !this.results.length) return

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        this.active = (this.active + 1) % this.results.length
        this.render()
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        this.active = (this.active + this.results.length - 1) % this.results.length
        this.render()
      } else if (event.key === 'Enter') {
        event.preventDefault()
        this.go(this.active)
      }
    },

    // mousedown 时别让 input 失焦，否则面板先被关掉，click 根本到不了
    hold(event) {
      event.preventDefault()
    },

    pick(event) {
      const page = event.target.closest('[data-page]')
      if (page) {
        this.openTo(page.getAttribute('data-page'))
        return
      }
      const el = event.target.closest('[data-i]')
      if (!el) return
      this.go(Number(el.getAttribute('data-i')))
    },

    openTo(page) {
      location.hash = '#/' + page
      this.open = false
      this.q = ''
      this.html = ''
      this.hint = ''
      if (this._ref.input) this._ref.input.blur()
    },

    /** 把若干页渲染成可点击的一行一条（标题 + 一句话） */
    entries(pages, tokens) {
      return pages
        .map(
          (p) => `<div class="sr" data-page="${p.page}">
            <div class="sr-top"><b>${tokens ? highlight(p.title, tokens) : esc(p.title)}</b></div>
            <div class="sr-x">${tokens ? highlight(p.lede, tokens) : esc(p.lede)}</div>
          </div>`,
        )
        .join('')
    },

    go(i) {
      const item = this.results[i]
      if (!item) return
      location.hash = '#/' + item.page
      this.open = false
      this.q = ''
      this.html = ''
      this.hint = ''
      if (this._ref.input) this._ref.input.blur()
    },

    render() {
      const tokens = matcher.tokensOf(this.q)
      this.results = tokens.length ? matcher.search(this.q) : []

      if (!tokens.length) {
        const picked = PICKS.map((k) => matcher.pages.find((p) => p.page === k)).filter(Boolean)
        this.html = `<div class="sr-group">从这里开始</div>${this.entries(picked)}`
        this.hint = ''
        return
      }

      if (!this.results.length) {
        const near = ['product', 'overview', 'request', 'api']
          .map((k) => matcher.pages.find((p) => p.page === k))
          .filter(Boolean)
        this.html =
          `<div class="sr-empty">
            <div class="sr-empty-h">没有找到「${esc(this.q)}」</div>
            <div class="sr-empty-s">换个更短的词试试，比如只留一个关键词；也可以从下面几页进去。</div>
          </div>` + this.entries(near)
        this.hint = '0 条'
        return
      }

      this.html = this.results
        .map((item, i) => {
          // 只对文本片段做高亮，标签另外拼，避免转义后再回填
          const title = highlight(item.pageTitle, tokens)
          const section = item.section
            ? `<span class="sr-sep">›</span><span>${highlight(item.section, tokens)}</span>`
            : ''
          return `<div class="sr${i === this.active ? ' on' : ''}" data-i="${i}">
            <div class="sr-top"><b>${title}</b>${section}</div>
            <div class="sr-x">${highlight(item.snippet, tokens)}</div>
          </div>`
        })
        .join('')

      this.hint = `${this.results.length} 条`
    },
  },
})
