const msgApi = require('../../api/message')
const fmt = require('../../utils/format')

Page({
  data: {
    info: null,
    content: '',
    loading: true
  },

  onLoad(options) {
    this.id = options.id
    this.loadDetail()
  },

  loadDetail() {
    msgApi.detail(this.id)
      .then((info) => {
        this.setData({
          info: {
            id: info.id,
            title: info.title || '信息详情',
            typeName: info.msgType === 'NOTICE' ? '公告' : '消息',
            timeText: String(info.publishTime || '').replace('T', ' ').slice(0, 16),
            jumpUrl: info.jumpUrl || ''
          },
          content: fmt.richText(info.content || ''),
          loading: false
        })
      })
      .catch(() => {
        this.setData({ loading: false })
        wx.showToast({ title: '信息不存在或已撤回', icon: 'none' })
        setTimeout(() => wx.navigateBack(), 1200)
      })
  },

  onJump() {
    const url = this.data.info && this.data.info.jumpUrl
    if (!url) return
    wx.navigateTo({
      url,
      fail: () => wx.switchTab({ url, fail: () => wx.showToast({ title: '页面不存在', icon: 'none' }) })
    })
  }
})
