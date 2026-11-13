// 模拟请求工具：统一 200ms 延迟；返回深拷贝，避免页面改动污染源数据
// 领域 api 中需要"写"效果（如取消预约）时，直接修改 mock-data 的模块缓存对象后再 mockFetch 返回
function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function mockFetch(value) {
  return new Promise(resolve => {
    setTimeout(() => resolve(clone(value)), 200)
  })
}

module.exports = { mockFetch, clone }
