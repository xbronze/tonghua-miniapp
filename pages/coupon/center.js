const { get, post } = require('../../utils/request')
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
    loading: false,
    claimingId: null,
    templates: []
  },

  onShow() {
    const loggedIn = !!wx.getStorageSync('token')
    this.setData({ loggedIn })
    if (loggedIn) {
      this.load()
    } else {
      this.setData({ templates: [] })
    }
  },

  onPullDownRefresh() {
    if (!this.data.loggedIn) {
      wx.stopPullDownRefresh()
      return
    }
    this.load().finally(() => wx.stopPullDownRefresh())
  },

  load() {
    this.setData({ loading: true })
    return get('/api/user/trade/coupon/claimable', {}, { silent: true })
      .then((list) => {
        this.setData({ templates: (list || []).map((item) => this.decorate(item)) })
      })
      .catch(() => this.setData({ templates: [] }))
      .finally(() => this.setData({ loading: false }))
  },

  decorate(item) {
    const typeText = TYPE_TEXT[item.couponType] || '优惠券'
    let amountText = typeText
    if (item.couponType === 'DISCOUNT' && item.discountRate) {
      amountText = `${(Number(item.discountRate) * 10).toFixed(1).replace(/\.0$/, '')}折`
    } else if (item.faceValue) {
      amountText = `¥${fmt.fen2yuan(item.faceValue)}`
    }
    let conditionText = '无门槛'
    if (item.couponType === 'GIFT') {
      conditionText = item.giftDesc || '赠品券'
    } else if (item.thresholdAmount) {
      conditionText = `满¥${fmt.fen2yuan(item.thresholdAmount)}可用`
    }
    let validText = '长期有效'
    if (item.validTo) {
      validText = `有效期至 ${String(item.validTo).slice(0, 10)}`
    } else if (item.validDays) {
      validText = `领取后 ${item.validDays} 天内有效`
    }
    const perUserLimit = item.perUserLimit || 1
    const claimedQty = item.claimedQty || 0
    let buttonText = '立即领取'
    if (!item.claimable) {
      buttonText = claimedQty >= perUserLimit ? '已领完' : '已抢光'
    }
    return {
      ...item,
      typeText,
      amountText,
      conditionText,
      validText,
      limitText: `每人限领 ${perUserLimit} 张 · 已领 ${claimedQty} 张`,
      scopeText: SCOPE_TEXT[item.applyScope] || SCOPE_TEXT.ALL,
      buttonText
    }
  },

  claim(e) {
    const { id, claimable } = e.currentTarget.dataset
    if (!claimable || this.data.claimingId) {
      return
    }
    this.setData({ claimingId: id })
    post(`/api/user/trade/coupon/claim/${id}`, {}, { silent: true })
      .then(() => {
        wx.showToast({ title: '领取成功', icon: 'success' })
        this.load()
      })
      .catch((err) => {
        wx.showToast({ title: (err && err.msg) || '领取失败', icon: 'none' })
      })
      .finally(() => this.setData({ claimingId: null }))
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  },

  goMineCoupons() {
    wx.navigateTo({ url: '/pages/coupon/index' })
  }
})
