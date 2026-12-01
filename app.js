const config = require('./utils/config')

App({
  globalData: {
    account: null
  },

  onLaunch() {
    // 恢复本地登录信息，便于页面直接展示
    const account = wx.getStorageSync('account')
    if (account) {
      this.globalData.account = account
    }
  },

  /**
   * 当前选中的社区 ID
   */
  getCommunityId() {
    return wx.getStorageSync('communityId') || null
  },

  /**
   * 当前登录账号
   */
  getAccount() {
    return this.globalData.account || wx.getStorageSync('account') || null
  },

  /**
   * 写入登录态
   */
  setLogin(data) {
    wx.setStorageSync('token', data.accessToken)
    const account = {
      accountId: data.accountId,
      phone: data.phone,
      realName: data.realName,
      avatarUrl: data.avatarUrl,
      communityId: data.communityId,
      communityName: data.communityName,
      status: data.status,
      roles: data.roles || []
    }
    wx.setStorageSync('account', account)
    this.globalData.account = account
    // 登录用户已绑定社区，同步到本地供首页等页面使用
    if (data.communityId) {
      wx.setStorageSync('communityId', data.communityId)
      wx.setStorageSync('communityName', data.communityName || '')
    }
  },

  /**
   * 清除登录态
   */
  clearLogin() {
    wx.removeStorageSync('token')
    wx.removeStorageSync('account')
    this.globalData.account = null
  },

  /**
   * 是否已登录
   */
  isLogin() {
    return !!wx.getStorageSync('token')
  },

  baseUrl: config.baseUrl
})
