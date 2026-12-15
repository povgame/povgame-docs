const { parseTemplate } = require('xhtml-to-json')

// 有些 HTML 格式化器（prettier 的 html printer）在长行里会把标签拆成 "<b\n  >"，
// xhtml-to-json 遇到这种分裂标签会直接报 childNodes undefined。
// 解析前先把分裂的尖括号并回去，这样"格式化过一遍"的模板也能构建。
function normalize(source) {
  return source.replace(/<(\/?)([a-zA-Z0-9:-]+)\s*\n\s+>/g, '<$1$2>')
}

module.exports = function (source) {
  return `export default ${JSON.stringify(parseTemplate(normalize(source)).toJson())}`
}
