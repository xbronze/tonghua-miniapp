/**
 * 金额格式化：分 → 元
 */
function fen2yuan(fen) {
  if (fen === null || fen === undefined) {
    return '0.00'
  }
  return (Number(fen) / 100).toFixed(2)
}

/**
 * 时间格式化：'09:00:00' → '09:00'
 */
function hhmm(time) {
  if (!time) {
    return ''
  }
  return String(time).slice(0, 5)
}

/**
 * 日期显示：'2026-11-20' → '11月20日 周五'
 */
function friendlyDate(date) {
  if (!date) {
    return ''
  }
  const d = new Date(String(date).replace(/-/g, '/'))
  if (isNaN(d.getTime())) {
    return date
  }
  const weeks = ['日', '一', '二', '三', '四', '五', '六']
  return `${d.getMonth() + 1}月${d.getDate()}日 周${weeks[d.getDay()]}`
}

/**
 * 预约状态文案
 */
const BOOKING_STATUS_TEXT = {
  BOOKED: '已预约',
  COMPLETED: '已完成',
  CANCELLED: '已取消',
  NO_SHOW: '已旷课',
  ABSENT: '已请假'
}

function bookingStatusText(status) {
  return BOOKING_STATUS_TEXT[status] || status || ''
}

/**
 * 权益类型文案
 */
const ASSET_TYPE_TEXT = {
  CARD: '次卡',
  MONTHLY: '通兑月卡',
  SINGLE: '单次课'
}

function assetTypeText(type) {
  return ASSET_TYPE_TEXT[type] || type || ''
}

module.exports = { fen2yuan, hhmm, friendlyDate, bookingStatusText, assetTypeText }
