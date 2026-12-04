// 卡种商品列表：展示当前社区在售的次卡/月卡/单次票，点击进入订单确认页购买
const { get } = require('../../utils/request')
const fmt = require('../../utils/format')

const TYPE_TEXT = {
  CARD: '次卡',
  MONTHLY: '通兑月卡',
  SINGLE: '单次票'
}

Page({
  data: {
    products: [],
    loading: false
  },

  onShow() {
    this.loadProducts()
  },

  onPullDownRefresh() {
    this.loadProducts().finally(() => wx.stopPullDownRefresh())
  },

  loadProducts() {
    if (this.data.loading) {
      return Promise.resolve()
    }
    const communityId = wx.getStorageSync('communityId')
    this.setData({ loading: true })
    return get('/api/user/trade/product/list', {
      status: 'ON_SALE',
      communityId: communityId || undefined,
      pageNum: 1,
      pageSize: 50
    }, { silent: true })
      .then((page) => {
        const products = ((page && page.rows) || []).map((p) => ({
          ...p,
          typeText: TYPE_TEXT[p.assetType] || p.assetType,
          priceText: `¥${fmt.fen2yuan(p.price)}`,
          descText: p.assetType === 'MONTHLY'
            ? `每日最多可约 ${p.dailyLimit || '-'} 节课`
            : `${p.totalQty || 0} 次 · ${p.validDays ? `有效期 ${p.validDays} 天` : '长期有效'}`
        }))
        this.setData({ products })
      })
      .catch(() => this.setData({ products: [] }))
      .finally(() => this.setData({ loading: false }))
  },

  buy(e) {
    const product = this.data.products.find((p) => String(p.id) === String(e.currentTarget.dataset.id))
    if (!product) {
      return
    }
    const title = encodeURIComponent(`${product.name} · ${product.typeText}`)
    wx.navigateTo({
      url: `/pages/order/confirm?orderType=${product.assetType}&bizId=${product.id}&amount=${product.price}&title=${title}`
    })
  }
})
