const { get, put, upload } = require('../../utils/request')

Page({
  data: {
    avatarUrl: '',
    realName: '',
    phone: '',
    communityName: '',
    inviteCode: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    showPassword: false,
    savingProfile: false,
    savingPassword: false,
    uploadingAvatar: false
  },

  onShow() {
    if (!wx.getStorageSync('token')) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    const account = wx.getStorageSync('account') || {}
    this.setData({
      avatarUrl: account.avatarUrl || '',
      realName: account.realName || '',
      phone: account.phone || '',
      communityName: account.communityName || wx.getStorageSync('communityName') || '',
      inviteCode: account.accountId ? String(account.accountId) : ''
    })
    this.loadMe()
  },

  loadMe() {
    get('/api/user/auth/me', {}, { silent: true })
      .then((account) => {
        this.syncAccount(account)
        this.setData({
          avatarUrl: account.avatarUrl || '',
          realName: account.realName || '',
          phone: account.phone || '',
          communityName: account.communityName || '',
          inviteCode: account.accountId ? String(account.accountId) : this.data.inviteCode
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

  copyInviteCode() {
    if (!this.data.inviteCode) {
      return
    }
    wx.setClipboardData({
      data: this.data.inviteCode,
      success: () => wx.showToast({ title: '邀请码已复制', icon: 'none' })
    })
  },

  chooseAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sizeType: ['compressed'],
      success: (res) => {
        const file = res.tempFiles && res.tempFiles[0]
        if (file && file.tempFilePath) {
          this.uploadAvatar(file.tempFilePath)
        }
      }
    })
  },

  uploadAvatar(filePath) {
    this.setData({ uploadingAvatar: true })
    wx.showLoading({ title: '上传中' })
    upload('/api/user/auth/avatar', filePath)
      .then((account) => {
        this.syncAccount(account)
        this.setData({ avatarUrl: account.avatarUrl || '' })
        wx.showToast({ title: '头像已更新', icon: 'success' })
      })
      .catch(() => {})
      .finally(() => {
        wx.hideLoading()
        this.setData({ uploadingAvatar: false })
      })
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

  togglePassword() {
    const showPassword = !this.data.showPassword
    if (showPassword) {
      this.setData({ showPassword })
      return
    }
    this.setData({ showPassword, oldPassword: '', newPassword: '', confirmPassword: '' })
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
