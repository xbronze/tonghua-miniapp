const { get } = require('../../utils/request')
const fmt = require('../../utils/format')
const status = require('../../utils/status')

const PURCHASED_ORDER_STATUS = ['PAID', 'COMPLETED', 'REFUNDING']

Page({
  data: {
    id: null,
    course: null,
    paidTerms: [],
    freeTerms: [],
    publicSessions: [],
    enrolledSessions: [],
    hasPurchasedTerms: false,
    loading: true
  },

  onLoad(options) {
    this.setData({ id: options.id })
    this.loadPage()
  },

  loadPage() {
    const courseId = this.data.id
    const loggedIn = !!wx.getStorageSync('token')
    const orderRequest = loggedIn
      ? get('/api/user/trade/order/my', { pageNum: 1, pageSize: 100 }, { silent: true }).catch(() => ({ rows: [] }))
      : Promise.resolve({ rows: [] })

    this.setData({ loading: true })
    Promise.all([
      get(`/api/user/catalog/course/${courseId}`, {}, { silent: true }),
      get(`/api/user/catalog/course/${courseId}/terms`, {}, { silent: true }).catch(() => []),
      get('/api/user/catalog/session/list', { courseId }, { silent: true }).catch(() => []),
      orderRequest
    ])
      .then(([course, termList, sessionList, orderPage]) => {
        const purchasedTermIds = {}
        const orders = (orderPage && orderPage.rows) || []
        orders
          .filter((order) => order.orderType === 'TERM' && PURCHASED_ORDER_STATUS.includes(order.status))
          .forEach((order) => {
            const termId = order.termId || order.bizId
            if (termId) {
              purchasedTermIds[String(termId)] = true
            }
          })

        const terms = (termList || []).map((term) => {
          const limit = term.enrolledLimit || term.capacity || 0
          const remain = Math.max(limit - (term.enrolled || 0), 0)
          return {
            ...term,
            purchased: !!purchasedTermIds[String(term.id)],
            priceText: term.price > 0 ? `¥${fmt.fen2yuan(term.price)}` : '免费',
            dateText: term.startDate && term.endDate ? `${term.startDate} 至 ${term.endDate}` : '',
            deadlineText: term.enrollDeadline ? `报名截止 ${String(term.enrollDeadline).slice(0, 16)}` : '',
            remain,
            remainText: limit > 0 ? `剩余 ${remain}/${limit} 人` : '不限名额'
          }
        })
        const paidTerms = terms.filter((term) => !term.isFree)
        const freeTerms = terms.filter((term) => term.isFree)
        const freeTermIds = {}
        freeTerms.forEach((term) => {
          freeTermIds[String(term.id)] = true
        })
        const termNames = {}
        terms.forEach((term) => {
          termNames[String(term.id)] = term.name || term.courseName || course.name
        })

        const sessions = (sessionList || []).map((session) => {
          const remain = Math.max((session.capacity || 0) - (session.booked || 0), 0)
          return {
            ...session,
            dateText: fmt.friendlyDate(session.sessionDate),
            timeText: `${fmt.hhmm(session.startTime)}-${fmt.hhmm(session.endTime)}`,
            remain,
            canBook: session.status === 'OPEN' && remain > 0,
            termName: session.termId ? termNames[String(session.termId)] || '' : ''
          }
        })
        const publicSessions = sessions.filter((session) => {
          if (session.termId) {
            return !!freeTermIds[String(session.termId)]
          }
          return !course.price || Number(course.price) <= 0
        })
        const enrolledSessions = sessions.filter((session) => (
          session.termId && purchasedTermIds[String(session.termId)]
        ))
        const hasPurchasedTerms = paidTerms.some((term) => term.purchased)

        this.setData({
          course: {
            ...course,
            detail: fmt.richText(course.detail),
            priceText: Number(course.price || 0) > 0 ? `参考 ¥${fmt.fen2yuan(course.price)}` : '费用以班期为准',
            categoryText: course.category ? status.categoryText(course.category) : '',
            audienceText: course.audience ? status.audienceText(course.audience) : '不限'
          },
          paidTerms,
          freeTerms,
          publicSessions,
          enrolledSessions,
          hasPurchasedTerms
        })
      })
      .catch(() => {})
      .finally(() => this.setData({ loading: false }))
  },

  enrollTerm(e) {
    const term = e.currentTarget.dataset.item
    if (term.purchased) {
      wx.showToast({
        title: this.data.enrolledSessions.length > 0 ? '请在下方查看上课安排' : '已报名，课次安排暂未发布',
        icon: 'none'
      })
      return
    }
    if (term.remain <= 0 && (term.enrolledLimit || term.capacity)) {
      wx.showToast({ title: '该班期名额已满', icon: 'none' })
      return
    }
    const title = encodeURIComponent(term.name || term.courseName || '课程报名')
    wx.navigateTo({
      url: `/pages/order/confirm?orderType=TERM&bizId=${term.id}&termId=${term.id}&title=${title}&amount=${term.price || 0}`
    })
  },

  book(e) {
    const session = e.currentTarget.dataset.item
    if (!session.canBook) {
      wx.showToast({ title: '该课次已约满', icon: 'none' })
      return
    }
    wx.navigateTo({
      url: `/pages/booking/confirm?courseId=${this.data.id}&sessionId=${session.id}`
    })
  }
})
