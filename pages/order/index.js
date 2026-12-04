const { get, put, post } = require('../../utils/request')
const fmt = require('../../utils/format')

const ORDER_TYPE_TEXT = {
  TERM: '班期报名',
  GROUPBUY: '社区团购',
  CARD: '次卡',
  MONTHLY: '通兑月卡',
  SINGLE: '单次课',
  RECHARGE: '余额充值'
}

const ORDER_STATUS_TEXT = {
  PENDING: '待支付',
  PAID: '已支付',
  CANCELLED: '已取消',
  REFUNDING: '退款中',
  REFUNDED: '已退款',
  COMPLETED: '已完成',
  CLOSED: '已关闭'
}

Page({
  data: {
    loggedIn: false,
    tab: 'all',
    tabs: [
      { key: 'all', name: '全部' },
      { key: 'booking', name: '我的课程' },
      { key: 'order', name: '已购订单' }
    ],
    combined: [],
    bookings: [],
    orders: [],
    loading: false
  },

  onShow() {
    const loggedIn = !!wx.getStorageSync('token')
    this.setData({ loggedIn })
    if (!loggedIn) {
      this.setData({ combined: [], bookings: [], orders: [] })
      return
    }
    this.loadAll()
  },

  onPullDownRefresh() {
    if (!this.data.loggedIn) {
      wx.stopPullDownRefresh()
      return
    }
    this.loadAll().finally(() => wx.stopPullDownRefresh())
  },

  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.key })
  },

  loadAll() {
    this.setData({ loading: true })
    return Promise.all([this.fetchBookings(), this.fetchOrders()])
      .then(([bookings, orders]) => {
        const combined = bookings.concat(orders).sort((a, b) => {
          const ta = a.sortTime || ''
          const tb = b.sortTime || ''
          return ta < tb ? 1 : ta > tb ? -1 : 0
        }).map((item) => ({ ...item, key: `${item.type}-${item.id}` }))
        this.setData({ bookings, orders, combined })
      })
      .catch(() => {})
      .finally(() => this.setData({ loading: false }))
  },

  fetchBookings() {
    return get('/api/user/booking/my', { pageNum: 1, pageSize: 50 }, { silent: true })
      .then((page) => ((page && page.rows) || []).map((b) => ({
        type: 'booking',
        id: b.id,
        bookingNo: b.bookingNo,
        checkinCode: b.checkinCode,
        courseName: b.courseName || '课程',
        dateText: fmt.friendlyDate(b.sessionDate),
        timeText: b.sessionStartTime
          ? `${fmt.hhmm(b.sessionStartTime)}-${fmt.hhmm(b.sessionEndTime)}`
          : '',
        status: b.status,
        source: b.source,
        kindText: b.source === 'TERM' ? '班期课程' : '公益预约',
        statusText: b.source === 'TERM' && b.status === 'BOOKED'
          ? '待上课'
          : fmt.bookingStatusText(b.status),
        canCancel: b.source !== 'TERM' && b.status === 'BOOKED',
        showCode: b.status === 'BOOKED' && !!b.checkinCode,
        sortTime: b.createdAt || `${b.sessionDate || ''} ${b.sessionStartTime || ''}`
      })))
      .catch(() => [])
  },

  fetchOrders() {
    return get('/api/user/trade/order/my', { pageNum: 1, pageSize: 50 }, { silent: true })
      .then((page) => ((page && page.rows) || []).map((o) => ({
        type: 'order',
        id: o.id,
        orderNo: o.orderNo,
        typeText: ORDER_TYPE_TEXT[o.orderType] || o.orderType,
        amountText: `¥${fmt.fen2yuan(o.payAmount)}`,
        status: o.status,
        statusText: ORDER_STATUS_TEXT[o.status] || o.status,
        createdText: (o.createdAt || '').slice(0, 16),
        canPay: o.status === 'PENDING',
        canCancel: o.status === 'PENDING',
        sortTime: o.createdAt || ''
      })))
      .catch(() => [])
  },

  // 待支付订单继续支付（模拟支付）
  payOrder(e) {
    const id = e.currentTarget.dataset.id
    post(`/api/user/trade/order/${id}/pay`)
      .then(() => {
        wx.showToast({ title: '支付成功', icon: 'success' })
        this.loadAll()
      })
      .catch(() => {})
  },

  // 取消待支付订单
  cancelOrderTap(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '取消订单',
      content: '确定取消该待支付订单？',
      success: (res) => {
        if (!res.confirm) {
          return
        }
        put(`/api/user/trade/order/${id}/cancel`).then(() => {
          wx.showToast({ title: '已取消', icon: 'success' })
          this.loadAll()
        }).catch(() => {})
      }
    })
  },

  cancelBooking(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '取消预约',
      content: '确定取消该次公益课预约？名额将释放给其他居民。',
      success: (res) => {
        if (!res.confirm) {
          return
        }
        put(`/api/user/booking/${id}/cancel`).then(() => {
          wx.showToast({ title: '已取消', icon: 'success' })
          this.loadAll()
        }).catch(() => {})
      }
    })
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  }
})
