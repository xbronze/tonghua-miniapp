// 全局配置：环境与登录参数
module.exports = {
  // 本地开发指向 Spring Boot；上线前替换为 https 域名并配置到小程序后台 request 合法域名
  baseUrl: 'http://localhost:8080',
  // 联调前使用假接口与模拟数据；后端就绪后改为 false，各域接口自动切到真实请求
  useMock: false,
  tenantId: '000000',
  clientId: 'TODO_BACKEND_CLIENT_ID'
}
