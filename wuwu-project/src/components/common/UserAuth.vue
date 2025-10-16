<template>
  <div class="user-auth">
    <!-- 未登录状态：显示登录按钮 -->
    <div v-if="!isLoggedIn" class="login-trigger">
      <button type="button" class="login-button" @click="showLoginModal">
        <img src="@/assets/user.png" alt="登录" height="30">
      </button>
    </div>
    
    <!-- 已登录状态：显示用户信息 -->
    <div v-else class="user-info" @click="toggleUserMenu" ref="userMenu">
      <div class="user-avatar">
        <img :src="userInfo.avatar || '/placeholder.svg?height=32&width=32&text=👤'" :alt="userInfo.name" />
      </div>
      <span class="user-name">{{ userInfo.name }}</span>
      <span class="dropdown-arrow">▼</span>
      
      <!-- 用户下拉菜单 -->
      <div v-if="showUserMenu" class="user-dropdown">
        <router-link to="/profile" class="dropdown-item" @click="closeUserMenu">
          <span class="item-icon">👤</span>
          个人中心
        </router-link>
        <router-link to="/user/favorites" class="dropdown-item" @click="closeUserMenu">
          <span class="item-icon">❤️</span>
          我的收藏
        </router-link>
        <router-link to="/user/history" class="dropdown-item" @click="closeUserMenu">
          <span class="item-icon">📺</span>
          观看记录
        </router-link>
        <div class="dropdown-divider"></div>
        <button class="dropdown-item logout-item" @click="handleLogout">
          <span class="item-icon">🚪</span>
          退出登录
        </button>
      </div>
    </div>
    
    <!-- 登录模态框 -->
    <login-modal 
      v-if="loginModalVisible" 
      @close="hideLoginModal"
      @login-success="handleLoginSuccess"
    />
  </div>
</template>

<script>
import { authUtils } from '@/utils/auth'
import LoginModal from './LoginModal.vue'

export default {
  name: 'UserAuth',
  components: {
    LoginModal
  },
  data() {
    return {
      isLoggedIn: false,
      userInfo: null,
      loginModalVisible: false,
      showUserMenu: false
    }
  },
  mounted() {
    this.checkAuthStatus()
    // 点击外部关闭用户菜单
    document.addEventListener('click', this.handleClickOutside)
  },
  beforeDestroy() {
    document.removeEventListener('click', this.handleClickOutside)
  },
  methods: {
    // 检查认证状态
    checkAuthStatus() {
      this.isLoggedIn = authUtils.isLoggedIn()
      if (this.isLoggedIn) {
        this.userInfo = authUtils.getUserInfo()
        // 如果没有用户信息，尝试获取
        if (!this.userInfo) {
          this.fetchUserInfo()
        }
      }
    },
    
    // 获取用户信息
    async fetchUserInfo() {
      try {
        // 这里应该调用真实的API获取用户信息
        // const response = await axios.get('/api/user/info')
        // 模拟用户信息
        const mockUserInfo = {
          id: 1,
          name: '动漫爱好者',
          avatar: 'https://picsum.photos/seed/user/32/32',
          email: 'user@example.com',
          level: 15
        }
        this.userInfo = mockUserInfo
        authUtils.setUserInfo(mockUserInfo)
      } catch (error) {
        console.error('获取用户信息失败:', error)
        this.handleLogout()
      }
    },
    
    // 显示登录模态框
    showLoginModal() {
      this.loginModalVisible = true
    },
    
    // 隐藏登录模态框
    hideLoginModal() {
      this.loginModalVisible = false
    },
    
    // 登录成功处理
    handleLoginSuccess(userInfo) {
      this.isLoggedIn = true
      this.userInfo = userInfo
      this.loginModalVisible = false
      this.$emit('login-success', userInfo)
    },
    
    // 切换用户菜单
    toggleUserMenu() {
      this.showUserMenu = !this.showUserMenu
    },
    
    // 关闭用户菜单
    closeUserMenu() {
      this.showUserMenu = false
    },
    
    // 点击外部关闭菜单
    handleClickOutside(event) {
      if (this.$refs.userMenu && !this.$refs.userMenu.contains(event.target)) {
        this.showUserMenu = false
      }
    },
    
    // 退出登录
    handleLogout() {
      authUtils.removeToken()
      this.isLoggedIn = false
      this.userInfo = null
      this.showUserMenu = false
      this.$emit('logout')
      
      // 如果当前在需要登录的页面，跳转到首页
      const protectedRoutes = ['/user/profile', '/user/favorites', '/user/history']
      if (protectedRoutes.includes(this.$route.path)) {
        this.$router.push('/')
      }
    }
  }
}
</script>

<style scoped>
.user-auth {
  position: relative;
}

/* 登录按钮 */
.login-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 50%;
  transition: background 0.2s ease;
}

.login-button:hover {
  background: rgba(0, 0, 0, 0.1);
}

/* 用户信息 */
.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  cursor: pointer;
  transition: background 0.2s ease;
  position: relative;
}

.user-info:hover {
  background: rgba(0, 0, 0, 0.05);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-arrow {
  font-size: 10px;
  color: #9ca3af;
  transition: transform 0.2s ease;
}

.user-info:hover .dropdown-arrow {
  transform: rotate(180deg);
}

/* 用户下拉菜单 */
.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 1px solid #e5e7eb;
  min-width: 180px;
  z-index: 1000;
  overflow: hidden;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #374151;
  text-decoration: none;
  transition: background 0.2s ease;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
  font-size: 14px;
}

.dropdown-item:hover {
  background: #f9fafb;
}

.item-icon {
  font-size: 16px;
  width: 20px;
  text-align: center;
}

.dropdown-divider {
  height: 1px;
  background: #e5e7eb;
  margin: 4px 0;
}

.logout-item {
  color: #ef4444;
}

.logout-item:hover {
  background: #fef2f2;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-name {
    display: none;
  }
  
  .user-dropdown {
    right: -20px;
  }
}
</style>
