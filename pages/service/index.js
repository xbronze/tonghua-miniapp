const icons = require('../../utils/icons')

Page({
  data: {
    services: [
      { key: 'course', name: '社区课程', desc: '在线选课、选择班期、预约课次', icon: icons.course, available: true }
    ]
  },

  onServiceTap(e) {
    const service = e.currentTarget.dataset.item
    if (!service.available) {
      wx.showToast({ title: '该服务即将开放', icon: 'none' })
      return
    }
    if (service.key === 'course') {
      wx.navigateTo({ url: '/pages/course/list' })
    }
  }
})
