const config = require('./config')

function getToken() {
  return wx.getStorageSync('token') || ''
}

/**
 * 统一请求封装。
 *
 * 成功返回 data，业务失败 Toast 提示并 reject。
 * 未登录统一清理登录态并跳转登录页。
 */
function request(options) {
  const { url, method = 'GET', data = {}, auth = true, silent = false } = options
  return new Promise((resolve, reject) => {
    const header = { 'Content-Type': 'application/json' }
    const token = getToken()
    if (token) {
      // 后端 Sa-Token 配置了 token-prefix: Bearer，必须携带前缀
      header.Authorization = 'Bearer ' + token
    }
    wx.request({
      url: config.baseUrl + url,
      method,
      data,
      header,
      success(res) {
        const body = res.data || {}
        if (res.statusCode === 401 || body.code === 401) {
          wx.removeStorageSync('token')
          wx.removeStorageSync('account')
          if (!silent) {
            wx.showToast({ title: '请先登录', icon: 'none' })
          }
          setTimeout(() => {
            wx.navigateTo({ url: '/pages/login/login' })
          }, 400)
          reject(body)
          return
        }
        if (body.code !== undefined && body.code !== 200) {
          if (!silent) {
            wx.showToast({ title: body.msg || '请求失败', icon: 'none' })
          }
          reject(body)
          return
        }
        resolve(body.data)
      },
      fail(err) {
        if (!silent) {
          wx.showToast({ title: '网络异常，请稍后重试', icon: 'none' })
        }
        reject(err)
      }
    })
  })
}

const get = (url, data, opts) => request({ url, data, method: 'GET', ...(opts || {}) })
const post = (url, data, opts) => request({ url, data, method: 'POST', ...(opts || {}) })
const put = (url, data, opts) => request({ url, data, method: 'PUT', ...(opts || {}) })
const del = (url, data, opts) => request({ url, data, method: 'DELETE', ...(opts || {}) })

/**
 * 上传文件（multipart/form-data）。
 *
 * @param {string} url 相对路径
 * @param {string} filePath 本地临时文件路径
 * @param {string} name 文件字段名，默认 file
 * @returns {Promise<any>} 业务数据
 */
function upload(url, filePath, name = 'file') {
  return new Promise((resolve, reject) => {
    const header = {}
    const token = getToken()
    if (token) {
      header.Authorization = 'Bearer ' + token
    }
    wx.uploadFile({
      url: config.baseUrl + url,
      filePath,
      name,
      header,
      success(res) {
        let body = {}
        try {
          body = JSON.parse(res.data)
        } catch (e) {
          body = {}
        }
        if (res.statusCode === 401 || body.code === 401) {
          wx.removeStorageSync('token')
          wx.removeStorageSync('account')
          wx.showToast({ title: '请先登录', icon: 'none' })
          reject(body)
          return
        }
        if (body.code !== undefined && body.code !== 200) {
          wx.showToast({ title: body.msg || '上传失败', icon: 'none' })
          reject(body)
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

module.exports = { request, get, post, put, del, upload, getToken }
