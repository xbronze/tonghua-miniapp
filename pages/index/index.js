const { get, put } = require('../../utils/request')
const icons = require('../../utils/icons')
const fmt = require('../../utils/format')

const DEFAULT_MARQUEE = '欢迎使用桐花社区服务，课程预约请点击下方「社区课程」'

Page({
  data: {
    // 功能区域开关：目前仅完成课程管理模块，暂不展示；后续模块增加后再置为 true
    showFunctionArea: false,
    large: false,
    loggedIn: false,
    communityName: '',
    unreadCount: 0,
    notices: [],
    hotCourses: [],
    marquee: DEFAULT_MARQUEE,
    icons: {
      location: icons.location,
      bell: icons.bell,
      search: icons.search,
      arrow: icons.arrow
    },
    services: [
      { key: 'course', name: '社区课程', icon: icons.course, available: true },
      { key: 'term', name: '班期报名', icon: icons.term, available: false },
      { key: 'activity', name: '活动报名', icon: icons.activity, available: false },
      { key: 'groupbuy', name: '社区团购', icon: icons.groupbuy, available: false },
      { key: 'medical', name: '社区医疗', icon: icons.medical, available: false },
      { key: 'collect', name: '需求采集', icon: icons.collect, available: false },
      { key: 'card', name: '我的卡包', icon: icons.card, available: true },
      { key: 'order', name: '我的订单', icon: icons.order, available: true }
    ],
    allService: { key: 'all', name: '全部服务', icon: icons.all },
    banners: [
      {
        id: 1,
        key: 'course',
        theme: 'primary',
        title: '社区服务 · 一站办理',
        sub: '课程预约、活动报名、便民服务',
        action: '立即查看社区课程'
      },
      {
        id: 2,
        key: 'course',
        theme: 'deep',
        title: '社区课程 · 在线选课',
        sub: '按课次预约，到店出示核销码',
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
    this.loadNotices()
    this.loadHotCourses(communityId)
  },

  loadHotCourses(communityId) {
    get('/api/user/catalog/course/list', { communityId, pageNum: 1, pageSize: 4 }, { silent: true })
      .then((page) => {
        const rows = ((page && page.rows) || []).slice(0, 4).map((c) => ({
          id: c.id,
          name: c.name || '未命名课程',
          coverUrl: c.coverUrl || icons.course,
          free: c.publicFlag === 1 || Number(c.price || 0) === 0,
          priceText: c.publicFlag === 1 || Number(c.price || 0) === 0 ? '公益课' : `¥${fmt.fen2yuan(c.price)}`,
          audience: c.audience || ''
        }))
        this.setData({ hotCourses: rows })
      })
      .catch(() => this.setData({ hotCourses: [] }))
  },

  loadNotices() {
    if (!wx.getStorageSync('token')) {
      this.setData({ notices: [], unreadCount: 0, marquee: DEFAULT_MARQUEE })
      return
    }
    Promise.all([
      get('/api/user/notify/my', { pageNum: 1, pageSize: 3 }, { silent: true }).catch(() => null),
      get('/api/user/notify/unread', {}, { silent: true }).catch(() => 0)
    ]).then(([page, unread]) => {
      const rows = ((page && page.rows) || []).map((n) => ({
        id: n.id,
        title: n.title || n.content || '通知',
        content: n.content || '',
        dateText: String(n.createdAt || '').slice(5, 10),
        unread: n.readFlag === 0
      }))
      this.setData({
        notices: rows,
        unreadCount: Number(unread) || 0,
        marquee: rows.length > 0 ? rows[0].title : DEFAULT_MARQUEE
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
    const count = this.data.unreadCount
    wx.showToast({ title: count > 0 ? `共 ${count} 条未读通知` : '暂无未读通知', icon: 'none' })
  },

  onMarqueeTap() {
    this.openNotice(this.data.notices[0])
  },

  onNoticeTap(e) {
    this.openNotice(e.currentTarget.dataset.item)
  },

  openNotice(notice) {
    if (!notice || !notice.id) {
      wx.showToast({ title: '暂无公告详情', icon: 'none' })
      return
    }
    if (notice.unread) {
      put(`/api/user/notify/${notice.id}/read`, {}, { silent: true })
        .then(() => this.loadNotices())
        .catch(() => {})
    }
    wx.showModal({
      title: notice.title,
      content: notice.content || '暂无详情',
      showCancel: false,
      confirmText: '知道了'
    })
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
