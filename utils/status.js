// 状态 → 文案与配色映射（对齐详细设计 §11.1.5 配色令牌）
// 页面在 setData 前调用，把映射结果并入数据对象供 wxml 直接渲染

const BOOKING = {
  BOOKED: { text: '待上课', cls: 'tag-primary' },
  COMPLETED: { text: '已完成', cls: 'tag-success' },
  CANCELLED: { text: '已取消', cls: 'tag-gray' },
  NO_SHOW: { text: '爽约', cls: 'tag-error' },
  ABSENT: { text: '缺勤', cls: 'tag-error' }
}

const SESSION = {
  OPEN: { text: '待上课', cls: 'tag-primary' },
  FULL: { text: '已约满', cls: 'tag-warning' },
  FINISHED: { text: '已结束', cls: 'tag-gray' },
  CANCELLED: { text: '已取消', cls: 'tag-gray' }
}

const ASSET = {
  ACTIVE: { text: '生效中', cls: 'tag-success' },
  USED_UP: { text: '已用完', cls: 'tag-gray' },
  EXPIRED: { text: '已过期', cls: 'tag-gray' },
  REFUNDED: { text: '已退款', cls: 'tag-warning' }
}

const COMMISSION = {
  SETTLED: { text: '已结算', cls: 'tag-success' },
  PENDING: { text: '待结算', cls: 'tag-warning' },
  CANCELLED: { text: '已取消', cls: 'tag-gray' }
}

const MESSAGE_TYPE = { SYSTEM: '系统', COLLECT: '采集', REPLY: '回复' }
const AUDIENCE = { ADULT: '成人', CHILD: '少儿', ELDER: '长者' }
const CATEGORY = { Cultural: '文化类', Sports: '体育类' }
const ROLE = { STUDENT: '学员', TEACHER: '老师', DISTRIBUTOR: '分销员', OPERATOR: '运营', ADMIN: '管理员' }

function fallback(map, key) {
  return map[key] || { text: key, cls: 'tag-gray' }
}

// 逗号串（多选字段）→ 中文文案，如 "CHILD,ADULT" → "少儿、成人"
function joinLabels(map, value) {
  return String(value || '')
    .split(',')
    .filter(Boolean)
    .map(key => map[key] || key)
    .join('、')
}

module.exports = {
  booking: key => fallback(BOOKING, key),
  session: key => fallback(SESSION, key),
  asset: key => fallback(ASSET, key),
  commission: key => fallback(COMMISSION, key),
  messageType: key => MESSAGE_TYPE[key] || key,
  audience: key => AUDIENCE[key] || key,
  audienceText: value => joinLabels(AUDIENCE, value),
  category: key => CATEGORY[key] || key,
  categoryText: value => joinLabels(CATEGORY, value),
  role: key => ROLE[key] || key
}
