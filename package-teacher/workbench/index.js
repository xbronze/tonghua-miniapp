// 老师工作台：今日课表卡片 → 快捷入口（扫码核销、我的课程）→ 日期切换
// 区块对齐详细设计 §11.1.2 ㉒；mock 数据只覆盖 11-12 ~ 11-14 三天
const teacherApi = require('../../api/teacher')
const status = require('../../utils/status')

// mock 日期轴：prev/next 在这三天内移动
const DATE_AXIS = [
  { dateText: '2026-11-12', label: '昨天' },
  { dateText: '2026-11-13', label: '今天' },
  { dateText: '2026-11-14', label: '明天' }
]

Page({
  data: {
    dateIndex: 1,
    dateLabel: '今天',
    sessions: [],
    isEmpty: false
  },

  onLoad() {
    this.load(1)
  },

  async load(index) {
    const axis = DATE_AXIS[index]
    const sessions = (await teacherApi.getSessions(axis.dateText)).map(s =>
      Object.assign({}, s, { statusInfo: status.booking(s.status) })
    )
    this.setData({ dateIndex: index, dateLabel: axis.label, sessions, isEmpty: sessions.length === 0 })
  },

  prev() {
    if (this.data.dateIndex > 0) this.load(this.data.dateIndex - 1)
    else wx.showToast({ title: 'mock 仅覆盖近三天', icon: 'none' })
  },

  next() {
    if (this.data.dateIndex < DATE_AXIS.length - 1) this.load(this.data.dateIndex + 1)
    else wx.showToast({ title: 'mock 仅覆盖近三天', icon: 'none' })
  },

  goRoster(e) {
    wx.navigateTo({ url: '/package-teacher/roster/index?sessionId=' + e.currentTarget.dataset.id })
  },

  goScan() {
    wx.navigateTo({ url: '/package-teacher/checkin/index' })
  },

  goMyCourses() {
    wx.showToast({ title: '我的课程页待接入', icon: 'none' })
  }
})
