// 账号域接口：静默登录、拉取当前账号、登出
// useMock=true 时跳过真实登录，直接写入模拟账号（含 STUDENT/TEACHER/DISTRIBUTOR 三角色便于演示各入口）
const config = require('../config')
const { request, silentLogin, clearToken } = require('./request')
const { mockFetch } = require('./mock')
const mockData = require('./mock-data')
const store = require('../store/index')

async function login() {
  if (config.useMock) {
    const account = await mockFetch(mockData.account)
    store.setState({
      token: 'mock-token',
      userInfo: account,
      roles: account.roles || [],
      communityId: account.communityId
    })
    return account
  }

  const loginData = await silentLogin()
  store.setState({ token: loginData.access_token || loginData.accessToken })
  const account = await request({ url: '/api/user/account/current' })
  store.setState({
    userInfo: account,
    roles: account.roles || [],
    communityId: account.communityId
  })
  return account
}

function logout() {
  clearToken()
  store.setState({ token: '', roles: [], communityId: null, userInfo: null })
}

module.exports = { login, logout }
