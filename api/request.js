// 网络请求封装：token 注入、401 清理登录态并跳登录页、统一错误处理
// 与 utils/request.js 保持一致：token 存储键为 'token'，后端未登录异常返回 HTTP 200 + code 401
const config = require('../config')

const TOKEN_KEY = 'token'

function getToken() {
  return wx.getStorageSync(TOKEN_KEY) || ''
}

function setToken(token) {
  wx.setStorageSync(TOKEN_KEY, token)
}

function clearToken() {
  wx.removeStorageSync(TOKEN_KEY)
  wx.removeStorageSync('account')
}

function request(options) {
  const { method = 'GET', data = {} } = options
  return new Promise((resolve, reject) => {
    const header = Object.assign({ 'content-type': 'application/json' }, options.header)
    const token = getToken()
    if (token) {
      // 后端 Sa-Token 配置了 token-prefix: Bearer，必须携带前缀
      header.Authorization = 'Bearer ' + token
    }
    wx.request({
      url: config.baseUrl + options.url,
      method,
      data,
      header,
      success(res) {
        const body = res.data || {}
        // 后端未登录异常返回 HTTP 200 + 业务码 401，两种情况都按未登录处理
        if (res.statusCode === 401 || body.code === 401) {
          clearToken()
          wx.showToast({ title: '请先登录', icon: 'none' })
          setTimeout(() => {
            wx.navigateTo({ url: '/pages/login/login' })
          }, 400)
          reject(body)
          return
        }
        if (res.statusCode !== 200 || body.code !== 200) {
          const msg = (body && body.msg) || '请求失败'
          wx.showToast({ title: msg, icon: 'none' })
          reject(new Error(msg))
          return
        }
        resolve(body.data)
      },
      fail(err) {
        wx.showToast({ title: '网络异常，请稍后重试', icon: 'none' })
        reject(err)
      }
    })
  })
}

module.exports = { request, getToken, setToken, clearToken }
