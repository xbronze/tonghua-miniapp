// 账号域接口：当前账号 / 公告 / 权益资产 / 关联上课人 / 社区列表
const config = require('../config')
const { request } = require('./request')
const { mockFetch } = require('./mock')
const data = require('./mock-data')

const getAccount = () =>
  config.useMock ? mockFetch(data.account) : request({ url: '/api/user/account/current' })

const getBanners = () =>
  config.useMock ? mockFetch(data.banners) : request({ url: '/api/user/notice/list' })

const getAssets = () =>
  config.useMock ? mockFetch(data.assets) : request({ url: '/api/user/asset/summary' })

const getRelatedPersons = () =>
  config.useMock ? mockFetch(data.relatedPersons) : request({ url: '/api/user/related/list' })

const getCommunityList = () =>
  config.useMock ? mockFetch([{ id: 'c001', name: '桐花里社区', distanceText: '500m' }, { id: 'c002', name: '香雪社区', distanceText: '1.2km' }]) : request({ url: '/api/user/community/list' })

module.exports = { getAccount, getBanners, getAssets, getRelatedPersons, getCommunityList }
