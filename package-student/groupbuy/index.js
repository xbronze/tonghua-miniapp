// 团购列表：活动卡片（封面、拼团价、已拼人数、剩余时间）
// 区块对齐详细设计 §11.1.2 ⑱（详情/进度/自提码页后续接入）
const groupbuyApi = require('../../api/groupbuy')

Page({
  data: {
    list: []
  },

  async onShow() {
    const list = await groupbuyApi.getGroupbuyList()
    list.forEach(g => {
      g.groupPriceText = '¥' + (g.groupPriceFen / 100).toFixed(2)
      g.originalPriceText = '¥' + (g.originalPriceFen / 100).toFixed(2)
      g.soldOut = g.stock === 0
    })
    this.setData({ list })
  },

  goDetail(e) {
    const soldOut = e.currentTarget.dataset.soldout
    if (soldOut) {
      wx.showToast({ title: '活动已结束', icon: 'none' })
      return
    }
    wx.showToast({ title: '团购详情页待接入', icon: 'none' })
  }
})
