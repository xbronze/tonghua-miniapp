const { get } = require('../../utils/request')
const icons = require('../../utils/icons')
const fmt = require('../../utils/format')
const status = require('../../utils/status')

const DEFAULT_MARQUEE = '欢迎使用桐花社区服务，课程报名与公益预约请点击下方「社区课程」'

Page({
  data: {
    // 功能区域开关：目前仅完成课程管理模块，暂不展示；后续模块增加后再置为 true
    showFunctionArea: false,
    large: false,
    loggedIn: false,
    communityName: '',
    unreadCount: 0,
    important: null,
    hotCourses: [],
    marquee: DEFAULT_MARQUEE,
    icons: {
      location: icons.location,
      bell: icons.bell,
      search: icons.search,
      arrow: icons.arrow
    },
    services: [
      { key: 'course', name: '社区课程', icon: icons.course, available: true }
    ],
    allService: { key: 'all', name: '全部服务', icon: icons.all },
    banners: [
      {
        id: 1,
        key: 'course',
        theme: 'primary',
        title: '社区课程 · 一站参与',
        sub: '班期报名、公益预约、到店上课',
        action: '立即查看社区课程'
      },
      {
        id: 2,
        key: 'course',
        theme: 'deep',
        title: '社区课程 · 在线选课',
        sub: '收费班期整期报名，公益课按次预约',
        action: '查看在招课程'
      },
      {
        id: 3,
        key: 'asset',
        theme: 'primary',
        title: '权益卡包 · 一卡通用',
        sub: '次卡、月卡、单次课统一管理',
        action: '查看我的卡包'
      }
    ]
  },

  onShow() {
    const loggedIn = !!wx.getStorageSync('token')
    let communityId = wx.getStorageSync('communityId')
    let communityName = wx.getStorageSync('communityName') || ''
    // 登录用户的社区在注册时已绑定，以账号信息为准
    if (loggedIn) {
      const account = wx.getStorageSync('account') || {}
      if (account.communityId) {
        communityId = account.communityId
        communityName = account.communityName || communityName
        wx.setStorageSync('communityId', communityId)
        wx.setStorageSync('communityName', communityName)
      }
    }
    this.setData({ communityName, loggedIn, large: !!wx.getStorageSync('largeFont') })
    if (!communityId) {
      wx.navigateTo({ url: '/pages/community/select' })
      return
    }
    this.loadMessages()
    this.loadHotCourses(communityId)
  },

  loadHotCourses(communityId) {
    get('/api/user/catalog/course/list', { communityId, pageNum: 1, pageSize: 4 }, { silent: true })
      .then((page) => {
        const rows = ((page && page.rows) || []).slice(0, 4).map((c) => ({
          id: c.id,
          name: c.name || '未命名课程',
          coverUrl: c.coverUrl || icons.course,
          priceText: Number(c.price || 0) > 0 ? `参考 ¥${fmt.fen2yuan(c.price)}` : '详见班期',
          audience: c.audience ? status.audienceText(c.audience) : '不限'
        }))
        this.setData({ hotCourses: rows })
      })
      .catch(() => this.setData({ hotCourses: [] }))
  },

  loadMessages() {
    if (!wx.getStorageSync('token')) {
      this.setData({ important: null, unreadCount: 0, marquee: DEFAULT_MARQUEE })
      return
    }
    Promise.all([
      get('/api/user/msg/important', {}, { silent: true }).catch(() => null),
      get('/api/user/msg/unread', {}, { silent: true }).catch(() => 0)
    ]).then(([important, unread]) => {
      this.setData({
        important: important || null,
        unreadCount: Number(unread) || 0,
        marquee: important && important.title ? important.title : DEFAULT_MARQUEE
      })
    })
  },

  onSearch() {
    wx.showToast({ title: '搜索功能即将开放', icon: 'none' })
  },

  onBell() {
    if (!wx.getStorageSync('token')) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    wx.navigateTo({ url: '/pages/msg/list' })
  },

  onMarqueeTap() {
    const important = this.data.important
    if (!important || !important.id) {
      wx.showToast({ title: '暂无重要公告', icon: 'none' })
      return
    }
    wx.navigateTo({ url: `/pages/msg/detail?id=${important.id}` })
  },

  onServiceTap(e) {
    const service = e.currentTarget.dataset.item
    if (!service.available) {
      wx.showToast({ title: '该服务即将开放', icon: 'none' })
      return
    }
    if (service.key === 'course') {
      wx.navigateTo({ url: '/pages/course/list' })
    } else if (service.key === 'order') {
      wx.switchTab({ url: '/pages/order/index' })
    } else if (service.key === 'card') {
      wx.navigateTo({ url: '/pages/asset/my' })
    }
  },

  onAllService() {
    wx.showToast({ title: '更多服务正在接入', icon: 'none' })
  },

  onBannerTap(e) {
    const banner = e.currentTarget.dataset.item
    if (banner.key === 'course') {
      wx.navigateTo({ url: '/pages/course/list' })
    } else if (banner.key === 'asset') {
      wx.navigateTo({ url: '/pages/asset/my' })
    }
  },

  goCourseList() {
    wx.navigateTo({ url: '/pages/course/list' })
  },

  onHotCourseTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/course/detail?id=${id}` })
  },

  changeCommunity() {
    if (this.data.loggedIn) {
      wx.showToast({ title: '社区在注册时已绑定，如需变更请联系社区', icon: 'none' })
      return
    }
    wx.navigateTo({ url: '/pages/community/select' })
  }
})
