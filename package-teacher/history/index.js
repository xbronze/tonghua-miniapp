// 历史授课记录：列表（日期、课程、到课与缺勤人数）→ 明细（只读名单快照，后续接入）
// 区块对齐详细设计 §11.1.2 ㉖
const teacherApi = require('../../api/teacher')

Page({
  data: {
    list: []
  },

  async onShow() {
    const list = await teacherApi.getHistory()
    this.setData({ list })
  },

  goDetail() {
    wx.showToast({ title: '名单快照明细待接入', icon: 'none' })
  }
})
