const { get, post } = require('../../utils/request')
const fmt = require('../../utils/format')

const ORDER_TYPE_TEXT = {
  TERM: '班期报名',
  CARD: '次卡',
  MONTHLY: '通兑月卡',
  SINGLE: '单次课',
  RECHARGE: '余额充值',
  GROUPBUY: '社区团购'
}

const SCOPE_TEXT = {
  ALL: '全部订单',
  COURSE: '课程',
  GROUPBUY: '团购',
  RECHARGE: '充值'
}

Page({
  data: {
    orderType: 'TERM',
    orderTypeText: '订单',
    bizId: null,
    termId: null,
    title: '订单',
    goodsAmount: 0,
    goodsAmountText: '0.00',
    coupons: [],
    selectedCouponId: null,
    couponDiscountText: '0.00',
    payAmountText: '0.00',
    loadingCoupons: false,
    submitting: false
  },

  onLoad(options) {
    if (!wx.getStorageSync('token')) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    let title = options.title || '订单'
    try {
      title = decodeURIComponent(title)
    } catch (e) {
      // 已解码的标题保持原样
    }
    const orderType = options.orderType || 'TERM'
    const goodsAmount = Number(options.amount || 0)
    this.setData({
      orderType,
      orderTypeText: ORDER_TYPE_TEXT[orderType] || orderType,
      bizId: options.bizId ? Number(options.bizId) : null,
      termId: options.termId ? Number(options.termId) : null,
      title,
      goodsAmount,
      goodsAmountText: fmt.fen2yuan(goodsAmount)
    })
    this.calc()
    this.loadCoupons()
  },

  loadCoupons() {
    this.setData({ loadingCoupons: true })
    get('/api/user/trade/coupon/my', {
      status: 'UNUSED',
      pageNum: 1,
      pageSize: 100
    }, { silent: true })
      .then((page) => {
        const goodsAmount = this.data.goodsAmount
        const orderType = this.data.orderType
        const coupons = ((page && page.rows) || [])
          .filter((coupon) => this.scopeMatches(coupon.applyScope, orderType))
          .filter((coupon) => Number(coupon.thresholdAmount || 0) <= goodsAmount)
          .map((coupon) => this.decorate(coupon))
        this.setData({ coupons })
      })
      .catch(() => this.setData({ coupons: [] }))
      .finally(() => this.setData({ loadingCoupons: false }))
  },

  decorate(coupon) {
    let amountText = ''
    if (coupon.couponType === 'DISCOUNT' && coupon.discountRate) {
      amountText = `${(Number(coupon.discountRate) * 10).toFixed(1).replace(/\.0$/, '')}折`
    } else if (coupon.faceValue) {
      amountText = `¥${fmt.fen2yuan(coupon.faceValue)}`
    } else {
      amountText = '优惠券'
    }
    return {
      ...coupon,
      amountText,
      conditionText: coupon.thresholdAmount ? `满¥${fmt.fen2yuan(coupon.thresholdAmount)}可用` : '无门槛',
      scopeText: SCOPE_TEXT[coupon.applyScope] || SCOPE_TEXT.ALL
    }
  },

  scopeMatches(scope, orderType) {
    if (!scope || scope === 'ALL') {
      return true
    }
    if (scope === 'COURSE') {
      return ['SINGLE', 'CARD', 'MONTHLY', 'TERM'].indexOf(orderType) >= 0
    }
    return scope === orderType
  },

  selectCoupon(e) {
    this.setData({ selectedCouponId: Number(e.currentTarget.dataset.id) })
    this.calc()
  },

  clearCoupon() {
    this.setData({ selectedCouponId: null })
    this.calc()
  },

  calc() {
    const { goodsAmount, coupons, selectedCouponId } = this.data
    const coupon = coupons.find((item) => item.id === selectedCouponId)
    let discount = 0
    if (coupon) {
      if (coupon.discountRate) {
        discount = Math.round(goodsAmount * (1 - Number(coupon.discountRate)))
      } else {
        discount = Number(coupon.faceValue || 0)
      }
      discount = Math.min(discount, goodsAmount)
    }
    this.setData({
      couponDiscountText: fmt.fen2yuan(discount),
      payAmountText: fmt.fen2yuan(Math.max(goodsAmount - discount, 0))
    })
  },

  submit() {
    if (this.data.submitting) {
      return
    }
    const communityId = wx.getStorageSync('communityId')
    if (!communityId) {
      wx.showToast({ title: '请先选择社区', icon: 'none' })
      return
    }
    const { orderType, bizId, termId, selectedCouponId } = this.data
    this.setData({ submitting: true })
    post('/api/user/trade/order', {
      communityId: Number(communityId),
      orderType,
      bizId,
      termId,
      couponId: selectedCouponId || null,
      idemKey: `wx${Date.now()}${Math.floor(Math.random() * 10000)}`
    })
      .then((orderId) => post(`/api/user/trade/order/${orderId}/pay`)
        .then(() => {
          wx.showToast({ title: orderType === 'TERM' ? '报名成功' : '支付成功', icon: 'success' })
        })
        .catch(() => {
          wx.showToast({ title: '订单已生成，待支付', icon: 'none' })
        })
        .finally(() => {
          setTimeout(() => wx.switchTab({ url: '/pages/order/index' }), 600)
        }))
      .catch(() => {})
      .finally(() => this.setData({ submitting: false }))
  }
})
