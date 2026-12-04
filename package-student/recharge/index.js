// 充值：档位卡片（充值金额、赠送金额）→ 充值按钮 → 创建订单并支付 → 余额刷新
const walletApi = require('../../api/wallet')

Page({
  data: {
    balanceText: '0.00',
    tiers: [],
    selected: '',
    paying: false
  },

  async onShow() {
    try {
      const [balanceFen, tiers] = await Promise.all([walletApi.getBalance(), walletApi.getRechargeTiers()])
      this.setData({
        balanceText: (balanceFen / 100).toFixed(2),
        tiers: tiers.map((t) =>
          Object.assign({}, t, {
            amountText: '¥' + (t.amountFen / 100).toFixed(0),
            giftText: t.giftText || '无赠送'
          })
        )
      })
    } catch (e) {
      // 统一封装已提示错误，保持页面空态
    }
  },

  select(e) {
    this.setData({ selected: e.currentTarget.dataset.id })
  },

  async pay() {
    if (!this.data.selected) {
      wx.showToast({ title: '请先选择充值档位', icon: 'none' })
      return
    }
    if (this.data.paying) {
      return
    }
    this.setData({ paying: true })
    try {
      const balanceFen = await walletApi.recharge(this.data.selected)
      this.setData({ balanceText: (balanceFen / 100).toFixed(2), selected: '' })
      wx.showToast({ title: '充值成功', icon: 'success' })
    } catch (e) {
      // 支付失败时订单仍保留为待支付，可稍后在订单页继续支付
    } finally {
      this.setData({ paying: false })
    }
  }
})
