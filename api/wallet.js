// 钱包域接口（学员分包）：余额 / 充值档位 / 充值下单支付
// 真实流程：选择档位 → 创建 RECHARGE 订单 → 支付 → 余额到账
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getBalance = () => {
  if (config.useMock) return mockFetch(data.assets.balanceFen)
  return request({ url: '/api/user/asset/balance' })
}

// 充值档位：真实接口返回分页结构，统一归一化为 amountFen/giftFen 字段
const getRechargeTiers = () => {
  if (config.useMock) return mockFetch(data.rechargeTiers)
  return request({
    url: '/api/user/trade/recharge/list',
    data: { pageNum: 1, pageSize: 50 }
  }).then((page) => ((page && page.rows) || [])
    .filter((t) => t.status === 'ENABLED')
    .map((t) => ({
      id: t.id,
      name: t.name,
      amountFen: t.payAmount || 0,
      giftFen: t.giftBalance || 0,
      giftText: t.giftBalance > 0 ? '送 ¥' + (t.giftBalance / 100).toFixed(0) : ''
    })))
}

// 充值：创建充值订单 → 支付 → 返回最新余额
const recharge = (tierId) => {
  if (config.useMock) {
    const tier = data.rechargeTiers.find((t) => String(t.id) === String(tierId))
    if (tier) {
      data.assets.balanceFen += tier.amountFen + (tier.giftFen || 0)
      data.assets.totalRechargeFen += tier.amountFen
    }
    return mockFetch(data.assets.balanceFen)
  }
  const communityId = wx.getStorageSync('communityId')
  return request({
    url: '/api/user/trade/order',
    method: 'POST',
    data: {
      communityId,
      orderType: 'RECHARGE',
      bizId: tierId,
      idemKey: 'rc' + Date.now() + Math.floor(Math.random() * 10000)
    }
  }).then((orderId) =>
    request({ url: `/api/user/trade/order/${orderId}/pay`, method: 'POST' })
      .then(() => getBalance()))
}

module.exports = { getBalance, getRechargeTiers, recharge }
