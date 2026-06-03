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

  // 检查token是否过期（简单实现）
  isTokenExpired(token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]))
      return payload.exp * 1000 < Date.now()
    } catch {
      return true
    }
  },

  // 获取用户信息
  getUserInfo() {
    const userInfo = localStorage.getItem("userInfo")
    if (!userInfo) return null
    try {
      return JSON.parse(userInfo)
    } catch (e) {
      console.error("解析用户信息失败:", e)
      localStorage.removeItem("userInfo")
      return null
    }
  },

  // 设置用户信息
  setUserInfo(userInfo) {
    localStorage.setItem("userInfo", JSON.stringify(userInfo))
  },
}
