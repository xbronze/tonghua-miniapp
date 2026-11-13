// 充值：档位卡片（充值金额、赠送金额）→ 支付按钮 → 余额刷新
// 区块对齐详细设计 §11.1.2 ⑳；真实支付走 utils/pay.js（FE-05），mock 直接到账
const walletApi = require('../../api/wallet')

Page({
  data: {
    balanceText: '0.00',
    tiers: [],
    selected: ''
  },

  async onShow() {
    const [balanceFen, tiers] = await Promise.all([walletApi.getBalance(), walletApi.getRechargeTiers()])
    this.setData({
      balanceText: (balanceFen / 100).toFixed(2),
      tiers: tiers.map(t =>
        Object.assign({}, t, {
          amountText: '¥' + (t.amountFen / 100).toFixed(0),
          giftText: t.giftText || '无赠送'
        })
      )
    })
  },

  select(e) {
    this.setData({ selected: e.currentTarget.dataset.id })
  },

  async pay() {
    if (!this.data.selected) {
      wx.showToast({ title: '请先选择充值档位', icon: 'none' })
      return
    }
    const tier = this.data.tiers.find(t => t.id === this.data.selected)
    const balanceFen = await walletApi.recharge(tier.amountFen, tier.giftFen)
    this.setData({ balanceText: (balanceFen / 100).toFixed(2), selected: '' })
    wx.showToast({ title: '充值成功（模拟）', icon: 'success' })
  }
})
