const { post } = require('../../utils/request')
const app = getApp()

Page({
  data: {
    phone: '',
    password: '',
    submitting: false
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [field]: e.detail.value })
  },

  loginByPassword() {
    const { phone, password } = this.data
    if (!phone || !password) {
      wx.showToast({ title: '请输入手机号和密码', icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    post('/api/user/auth/login', { phone, password })
      .then((data) => {
        app.setLogin(data)
        this.afterLogin()
      })
      .catch(() => {})
      .finally(() => this.setData({ submitting: false }))
  },

  loginByWechat() {
    this.setData({ submitting: true })
    wx.login({
      success: (res) => {
        if (!res.code) {
          wx.showToast({ title: '微信登录失败', icon: 'none' })
          this.setData({ submitting: false })
          return
        }
        post('/api/user/auth/wx-login', { code: res.code })
          .then((data) => {
            if (!data || !data.registered) {
              wx.navigateTo({ url: '/pages/register/register' })
              return
            }
            app.setLogin(data)
            this.afterLogin()
          })
          .catch(() => {})
          .finally(() => this.setData({ submitting: false }))
      },
      fail: () => {
        wx.showToast({ title: '微信登录失败', icon: 'none' })
        this.setData({ submitting: false })
      }
    })
  },

  goRegister() {
    wx.navigateTo({ url: '/pages/register/register' })
  },

  afterLogin() {
    wx.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => {
      wx.switchTab({ url: '/pages/index/index' })
    }, 400)
  }
})
