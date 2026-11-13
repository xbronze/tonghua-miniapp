// 首页：渐变头部(自定义导航) → hero 卡 → 公告轮播 → 常用服务图标行 → 社区服务磁贴 → 最近预约
// 布局参考产品提供的模板图：绿渐变头部 + 白卡浮层 + 多彩磁贴宫格
const store = require('../../store/index')
const accountApi = require('../../api/account')
const bookingApi = require('../../api/booking')
const status = require('../../utils/status')

// 社区服务磁贴：当前为布局占位，接入时替换 openTile 逻辑
const TILES = [
  { name: '社区活动', desc: '精彩活动', icon: '🎉', cls: 'tile-green' },
  { name: '问卷调查', desc: '意见反馈', icon: '📝', cls: 'tile-purple' }
]

Page({
  data: {
    statusBarHeight: 0,
    communityName: '',
    banners: [],
    tiles: TILES,
    latestBooking: null
  },

  async onShow() {
    // tab 页用 onShow 加载，切回时刷新数据
    const app = getApp()
    this.setData({ statusBarHeight: app.globalData.statusBarHeight || 0 })

    const account = store.getState().userInfo || (await accountApi.getAccount())
    const [banners, latestBooking] = await Promise.all([
      accountApi.getBanners(),
      bookingApi.getLatestBooking()
    ])
    if (latestBooking && latestBooking.status) {
      latestBooking.statusInfo = status.booking(latestBooking.status)
    }
    this.setData({
      communityName: account.communityName || '',
      banners,
      latestBooking: latestBooking || null
    })
  },

  goCourseTab() {
    wx.switchTab({ url: '/pages/course/index' })
  },
  goMessageTab() {
    wx.switchTab({ url: '/pages/message/index' })
  },
  goRecharge() {
    wx.navigateTo({ url: '/package-student/recharge/index' })
  },
  goGroupbuy() {
    wx.navigateTo({ url: '/package-student/groupbuy/index' })
  },
  openTile(e) {
    wx.showToast({ title: e.currentTarget.dataset.name + '待接入', icon: 'none' })
  },
  showCode() {
    wx.showToast({ title: '核销码页待接入', icon: 'none' })
  }
})
