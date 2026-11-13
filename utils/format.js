// 通用格式化工具
// 金额：服务端按分存储，前端只做展示转换（概设：实付金额服务端计算，前端不参与）
function formatMoney(fen) {
  if (fen === null || fen === undefined) return '0.00'
  return (fen / 100).toFixed(2)
}

function formatDate(ts, withTime) {
  if (!ts) return ''
  const d = new Date(ts)
  const p = n => String(n).padStart(2, '0')
  const base = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
  if (!withTime) return base
  return base + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}

module.exports = { formatMoney, formatDate }
