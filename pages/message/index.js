// 消息中心：类型筛选（系统/采集/回复）→ 列表（未读红点、时间、摘要）+ 全部已读
// 区块对齐详细设计 §11.1.2 ⑪（详情页后续接入）
const messageApi = require('../../api/message')
const status = require('../../utils/status')

const FILTERS = [
  { key: 'ALL', text: '全部' },
  { key: 'SYSTEM', text: '系统' },
  { key: 'COLLECT', text: '采集' },
  { key: 'REPLY', text: '回复' }
]

Page({
  data: {
    statusBarHeight: 0,
    filters: FILTERS,
    active: 'ALL',
    list: [],
    unread: 0
  },

  async onShow() {
    this.setData({ statusBarHeight: getApp().globalData.statusBarHeight || 0 })
    this.all = await messageApi.getMessageList()
    this.applyFilter()
  },

  switchFilter(e) {
    this.setData({ active: e.currentTarget.dataset.key })
    this.applyFilter()
  },

  applyFilter() {
    const active = this.data.active
    const list = this.all
      .filter(m => active === 'ALL' || m.type === active)
      .map(m => Object.assign({}, m, { typeText: status.messageType(m.type) }))
    this.setData({
      list,
      unread: this.all.filter(m => !m.read).length
    })
  },

  async open(e) {
    const id = e.currentTarget.dataset.id
    await messageApi.markRead(id)
    wx.showToast({ title: '消息详情页待接入', icon: 'none' })
    this.applyFilter()
  },

  async readAll() {
    await messageApi.markAllRead()
    this.applyFilter()
    wx.showToast({ title: '全部已读', icon: 'success' })
  }
})
