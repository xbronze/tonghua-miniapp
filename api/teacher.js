// 老师端接口（老师分包）：课表 / 名单 / 核销 / 历史授课
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getSessions = dateText => {
  if (config.useMock) {
    return mockFetch(data.teacherSessions.filter(s => s.dateText === dateText))
  }
  return request({ url: '/api/teacher/schedule/list', data: { date: dateText } })
}

const getRoster = sessionId => {
  if (config.useMock) {
    // mock 名单固定一套，sessionId 仅透传展示
    return mockFetch(data.roster)
  }
  return request({ url: '/api/teacher/schedule/' + sessionId + '/roster' })
}

// 单个学员手动核销（散课 API-T-11）
const checkinStudent = bookingId => {
  if (config.useMock) {
    const target = data.roster.students.find(s => s.bookingId === bookingId)
    if (target) {
      target.status = 'COMPLETED'
      target.checkinTimeText = '09:0' + (1 + Math.floor(Math.random() * 8))
    }
    return mockFetch(true)
  }
  return request({ url: '/api/teacher/checkin/manual', method: 'POST', data: { bookingId } })
}

// 数字码核销（API-T-05）；mock 约定 520131 成功
const checkinByCode = code => {
  if (config.useMock) {
    if (code === '520131') {
      const target = data.roster.students.find(s => s.status === 'BOOKED')
      if (target) {
        target.status = 'COMPLETED'
        target.checkinTimeText = '09:03'
      }
      return mockFetch({ success: true, message: '核销成功', studentName: target ? target.studentName : '李小元', courseName: data.roster.session.courseName, timeText: data.roster.session.timeText })
    }
    return mockFetch({ success: false, message: '核销码无效或已过期' })
  }
  return request({ url: '/api/teacher/checkin/code', method: 'POST', data: { code } })
}

const getHistory = params =>
  config.useMock ? mockFetch(data.history) : request({ url: '/api/teacher/history/list', data: params })

module.exports = { getSessions, getRoster, checkinStudent, checkinByCode, getHistory }
