// 历史授课记录：课时汇总统计 → 记录列表（日期、课程、到课与缺勤人数）→ 明细（只读名单快照，后续接入）
// 区块对齐详细设计 §11.1.2 ㉖
const teacherApi = require('../../api/teacher')

const WEEK_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

Page({
  data: {
    list: [],
    totals: { sessions: 0, attended: 0, absent: 0 }
  },

  async onShow() {
    const list = await teacherApi.getHistory()
    const rows = list.map(item => {
      const date = item.dateText ? item.dateText.split('-') : []
      const weekday = item.dateText ? WEEK_LABELS[new Date(item.dateText.replace(/-/g, '/')).getDay()] : ''
      return Object.assign({}, item, {
        monthDay: date.length === 3 ? date[1] + '/' + date[2] : item.dateText,
        weekday
      })
    })
    this.setData({
      list: rows,
      totals: {
        sessions: list.length,
        attended: list.reduce((n, item) => n + (item.attended || 0), 0),
        absent: list.reduce((n, item) => n + (item.absent || 0), 0)
      }
    })
  },

  goDetail() {
    wx.showToast({ title: '名单快照明细待接入', icon: 'none' })
  }
})
