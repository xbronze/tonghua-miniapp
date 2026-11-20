const icons = require('../../utils/icons')

Page({
  data: {
    services: [
      { key: 'course', name: '社区课程', desc: '在线选课、预约课次', icon: icons.course, available: true },
      { key: 'term', name: '班期报名', desc: '整期课程报名', icon: icons.term, available: false },
      { key: 'activity', name: '活动报名', desc: '社区活动报名参与', icon: icons.activity, available: false },
      { key: 'groupbuy', name: '社区团购', desc: '邻里拼团更实惠', icon: icons.groupbuy, available: false },
      { key: 'medical', name: '社区医疗', desc: '健康服务预约', icon: icons.medical, available: false },
      { key: 'collect', name: '需求采集', desc: '提交你的社区需求', icon: icons.collect, available: false }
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
