// 分销中心：概览（邀请码、下级数、累计与可提现佣金）→ 佣金明细 → 提现入口
// 区块对齐详细设计 §11.1.2 ㉑（佣金筛选/提现页后续接入）
const distributionApi = require('../../api/distribution')
const status = require('../../utils/status')

Page({
  data: {
    summary: null,
    withdrawableText: '0.00',
    totalText: '0.00',
    frozenText: '0.00',
    commissions: []
  },

  async onShow() {
    const [summary, commissions] = await Promise.all([
      distributionApi.getDistribution(),
      distributionApi.getCommissions()
    ])
    this.setData({
      summary,
      withdrawableText: (summary.withdrawableFen / 100).toFixed(2),
      totalText: (summary.totalCommissionFen / 100).toFixed(2),
      frozenText: (summary.frozenFen / 100).toFixed(2),
      commissions: commissions.map(c => Object.assign({}, c, { statusInfo: status.commission(c.status), amountText: '¥' + (c.amountFen / 100).toFixed(2) }))
    })
  },

  copyInvite() {
    wx.setClipboardData({ data: this.data.summary.inviteCode })
  },

  goWithdraw() {
    wx.showToast({ title: '提现页待接入', icon: 'none' })
  },

  savePoster() {
    wx.showToast({ title: '保存海报需相册授权，待接入', icon: 'none' })
  }
})
