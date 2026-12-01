// 老师端接口（老师分包）：课表 / 名单 / 核销 / 历史授课
const { get, post } = require('../utils/request')

// 指定日期课表
const getSessions = date => get('/api/teacher/schedule/list', { date })

// 今天及以后所有待上课次
const getUpcoming = () => get('/api/teacher/schedule/upcoming')

// 课次预约名单
const getRoster = sessionId => get('/api/teacher/schedule/' + sessionId + '/roster')

// 单个学员手动核销
const checkinStudent = bookingId => post('/api/teacher/checkin/manual', { bookingId })

// 数字码核销
const checkinByCode = code => post('/api/teacher/checkin/code', { code })

// 历史授课记录
const getHistory = () => get('/api/teacher/history/list')

module.exports = { getSessions, getUpcoming, getRoster, checkinStudent, checkinByCode, getHistory }
