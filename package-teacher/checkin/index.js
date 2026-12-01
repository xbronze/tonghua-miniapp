// 扫码核销：相机扫码 → 数字码输入 → 确认核销 → 结果反馈 → 连续扫码
// 区块对齐详细设计 §11.1.2 ㉔；学员出示的核销码为 8 位数字
const teacherApi = require('../../api/teacher')
const icons = require('../../utils/icons')

Page({
  data: {
    icons: { scanWhite: icons.scanWhite },
    code: '',
    result: null,
    success: false
  },

  input(e) {
    this.setData({ code: e.detail.value })
  },

  scan() {
    wx.scanCode({
      success: res => {
        // 从扫码内容中提取数字核销码
        const m = String(res.result || '').match(/\d{6,12}/)
        if (!m) {
          wx.showToast({ title: '未识别到有效核销码', icon: 'none' })
          return
        }
        this.setData({ code: m[0] })
        this.confirm()
      },
      fail: () => {
        // 用户取消扫码，无需提示
      }
    })
  },

  async confirm() {
    const code = this.data.code
    if (!code) {
      wx.showToast({ title: '请输入学员数字码', icon: 'none' })
      return
    }
    try {
      const result = await teacherApi.checkinByCode(code)
      this.setData({ result, success: true })
      wx.showToast({ title: result.message || '核销成功', icon: 'success' })
    } catch (err) {
      // 失败原因已由统一封装 Toast；面板同步展示便于连续扫码时核对
      this.setData({ result: { message: (err && err.msg) || '核销失败' }, success: false })
    }
  },

  // 连续扫码：清空回到扫码态
  reset() {
    this.setData({ code: '', result: null, success: false })
  }
})
