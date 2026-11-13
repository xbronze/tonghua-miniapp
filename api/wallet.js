// 钱包域接口（学员分包）：余额 / 充值档位 / 充值下单
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getBalance = () => {
  if (config.useMock) return mockFetch(data.assets.balanceFen)
  return request({ url: '/api/user/asset/balance' })
}

const getRechargeTiers = () =>
  config.useMock ? mockFetch(data.rechargeTiers) : request({ url: '/api/user/recharge/tiers' })

// mock 阶段直接累加余额；真实流程为创建订单 → 支付封装 → 轮询到账（详细设计 FE-05）
const recharge = (amountFen, giftFen) => {
  if (config.useMock) {
    data.assets.balanceFen += amountFen + (giftFen || 0)
    data.assets.totalRechargeFen += amountFen
    return mockFetch(data.assets.balanceFen)
  }
  return request({ url: '/api/user/recharge/order', method: 'POST', data: { amountFen } })
}

module.exports = { getBalance, getRechargeTiers, recharge }
