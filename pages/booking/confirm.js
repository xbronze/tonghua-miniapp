const { get, post } = require('../../utils/request')
const fmt = require('../../utils/format')

Page({
  data: {
    courseId: null,
    sessionId: null,
    course: null,
    courseName: '',
    free: false,
    assets: [],
    selectedAssetId: null,
    loading: true,
    submitting: false
  },

  onLoad(options) {
    if (!wx.getStorageSync('token')) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    this.setData({
      courseId: options.courseId,
      sessionId: options.sessionId
    })
    this.loadCourse()
    this.loadAssets()
  },

  loadCourse() {
    get(`/api/user/catalog/course/${this.data.courseId}`, {}, { silent: true })
      .then((course) => {
        this.setData({
          course,
          courseName: course.name,
          free: !course.price || course.price <= 0
        })
      })
      .catch(() => {})
  },

  loadAssets() {
    get('/api/user/booking/usable-assets', {
      courseId: this.data.courseId,
      sessionId: this.data.sessionId
    }, { silent: true })
      .then((list) => {
        const assets = (list || []).map((a) => ({
          ...a,
          typeText: fmt.assetTypeText(a.assetType),
          remainText: a.assetType === 'MONTHLY'
            ? `今日已用 ${a.todayUsedQty || 0}/${a.dailyLimit || '-'}`
            : `剩余 ${a.remainQty || 0} 次`,
          validText: a.validTo ? String(a.validTo).slice(0, 10) : ''
        }))
        const available = assets.filter((a) => (a.remainQty || 0) > 0 || a.assetType === 'MONTHLY')
        this.setData({
          assets: available,
          selectedAssetId: available.length > 0 ? available[0].id : null,
          loading: false
        })
      })
      .catch(() => this.setData({ loading: false }))
  },

  selectAsset(e) {
    this.setData({ selectedAssetId: e.currentTarget.dataset.id })
  },

  submit() {
    const { free, assets, selectedAssetId, sessionId } = this.data
    if (!free && assets.length === 0) {
      wx.showToast({ title: '暂无可用于该课程的权益卡', icon: 'none' })
      return
    }
    if (!free && !selectedAssetId) {
      wx.showToast({ title: '请选择权益卡', icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    post('/api/user/booking', {
      sessionId,
      assetId: free ? null : selectedAssetId,
      idemKey: `wx${Date.now()}${Math.floor(Math.random() * 10000)}`
    })
      .then(() => {
        wx.showToast({ title: '预约成功', icon: 'success' })
        setTimeout(() => {
          wx.switchTab({ url: '/pages/order/index' })
        }, 500)
      })
      .catch(() => {})
      .finally(() => this.setData({ submitting: false }))
  }
})
