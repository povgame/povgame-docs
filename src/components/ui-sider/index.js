import { defineElement, ref } from 'zipaper'
import template from './template.html'
import css from './style.scss'
import { tabs } from '../../site.config.js'

// 左侧目录：只显示当前一级分类下的页面，组内按 group 分出小标题。
// 一级分类本身在顶栏，这里不再重复列出其它分类。
export default defineElement({
  template,

  style: {
    content: css,
  },

  data() {
    return { html: ref('') }
  },

  created() {
    this._onHash = () => this.render()
    window.addEventListener('hashchange', this._onHash)
    this.render()
  },

  beforeDestroy() {
    window.removeEventListener('hashchange', this._onHash)
  },

  methods: {
    render() {
      const slug = ((location.hash || '').replace(/^#/, '').split('?')[0] || '/').replace(/^\//, '')
      const tab = tabs.find((t) => t.pages.some((p) => p.slug === slug)) || tabs[0]
      let lastGroup = null
      const items = tab.pages
        .map((p) => {
          let head = ''
          if (p.group && p.group !== lastGroup) {
            head = `<div class="sub">${p.group}</div>`
            lastGroup = p.group
          }
          const on = p.slug === slug ? ' on' : ''
          return `${head}<a class="item${on}" href="#/${p.slug}">${p.title}</a>`
        })
        .join('')
      // 一级分类已在顶栏高亮，这里不再重复标题，直接列页面
      this.html = items
      // 当前页可能落在列表下方，把它滚进视野（只动侧栏自己的滚动条）
      setTimeout(() => {
        const side = document.querySelector('.sider')
        const on = side && side.querySelector('.item.on')
        if (!side || !on) return
        const a = on.getBoundingClientRect()
        const b = side.getBoundingClientRect()
        if (a.top < b.top + 8 || a.bottom > b.bottom - 8) {
          side.scrollTop += a.top - b.top - b.height / 2 + a.height / 2
        }
      }, 160)
    },
  },
})
