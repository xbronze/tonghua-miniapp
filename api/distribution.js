// 分销域接口（学员分包）：分销中心概览 / 佣金明细
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getDistribution = () =>
  config.useMock ? mockFetch(data.distribution) : request({ url: '/api/user/distribution/center' })

const getCommissions = params =>
  config.useMock ? mockFetch(data.distribution.commissions) : request({ url: '/api/user/distribution/commission/list', data: params })

module.exports = { getDistribution, getCommissions }
