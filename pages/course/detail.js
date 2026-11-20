const { get } = require('../../utils/request')
const fmt = require('../../utils/format')

Page({
  data: {
    id: null,
    course: null,
    sessions: [],
    loading: true
  },

  onLoad(options) {
    this.setData({ id: options.id })
    this.loadDetail()
    this.loadSessions()
  },

  loadDetail() {
    get(`/api/user/catalog/course/${this.data.id}`, {}, { silent: true })
      .then((course) => {
        this.setData({
          course: {
            ...course,
            priceText: course.price > 0 ? `¥${fmt.fen2yuan(course.price)}` : '免费'
          }
        })
      })
      .catch(() => {})
  },

  loadSessions() {
    get('/api/user/catalog/session/list', { courseId: this.data.id }, { silent: true })
      .then((list) => {
        const sessions = (list || []).map((s) => ({
          ...s,
          dateText: fmt.friendlyDate(s.sessionDate),
          timeText: `${fmt.hhmm(s.startTime)}-${fmt.hhmm(s.endTime)}`,
          remain: Math.max((s.capacity || 0) - (s.booked || 0), 0)
        }))
        this.setData({ sessions, loading: false })
      })
      .catch(() => this.setData({ loading: false }))
  },

  book(e) {
    const session = e.currentTarget.dataset.item
    if (session.remain <= 0) {
      wx.showToast({ title: '该课次已约满', icon: 'none' })
      return
    }
    wx.navigateTo({
      url: `/pages/booking/confirm?courseId=${this.data.id}&sessionId=${session.id}`
    })
  }
})
