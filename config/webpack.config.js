const path = require('path')
const fs = require('fs')
const HtmlWebpackPlugin = require('html-webpack-plugin')

const isProd = process.argv.includes('production')

// 静态资源（图、图标）：public/ 下的东西不会自动进 dist/，构建完手动拷一次。
// 开发期不用拷：webpack-dev-server 默认就把 public/ 挂在站点根上。
class CopyPublic {
  apply(compiler) {
    compiler.hooks.afterEmit.tap('CopyPublic', (compilation) => {
      const out = compilation.outputOptions.path
      const src = path.resolve(__dirname, '../public')
      for (const name of fs.readdirSync(src)) {
        if (name === 'index.html') continue
        fs.cpSync(path.join(src, name), path.join(out, name), { recursive: true })
      }
    })
  }
}

module.exports = {
  entry: path.resolve(__dirname, '../src/main.js'),
  output: {
    path: path.resolve(__dirname, '../dist'), // 产物落 dist/，GitHub Pages 直接发这个目录
    filename: isProd ? '[name].[contenthash:8].js' : '[name].js',
    // build 用相对路径 "./"：产物放在哪个子目录都能跑（GitHub Pages 的 /povgame-docs/、
    // 以后换自定义域名都不用改配置）；hash 路由不改文档 URL 的目录，相对解析是安全的。
    // dev server 不接受相对 publicPath（会 404 → 白屏），必须给绝对的 "/"。
    publicPath: isProd ? './' : '/',
    clean: true,
  },
  resolve: { extensions: ['.js', '.scss'] },
  module: {
    rules: [
      // .html 模板 → parseTemplate(source).toJson()
      // public/index.html 是 HtmlWebpackPlugin 的骨架，不能走模板 loader
      {
        test: /\.html$/,
        exclude: path.resolve(__dirname, '../public'),
        use: path.resolve(__dirname, '../plugins/template-loader.js'),
      },
      // 样式：import css from "./style.scss" 拿到的是编译后的 CSS 字符串本身，
      // 交给 zipaper 的 style.content 注入（由框架统一管理生命周期），不在这里插入 <style>。
      // 所以 css-loader 用 exportType: "string" 直接导出文本，而不是走 style-loader。
      {
        test: /\.s?css$/,
        use: [
          { loader: 'css-loader', options: { exportType: 'string' } },
          { loader: 'sass-loader', options: { api: 'modern-compiler' } },
        ],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({ template: path.resolve(__dirname, '../public/index.html') }),
    new CopyPublic(),
  ],
  devServer: {
    port: 5175,
    historyApiFallback: false, // hash 路由不需要，开着反而会把 404 的 js 换回 index.html
    hot: true,
  },
}
