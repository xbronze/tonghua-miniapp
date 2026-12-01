// 未来课程：今天及以后所有待上课次，按日期分组展示，帮老师掌握整体排课安排
const teacherApi = require('../../api/teacher')
const status = require('../../utils/status')

const WEEK_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function fmtDate(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

Page({
  data: {
    groups: [],
    isEmpty: false
  },

  async onShow() {
    try {
      const sessions = (await teacherApi.getUpcoming()).map(s =>
        Object.assign({}, s, { statusInfo: status.session(s.status) }))
      this.setData({ groups: this.buildGroups(sessions), isEmpty: sessions.length === 0 })
    } catch (e) {
      // 请求失败提示已由统一封装 Toast，保持页面空态
      this.setData({ groups: [], isEmpty: true })
    }
  },

  // 按上课日期分组，组头标注今天/明天
  buildGroups(sessions) {
    const now = new Date()
    const todayKey = fmtDate(now)
    const tomorrowKey = fmtDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
    const byDate = new Map()
    sessions.forEach(s => {
      const key = s.dateText || ''
      if (!byDate.has(key)) byDate.set(key, [])
      byDate.get(key).push(s)
    })
    const groups = []
    byDate.forEach((list, date) => {
      const d = new Date(date.replace(/-/g, '/'))
      const valid = !isNaN(d.getTime())
      groups.push({
        date,
        title: valid ? (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + WEEK_LABELS[d.getDay()] : date,
        badge: date === todayKey ? '今天' : (date === tomorrowKey ? '明天' : ''),
        list
      })
    })
    return groups
  },

  goRoster(e) {
    wx.navigateTo({ url: '/package-teacher/roster/index?sessionId=' + e.currentTarget.dataset.id })
  }
})
