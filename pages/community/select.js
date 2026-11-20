const { get } = require('../../utils/request')

// 附近社区判定半径（米）
const NEARBY_RADIUS = 5000

function distanceMeters(lat1, lng1, lat2, lng2) {
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(lat2 - lat1)
  const dLng = rad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.sqrt(a))
}

function formatDistance(meters) {
  return meters < 1000 ? `${Math.round(meters)}m` : `${(meters / 1000).toFixed(1)}km`
}

Page({
  data: {
    communities: [],
    loading: true,
    nearbyTip: '',
    from: ''
  },

  onLoad(options) {
    this.setData({ from: options.from || '' })
    Promise.all([this.loadList(), this.locate()]).then(([list, coords]) => {
      this.buildList(list, coords)
    })
  },

  loadList() {
    return get('/api/user/community/list', {}, { silent: true })
      .then((list) => list || [])
      .catch(() => {
        wx.showToast({ title: '社区加载失败', icon: 'none' })
        return []
      })
  },

  locate() {
    return new Promise((resolve) => {
      wx.getLocation({
        type: 'gcj02',
        success: (res) => resolve({ latitude: res.latitude, longitude: res.longitude }),
        fail: () => resolve(null)
      })
    })
  },

  // 计算距离最近的社区并置顶，附近没有社区时给出提示
  buildList(list, coords) {
    const rows = list.map((item) => ({ ...item, recommend: false, distanceText: '' }))
    let nearestIndex = -1
    let nearestDistance = Infinity
    if (coords) {
      rows.forEach((row, index) => {
        const lat = Number(row.latitude)
        const lng = Number(row.longitude)
        if (!isFinite(lat) || !isFinite(lng) || (!lat && !lng)) {
          return
        }
        const distance = distanceMeters(coords.latitude, coords.longitude, lat, lng)
        if (distance < nearestDistance) {
          nearestDistance = distance
          nearestIndex = index
        }
      })
    }
    if (nearestIndex >= 0 && nearestDistance <= NEARBY_RADIUS) {
      const [nearest] = rows.splice(nearestIndex, 1)
      nearest.recommend = true
      nearest.distanceText = formatDistance(nearestDistance)
      rows.unshift(nearest)
    } else {
      nearestIndex = -1
    }
    this.setData({
      communities: rows,
      loading: false,
      nearbyTip: !coords
        ? '未获取到定位，可手动选择社区'
        : (nearestIndex >= 0 ? '' : '当前附近无社区')
    })
  },

  choose(e) {
    const item = e.currentTarget.dataset.item
    wx.setStorageSync('communityId', item.id)
    wx.setStorageSync('communityName', item.name)
    if (this.data.from === 'register') {
      wx.navigateBack()
      return
    }
    wx.switchTab({ url: '/pages/index/index' })
  }
})
