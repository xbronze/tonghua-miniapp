const { get } = require('../../utils/request')
const fmt = require('../../utils/format')

Page({
  data: {
    loggedIn: false,
    assets: [],
    loading: false,
    pageNum: 1,
    pageSize: 10,
    hasMore: true
  },

  onShow() {
    const loggedIn = !!wx.getStorageSync('token')
    this.setData({ loggedIn })
    if (!loggedIn) {
      this.setData({ assets: [] })
      return
    }
    this.setData({ pageNum: 1, hasMore: true })
    this.loadAssets(true)
  },

  onPullDownRefresh() {
    if (!this.data.loggedIn) {
      wx.stopPullDownRefresh()
      return
    }
    this.setData({ pageNum: 1, hasMore: true })
    this.loadAssets(true).finally(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (!this.data.hasMore || this.data.loading) {
      return
    }
    this.setData({ pageNum: this.data.pageNum + 1 })
    this.loadAssets(false)
  },

  loadAssets(reset) {
    if (this.data.loading) {
      return Promise.resolve()
    }
    this.setData({ loading: true })
    return get('/api/user/asset/list', {
      pageNum: this.data.pageNum,
      pageSize: this.data.pageSize
    }, { silent: true })
      .then((page) => {
        const rows = ((page && page.rows) || []).map((a) => ({
          ...a,
          typeText: fmt.assetTypeText(a.assetType),
          validText: a.validTo ? String(a.validTo).slice(0, 10) : '长期有效',
          qtyText: a.assetType === 'MONTHLY'
            ? `每日限 ${a.dailyLimit || '-'} 次`
            : `剩余 ${a.remainQty || 0} / ${a.totalQty || 0} 次`,
          active: a.status === 'ACTIVE'
        }))
        this.setData({
          assets: reset ? rows : this.data.assets.concat(rows),
          hasMore: rows.length >= this.data.pageSize
        })
      })
      .catch(() => {})
      .finally(() => this.setData({ loading: false }))
  },

  goStore() {
    wx.navigateTo({ url: '/pages/asset/store' })
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  }
})
