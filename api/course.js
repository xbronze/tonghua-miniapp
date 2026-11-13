// 课程域接口：推荐课程 / 课程列表 / 课程详情
// useMock=true 返回模拟数据；联调时改 config.useMock=false 即切真实接口
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getRecommendedCourses = () =>
  config.useMock ? mockFetch(data.recommendedCourses) : request({ url: '/api/user/course/recommended' })

const getCourseList = params =>
  config.useMock ? mockFetch(data.courses) : request({ url: '/api/user/course/list', data: params })

const getCourseDetail = id =>
  config.useMock
    ? mockFetch(data.courses.find(c => c.id === id))
    : request({ url: '/api/user/course/' + id })

module.exports = { getRecommendedCourses, getCourseList, getCourseDetail }
