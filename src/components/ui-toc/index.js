import { defineElement, ref } from 'zipaper'
import template from './template.html'
import css from './style.scss'

// 本页目录（右侧「本页内容」）
// 页面正文是静态 HTML、且是异步渲染的，所以不靠"等多久"，靠观察 .main 里的新增节点。
// 注意：点击不能改 location.hash —— hash 是路由，写 #sec-1 会被当成一条新路由。
// 正文在 .main 里自己滚动（整页不滚），所以监听与定位都针对 .main 这个容器。
const OFFSET = 100

export default defineElement({
  template,

  style: {
    content: css,
  },

  data() {
    return { html: ref(''), items: ref([]) }
  },

  created() {
    this._obs = null
    this._onHash = () => {
      this.attach()
      // 路由切换后 DOM 不是立刻换掉，稍等一下再扫一次
      setTimeout(() => this.rebuild(), 60)
    }
    window.addEventListener('hashchange', this._onHash)
    this._onScroll = () => this.syncActive()
    this.mainEl = document.querySelector('.main')
    if (this.mainEl) this.mainEl.addEventListener('scroll', this._onScroll, { passive: true })
    this.attach()
  },

  beforeDestroy() {
    window.removeEventListener('hashchange', this._onHash)
    if (this.mainEl) this.mainEl.removeEventListener('scroll', this._onScroll)
    if (this._obs) this._obs.disconnect()
  },

  methods: {
    // 观察 .main 的内容变化，正文一渲染出来就重建目录
    attach() {
      const main = document.querySelector('.main')
      if (!main) {
        setTimeout(() => this.attach(), 100)
        return
      }
      this.rebuild()
      if (this._obs) this._obs.disconnect()
      this._obs = new MutationObserver(() => this.rebuild())
      this._obs.observe(main, { childList: true, subtree: true })
    },

    rebuild() {
      const holder = document.querySelector('.main router')
      if (!holder) return
      const heads = [].slice.call(holder.querySelectorAll('h2'))
      if (!heads.length) return

      const next = heads.map((el, i) => {
        if (!el.id) el.id = 'sec-' + (i + 1)
        return { id: el.id, text: el.textContent.trim() }
      })
      const key = next.map((x) => x.id + x.text).join('|')
      if (key === this._key) return // 没变化就别重排，避免滚动时反复重建
      this._key = key
      this.items = next
      this.html = next.map((it, i) => `<a class="toc-item" data-i="${i}">${it.text}</a>`).join('')
      this.syncActive()
    },

    // 高亮当前阅读位置：最后一个越过基准线的 h2
    syncActive() {
      if (!this.items || !this.items.length) return
      const main = this.mainEl || document.querySelector('.main')
      if (!main) return
      const base = main.getBoundingClientRect().top
      let active = 0
      this.items.forEach((it, i) => {
        const el = document.getElementById(it.id)
        if (el && el.getBoundingClientRect().top - base <= OFFSET + 8) active = i
      })
      const links = [].slice.call(document.querySelectorAll('.toc-list .toc-item'))
      links.forEach((a, i) => a.classList.toggle('on', i === active))
    },

    pick(event) {
      const el = event.target.closest('[data-i]')
      if (!el || !this.items) return
      const target = document.getElementById(this.items[Number(el.getAttribute('data-i'))].id)
      const main = this.mainEl || document.querySelector('.main')
      if (!target || !main) return
      const delta = target.getBoundingClientRect().top - main.getBoundingClientRect().top
      main.scrollTo({ top: main.scrollTop + delta - 20, behavior: 'smooth' })
    },
  },
})
