// 预约域接口：预约列表 / 最近有效预约 / 取消预约
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getBookingList = params =>
  config.useMock ? mockFetch(data.bookings) : request({ url: '/api/user/booking/list', data: params })

const getLatestBooking = () =>
  config.useMock ? mockFetch(data.latestBooking) : request({ url: '/api/user/booking/latest' })

// mock 阶段直接改源数据，取消效果对页面可见；真实接口为 POST /api/user/booking/{id}/cancel
const cancelBooking = id => {
  if (config.useMock) {
    const target = data.bookings.find(b => b.id === id)
    if (target) target.status = 'CANCELLED'
    return mockFetch(true)
  }
  return request({ url: '/api/user/booking/' + id + '/cancel', method: 'POST' })
}

module.exports = { getBookingList, getLatestBooking, cancelBooking }
