import { defineDirective } from 'zipaper'

// 打印当前页：一个指令搞定，不再单独占一个组件。
// 按钮里放一个空的 <span class="print-ico">，图标由这里注入（SVG 而不是字符，字形不会随字体变样）。
const ICON = `<svg class="ico" viewBox="0 0 16 16" width="15" height="15" fill="none"
  stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"
  aria-hidden="true">
  <path d="M4.6 6V2.6h6.8V6" />
  <path d="M4.6 9.2h6.8v4.2H4.6z" />
  <rect x="1.6" y="6" width="12.8" height="5.4" rx="1.2" />
  <circle cx="12.4" cy="7.9" r="0.55" fill="currentColor" stroke="none" />
</svg>`

function bind(el) {
  if (el.__printBound) return
  el.__printBound = true

  const slot = el.querySelector('.print-ico')
  if (slot) slot.innerHTML = ICON

  el.addEventListener('click', () => window.print())
}

export default defineDirective({
  created(el) {
    bind(el)
  },
  update(el) {
    bind(el)
  },
})
