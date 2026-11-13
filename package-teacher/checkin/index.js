// 扫码核销：相机扫码区（占位）→ 数字码输入 → 确认核销 → 结果反馈 → 连续扫码
// 区块对齐详细设计 §11.1.2 ㉔；mock 约定数字码 520131 成功
const teacherApi = require('../../api/teacher')

Page({
  data: {
    code: '',
    result: null,
    success: false
  },

  input(e) {
    this.setData({ code: e.detail.value })
  },

  scan() {
    // 真机联调时替换为 wx.scanCode 解析 qrContent
    wx.showToast({ title: '相机扫码待真机联调，可先用数字码', icon: 'none' })
  },

  async confirm() {
    const code = this.data.code
    if (!code || code.length !== 6) {
      wx.showToast({ title: '请输入 6 位数字码', icon: 'none' })
      return
    }
    const result = await teacherApi.checkinByCode(code)
    this.setData({ result, success: !!result.success })
    wx.showToast({ title: result.message, icon: result.success ? 'success' : 'none' })
  },

  // 连续扫码：清空回到扫码态
  reset() {
    this.setData({ code: '', result: null, success: false })
  }
})
