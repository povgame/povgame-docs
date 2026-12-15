# [Povgame Docs](https://github.com/povgame/povgame-docs)
基于 Zipaper + Webpack 5 开发的 povgame 技术文档站（:5175），同时是跨仓库契约的存放处。

只写**技术层面**的事：系统怎么分层、请求怎么走、契约怎么定、怎么构建、怎么发布、怎么扩。
不写"某产品有哪些功能"——功能清单归产品自己的 README。

```bash
npm i
npm run dev      # http://localhost:5175/
npm run build    # 先重建搜索索引，产物写进 dist/
npm run index    # 只重建搜索索引
```

## 站点结构（配置驱动）

```
src/
  site.config.js          站点地图：4 章 27 页。加一页只改这里 + 建目录
  router.config.js        路由由 site.config 的 pages 自动生成，不用手写
  main.js                 入口：注册 App、ui-* 组件与 z-* 指令
  pages/
    App/                  布局（固定顶栏 + 侧栏 + 正文 + 本页目录）+ style.scss（全局变量与全站样式）
    <slug>/               一个内容页 = index.js（两行）+ template.html（普通 HTML）
  components/
    ui-search/            搜索（matcher.js 是纯函数，可单独测）
    ui-sider/             左侧全站目录树
    ui-toc/               右侧「本页内容」，观察 .main 自动生成
    ui-lightbox/          点图放大：点开才建 DOM，Esc / 点遮罩关闭
  directives/
    z-print.js            顶栏「打印当前页」：注入打印机图标 + window.print()
    z-theme.js            顶栏主题切换：注入日/月图标，写 data-theme 与 localStorage
  data/search-index.json  搜索索引，scripts/gen-search-index.js 生成
public/
  diagrams/*.svg          所有架构图。独立文件，不内嵌进页面（构建时整目录拷进 docs/）
scripts/gen-search-index.js  从各页 template.html 抽 h1/lede/h2/正文
plugins/template-loader.js   模板 → JSON
contracts/api/              契约副本（导出的 OpenAPI 放这里）
dist/                       构建产物
```

页面分四章（27 页），一级分类在顶栏，左侧只显示当前分类，章内再用 `group` 分小节：

- **产品说明**（3）：PovGame 是什么 · 产品矩阵 · 名词表
- **系统架构**（10）：系统全景 · 分层与边界 · 一次请求的链路 · 服务拆分 / 技术栈与版本 · AI 能力归属 / 安全基线 · 仓库、目录与命名 · 数据设计 · 数据字典
- **业务**（7）：登录体系 · 认证与令牌 · 租户与权限 / 文件与存储 / 实时通道 · 接口契约 / AI 能力接口
- **工程**（7）：本地环境 · 构建与打包 · 网关与部署 · 发布与上线 · 研发流程 · 维护与扩展 · 维护者技能地图

定位：PovGame 的技术百科——产品说明（平台与四个产品的关系）+ 系统架构 + 业务（四条总线对外的基础能力，写到接口与错误码）+ 工程（含网关路由、研发纪律）+ 维护者能力。不写具体产品的业务玩法（一盘棋怎么下、一篇文档怎么排版）；但**被所有产品共用的基础能力属于技术范围**，写在本站并写到可照着写代码的粒度。

## 代码风格：一次格式化，之后不再乱

规则由各仓库根的 `.prettierrc.json` + `.editorconfig` 决定，内容一致：

- `semi: false`、`singleQuote: true`、`printWidth: 100`、`trailingComma: "all"`、`endOfLine: "lf"`
- HTML 模板（页面和组件）用双引号、宽度 120
- 手写代码只按这个规则，别手动压行；`npm run format` 会把整个仓库回正好，`npm run format:check` 用来确认没有跑偏

几个例外，都是有原因的：

- **页面模板也走 prettier**（`htmlWhitespaceSensitivity: "strict"`）：只规范化缩进和超长标签的折行，
  中文段落原样保留，不会往里插空格。prettier 会把长行里的 `</b>` 拆成 `</b` + 换行 + `>`，
  `plugins/template-loader.js` 在解析前会把分裂的尖括号并回去，所以构建不受影响。
  结论：模板随便格式化，不要再手写对齐。
- **Markdown 不格式化**（`*.md` 在 `.prettierignore`）：中文段落按语义换行，交给 prettier 反而会被重排。
- **图（`public/diagrams/*.svg`）不格式化**：坐标密集，格式化后 diff 全是噪声。
- 其他语言：Java 用 google-java-format（AOSP，4 空格），Python 用 black，Go 用 gofmt；仓库根 `povgame/format.sh` 一次全跑。

## 样式：SCSS 文件，import 进来是字符串

每个组件/页面的样式都放在同目录的 `style.scss`，JS 里只做一件事：

```js
import css from "./style.scss";

export default defineElement({
  template,
  style: { content: css },   // zipaper 挂载时注入一次
});
```

- **`import css from "./style.scss"` 拿到的是编译后的 CSS 文本本身**，不是被 `style-loader`
  插进页面的副作用。构建里 `css-loader` 用 `exportType: "string"`、再串 `sass-loader`，
  所以字符串可以直接交给 `style.content`，注入时机和生命周期由框架管。
- 全站变量（`--bg` / `--fg` / `--bd` …）与深浅两套主题、正文排版、打印段都在
  `src/pages/App/style.scss`；组件样式只写自己前缀的类，不重复定义变量。
- 可以用 SCSS 变量、`@use`、嵌套；**别用 `@import` 引组件样式**——每个组件自己带，别串味。
- 不用 `style-loader`：样式进页面的唯一通道是 `style.content`，两套机制并存会出现
  "卸载了样式还在 / 顺序不可控"。

## 加一页

1. `src/site.config.js` 里对应 tab 的 `pages` 加 `{ slug, title }`
2. 建 `src/pages/<slug>/`，放 `index.js` + `template.html`
3. 完事——路由、左侧目录由配置生成；右侧「本页内容」自动扫 `h2`

## 布局与滚动

- 顶栏固定高 **64px**（`.top`），下面是 `.shell`：`height: calc(100vh - 64px); overflow: hidden`。
- 三列各自滚：`.sider` / `.main` / `.toc` 都是 `height: 100%; overflow-y: auto`，**整页不滚**。
  所以正文滚动时顶栏和左菜单不动，左菜单只在自身范围里滚。
- 任何"贴着内容走"的东西（目录高亮、跳转定位、切页复位）都要作用在 `.main` 这个容器上，
  别再监听 `window` 的 scroll、也别用 `window.scrollTo`——那是整页滚动的老写法。
- 窄屏（≤900px）左侧树隐藏，改回整页滚动：`body` 恢复 `overflow:auto`，**这条媒体查询别删**。
- 「打印当前页」是 `z-print` 指令，做的只是 `window.print()`；能不能打印好看全靠 `@media print`：
  隐藏 `.top/.sider/.toc/.foot`，`.main` 取消 flex 与滚动、铺满纸面。改布局时顺手核对这段。

## 顶栏按钮：写成指令，不写成组件

打印和主题切换是「给一个已有元素加点行为」，没有自己的模板、没有自己的状态，
所以放在 `src/directives/`，模板里直接 `<button z-print>` / `<button z-theme>`，
不用再套一层 `<ui-print>` 之类的空壳组件。

- `z-print`：往 `.print-ico` 里注入描边打印图标，点一下 `window.print()`。
- `z-theme`：注入日/月图标，点一下切 `data-theme`，并写 `localStorage` 的 `pg-theme`；
  首次进入按存档或 `prefers-color-scheme` 落地。

两条硬规矩（`update` 会在每次重渲染时被调用，不守就会重复绑事件、重复插图标）：

```js
if (el.__printBound) return // 绑定类副作用加实例标记
el.__printBound = true
```

- 图标一律内联 SVG，`stroke-width: 1.4`、`stroke: currentColor`、`width/height: 16`，
  `.ico` 给 `display: block`。别再用 `⎙` `☾` 这类字符 glyph——字形和基线由字体决定，
  换机器、换字号就会歪。
- 按钮的位置、间距、边框留在 `App/style.scss`（`.print-btn`、`.icon-btn`），
  指令只管行为与图标，别在 JS 里堆样式。

## 图：一律独立 SVG

结构、链路、状态机、判断分支都用图，不拿字符画凑数。规则只有一条：**图是文件，不嵌进页面**。

- 位置：`public/diagrams/<name>.svg`，一图一文件，命名用 kebab（`request-chain.svg`）。
- 引用：正文写 `<figure class="figure"><img src="./diagrams/xxx.svg" alt="…"><figcaption>一句话说明</figcaption></figure>`。
  `./` 相对路径在 dev 与 GitHub Pages 子目录下都成立（hash 路由不改变文档目录）。
- 构建：`config/webpack.config.js` 里的 `CopyPublic` 在 emit 后把 `public/` 除 `index.html` 外整目录拷进 `dist/`。
  dev 不用拷，webpack-dev-server 默认把 `public/` 挂在根上。
- 画法：`viewBox="0 0 1120 H"`，只用灰阶（白底、#f6f7f9 面板、#1f2328 文字、#9aa1ab 箭头）。
  深色主题靠 `filter: invert(.9) hue-rotate(180deg)` 反相，所以**别在图里放彩色**，一反相就难看。
- 字号：图会被缩到约 700px 宽显示，`t=18 / t-sm=15.5 / s=14.5 / s-xs=13` 是能看清的下限，别再调小。
- 留白（很容易踩）：画布底边到最后一行的基线留 **≥26px**（图外面还有一圈 1px 边框，贴着底边看起来就像压线）；
  面板里的说明文字距面板底边 **≥18px**；`text-anchor="end"` 的右上角注脚要从面板右边缩进 18px 再对齐，别顶到框线。
  一句总结的判断标准：把图缩到 40% 看，任何文字都不该碰到线或框。
- 放大：正文点任意 `.figure img` 会开全屏查看（`ui-lightbox`，不预建节点）；说明文字在 `figcaption` 里。
- 打印：`@media print` 里图去掉边框与反相、`break-inside: avoid`，一张图不跨页。

图的画布宽度统一 1120（个别图更宽会显得比邻页的图小一号，新增图请按 1120 排），高度按内容走，但底部留白按上面的下限收口。

改一张图 = 改一个 SVG 文件，页面一个字都不用动；改一张图的结构 = 直接用浏览器/编辑器打开那个 SVG 改坐标。
新加一张图：放进 `public/diagrams/`，在页面里写上面那段 `<figure>`，构建即可。


## 正文可用的块

| 写法 | 用途 |
| --- | --- |
| `<div class="flow"><div class="fl">…</div></div>` | 兜底用的字符图；结构/流程请改用上面的 `.figure` |
| `<div class="code"><div class="ln">…</div></div>` | 代码 / URL / 目录树（一行一个 `<div class="ln">`） |
| `<figure class="figure"><img src="./diagrams/x.svg">…</figure>` | 示意图（独立 SVG，见上节） |
| `<div class="note">…</div>` / `<div class="ok">…</div>` | 提醒 / 结论 |
| `<table><tr><th>…</th></tr>…</table>` | 表格（表头行会自动加灰底；宽屏下表头不换行、正文照常换行） |
| `<code>…</code>` | 行内代码 |

**缩进别用空格**：模板解析会吃掉行首空格，`flow` / `code` 的缩进一律写成 `style="padding-left:2ch"`。

## 几个约束（踩过才写下来的）

- **hash 路由**：`#/overview`…，不需要服务器重写规则
- **`publicPath` 分模式**：build 用相对 `./`（放子路径也能跑），dev 用绝对 `/`（相对路径会 404 白屏）
- **`historyApiFallback: false`**：开着会把未知路径都吐 index.html，配合相对 publicPath 就是白屏
- **布局只挂一次**：`createApp(App)` 直接挂 App，`router` 只登记内容页，别把 App 再注册成路由
- **标签两侧的空格会被吃掉**：`<a>`、`<code>` 紧贴中文时渲染出来没有间隔。要空隙就给行内元素加 `class="gap"`
  （`margin: 0 .3em`），别指望在模板里打空格；反过来说，正文里也尽量让标点承担分隔作用
- **仓库名统一链到 GitHub**：`https://github.com/povgame/<仓库名>`，写法是
  `<a class="repo"><code>povgame-xxx</code><span class="repo-ext">↗</span></a>`（箭头 hover 才淡入）
- **模板表达式不支持函数调用**：只能属性 / 三元 / 算术。`z-bind:class="navCls('/x')"` 会静默变 `undefined`
- **没有 `z-for` / `z-if` / `{{ }}`**：动态列表用 `z-html` 拼字符串 + 事件委托
- **组件的值是 `ref()`**：`data()` 里 `q: ref("")`，赋值 `this.q = x` 才触发重渲染
- **点击目录不能写 `location.hash`**：hash 是路由，写 `#sec-1` 会被当成新路由；定位用 `.main.scrollTo`
- **theme 走 CSS 变量**：`<html data-theme="dark">` 一处切换
- **样式写在 `.scss` 里**：JS 只 `import css from "./style.scss"`，不写 CSS 字符串（见上节）

## 搜索

- 索引是**构建期**从 `template.html` 抽的，页面改了要重新 build
- 匹配逻辑在 `components/ui-search/matcher.js`（纯函数）
- 交互在 `components/ui-search/index.js`：⌘K 聚焦、↑↓ 选择、Enter 跳转、Esc 关闭
- 面板有三种状态，别只改其中一种：
  - 有命中 → 条目列表，`↑↓` 可在结果间移动，脚注右侧显示条数
  - 无命中 → 「没有找到」+ 一句改写提示 + 固定三页入口（概览 / 一次请求的链路 / 接口契约）
  - 空查询（刚聚焦） → 「从这里开始」+6 个主线页面（`PICKS` 常量，按接手顺序排）
  - 两种情况下的入口行都带 `data-page`，点击走 `openTo()` 直接跳路由；搜索结果的行走 `data-i`
- 脚注是 `position: sticky`，结果多时一直贴面板底部

## 契约

`contracts/api/` 放导出的 OpenAPI（server 用 springdoc、agent/tools 用 FastAPI 的 `/openapi.json`）。
规矩：**先改接口 → 再导出契约 → 再改客户端**，顺序反了六端会各自理解出一套接口。

## 许可证

本项目采用 [Business Source License 1.1（BSL 1.1）](LICENSE)，具体条款请参阅 [LICENSE 文件](LICENSE)。
