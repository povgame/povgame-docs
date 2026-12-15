import { defineDirective } from 'zipaper'

// 主题切换：读写 localStorage、跟随系统偏好、切换 <html data-theme>，全在这一个指令里。
// 图标是 SVG（月亮 / 太阳），不用 ☾ ☀ 这类字符——不同字体下形状和基线都不一样。
const MOON = `<svg class="ico" viewBox="0 0 16 16" width="16" height="16" fill="none"
  stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"
  aria-hidden="true">
  <path d="M9.4 2.1a5.6 5.6 0 1 0 4.4 7.7 4.7 4.7 0 0 1-4.4-7.7Z" />
</svg>`

const SUN = `<svg class="ico" viewBox="0 0 16 16" width="16" height="16" fill="none"
  stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"
  aria-hidden="true">
  <circle cx="8" cy="8" r="3" />
  <path d="M8 1.2v1.5M8 13.3v1.5M1.2 8h1.5M13.3 8h1.5M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" />
</svg>`

const KEY = 'pg-theme'

function apply(theme) {
  document.documentElement.setAttribute('data-theme', theme)
  localStorage.setItem(KEY, theme)
  return theme
}

function paint(el, theme) {
  el.innerHTML = theme === 'dark' ? SUN : MOON
  el.setAttribute('title', theme === 'dark' ? '切到浅色' : '切到深色')
  el.setAttribute('aria-label', el.getAttribute('title'))
  el.__theme = theme
}

function bind(el) {
  if (el.__themeBound) return
  el.__themeBound = true

  const saved = localStorage.getItem(KEY)
  const theme = apply(
    saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  )
  paint(el, theme)

  el.addEventListener('click', () => paint(el, apply(el.__theme === 'dark' ? 'light' : 'dark')))
}

export default defineDirective({
  created(el) {
    bind(el)
  },
  update(el) {
    bind(el)
  },
})
