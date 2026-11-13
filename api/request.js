// 网络请求封装：token 注入、401 静默重登、统一错误处理
// 对接 RuoYi-Vue-Plus 后端：POST /auth/xcxLogin（grantType=xcx）
const config = require('../config')

const TOKEN_KEY = 'th_token'
let refreshingPromise = null

function getToken() {
  return wx.getStorageSync(TOKEN_KEY) || ''
}

function setToken(token) {
  wx.setStorageSync(TOKEN_KEY, token)
}

function clearToken() {
  wx.removeStorageSync(TOKEN_KEY)
}

function getWxCode() {
  return new Promise((resolve, reject) => {
    wx.login({ success: res => resolve(res.code), fail: reject })
  })
}

function rawRequest(options) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: config.baseUrl + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: Object.assign(
        { 'content-type': 'application/json', Authorization: 'Bearer ' + getToken() },
        options.header
      ),
      success: resolve,
      fail: err => reject(new Error(err.errMsg || '网络请求失败'))
    })
  })
}

// wx.login 换 code，POST /auth/xcxLogin 换 token
async function silentLogin() {
  const code = await getWxCode()
  const res = await rawRequest({
    url: '/auth/xcxLogin',
    method: 'POST',
    data: {
      code,
      tenantId: config.tenantId,
      clientId: config.clientId,
      grantType: 'xcx'
    }
  })
  const body = res.data
  if (res.statusCode !== 200 || body.code !== 200) {
    throw new Error((body && body.msg) || '登录失败，请重试')
  }
  setToken(body.data.access_token || body.data.accessToken)
  return body.data
}

// 并发去重的静默重登：清 token -> 重新 silentLogin，所有等待者共享同一次刷新
function relogin() {
  if (!refreshingPromise) {
    clearToken()
    refreshingPromise = silentLogin().finally(() => {
      refreshingPromise = null
    })
  }
  return refreshingPromise
}

// 业务请求主入口：401 自动重登并重放一次；业务码非 200 统一 toast 后抛错
async function request(options) {
  let res = await rawRequest(options)
  if (res.statusCode === 401) {
    await relogin()
    res = await rawRequest(options)
  }
  const body = res.data
  if (res.statusCode !== 200 || body.code !== 200) {
    const msg = (body && body.msg) || '请求失败'
    wx.showToast({ title: msg, icon: 'none' })
    throw new Error(msg)
  }
  return body.data
}

module.exports = { request, rawRequest, silentLogin, relogin, getToken, setToken, clearToken }
