const { get, post } = require('../../utils/request')
const fmt = require('../../utils/format')

Page({
  data: {
    courseId: null,
    sessionId: null,
    courseName: '',
    sessionInfo: null,
    canBook: false,
    errorMessage: '',
    loading: true,
    submitting: false
  },

  onLoad(options) {
    if (!wx.getStorageSync('token')) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    this.setData({
      courseId: options.courseId,
      sessionId: options.sessionId
    })
    this.loadSession()
  },

  loadSession() {
    const { courseId, sessionId } = this.data
    this.setData({ loading: true })
    Promise.all([
      get(`/api/user/catalog/course/${courseId}`, {}, { silent: true }),
      get(`/api/user/catalog/course/${courseId}/terms`, {}, { silent: true }).catch(() => []),
      get('/api/user/catalog/session/list', { courseId }, { silent: true })
    ])
      .then(([course, terms, sessions]) => {
        const session = (sessions || []).find((item) => String(item.id) === String(sessionId))
        if (!session) {
          this.setData({ courseName: course.name, errorMessage: '该课次不存在或已停止预约' })
          return
        }
        const term = (terms || []).find((item) => String(item.id) === String(session.termId))
        const free = session.termId
          ? !!(term && term.isFree)
          : (!course.price || Number(course.price) <= 0)
        const remain = Math.max((session.capacity || 0) - (session.booked || 0), 0)
        let errorMessage = ''
        if (!free) {
          errorMessage = '收费课程请先购买对应班期，不支持单独预约'
        } else if (session.status !== 'OPEN' || remain <= 0) {
          errorMessage = '该课次已约满或停止预约'
        }
        this.setData({
          courseName: course.name,
          sessionInfo: {
            ...session,
            dateText: fmt.friendlyDate(session.sessionDate),
            timeText: `${fmt.hhmm(session.startTime)}-${fmt.hhmm(session.endTime)}`,
            remain
          },
          canBook: !errorMessage,
          errorMessage
        })
      })
      .catch(() => this.setData({ errorMessage: '课程信息加载失败，请稍后重试' }))
      .finally(() => this.setData({ loading: false }))
  },

  submit() {
    if (!this.data.canBook || this.data.submitting) {
      if (this.data.errorMessage) {
        wx.showToast({ title: this.data.errorMessage, icon: 'none' })
      }
      return
    }
    this.setData({ submitting: true })
    post('/api/user/booking', {
      sessionId: this.data.sessionId,
      assetId: null,
      idemKey: `wx${Date.now()}${Math.floor(Math.random() * 10000)}`
    })
      .then(() => {
        wx.showToast({ title: '预约成功', icon: 'success' })
        setTimeout(() => {
          wx.switchTab({ url: '/pages/order/index' })
        }, 500)
      })
      .catch(() => {})
      .finally(() => this.setData({ submitting: false }))
  }
})
