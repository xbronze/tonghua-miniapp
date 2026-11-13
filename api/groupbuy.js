// 团购域接口（学员分包）：活动列表 / 活动详情
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getGroupbuyList = params =>
  config.useMock ? mockFetch(data.groupbuys) : request({ url: '/api/user/groupbuy/list', data: params })

const getGroupbuyDetail = id =>
  config.useMock
    ? mockFetch(data.groupbuys.find(g => g.id === id))
    : request({ url: '/api/user/groupbuy/' + id })

module.exports = { getGroupbuyList, getGroupbuyDetail }
