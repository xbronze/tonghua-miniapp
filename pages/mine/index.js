// 我的：渐变头部(自定义导航: 头像/昵称/社区/角色) → 统计行(余额/卡包/卡券) → 白色面板服务列表 → 老师绿卡
// 布局参考产品提供的模板图：蓝底白字统计 + 圆角面板（此处用品牌绿渐变）
const store = require('../../store/index')
const accountApi = require('../../api/account')
const status = require('../../utils/status')

Page({
  data: {
    statusBarHeight: 0,
    account: null,
    roleTextStr: '',
    balanceText: '0.00',
    activeCards: 0,
    activeCoupons: 0,
    restrictBooking: null,
    isTeacher: false,
    isDistributor: false
  },

  async onShow() {
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight || 0 })

    let account = store.getState().userInfo
    if (!account) {
      account = await accountApi.getAccount()
      store.setState({ userInfo: account, roles: account.roles || [], communityId: account.communityId })
    }
    const assets = await accountApi.getAssets()
    const roles = account.roles || []
    this.setData({
      account: Object.assign({}, account, { avatarChar: (account.nickname || '客')[0] }),
      roleTextStr: roles.map(r => status.role(r)).join(' / '),
      balanceText: (assets.balanceFen / 100).toFixed(2),
      activeCards: assets.cards.filter(c => c.status === 'ACTIVE').length,
      activeCoupons: assets.coupons.filter(c => c.status === 'ACTIVE').length,
      restrictBooking: account.restrictBooking,
      isTeacher: roles.indexOf('TEACHER') > -1,
      isDistributor: roles.indexOf('DISTRIBUTOR') > -1
    })
  },

  todo(e) {
    wx.showToast({ title: e.currentTarget.dataset.name + '待接入', icon: 'none' })
  },

  goRecharge() {
    wx.navigateTo({ url: '/package-student/recharge/index' })
  },
  goWorkbench() {
    wx.navigateTo({ url: '/package-teacher/workbench/index' })
  },
  goDistribution() {
    wx.navigateTo({ url: '/package-student/distribution/index' })
  }
})
