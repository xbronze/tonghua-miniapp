// 老师工作台：问候区 → 本周日期条 → 数据概览 → 课表（主推卡 + 列表）→ 快捷操作
const app = getApp()
const teacherApi = require('../../api/teacher')
const icons = require('../../utils/icons')
const status = require('../../utils/status')

const WEEK_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

function fmtDate(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return d.getFullYear() + '-' + m + '-' + day
}

function buildGreeting() {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 11) return '上午好'
  if (h < 13) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
}

Page({
  data: {
    account: {},
    nameInitial: '师',
    greeting: '',
    icons: {
      scanWhite: icons.scanWhite,
      history: icons.history,
      term: icons.term,
      clockWhite: icons.clockWhite,
      locationWhite: icons.locationWhite,
      usersWhite: icons.usersWhite
    },
    days: [],
    sessions: [],
    hero: null,
    rest: [],
    stats: { total: 0, pending: 0, arrived: 0 },
    isEmpty: false
  },

  onLoad() {
    const account = app.getAccount() || {}
    this.setData({
      account,
      nameInitial: (account.realName || '师').charAt(0),
      greeting: buildGreeting(),
      days: this.buildWeek()
    })
    this.load(fmtDate(new Date()))
  },

  // 本周周一至周日日期条
  buildWeek() {
    const now = new Date()
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))
    const days = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
      const key = fmtDate(d)
      days.push({ key, label: WEEK_LABELS[i], day: d.getDate(), isToday: key === fmtDate(now), active: false })
    }
    return days
  },

  async load(date) {
    this.setData({ days: this.data.days.map(d => Object.assign({}, d, { active: d.key === date })) })
    try {
      const sessions = (await teacherApi.getSessions(date)).map(s =>
        Object.assign({}, s, { statusInfo: status.session(s.status) }))
      const arrived = sessions.reduce((n, s) => n + (s.arrived || 0), 0)
      const pending = sessions
        .filter(s => s.status === 'OPEN' || s.status === 'FULL')
        .reduce((n, s) => n + Math.max((s.booked || 0) - (s.arrived || 0), 0), 0)
      // 未结束的第一节课作为主推卡
      const hero = sessions.find(s => s.status !== 'FINISHED' && s.status !== 'CANCELLED') || null
      const rest = sessions.filter(s => s !== hero)
      this.setData({
        sessions,
        hero,
        rest,
        stats: { total: sessions.length, pending, arrived },
        isEmpty: sessions.length === 0
      })
    } catch (e) {
      // 请求失败提示已由统一封装 Toast，保持页面空态
      this.setData({ sessions: [], hero: null, rest: [], stats: { total: 0, pending: 0, arrived: 0 }, isEmpty: true })
    }
  },

  pickDay(e) {
    this.load(e.currentTarget.dataset.key)
  },

  goRoster(e) {
    wx.navigateTo({ url: '/package-teacher/roster/index?sessionId=' + e.currentTarget.dataset.id })
  },

  goScan() {
    wx.navigateTo({ url: '/package-teacher/checkin/index' })
  },

  goUpcoming() {
    wx.navigateTo({ url: '/package-teacher/upcoming/index' })
  },

  goMyCourses() {
    wx.navigateTo({ url: '/package-teacher/history/index' })
  }
})
