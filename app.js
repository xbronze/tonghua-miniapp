// app.js
const auth = require('./api/auth')

App({
  globalData: {
    statusBarHeight: 0
  },
  onLaunch() {
    const win = wx.getWindowInfo()
    this.globalData.statusBarHeight = win.statusBarHeight
    // 静默登录：code 换 token，失败不阻塞启动（页面内请求会走 401 重登兜底）
    auth.login().catch(() => {})
  }
})
