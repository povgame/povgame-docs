import { createApp } from 'zipaper'
import router from './router.config.js'
import App from './pages/App/index.js'
import uiSearch from './components/ui-search/index.js'
import uiSider from './components/ui-sider/index.js'
import uiToc from './components/ui-toc/index.js'
import uiLightbox from './components/ui-lightbox/index.js'
import zPrint from './directives/z-print.js'
import zTheme from './directives/z-theme.js'

createApp(App)
  .use(router)
  .component('ui-search', uiSearch)
  .component('ui-sider', uiSider)
  .component('ui-toc', uiToc)
  .component('ui-lightbox', uiLightbox)
  .directive('print', zPrint)
  .directive('theme', zTheme)
  .mount(document.getElementById('root'))

if (!location.hash || location.hash === '#' || location.hash === '#/') {
  location.replace('#/product')
}
