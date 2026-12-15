import { defineElement, ref } from 'zipaper'
import template from './template.html'
import css from './style.scss'
import { tabs, pages, tabOf } from '../../site.config.js'

// 布局：顶栏（品牌 / 搜索 / 右侧按钮）固定，下面一条一级导航（产品说明 / 系统架构 / 业务 / 工程），
// 再下面是 侧栏 + 正文 + 本页目录 三列。三列各自内部滚动，页面整体不滚：顶栏和左菜单永远不动。
// 这里只放"骨架与排版"，导航、搜索、目录、打印各自是组件，改一处不影响别处。
const currentSlug = () =>
  ((location.hash || '').replace(/^#/, '').split('?')[0] || '/').replace(/^\//, '')

export default defineElement({
  template,

  data() {
    const slug = currentSlug() || pages[0].slug
    const tab = tabs.find((t) => t.id === tabOf(slug))
    const page = pages.find((p) => p.slug === slug)
    return {
      nav: ref(''),
      crumb: ref(`${tab.label}${page ? ' / ' + page.title : ''}`),
    }
  },

  created() {
    // 一级导航：一个 tab 一项，当前项带下划线；点它进该章第一页
    const renderNav = (slug) => {
      const on = tabOf(slug)
      this.nav = tabs
        .map((t) => {
          const cls = t.id === on ? 'nav-item on' : 'nav-item'
          return `<a class="${cls}" href="#/${t.pages[0].slug}">${t.label}</a>`
        })
        .join('')
    }

    const sync = () => {
      const slug = currentSlug() || pages[0].slug
      const tab = tabs.find((t) => t.id === tabOf(slug))
      const page = pages.find((p) => p.slug === slug)
      this.crumb = `${tab ? tab.label : ''}${page ? ' / ' + page.title : ''}`
      document.title = `${page ? page.title : 'PovGame'} · PovGame 技术文档`
      renderNav(slug)
      const main = document.querySelector('.main')
      if (main) main.scrollTop = 0
    }
    window.addEventListener('hashchange', sync)
    this._sync = sync
    sync()
  },

  beforeDestroy() {
    window.removeEventListener('hashchange', this._sync)
  },

  style: {
    content: css,
  },
})
