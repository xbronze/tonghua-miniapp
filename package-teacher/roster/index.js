// 预约名单：课程头（课程、时间、地点、已到/总数）→ 状态筛选 → 学员列表 + 操作
// 区块对齐详细设计 §11.1.2 ㉓；批量点名后续接入，当前为单条核销
const teacherApi = require('../../api/teacher')
const status = require('../../utils/status')

const FILTERS = [
  { key: 'ALL', text: '全部' },
  { key: 'COMPLETED', text: '已到' },
  { key: 'BOOKED', text: '未到' },
  { key: 'ABSENT', text: '缺勤' }
]

Page({
  data: {
    filters: FILTERS,
    active: 'ALL',
    session: null,
    students: [],
    arrived: 0,
    total: 0
  },

  async onLoad(options) {
    this.sessionId = options.sessionId || 'ts702'
    const roster = await teacherApi.getRoster(this.sessionId)
    this.roster = roster // 缓存原始名单，供 applyFilter 过滤
    this.refresh(roster)
  },

  refresh(roster) {
    const students = roster.students.map(s => Object.assign({}, s, { statusInfo: status.booking(s.status) }))
    this.setData({
      session: roster.session,
      students,
      total: roster.students.length,
      arrived: roster.students.filter(s => s.status === 'COMPLETED').length
    })
  },

  switchFilter(e) {
    this.setData({ active: e.currentTarget.dataset.key })
    this.applyFilter()
  },

  applyFilter() {
    const active = this.data.active
    // 原始名单缓存在 this.roster，过滤后重映射状态
    const list = this.roster.students
      .filter(s => active === 'ALL' || s.status === active)
      .map(s => Object.assign({}, s, { statusInfo: status.booking(s.status) }))
    this.setData({ students: list })
  },

  async checkin(e) {
    const id = e.currentTarget.dataset.id
    await teacherApi.checkinStudent(id)
    const roster = await teacherApi.getRoster(this.sessionId)
    this.roster = roster
    this.refresh(roster)
    wx.showToast({ title: '核销成功', icon: 'success' })
  },

  reapply() {
    wx.showToast({ title: '补核销申请待接入', icon: 'none' })
  }
})
