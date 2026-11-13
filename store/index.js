// 极简全局状态：登录态、角色集合、社区归属
const state = {
  token: '',
  roles: [],
  communityId: null,
  userInfo: null
}

const listeners = new Set()

function getState() {
  return state
}

function setState(patch) {
  Object.assign(state, patch)
  listeners.forEach(fn => fn(state))
}

function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

module.exports = { state, getState, setState, subscribe }
