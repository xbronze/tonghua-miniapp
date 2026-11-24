const { get } = require('../../utils/request')
const fmt = require('../../utils/format')
const status = require('../../utils/status')

Page({
  data: {
    communityId: null,
    communityName: '',
    courses: [],
    loading: false,
    pageNum: 1,
    pageSize: 10,
    hasMore: true
  },

  onShow() {
    const communityId = wx.getStorageSync('communityId')
    const communityName = wx.getStorageSync('communityName') || ''
    const prevCommunityId = this.data.communityId
    this.setData({ communityId, communityName })
    if (communityId && String(communityId) !== String(prevCommunityId)) {
      this.setData({ courses: [], pageNum: 1, hasMore: true })
      this.loadCourses(true)
      return
    }
    if (this.data.courses.length === 0) {
      this.setData({ pageNum: 1, hasMore: true })
      this.loadCourses(true)
    }
  },

  onPullDownRefresh() {
    this.setData({ pageNum: 1, hasMore: true })
    this.loadCourses(true).finally(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (!this.data.hasMore || this.data.loading) {
      return
    }
    this.setData({ pageNum: this.data.pageNum + 1 })
    this.loadCourses(false)
  },

  loadCourses(reset) {
    if (this.data.loading) {
      return Promise.resolve()
    }
    this.setData({ loading: true })
    return get('/api/user/catalog/course/list', {
      communityId: this.data.communityId,
      pageNum: this.data.pageNum,
      pageSize: this.data.pageSize
    }, { silent: true })
      .then((page) => {
        const rows = (page && page.rows) || []
        const list = rows.map((c) => ({
          ...c,
          priceText: Number(c.price || 0) > 0 ? `参考 ¥${fmt.fen2yuan(c.price)}` : '费用以班期为准',
          categoryText: c.category ? status.categoryText(c.category) : '',
          audienceText: c.audience ? status.audienceText(c.audience) : '不限'
        }))
        this.setData({
          courses: reset ? list : this.data.courses.concat(list),
          hasMore: rows.length >= this.data.pageSize
        })
      })
      .catch(() => {})
      .finally(() => this.setData({ loading: false }))
  },

  goDetail(e) {
    wx.navigateTo({ url: `/pages/course/detail?id=${e.currentTarget.dataset.id}` })
  }
})
