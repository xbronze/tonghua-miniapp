const { get, post } = require('../../utils/request')
const app = getApp()

Page({
  data: {
    mode: 'phone',
    communities: [],
    communityNames: [],
    communityIndex: -1,
    phone: '',
    password: '',
    realName: '',
    inviteCode: '',
    agreed: false,
    submitting: false
  },

  onLoad() {
    const communityId = wx.getStorageSync('communityId')
    get('/api/user/community/list', {}, { silent: true })
      .then((list) => {
        const communities = list || []
        const names = communities.map((c) => c.name)
        let index = -1
        if (communityId) {
          index = communities.findIndex((c) => String(c.id) === String(communityId))
        }
        this.setData({ communities, communityNames: names, communityIndex: index })
      })
      .catch(() => {})
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [field]: e.detail.value })
  },

  onCommunityChange(e) {
    this.setData({ communityIndex: Number(e.detail.value) })
  },

  toggleAgree() {
    this.setData({ agreed: !this.data.agreed })
  },

  switchMode(e) {
    this.setData({ mode: e.currentTarget.dataset.mode })
  },

  submit() {
    const { phone, password, realName, inviteCode, agreed, communityIndex, communities, mode } = this.data
    if (!phone || !password) {
      wx.showToast({ title: '请填写手机号和密码', icon: 'none' })
      return
    }
    if (!realName) {
      wx.showToast({ title: '请填写姓名', icon: 'none' })
      return
    }
    if (communityIndex < 0) {
      wx.showToast({ title: '请选择所属社区', icon: 'none' })
      return
    }
    if (!agreed) {
      wx.showToast({ title: '请先阅读并同意隐私协议', icon: 'none' })
      return
    }
    const payload = {
      phone,
      password,
      realName,
      communityId: communities[communityIndex].id,
      privacyConfirmed: true
    }
    if (inviteCode && inviteCode.trim()) {
      payload.inviteCode = inviteCode.trim()
    }
    if (mode === 'phone') {
      this.submitPhone(payload)
    } else {
      this.submitWechat(payload)
    }
  },

  submitPhone(payload) {
    this.setData({ submitting: true })
    post('/api/user/auth/register', payload)
      .then((data) => this.onSuccess(data))
      .catch(() => {})
      .finally(() => this.setData({ submitting: false }))
  },

  submitWechat(payload) {
    this.setData({ submitting: true })
    // wx.login 的 code 只能换取一次 openid，注册时重新获取
    wx.login({
      success: (res) => {
        if (!res.code) {
          wx.showToast({ title: '微信授权失败', icon: 'none' })
          this.setData({ submitting: false })
          return
        }
        post('/api/user/auth/wx-register', { ...payload, code: res.code })
          .then((data) => this.onSuccess(data))
          .catch(() => {})
          .finally(() => this.setData({ submitting: false }))
      },
      fail: () => {
        wx.showToast({ title: '微信授权失败', icon: 'none' })
        this.setData({ submitting: false })
      }
    })
  },

  onSuccess(data) {
    app.setLogin(data)
    wx.showToast({ title: '注册成功', icon: 'success' })
    setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 400)
  },

  goSelect() {
    wx.navigateTo({ url: '/pages/community/select?from=register' })
  }
})
