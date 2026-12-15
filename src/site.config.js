/**
 * 站点地图：一处定义 → 生成路由、顶部一级导航、左侧目录、搜索索引
 * 加一页 = 在 pages 里加一行 + 建对应目录（index.js + template.html）
 *
 * 一级分类按「读者的意图」切，不按技术层切：
 *   产品说明 = 这是什么、有哪几个产品、谁会来用
 *   系统架构 = 它是怎么搭起来的
 *   业务     = 它对外提供哪些基础能力（可被任何产品调用）
 *   工程     = 怎么把它跑起来、发出去、长期维护
 * group 是可选的二级分组，只在左侧目录里显示为小标题。
 */
export const tabs = [
  {
    id: 'product',
    label: '产品说明',
    pages: [
      { slug: 'product', title: 'PovGame 是什么' },
      { slug: 'products', title: '产品矩阵' },
      { slug: 'glossary', title: '名词表' },
    ],
  },
  {
    id: 'arch',
    label: '系统架构',
    pages: [
      { slug: 'overview', title: '系统全景', group: '骨架' },
      { slug: 'layers', title: '分层与边界', group: '骨架' },
      { slug: 'request', title: '一次请求的链路', group: '骨架' },
      { slug: 'services', title: '服务拆分', group: '骨架' },
      { slug: 'stack', title: '技术栈与版本', group: '选型' },
      { slug: 'ai', title: 'AI 能力归属', group: '选型' },
      { slug: 'security', title: '安全基线', group: '约束' },
      { slug: 'repo', title: '仓库、目录与命名', group: '约束' },
      { slug: 'data', title: '数据设计', group: '约束' },
      { slug: 'dictionary', title: '数据字典', group: '约束' },
    ],
  },
  {
    id: 'biz',
    label: '业务',
    pages: [
      { slug: 'login', title: '登录体系', group: '身份' },
      { slug: 'auth', title: '认证与令牌', group: '身份' },
      { slug: 'tenancy', title: '租户与权限', group: '身份' },
      { slug: 'storage', title: '文件与存储', group: '数据与文件' },
      { slug: 'realtime', title: '实时通道', group: '通道与契约' },
      { slug: 'api', title: '接口契约', group: '通道与契约' },
      { slug: 'ai-api', title: 'AI 能力接口', group: 'AI 与算力' },
    ],
  },
  {
    id: 'ops',
    label: '工程',
    pages: [
      { slug: 'env', title: '本地环境' },
      { slug: 'build', title: '构建与打包' },
      { slug: 'gateway', title: '网关与部署' },
      { slug: 'release', title: '发布与上线' },
      { slug: 'workflow', title: '研发流程' },
      { slug: 'maintain', title: '维护与扩展' },
      { slug: 'skills', title: '维护者技能地图' },
    ],
  },
]

/** 所有页面摊平 */
export const pages = tabs.reduce(
  (all, tab) => all.concat(tab.pages.map((p) => ({ ...p, tab: tab.id }))),
  [],
)

/** slug → 所属章节 id */
export const tabOf = (slug) => (pages.find((p) => p.slug === slug) || {}).tab || tabs[0].id
