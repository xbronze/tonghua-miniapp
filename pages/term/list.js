const { get } = require('../../utils/request')
const fmt = require('../../utils/format')

Page({
  data: {
    terms: [],
    loading: true
  },

  onShow() {
    if (!wx.getStorageSync('token')) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    this.load()
  },

  onPullDownRefresh() {
    this.load().finally(() => wx.stopPullDownRefresh())
  },

  load() {
    const communityId = wx.getStorageSync('communityId')
    const params = communityId ? { communityId } : {}
    this.setData({ loading: true })
    return get('/api/user/catalog/term/list', params, { silent: true })
      .then((list) => {
        const terms = (list || []).map((term) => {
          const limit = term.enrolledLimit || term.capacity || 0
          const remain = Math.max(limit - (term.enrolled || 0), 0)
          return {
            ...term,
            priceText: term.price > 0 ? `¥${fmt.fen2yuan(term.price)}` : '免费',
            dateText: term.startDate && term.endDate
              ? `${term.startDate} 至 ${term.endDate}`
              : '',
            deadlineText: term.enrollDeadline
              ? `报名截止 ${String(term.enrollDeadline).slice(0, 16)}`
              : '',
            remain,
            remainText: limit > 0 ? `剩余 ${remain}/${limit} 人` : '不限名额'
          }
        })
        this.setData({ terms })
      })
      .catch(() => this.setData({ terms: [] }))
      .finally(() => this.setData({ loading: false }))
  },

  goConfirm(e) {
    const term = e.currentTarget.dataset.item
    if (term.isFree) {
      wx.navigateTo({ url: `/pages/course/detail?id=${term.courseId}` })
      return
    }
    if (term.remain <= 0 && (term.enrolledLimit || term.capacity)) {
      wx.showToast({ title: '该班期名额已满', icon: 'none' })
      return
    }
    const title = encodeURIComponent(term.courseName || term.name || '班期报名')
    wx.navigateTo({
      url: `/pages/order/confirm?orderType=TERM&bizId=${term.id}&termId=${term.id}&title=${title}&amount=${term.price || 0}`
    })
  }
})
