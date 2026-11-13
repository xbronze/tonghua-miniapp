// 消息域接口：消息列表 / 单条已读 / 全部已读
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getMessageList = params =>
  config.useMock ? mockFetch(data.messages) : request({ url: '/api/user/message/list', data: params })

const markRead = id => {
  if (config.useMock) {
    const target = data.messages.find(m => m.id === id)
    if (target) target.read = true
    return mockFetch(true)
  }
  return request({ url: '/api/user/message/' + id + '/read', method: 'POST' })
}

const markAllRead = () => {
  if (config.useMock) {
    data.messages.forEach(m => { m.read = true })
    return mockFetch(true)
  }
  return request({ url: '/api/user/message/read-all', method: 'POST' })
}

module.exports = { getMessageList, markRead, markAllRead }
