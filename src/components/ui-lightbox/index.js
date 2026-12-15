import { defineElement } from 'zipaper'
import template from './template.html'
import css from './style.scss'

// 图上点击 → 原尺寸查看。图的正文在 700px 宽里必然缩得小，放大看细节靠它。
// 不放进模板里当常驻节点：只有真正点开时才建 DOM，关掉就拆。
export default defineElement({
  template,

  style: {
    content: css,
  },

  created() {
    this._open = (event) => {
      const img = event.target.closest ? event.target.closest('.figure img') : null
      if (!img) return
      this.show(img.src, img.alt)
    }
    this._esc = (event) => {
      if (event.key === 'Escape') this.close()
    }
    document.addEventListener('click', this._open)
    document.addEventListener('keydown', this._esc)
  },

  beforeDestroy() {
    document.removeEventListener('click', this._open)
    document.removeEventListener('keydown', this._esc)
    this.close()
  },

  methods: {
    show(src, alt) {
      this.close()
      const box = document.createElement('div')
      box.className = 'lb'
      box.innerHTML = '<img src="' + src + '" alt="">' + (alt ? '<p class="cap"></p>' : '')
      if (alt) box.querySelector('.cap').textContent = alt
      box.addEventListener('click', () => this.close())
      document.body.appendChild(box)
      this._box = box
    },

    close() {
      if (this._box) {
        this._box.remove()
        this._box = null
      }
    },
  },
})
