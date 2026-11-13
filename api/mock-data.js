// 模拟数据：字段命名与后端 DTO 对齐（金额单位分、ID 字符串、状态码大写枚举）
// 联调后此文件整体废弃，仅保留到 useMock=false 切换
module.exports = {
  account: {
    accountId: '1001',
    nickname: '李元',
    communityId: 'c001',
    communityName: '桐花里社区',
    roles: ['STUDENT', 'TEACHER', 'DISTRIBUTOR'],
    restrictBooking: null
  },

  banners: [
    { id: 'b1', title: '秋季班期报名开启，先到先得', color: '#1F7A5C' },
    { id: 'b2', title: '充值满 200 送 30', color: '#E8833A' },
    { id: 'b3', title: '社区学员健康信息采集通知', color: '#4A6BD6' }
  ],

  recommendedCourses: [
    { id: 'co101', name: '少儿篮球启蒙班', teacherName: '陈教练', audience: 'CHILD', ageRange: '6-12岁', priceFen: 8800, remainQty: 5, capacity: 10, coverColor: '#1F7A5C' },
    { id: 'co102', name: '成人瑜伽体验课', teacherName: '林老师', audience: 'ADULT', ageRange: '18-60岁', priceFen: 0, remainQty: 8, capacity: 15, coverColor: '#4A6BD6' },
    { id: 'co103', name: '长者太极晨练班', teacherName: '周老师', audience: 'ELDER', ageRange: '60岁以上', priceFen: 2000, remainQty: 3, capacity: 20, coverColor: '#E8833A' }
  ],

  courses: [
    { id: 'co101', name: '少儿篮球启蒙班', teacherName: '陈教练', audience: 'CHILD', ageRange: '6-12岁', priceFen: 8800, remainQty: 5, capacity: 10, coverColor: '#1F7A5C' },
    { id: 'co102', name: '成人瑜伽体验课', teacherName: '林老师', audience: 'ADULT', ageRange: '18-60岁', priceFen: 0, remainQty: 8, capacity: 15, coverColor: '#4A6BD6' },
    { id: 'co103', name: '长者太极晨练班', teacherName: '周老师', audience: 'ELDER', ageRange: '60岁以上', priceFen: 2000, remainQty: 3, capacity: 20, coverColor: '#E8833A' },
    { id: 'co104', name: '少儿创意美术班', teacherName: '吴老师', audience: 'CHILD', ageRange: '5-10岁', priceFen: 12800, remainQty: 0, capacity: 10, coverColor: '#2BA471' },
    { id: 'co105', name: '成人尤克里里入门', teacherName: '阿凯', audience: 'ADULT', ageRange: '16-50岁', priceFen: 15800, remainQty: 6, capacity: 12, coverColor: '#E37318' },
    { id: 'co106', name: '长者合唱团', teacherName: '何老师', audience: 'ELDER', ageRange: '55岁以上', priceFen: 0, remainQty: 15, capacity: 30, coverColor: '#8F959E' }
  ],

  latestBooking: {
    id: 'bk201',
    courseName: '少儿篮球启蒙班',
    dateText: '11-15（周六）',
    timeText: '09:00-10:00',
    relatedName: '李小元',
    status: 'BOOKED',
    checkableNow: true
  },

  bookings: [
    { id: 'bk201', courseName: '少儿篮球启蒙班', dateText: '2026-11-15', timeText: '09:00-10:00', relatedName: '李小元', assetTypeText: '次卡', status: 'BOOKED' },
    { id: 'bk202', courseName: '成人瑜伽体验课', dateText: '2026-11-13', timeText: '19:00-20:00', relatedName: '', assetTypeText: '免费体验', status: 'BOOKED' },
    { id: 'bk203', courseName: '长者太极晨练班', dateText: '2026-11-10', timeText: '07:30-08:30', relatedName: '李父', assetTypeText: '通兑月卡', status: 'COMPLETED' },
    { id: 'bk204', courseName: '少儿创意美术班', dateText: '2026-11-08', timeText: '15:00-16:30', relatedName: '李小元', assetTypeText: '次卡', status: 'COMPLETED' },
    { id: 'bk205', courseName: '成人尤克里里入门', dateText: '2026-11-05', timeText: '20:00-21:00', relatedName: '', assetTypeText: '单次票', status: 'CANCELLED' },
    { id: 'bk206', courseName: '少儿篮球启蒙班', dateText: '2026-11-01', timeText: '09:00-10:00', relatedName: '李小元', assetTypeText: '次卡', status: 'NO_SHOW' }
  ],

  messages: [
    { id: 'm301', type: 'SYSTEM', title: '开课提醒', summary: '您预约的少儿篮球启蒙班将于 11-15 09:00 开课', content: '请提前 10 分钟到场签到，凭核销码入场。', read: false, timeText: '11-12 18:30' },
    { id: 'm302', type: 'COLLECT', title: '健康信息采集', summary: '请于本周内完成学员健康信息采集', content: '根据社区安全管理要求，请补充学员过敏史与紧急联系人信息。', read: false, timeText: '11-11 10:00' },
    { id: 'm303', type: 'REPLY', title: '申诉处理结果', summary: '您的补核销申诉已通过', content: '11-01 少儿篮球课次已为您补记出勤，次卡已返还 1 次。', read: true, timeText: '11-10 09:20' },
    { id: 'm304', type: 'SYSTEM', title: '预约成功', summary: '成人瑜伽体验课预约成功', content: '11-13 19:00-20:00 活动室 A，欢迎按时参加。', read: true, timeText: '11-09 21:00' }
  ],

  assets: {
    balanceFen: 12800,
    totalRechargeFen: 20000,
    totalConsumeFen: 7200,
    cards: [
      { id: 'as401', typeText: '次卡', name: '少儿篮球 10 次卡', remainQty: 8, totalQty: 10, expireText: '2027-01-31', status: 'ACTIVE' },
      { id: 'as402', typeText: '月卡', name: '通兑月卡', remainQty: null, totalQty: null, expireText: '2026-11-30', status: 'ACTIVE' },
      { id: 'as403', typeText: '次卡', name: '成人瑜伽 5 次卡', remainQty: 0, totalQty: 5, expireText: '2026-10-31', status: 'USED_UP' }
    ],
    coupons: [
      { id: 'cp501', name: '50 元课程通用券', amountFen: 5000, thresholdText: '满 300 元可用', expireText: '2026-12-31', status: 'ACTIVE', sourceText: '充值赠送' },
      { id: 'cp502', name: '10 元体验券', amountFen: 1000, thresholdText: '无门槛', expireText: '2026-11-30', status: 'ACTIVE', sourceText: '新客礼包' }
    ]
  },

  relatedPersons: [
    { id: 'rp601', type: 'CHILD', name: '李小元', age: 7 },
    { id: 'rp602', type: 'ELDER', name: '李父', age: 68 }
  ],

  teacherSessions: [
    { id: 'ts701', dateText: '2026-11-12', timeText: '09:00-10:00', courseName: '少儿篮球启蒙班', placeText: '社区篮球场', booked: 7, capacity: 10, status: 'COMPLETED' },
    { id: 'ts702', dateText: '2026-11-13', timeText: '09:00-10:00', courseName: '少儿篮球启蒙班', placeText: '社区篮球场', booked: 6, capacity: 10, status: 'BOOKED' },
    { id: 'ts703', dateText: '2026-11-13', timeText: '14:00-15:00', courseName: '成人瑜伽体验课', placeText: '活动室 A', booked: 4, capacity: 8, status: 'BOOKED' },
    { id: 'ts704', dateText: '2026-11-13', timeText: '19:00-20:00', courseName: '少儿创意美术班', placeText: '活动室 B', booked: 10, capacity: 10, status: 'BOOKED' },
    { id: 'ts705', dateText: '2026-11-14', timeText: '10:00-11:30', courseName: '少儿创意美术班', placeText: '活动室 B', booked: 9, capacity: 10, status: 'BOOKED' }
  ],

  roster: {
    session: { id: 'ts702', courseName: '少儿篮球启蒙班', dateText: '2026-11-13', timeText: '09:00-10:00', placeText: '社区篮球场', capacity: 10 },
    students: [
      { bookingId: 'bk801', studentName: '李小元', relatedName: '李元', assetTypeText: '次卡', status: 'BOOKED', checkinTimeText: '' },
      { bookingId: 'bk802', studentName: '王小明', relatedName: '王小红', assetTypeText: '通兑月卡', status: 'COMPLETED', checkinTimeText: '08:52' },
      { bookingId: 'bk803', studentName: '张小华', relatedName: '张大哥', assetTypeText: '次卡', status: 'BOOKED', checkinTimeText: '' },
      { bookingId: 'bk804', studentName: '陈小乐', relatedName: '陈女士', assetTypeText: '单次票', status: 'ABSENT', checkinTimeText: '' },
      { bookingId: 'bk805', studentName: '刘小桐', relatedName: '刘先生', assetTypeText: '次卡', status: 'COMPLETED', checkinTimeText: '08:55' },
      { bookingId: 'bk806', studentName: '黄小花', relatedName: '黄女士', assetTypeText: '次卡', status: 'BOOKED', checkinTimeText: '' }
    ]
  },

  history: [
    { id: 'h901', dateText: '2026-11-12', courseName: '少儿篮球启蒙班', timeText: '09:00-10:00', attended: 7, absent: 1 },
    { id: 'h902', dateText: '2026-11-11', courseName: '成人瑜伽体验课', timeText: '14:00-15:00', attended: 6, absent: 0 },
    { id: 'h903', dateText: '2026-11-10', courseName: '少儿创意美术班', timeText: '19:00-20:00', attended: 8, absent: 2 },
    { id: 'h904', dateText: '2026-11-08', courseName: '少儿篮球启蒙班', timeText: '09:00-10:00', attended: 9, absent: 1 }
  ],

  groupbuys: [
    { id: 'gb1001', name: '暑期少儿篮球 10 课时包', groupPriceFen: 69900, originalPriceFen: 99900, joinedCount: 23, stock: 12, remainText: '剩 3 天', coverColor: '#1F7A5C' },
    { id: 'gb1002', name: '亲子美术双次体验包', groupPriceFen: 9900, originalPriceFen: 19800, joinedCount: 8, stock: 30, remainText: '剩 5 天', coverColor: '#E8833A' },
    { id: 'gb1003', name: '长者太极月卡团购', groupPriceFen: 15900, originalPriceFen: 20000, joinedCount: 41, stock: 0, remainText: '已结束', coverColor: '#8F959E' }
  ],

  rechargeTiers: [
    { id: 'rt1101', amountFen: 10000, giftFen: 0, giftText: '' },
    { id: 'rt1102', amountFen: 20000, giftFen: 3000, giftText: '送 30 元' },
    { id: 'rt1103', amountFen: 50000, giftFen: 10000, giftText: '送 100 元 + 50 元券' }
  ],

  distribution: {
    inviteCode: 'TH6688',
    subCount: 12,
    totalCommissionFen: 35600,
    withdrawableFen: 12800,
    frozenFen: 5000,
    commissions: [
      { id: 'cm1201', orderText: '团购订单 · 暑期篮球包', amountFen: 699, status: 'SETTLED', timeText: '11-12' },
      { id: 'cm1202', orderText: '充值订单', amountFen: 300, status: 'PENDING', timeText: '11-11' },
      { id: 'cm1203', orderText: '课程订单 · 少儿美术', amountFen: 880, status: 'SETTLED', timeText: '11-10' },
      { id: 'cm1204', orderText: '团购订单 · 亲子美术包', amountFen: 99, status: 'CANCELLED', timeText: '11-08' }
    ]
  }
}
