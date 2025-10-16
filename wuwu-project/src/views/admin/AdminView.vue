<template>
  <div>
    <el-container>
      <el-header class="header">
        <ul class="header-entry">
          <li>
            <h1>wuwu后台管理系统</h1>
          </li>
          <li>
            <el-button type="text" @click="handleLogout">退出登录</el-button>
          </li>
          <li>
            <div class="avatar">
              <img v-show="adminInfo.avatar" :src=adminInfo.avatar alt="头像" width="35px" />
              <img v-show="!adminInfo.avatar" src='@/assets/wuwu_body-logo.png' alt="头像" width="35px"  />
            </div>
          </li>
          <li>
            <span>当前操作者:{{adminInfo.name}}</span>
          </li>
        </ul>
      </el-header>
      <el-container>
        <el-aside width="210px" style="border-right: 1px ">
          <el-menu :default-openeds="openeds" @open="handleOpen" @close="handleClose" :active="activeMenuItem">
            <el-submenu index="1">
              <div slot="title"><i class="el-icon-message">系统信息管理</i></div>
              <el-menu-item index="1-1" @click="switchComponent('NoticeController')">
                <div
                  :class="{ 'el-menu-item-fixed': activeMenuItem === '1-1', 'el-menu-item__title': activeMenuItem !== '1-1' }">
                  公告管理</div>
              </el-menu-item>
              <el-menu-item index="1-2" @click="switchComponent('VideoController')">
                <div
                  :class="{ 'el-menu-item-fixed': activeMenuItem === '1-2', 'el-menu-item__title': activeMenuItem !== '1-2' }">
                  视频管理</div>
              </el-menu-item>
              <el-menu-item index="1-3" @click="switchComponent('UserController')">
                <div
                  :class="{ 'el-menu-item-fixed': activeMenuItem === '1-3', 'el-menu-item__title': activeMenuItem !== '1-3' }">
                  用户管理</div>
              </el-menu-item>
            </el-submenu>
            <el-submenu index="2">
              <div slot="title"><i class="el-icon-message">评论互动管理</i></div>
              <el-menu-item index="2-1" @click="switchComponent('CommentController')">
                <div
                  :class="{ 'el-menu-item-fixed': activeMenuItem === '2-1', 'el-menu-item__title': activeMenuItem !== '2-1' }">
                  评论管理</div>
              </el-menu-item>
              <el-menu-item index="2-2" @click="switchComponent('BulletController')">
                <div
                  :class="{ 'el-menu-item-fixed': activeMenuItem === '2-2', 'el-menu-item__title': activeMenuItem !== '2-2' }">
                  弹幕管理</div>
              </el-menu-item>
              <el-menu-item index="2-3" @click="switchComponent('MessageController')">
                <div
                  :class="{ 'el-menu-item-fixed': activeMenuItem === '2-3', 'el-menu-item__title': activeMenuItem !== '2-3' }">
                  留言管理</div>
              </el-menu-item>
            </el-submenu>
          </el-menu>
        </el-aside>
        <el-main>
          <component :is="currentComponent"></component>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import NoticeController from '@/components/admin/NoticeController.vue'
import VideoController from '@/components/admin/VideoController.vue'
import UserController from '@/components/admin/UserController.vue'
import CommentController from '@/components/admin/CommentController.vue'
import BulletController from '@/components/admin/BulletController.vue'
import MessageController from '@/components/admin/MessageController.vue'

export default {
  name: "AdminView",
  components: {
    NoticeController,
    VideoController,
    UserController,
    CommentController,
    BulletController,
    MessageController
  },
  data() {
    return {
      openeds: ['1'],
      currentComponent: 'NoticeController',
      activeMenuItem: '1-1',
      /* style:'el-menu-item__title' */
      adminInfo:{}
    }
  },
  methods: {
    handleLogout() {
      localStorage.removeItem('adminToken');
      this.$router.push('/adminLogin');
    },
    handleOpen(key) {
      if (!this.openeds.includes(key)) {
        this.openeds.push(key);
      }
    },
    handleClose(key) {
      const index = this.openeds.indexOf(key);
      if (index > -1) {
        this.openeds.splice(index, 1);
      }
    },
    switchComponent(componentName) {
      this.currentComponent = componentName;

      // 设置激活的菜单项
      const menuMap = {
        'NoticeController': '1-1',
        'VideoController': '1-2',
        'UserController': '1-3',
        'CommentController': '2-1',
        'BulletController': '2-2',
        'MessageController': '2-3'
      };
      this.activeMenuItem = menuMap[componentName];
      /* this.style='el-menu-item-fixed'; */
    }
  },
  created() {
    // 获取管理员信息
    this.adminInfo = this.$store.state.admin.adminInfo;
  }
}
</script>

<style scoped>
.header {
  display: flex;
  background: linear-gradient(to right, #6d378b, #c892ff);
  /* 紫色渐变 */
  box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
  /* 添加阴影 */
  height: 60px;
  line-height: 60px;
  padding: 0 0px;
  color: #ffffff;
  /* 文字颜色为白色 */
  border-bottom: 1px solid rgba(255, 255, 255, 0.5);
  /* 添加底部高光 */
}

.header-entry {
  padding-left: 20px;
  display: inline-flex;
  align-items: center;
  list-style: none;

}

.avatar{
  display: flex;
  border:1.5px solid #ffc400eb;
  border-radius: 50%;
  overflow:hidden;
}

.header-entry li {
  margin-right: 20px;
}

a {
  text-decoration: none;
  /* 去掉所有链接的下划线 */
}

.el-icon-message {
  font-size: 20px !important;
}

.el-submenu {
  box-shadow: 0px 4px 4px rgba(0, 0, 0, 0.05);
  /* 添加阴影 */

}

.el-menu {
  border-right: none;
  height: 100vh;
  background: #fffbfc;
  padding: 0;

}

.el-menu li {
  background: #fffbfc;
}

.el-menu-item {
  font-size: 16px;
  transition: all 0.3s ease;
  /* 过渡效果 */
  color: #333 !important;

  padding: 0 !important;

}

.el-menu-item__title {
  position: absolute;
  text-align: center;
  padding-left: 45px;
  padding-right: 100px;
  /* 控制左右间距 */
  height: 40px;
  line-height: 40px;
  /* 控制上下间距 */

  color: #333;

}

/* 自定义菜单项悬停效果 */
.el-menu-item__title:hover {
  margin-left: 20px;
  padding-right: 65px;
  text-align: center;

  border-radius: 18px;
  transition: all 0.5s ease;
  background: linear-gradient(to right, #6d378b, #c892ff) !important;
  /* 紫色渐变 */
  box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.1);
  color: white !important;
}


.el-menu-item-fixed {
  position: absolute;
  margin-left: 20px;
  padding-left: 45px;
  padding-right: 65px;
  /* 控制左右间距 */
  height: 40px;
  line-height: 40px;
  /* 控制上下间距 */
  text-align: center;

  border-radius: 18px;
  background: linear-gradient(to right, #6d378b, #c892ff) !important;
  /* 紫色渐变 */
  box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.1);
  color: white !important;
}





.el-menu--inline .el-menu-item,
.el-submenu__title {
  color: #333;
  /* 默认文字颜色 */
  text-shadow: 0px 1px 1px rgba(0, 0, 0, 0.05);
  /* 添加文字阴影 */
}

.el-menu--inline .el-menu-item:hover,
.el-submenu__title:hover {
  color: #ffffff;
  /* 鼠标悬停时文字颜色为白色 */
}


.el-main {
  padding: 0;
  height: 100vh;
  background-color: #f7f3f8;
  /* 白色 */
  /* box-shadow: inset 0px 0px 10px rgba(0, 0, 0, 0.05); */
  /* 添加内阴影 */
}

.el-table tbody tr {
  box-shadow: inset 0px -1px 0px rgba(0, 0, 0, 0.05);
  /* 添加内阴影 */
}

.el-table tbody tr:nth-child(odd) {
  background: linear-gradient(to right, #fce4ec, #ffdde1);
  /* 淡粉色渐变 */
  border-top: 1px solid rgba(255, 255, 255, 0.5);
  /* 添加顶部高光 */
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  /* 添加底部阴影 */
}

.el-table tbody tr:nth-child(even) {
  background: linear-gradient(to right, #bbdefb, #e6eeff);
  /* 淡蓝色渐变 */
  border-top: 1px solid rgba(255, 255, 255, 0.5);
  /* 添加顶部高光 */
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  /* 添加底部阴影 */
}
</style>