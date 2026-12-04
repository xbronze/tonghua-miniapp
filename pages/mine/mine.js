const { get, post } = require('../../utils/request')

Page({
  data: {
    loggedIn: false,
    account: null,
    communityName: '',
    large: false,
    isTeacher: false
  },

  onShow() {
    const loggedIn = !!wx.getStorageSync('token')
    const account = wx.getStorageSync('account') || null
    this.setData({
      loggedIn,
      large: !!wx.getStorageSync('largeFont'),
      account,
      communityName: wx.getStorageSync('communityName') || '',
      isTeacher: this.checkTeacher(account)
    })
    if (loggedIn) {
      this.loadMe()
    }
  },

  // 是否具有教师角色
  checkTeacher(account) {
    return !!(account && Array.isArray(account.roles) && account.roles.includes('TEACHER'))
  },

  toggleLarge(e) {
    const large = e.detail.value
    wx.setStorageSync('largeFont', large)
    this.setData({ large })
  },

  loadMe() {
    get('/api/user/auth/me', {}, { silent: true })
      .then((account) => {
        this.setData({ account, isTeacher: this.checkTeacher(account) })
        wx.setStorageSync('account', account)
        if (account.communityName) {
          wx.setStorageSync('communityName', account.communityName)
        }
      })
      .catch(() => {})
  },

  goTeacher() {
    wx.navigateTo({ url: '/package-teacher/workbench/index' })
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  },

  goProfile() {
    wx.navigateTo({ url: '/pages/profile/profile' })
  },

  goAsset() {
    wx.navigateTo({ url: '/pages/asset/my' })
  },

  goCoupon() {
    wx.navigateTo({ url: '/pages/coupon/index' })
  },

  goRecharge() {
    wx.navigateTo({ url: '/package-student/recharge/index' })
  },

  bindWechat() {
    wx.login({
      success: (res) => {
        if (!res.code) {
          wx.showToast({ title: '微信授权失败', icon: 'none' })
          return
        }
        post('/api/user/auth/bind-wechat', { code: res.code })
          .then((account) => {
            wx.setStorageSync('account', account)
            this.setData({ account })
            wx.showToast({ title: '绑定成功', icon: 'success' })
          })
          .catch(() => {})
      },
      fail: () => {
        wx.showToast({ title: '微信授权失败', icon: 'none' })
      }
    })
  },

  logout() {
    wx.showModal({
      title: '退出登录',
      content: '确定退出当前账号？',
      success: (res) => {
        if (!res.confirm) {
          return
        }
        post('/api/user/auth/logout', {}, { silent: true })
          .catch(() => {})
          .finally(() => {
            wx.removeStorageSync('token')
            wx.removeStorageSync('account')
            getApp().globalData.account = null
            this.setData({ loggedIn: false, account: null })
            wx.showToast({ title: '已退出', icon: 'none' })
          })
      }
    })
  }
})
