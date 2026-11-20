const { get, put } = require('../../utils/request')

Page({
  data: {
    realName: '',
    phone: '',
    communityName: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    savingProfile: false,
    savingPassword: false
  },

  onShow() {
    if (!wx.getStorageSync('token')) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    const account = wx.getStorageSync('account') || {}
    this.setData({
      realName: account.realName || '',
      phone: account.phone || '',
      communityName: account.communityName || wx.getStorageSync('communityName') || ''
    })
    this.loadMe()
  },

  loadMe() {
    get('/api/user/auth/me', {}, { silent: true })
      .then((account) => {
        this.syncAccount(account)
        this.setData({
          realName: account.realName || '',
          phone: account.phone || '',
          communityName: account.communityName || ''
        })
      })
      .catch(() => {})
  },

  syncAccount(account) {
    const merged = Object.assign({}, wx.getStorageSync('account') || {}, account)
    wx.setStorageSync('account', merged)
    if (merged.communityId) {
      wx.setStorageSync('communityId', merged.communityId)
      wx.setStorageSync('communityName', merged.communityName || '')
    }
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [field]: e.detail.value })
  },

  saveProfile() {
    const realName = (this.data.realName || '').trim()
    if (!realName) {
      wx.showToast({ title: '请填写姓名', icon: 'none' })
      return
    }
    this.setData({ savingProfile: true })
    put('/api/user/auth/profile', { realName })
      .then((account) => {
        this.syncAccount(account)
        this.setData({ realName: account.realName || realName })
        wx.showToast({ title: '保存成功', icon: 'success' })
      })
      .catch(() => {})
      .finally(() => this.setData({ savingProfile: false }))
  },

  savePassword() {
    const { oldPassword, newPassword, confirmPassword } = this.data
    if (!oldPassword || !newPassword) {
      wx.showToast({ title: '请填写原密码和新密码', icon: 'none' })
      return
    }
    if (newPassword !== confirmPassword) {
      wx.showToast({ title: '两次输入的新密码不一致', icon: 'none' })
      return
    }
    this.setData({ savingPassword: true })
    put('/api/user/auth/password', { oldPassword, newPassword })
      .then(() => {
        this.setData({ oldPassword: '', newPassword: '', confirmPassword: '' })
        wx.showToast({ title: '密码已修改', icon: 'success' })
      })
      .catch(() => {})
      .finally(() => this.setData({ savingPassword: false }))
  }
})
