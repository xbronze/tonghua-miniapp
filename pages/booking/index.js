// 我的预约：分组 tab（待上课/已完成/已取消）→ 卡片（日期、时间、课程、关联人、状态、操作）
// 区块对齐详细设计 §11.1.2 ⑧；NO_SHOW 归入「已完成」组展示
const bookingApi = require('../../api/booking')
const status = require('../../utils/status')

const TABS = [
  { key: 'BOOKED', text: '待上课' },
  { key: 'COMPLETED', text: '已完成' },
  { key: 'CANCELLED', text: '已取消' }
]

Page({
  data: {
    statusBarHeight: 0,
    tabs: TABS,
    active: 'BOOKED',
    list: []
  },

  async onShow() {
    this.setData({ statusBarHeight: getApp().globalData.statusBarHeight || 0 })
    this.all = await bookingApi.getBookingList()
    this.applyFilter()
  },

  switchTab(e) {
    this.setData({ active: e.currentTarget.dataset.key })
    this.applyFilter()
  },

  applyFilter() {
    const active = this.data.active
    const list = this.all
      .filter(b => (active === 'COMPLETED' ? b.status === 'COMPLETED' || b.status === 'NO_SHOW' : b.status === active))
      .map(b => Object.assign({}, b, { statusInfo: status.booking(b.status) }))
    this.setData({ list })
  },

  showCode() {
    wx.showToast({ title: '核销码页待接入', icon: 'none' })
  },

  goDetail() {
    wx.showToast({ title: '预约详情页待接入', icon: 'none' })
  },

  cancel(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '取消预约',
      content: '确认取消该预约？名额将立即释放。',
      confirmColor: '#1F7A5C',
      success: async res => {
        if (!res.confirm) return
        await bookingApi.cancelBooking(id)
        this.all = await bookingApi.getBookingList()
        this.applyFilter()
        wx.showToast({ title: '已取消', icon: 'success' })
      }
    })
  }
})
