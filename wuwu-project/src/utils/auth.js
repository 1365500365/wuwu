import parseJwt from './parseJwt'

// 认证工具函数
export const authUtils = {
  // 获取token
  getToken() {
    return localStorage.getItem("token")
  },

  // 设置token
  setToken(token) {
    localStorage.setItem("token", token)
  },

  // 移除token
  removeToken() {
    localStorage.removeItem("token")
    localStorage.removeItem("userInfo")
  },

  // 检查是否已登录
  isLoggedIn() {
    const token = this.getToken()
    return !!token && !this.isTokenExpired(token)
  },

  // 检查token是否过期
  isTokenExpired(token) {
    const payload = parseJwt(token)
    if (!payload || !payload.exp) return true
    return payload.exp * 1000 < Date.now()
  },

  // 获取用户信息
  getUserInfo() {
    const userInfo = localStorage.getItem("userInfo")
    return userInfo ? JSON.parse(userInfo) : null
  },

  // 设置用户信息
  setUserInfo(userInfo) {
    localStorage.setItem("userInfo", JSON.stringify(userInfo))
  },
}
