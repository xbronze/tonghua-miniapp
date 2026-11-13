// 课程列表：筛选条（人群）→ 卡片流（封面、名称、老师、人群标签、剩余名额、价格）
// 区块对齐详细设计 §11.1.2 ③；区分「无课程」与「筛选无结果」
const courseApi = require('../../api/course')
const status = require('../../utils/status')

const FILTERS = [
  { key: 'ALL', text: '全部' },
  { key: 'ADULT', text: '成人' },
  { key: 'CHILD', text: '少儿' },
  { key: 'ELDER', text: '长者' }
]

Page({
  data: {
    statusBarHeight: 0,
    filters: FILTERS,
    active: 'ALL',
    courses: [],
    isEmpty: false,
    isFiltered: false
  },

  async onShow() {
    this.setData({ statusBarHeight: getApp().globalData.statusBarHeight || 0 })
    // 缓存全量列表，切筛选本地过滤（mock 阶段不做分页）
    this.all = await courseApi.getCourseList()
    this.applyFilter()
  },

  switchFilter(e) {
    this.setData({ active: e.currentTarget.dataset.key })
    this.applyFilter()
  },

  applyFilter() {
    const active = this.data.active
    const list = this.all
      .filter(c => active === 'ALL' || c.audience === active)
      .map(c =>
        Object.assign({}, c, {
          audienceText: status.audience(c.audience),
          priceText: c.priceFen === 0 ? '免费' : '¥' + (c.priceFen / 100).toFixed(2)
        })
      )
    this.setData({ courses: list, isEmpty: list.length === 0, isFiltered: active !== 'ALL' })
  },

  clearFilter() {
    this.setData({ active: 'ALL' })
    this.applyFilter()
  },

  goDetail() {
    wx.showToast({ title: '课程详情页待接入', icon: 'none' })
  }
})
