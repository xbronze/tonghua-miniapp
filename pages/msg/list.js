const msgApi = require('../../api/message')

const TABS = [
  { key: '', name: '全部' },
  { key: 'NOTICE', name: '公告' },
  { key: 'MESSAGE', name: '消息' }
]

Page({
  data: {
    tabs: TABS,
    activeTab: '',
    rows: [],
    loading: false,
    finished: false,
    pageNum: 1,
    pageSize: 10
  },

  onShow() {
    if (!wx.getStorageSync('token')) {
      wx.navigateTo({ url: '/pages/login/login' })
      return
    }
    this.reload()
  },

  onTabTap(e) {
    const key = e.currentTarget.dataset.key
    if (key === this.data.activeTab) return
    this.setData({ activeTab: key })
    this.reload()
  },

  reload() {
    this.setData({ rows: [], pageNum: 1, finished: false })
    this.loadMore()
  },

  loadMore() {
    if (this.data.loading || this.data.finished) return
    this.setData({ loading: true })
    msgApi.my({ msgType: this.data.activeTab, pageNum: this.data.pageNum, pageSize: this.data.pageSize })
      .then((page) => {
        const list = ((page && page.rows) || []).map((m) => ({
          id: m.id,
          title: m.title || '信息',
          msgType: m.msgType,
          typeName: m.msgType === 'NOTICE' ? '公告' : '消息',
          top: m.topFlag === 1,
          important: m.importantFlag === 1,
          unread: m.readFlag !== 1,
          timeText: String(m.publishTime || '').replace('T', ' ').slice(0, 16)
        }))
        const rows = this.data.rows.concat(list)
        this.setData({
          rows,
          pageNum: this.data.pageNum + 1,
          finished: list.length < this.data.pageSize,
          loading: false
        })
      })
      .catch(() => this.setData({ loading: false }))
  },

  onReachBottom() {
    this.loadMore()
  },

  onItemTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/msg/detail?id=${id}` })
  }
})
