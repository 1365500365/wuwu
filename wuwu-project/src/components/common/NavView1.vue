<template>
  <nav class="nav-view" :style="{ backgroundColor: backgroundColor }">
    <div class="nav-container">
      <div class="nav-left">
        <router-link to="/" class="nav-logo">
          <span class="logo-text">动画站</span>
        </router-link>
        
        <div class="nav-menu">
          <router-link to="/" class="nav-item">首页</router-link>
          <router-link to="/anime/index" class="nav-item">索引</router-link>
          <router-link to="/anime/rank" class="nav-item">排行榜</router-link>
        </div>
      </div>
      
      <div class="nav-right">
        <div class="nav-search">
          <input 
            type="text" 
            placeholder="搜索动画..." 
            v-model="searchQuery"
            @keyup.enter="handleSearch"
          />
          <button @click="handleSearch">🔍</button>
        </div>
        
        <!-- 替换为新的用户认证组件 -->
        <user-auth @login-success="handleLoginSuccess" @logout="handleLogout" />
      </div>
    </div>
  </nav>
</template>

<script>
import UserAuth from './UserAuth.vue'

export default {
  name: 'NavView',
  components: {
    UserAuth
  },
  props: {
    backgroundColor: {
      type: String,
      default: '#ffffff'
    }
  },
  data() {
    return {
      searchQuery: ''
    }
  },
  methods: {
    handleSearch() {
      if (this.searchQuery.trim()) {
        this.$router.push(`/search?q=${encodeURIComponent(this.searchQuery)}`);
      }
    },
    
    handleLoginSuccess(userInfo) {
      console.log('用户登录成功:', userInfo)
      // 可以在这里处理全局的登录成功逻辑
    },
    
    handleLogout() {
      console.log('用户退出登录')
      // 可以在这里处理全局的退出登录逻辑
    }
  }
}
</script>

<style scoped>
.nav-view {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  backdrop-filter: blur(10px);
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 32px;
}

.nav-logo {
  text-decoration: none;
  color: #111827;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #3a8bff;
}

.nav-menu {
  display: flex;
  gap: 24px;
}

.nav-item {
  text-decoration: none;
  color: #374151;
  font-weight: 500;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.nav-item:hover,
.nav-item.router-link-active {
  color: #3a8bff;
  background: #f0f8ff;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.nav-search {
  display: flex;
  align-items: center;
  background: #f3f4f6;
  border-radius: 20px;
  overflow: hidden;
}

.nav-search input {
  padding: 8px 16px;
  border: none;
  background: transparent;
  outline: none;
  width: 200px;
}

.nav-search button {
  padding: 8px 12px;
  border: none;
  background: transparent;
  cursor: pointer;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .nav-menu {
    display: none;
  }
  
  .nav-search input {
    width: 150px;
  }
}
</style>
