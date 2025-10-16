<template lang="html">
  <div class="entry-header_bar">
    <ul class="left-entry">
      <li>
        <a href="" class="entry-title">
          <img src="@/assets/wuwu-logo.png" alt="logo" class="logo" width="100px" />
          <!-- <span v-if="!isMobile">首页</span> -->
        </a>
      </li>

      <!-- 移动端菜单按钮 -->
      <li v-if="isMobile" class="menu-toggle" @click="toggleMenu">
        <span style="cursor: pointer;">☰</span>
      </li>

      <!-- 导航菜单 -->
      <template v-if="!isMobile || isMenuOpen">
        <li>
          <router-link to="/about" target="_blank" class="nav-all">
            <span>番剧</span>
          </router-link>
        </li>
        <li>
          <router-link to="/theatre" target="_blank" class="nav-all">
            <span>剧场版</span>
          </router-link>
        </li>
        <li>
          <router-link to="/index" target="_blank" class="nav-all">
            <span>番剧索引</span>
          </router-link>
        </li>
        <li>
          <router-link to="/rank" target="_blank" class="nav-all">
            <span>排行榜</span>
          </router-link>
        </li>
      </template>
    </ul>

    <!-- 搜索框 -->
  <div :class="{ 'mobile-hidden': isMobile && !isMenuOpen }">
     <search-box></search-box>

  </div>
   
    <!--导航栏右侧  -->
    <ul class="right-entry" :class="{ 'mobile-hidden': isMobile && !isMenuOpen }">
      <li>
        <SignInView></SignInView>
      </li>
      <li id="login-btn">
        <user-auth @login-success="handleLoginSuccess" @logout="handleLogout" />
      </li>
    </ul>
  </div>
</template>


<script>
import SignInView from '@/components/user/SignInView.vue';
import SearchBox from '@/components/common/SearchBox.vue';
import UserAuth from './UserAuth.vue'

export default {
  components: {
   // LoginView,
    SignInView,
    SearchBox,
    UserAuth
  },
  name: 'HomeView',

  props: {
    backgroundColor: {
      type: String,
      default: '#linear-gradient(to bottom, rgba(190, 181, 82, 0.5) 0%, transparent 100%) *',
    },
  },
  data() {
    return {
      dialogVisible: false,
      isMobile: false,
      isMenuOpen: false,
      lastScrollTop: 0,
      isFixed: false,
    }
  },
  methods: {
    qiandao() {
      console.log('qiandao');
    },
    handleLoginSuccess(userInfo) {
      console.log('用户登录成功:', userInfo)
      // 可以在这里处理全局的登录成功逻辑
    },
    
    handleLogout() {
      console.log('用户退出登录')
      // 可以在这里处理全局的退出登录逻辑
    },
    handleClose(done) {
      this.$confirm('确认关闭？')
        .then(_ => {
          done();
          console.log(_);
        })
        .catch(_ => {
          console.log(_);
        });
    },
    // 检查屏幕尺寸
    checkScreenSize() {
      this.isMobile = window.innerWidth <= 768;
      // 在桌面视图中重置菜单状态
      if (!this.isMobile) {
        this.isMenuOpen = false;
      }
    },
    // 切换菜单显示状态
    toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen;
    },
    // 处理搜索
    handleSearch() {
      console.log('搜索:', this.searchForm);
      // 在这里添加搜索逻辑
    },
    // 处理滚动事件
    handleScroll() {
      const navbar = this.$el;
      if (!navbar) return;
      
      const navHeight = navbar.offsetHeight;
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollingDown = scrollTop > this.lastScrollTop;

      // 滚动超过导航栏高度且向下滚动
      if (scrollTop > navHeight && scrollingDown && !this.isFixed) {
        navbar.classList.add('fixed');
        this.isFixed = true;
      }
      // 滚动回导航栏原始位置且向上滚动
      else if (scrollTop <= navHeight && !scrollingDown && this.isFixed) {
        navbar.classList.remove('fixed');
        this.isFixed = false;
      }

      this.lastScrollTop = scrollTop;
    }
  },

  mounted() {
    this.checkScreenSize();
    window.addEventListener('resize', this.checkScreenSize);
    window.addEventListener('scroll', this.handleScroll);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.checkScreenSize);
    window.removeEventListener('scroll', this.handleScroll);
  }
}
</script>

<style scoped>
a {
  text-decoration-line: none;
}

li {
  list-style: none;
}

/* -------------------- */
.entry-title {
  display: flex;
  align-items: center;
  font-size: 23px;
  cursor: pointer;
  padding-left: 10px;
}

/* ------------------------ */
.entry-header_bar {
  position: absolute;
  top: 0;
  z-index: 1002;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  padding-inline-start: 0;
  max-width: 2560px;
  width: 100%;
  height: 60px;
  background:v-bind('backgroundColor') /* linear-gradient(to bottom, rgba(190, 181, 82, 0.5) 0%, transparent 100%) */;
}

.left-entry {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  margin-right: 30px;
  margin-top: 0px;
  margin-bottom: 0px;
  padding-inline-start: 0;
}


.right-entry {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  margin-right: 30px;
  margin-top: 0px;
  margin-bottom: 0px;
}

/* ------------------------- */
.nav-all {
  display: flex;
  align-items: center;
  font-size: 23px;
  cursor: pointer;
  color: #a7a7a7;
  height: 60px;
  line-height: 60px;
  padding: 0 10px;
  transition: all 0.3s ease;
}

.nav-all:hover {
  color: #694612d0;
}

/*--------------------------------*/
#login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 0px;
  margin-top: 0px;
  margin-bottom: 0px;
}

/* 移动端样式 */
/* @media (max-width: 768px) {
  .entry-header_bar {
    padding: 0 10px;
    height: auto;
    min-height: 60px;
    flex-direction: column;
    align-items: stretch;
    position: relative;
  }

  .left-entry {
    margin-right: 0;
    justify-content: space-between;
  }

  .center-search {
    margin: 10px 0;
    order: 3;
  }

  .search-input {
    width: 100%;
  }

  .right-entry {
    margin-right: 0;
    justify-content: center;
    padding: 10px 0;
  }

  .nav-all {
    font-size: 18px;
    height: 50px;
    line-height: 50px;
    justify-content: center;
    border-bottom: 1px solid #eee;
  }

  .mobile-hidden {
    display: none;
  }

  .mobile-input {
    height: 32px;
    font-size: 12px;
  }

  .menu-toggle {
    display: flex;
    align-items: center;
    font-size: 24px;
    cursor: pointer;
    color: #303133;
    padding: 0 10px;
  }

  .search-form {
    width: 100%;
  }
} */

/* @media (max-width: 480px) {
  .entry-title {
    font-size: 18px;
    padding: 0 5px;
  }

  .nav-all {
    font-size: 16px;
    padding: 0 5px;
  }

  .left-entry {
    flex-wrap: wrap;
  }
}
 */
.entry-header_bar.fixed {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  background-color: white;
  background: linear-gradient(to bottom, #fff 0%, #f8f8f8 100%);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
  /* transform: translateY(-100%); */
  /* 初始隐藏在顶部上方 */
  /* animation: slideDown 0.3s ease forwards; */
  /* 下滑动画 */
}

/* .entry-header_bar.hidden { */
/*   position: absolute; */
/* animation: slideUp 0.3s ease forwards; */
/* 上滑动画 */
/* } */

/*@keyframes slideDown {
  from {
    transform: translateY(-100%);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes slideUp {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-100%);
  }
} */
</style>