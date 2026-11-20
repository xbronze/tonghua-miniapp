/**
 * 登录态守卫：未登录时跳转登录页。
 *
 * @returns {boolean} 是否已登录
 */
function requireLogin() {
  const token = wx.getStorageSync('token')
  if (!token) {
    wx.navigateTo({ url: '/pages/login/login' })
    return false
  }
  return true
}

/**
 * 跳转指定 tab 页
 */
function switchTab(url) {
  wx.switchTab({ url })
}

module.exports = { requireLogin, switchTab }
