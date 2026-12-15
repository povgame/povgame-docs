// 路由表由 site.config.js 生成：加一页只改配置文件，不用动这里。
// 布局（App）由 createApp 挂载，这里只登记内容页。
import { defineRouter } from 'zipaper'
import { pages } from './site.config.js'

export default defineRouter({
  routers: [{ path: '/', redirect: '/product' }].concat(
    pages.map((p) => ({
      path: '/' + p.slug,
      component: () => import('./pages/' + p.slug + '/index.js'),
    })),
  ),
})
