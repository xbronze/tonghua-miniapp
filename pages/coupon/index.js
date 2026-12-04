const { get } = require('../../utils/request')
const fmt = require('../../utils/format')

const TYPE_TEXT = {
  FULL_CUT: '满减券',
  DISCOUNT: '折扣券',
  GIFT: '赠品券'
}

const SCOPE_TEXT = {
  ALL: '全部订单',
  COURSE: '课程',
  GROUPBUY: '团购',
  RECHARGE: '充值'
}

Page({
  data: {
    loggedIn: false,
    tabs: [
      { key: 'UNUSED', name: '未使用' },
      { key: 'USED', name: '已使用' },
      { key: 'EXPIRED', name: '已过期' }
    ],
    active: 'UNUSED',
    coupons: [],
    loading: false,
    loadError: ''
  },

  onShow() {
    const loggedIn = !!wx.getStorageSync('token')
    this.setData({ loggedIn })
    if (loggedIn) {
      this.load()
    } else {
      this.setData({ coupons: [] })
    }
  },

  onPullDownRefresh() {
    if (!this.data.loggedIn) {
      wx.stopPullDownRefresh()
      return
    }
    this.load().finally(() => wx.stopPullDownRefresh())
  },

  switchTab(e) {
    this.setData({ active: e.currentTarget.dataset.key })
    this.load()
  },

  load() {
    this.setData({ loading: true, loadError: '' })
    return get('/api/user/trade/coupon/my', {
      status: this.data.active,
      pageNum: 1,
      pageSize: 100
    }, { silent: true })
      .then((page) => {
        const list = ((page && page.rows) || []).map((item) => this.decorate(item))
        this.setData({ coupons: list })
      })
      .catch(() => this.setData({
        coupons: [],
        loadError: '加载失败，登录状态可能已失效，请退出后重新登录'
      }))
      .finally(() => this.setData({ loading: false }))
  },

  decorate(coupon) {
    const typeText = TYPE_TEXT[coupon.couponType] || coupon.couponType || '优惠券'
    let amountText = ''
    if (coupon.couponType === 'DISCOUNT' && coupon.discountRate) {
      amountText = `${(Number(coupon.discountRate) * 10).toFixed(1).replace(/\.0$/, '')}折`
    } else if (coupon.faceValue) {
      amountText = `¥${fmt.fen2yuan(coupon.faceValue)}`
    } else {
      amountText = typeText
    }
    return {
      ...coupon,
      typeText,
      amountText,
      conditionText: coupon.thresholdAmount ? `满¥${fmt.fen2yuan(coupon.thresholdAmount)}可用` : '无门槛',
      scopeText: SCOPE_TEXT[coupon.applyScope] || SCOPE_TEXT.ALL,
      validText: coupon.validTo ? `有效期至 ${String(coupon.validTo).slice(0, 10)}` : '长期有效'
    }
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  },

  goCenter() {
    wx.navigateTo({ url: '/pages/coupon/center' })
  }
})
