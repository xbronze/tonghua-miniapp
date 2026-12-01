// 预约名单：课程头（到课率进度条）→ 待签到提示 → 状态筛选 → 学员列表 + 操作
// 区块对齐详细设计 §11.1.2 ㉓；批量点名后续接入，当前为单条核销
const icons = require('../../utils/icons')
const status = require('../../utils/status')
const teacherApi = require('../../api/teacher')

const FILTERS = [
  { key: 'ALL', text: '全部' },
  { key: 'BOOKED', text: '未到' },
  { key: 'COMPLETED', text: '已到' },
  { key: 'ABSENT', text: '缺勤' }
]

Page({
  data: {
    icons: { users: icons.users },
    filters: FILTERS,
    active: 'ALL',
    session: null,
    students: [],
    arrived: 0,
    total: 0,
    percent: 0,
    pendingCount: 0
  },

  async onLoad(options) {
    this.sessionId = options.sessionId
    const roster = await teacherApi.getRoster(this.sessionId)
    this.roster = roster // 缓存原始名单，供 applyFilter 过滤
    this.refresh(roster)
  },

  refresh(roster) {
    const students = roster.students.map(s => Object.assign({}, s, {
      statusInfo: status.booking(s.status),
      initial: (s.studentName || '学').charAt(0)
    }))
    const total = roster.students.length
    const arrived = roster.students.filter(s => s.status === 'COMPLETED').length
    this.setData({
      session: Object.assign({}, roster.session, { statusInfo: status.session(roster.session.status) }),
      students,
      total,
      arrived,
      percent: total ? Math.round((arrived / total) * 100) : 0,
      pendingCount: roster.students.filter(s => s.status === 'BOOKED').length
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
      .map(s => Object.assign({}, s, {
        statusInfo: status.booking(s.status),
        initial: (s.studentName || '学').charAt(0)
      }))
    this.setData({ students: list })
  },

  gotoPending() {
    this.setData({ active: 'BOOKED' })
    this.applyFilter()
  },

  async checkin(e) {
    const id = e.currentTarget.dataset.id
    try {
      await teacherApi.checkinStudent(id)
      const roster = await teacherApi.getRoster(this.sessionId)
      this.roster = roster
      this.refresh(roster)
      this.applyFilter()
      wx.showToast({ title: '核销成功', icon: 'success' })
    } catch (err) {
      // 失败提示由统一请求封装 Toast，这里仅吞掉异常
    }
  },

  reapply() {
    wx.showToast({ title: '补核销申请待接入', icon: 'none' })
  }
})
