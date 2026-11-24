// 消息域接口：我的消息 / 未读数 / 重要信息（跑马灯）/ 详情（自动已读）
const { get } = require('../utils/request')

const my = params => get('/api/user/msg/my', params, { silent: true })

const unread = () => get('/api/user/msg/unread', {}, { silent: true })

const important = () => get('/api/user/msg/important', {}, { silent: true })

const detail = id => get(`/api/user/msg/${id}`, {}, { silent: true })

module.exports = { my, unread, important, detail }
