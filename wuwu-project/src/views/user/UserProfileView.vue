<template>
  <div class="user-profile-view">
    <nav-view backgroundColor=transparent></nav-view>

    <!-- 背景图区域 -->
    <div class="profile-background" :style="{ backgroundImage: `url(${userProfile.backgroundImage})` }">
      <div class="background-overlay"></div>

      <!-- 账号信息栏 -->
      <div class="account-info-bar">
        <div class="account-info-left">
          <div class="user-avatar">
            <img :src="userProfile.avatar" :alt="userProfile.name" />
          </div>
          <div class="user-basic-info">
            <h1 class="user-name">{{ userProfile.name }}</h1>
            <p class="user-bio">{{ userProfile.personIntroduction }}</p>
            <div class="user-level">
              <span class="level-badge">LV{{ userProfile.level }}</span>
            </div>
          </div>
        </div>

        <div class="account-info-right">
          <button class="custom-bg-btn" @click="customizeBackground">
            🎨 自定义背景
          </button>
          <button v-if="isOwnProfile" class="edit-profile-btn" @click="editProfile">
            ✏️ 编辑资料
          </button>
        </div>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="profile-content">
      <!-- 导航选项卡 -->
      <div class="profile-tabs">
        <button v-for="tab in profileTabs" :key="tab.key" :class="['profile-tab', { 'active': activeTab === tab.key }]"
          @click="switchTab(tab.key)">
          {{ tab.label }}
          <span v-if="tab.count !== undefined" class="tab-count">({{ tab.count }})</span>
        </button>
      </div>

      <!-- 选项卡内容 -->
      <div class="tab-content-container">
        <!-- 个人信息 -->
        <div v-if="activeTab === 'info'" class="personal-info-content">
          <div class="info-layout">
            <div class="info-left">
              <div class="large-avatar">
                <img :src="userProfile.avatar" :alt="userProfile.name" />
              </div>
              <div class="user-stats">
                <div class="stat-item">
                  <div class="stat-icon">👍</div>
                  <div class="stat-info">
                    <div class="stat-value">{{ formatNumber(userProfile.totalLikes || 0) }}</div>
                    <div class="stat-label">获赞数</div>
                  </div>
                </div>
                <div class="level-progress">
                  <div class="level-info">
                    <span>等级 {{ userProfile.level }}</span>
                    <span>{{ userProfile.exp }}/{{ userProfile.nextLevelExp }}</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill"
                      :style="{ width: (userProfile.exp / userProfile.nextLevelExp * 100) + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="info-right">
              <div class="info-section">
                <h3>基本信息</h3>
                <div class="info-form">
                  <div class="form-group">
                    <label>用户名</label>
                    <input v-model="editableProfile.name" :disabled="!editMode" />
                  </div>
                  <div class="form-group">
                    <label>性别</label>
                    <select v-model="editableProfile.gender" :disabled="!editMode">
                      <option value="">保密</option>
                      <option value="1">男</option>
                      <option value="0">女</option>
                    </select>
                  </div>
                  <div class="form-group">
                    <label>绑定邮箱</label>
                    <input v-model="editableProfile.email" type="email" :disabled="!editMode" />
                  </div>
                  <div class="form-group">
                    <label>注册日期</label>
                    <input :value="formatDate(userProfile.registerTime)" disabled />
                  </div>
                </div>
              </div>

              <div v-if="editMode" class="form-actions">
                <button class="save-btn" @click="saveProfile">保存修改</button>
                <button class="cancel-btn" @click="cancelEdit">取消</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 观看记录 -->
        <div v-if="activeTab === 'history'" class="watch-history-content">
          <div class="history-header">
            <h3>观看记录</h3>
            <button class="clear-all-btn" @click="clearAllHistory">清空所有记录</button>
          </div>

          <div class="history-timeline">
            <div v-for="group in groupedHistory" :key="group.date" class="history-group">
              <div class="history-date">
                <h4>{{ group.dateLabel }}</h4>
                <button class="collapse-btn" @click="toggleGroup(group.date)">
                  {{ group.collapsed ? '展开' : '收起' }}
                </button>
              </div>

              <div v-if="!group.collapsed" class="history-items">
                <div v-for="item in group.items" :key="item.id" class="history-item">
                  <div class="history-cover">
                    <img :src="item.cover" :alt="item.title" />
                  </div>
                  <div class="history-info">
                    <h5 class="history-title">{{ item.title }}</h5>
                    <p class="history-episode">看到第{{ item.episode }}话</p>
                    <p class="history-time">{{ formatTime(item.watchTime) }}</p>
                  </div>
                  <div class="history-actions">
                    <button class="continue-btn" @click="continueWatch(item)">继续观看</button>
                    <button class="delete-btn" @click="deleteHistoryItem(item)">🗑️</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 我的收藏 -->
        <div v-if="activeTab === 'favorites'" class="favorites-content">
          <div class="favorites-header">
            <h3>我的收藏</h3>
            <div class="favorites-sort">
              <select v-model="favoritesSort" @change="sortFavorites">
                <option value="date">收藏时间</option>
                <option value="title">标题</option>
                <option value="rating">评分</option>
              </select>
            </div>
          </div>

          <div class="favorites-grid">
            <div v-for="item in sortedFavorites" :key="item.id" class="favorite-item">
              <div class="favorite-cover">
                <img :src="item.cover" :alt="item.title" />
                <div class="favorite-overlay">
                  <button class="unfavorite-btn" @click="removeFavorite(item)">
                    💔 取消收藏
                  </button>
                </div>
              </div>
              <div class="favorite-info">
                <h4 class="favorite-title" :title="item.title">{{ item.title }}</h4>
                <p class="favorite-date">{{ formatDate(item.favoriteDate) }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 消息提醒 -->
        <div v-if="activeTab === 'messages'" class="messages-content">
          <div class="message-tabs">
            <button v-for="msgTab in messageTabs" :key="msgTab.key"
              :class="['message-tab', { 'active': activeMessageTab === msgTab.key }]"
              @click="activeMessageTab = msgTab.key">
              {{ msgTab.label }}
              <span v-if="msgTab.unread > 0" class="unread-badge">{{ msgTab.unread }}</span>
            </button>
          </div>

          <div class="message-actions">
            <button class="mark-read-btn" @click="markAllRead">全部已读</button>
          </div>

          <div class="message-list">
            <div v-for="message in filteredMessages" :key="message.id"
              :class="['message-item', { 'unread': !message.read }]">
              <div class="message-avatar">
                <img :src="message.sender.avatar" :alt="message.sender.name" />
              </div>
              <div class="message-content">
                <div class="message-header">
                  <span class="message-sender">{{ message.sender.name }}</span>
                  <span class="message-time">{{ formatDate(message.createTime) }}</span>
                </div>
                <p class="message-text">{{ message.content }}</p>
              </div>
              <div v-if="!message.read" class="unread-indicator"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import NavView from '@/components/common/NavView.vue';
import parseJwt from '@/utils/parseJwt'; // 导入解析JWT的函数
import { userRequest } from '@/utils/request';

export default {
  components: {
    NavView
  },
  name: 'UserProfileView',
  data() {
    return {
      userProfile: {
        userId: 1,
        name: '动漫爱好者',
        username: 'anime_lover_2024',
        personIntroduction: '热爱动漫，追求美好的二次元世界',
        avatar: 'https://picsum.photos/seed/user-avatar/200/200',
        backgroundImage: 'https://picsum.photos/seed/user-bg/1200/300',
        level: 15,
        exp: 7500,
        nextLevelExp: 10000,
        totalLikes: 12580,
        gender: 'male',
        email: 'user@example.com',
        registerTime: new Date('2022-03-15')
      },
      editableProfile: {},
      activeTab: 'info',
      activeMessageTab: 'all',
      editMode: false,
      isOwnProfile: true, // 是否是自己的资料页
      favoritesSort: 'date',

      watchHistory: [],
      favorites: [],
      messages: [],

      profileTabs: [
        { key: 'info', label: '个人信息' },
        { key: 'history', label: '观看记录', count: 0 },
        { key: 'favorites', label: '我的收藏', count: 0 },
        { key: 'messages', label: '消息提醒', count: 0 }
      ],

      messageTabs: [
        { key: 'all', label: '全部', unread: 0 },
        { key: 'reply', label: '回复', unread: 0 },
        { key: 'like', label: '点赞', unread: 0 },
        { key: 'system', label: '系统通知', unread: 0 }
      ]
    }
  },
  computed: {
    groupedHistory() {
      const groups = {};
      const now = new Date();

      this.watchHistory.forEach(item => {
        const date = new Date(item.watchTime);
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

        let dateKey, dateLabel;
        if (diffDays === 0) {
          dateKey = dateLabel = '今天';
        } else if (diffDays === 1) {
          dateKey = dateLabel = '昨天';
        } else if (diffDays <= 7) {
          dateKey = dateLabel = '本周';
        } else {
          dateKey = dateLabel = '更早';
        }

        if (!groups[dateKey]) {
          groups[dateKey] = {
            date: dateKey,
            dateLabel,
            items: [],
            collapsed: false
          };
        }

        groups[dateKey].items.push(item);
      });

      return Object.values(groups);
    },

    sortedFavorites() {
      return [...this.favorites].sort((a, b) => {
        switch (this.favoritesSort) {
          case 'date':
            return new Date(b.favoriteDate) - new Date(a.favoriteDate);
          case 'title':
            return a.title.localeCompare(b.title);
          case 'rating':
            return (b.rating || 0) - (a.rating || 0);
          default:
            return 0;
        }
      });
    },

    filteredMessages() {
      if (this.activeMessageTab === 'all') {
        return this.messages;
      }
      return this.messages.filter(msg => msg.type === this.activeMessageTab);
    }
  },
  created() {
    this.loadUserProfile();
    this.loadWatchHistory();
    this.loadFavorites();
    this.loadMessages();
  },
  methods: {
    async loadUserProfile() {
      // 加载用户资料
      try {
        const token = localStorage.getItem('token');  // 添加这行代码来获取token
        if (token) {
          console.log('token:'+token);
          // 先检查token格式是否正确再解析
          const parsedToken = parseJwt(token);
          if (parsedToken && parsedToken.userId) {
            const userId = parsedToken.userId;
            console.log('userId:'+userId);
            const response = await userRequest.get('/user/' + userId
            );
            if (response.data.code === 200) {
              this.userProfile = response.data.data;
            } else {
              console.log('加载用户资料失败');
            }
          }
        }
        else { 
          console.log('用户未登录');
        }
      }
      catch (error) {
        console.log('解析token或API请求出错', error);
      }
      //编辑资料
      this.editableProfile = { ...this.userProfile };
      this.updateTabCounts();
    },

    loadWatchHistory() {
      // 使用与其他组件一致的数据格式
      const styles = ['原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑', '日常', '科幻'];

      this.watchHistory = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        title: `精彩动画作品 ${i + 1}`,
        cover: `https://picsum.photos/seed/anime-${i}/120/160`,
        desc: `这是关于精彩动画作品 ${i + 1} 的详细介绍。`,
        year: 2015 + (i % 10),
        rating: (7 + Math.random() * 3).toFixed(1),
        status: i % 3 === 0 ? 'completed' : 'ongoing',
        tags: [styles[i % styles.length]],
        popularity: Math.floor(Math.random() * 50000),
        updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        badge: i % 3 === 0 ? '完结' : `第${i % 50 + 1}话`,
        episode: Math.floor(Math.random() * 24) + 1,
        watchTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      }));
    },

    loadFavorites() {
      // 使用与其他组件一致的数据格式
      const styles = ['原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑', '日常', '科幻'];

      this.favorites = Array.from({ length: 15 }, (_, i) => ({
        id: i + 1,
        title: `精彩动画作品 ${i + 1}`,
        cover: `https://picsum.photos/seed/anime-${i}/200/280`,
        desc: `这是关于精彩动画作品 ${i + 1} 的详细介绍。`,
        year: 2015 + (i % 10),
        rating: (7 + Math.random() * 3).toFixed(1),
        status: i % 3 === 0 ? 'completed' : 'ongoing',
        tags: [styles[i % styles.length]],
        popularity: Math.floor(Math.random() * 50000),
        updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        badge: i % 3 === 0 ? '完结' : `第${i % 50 + 1}话`,
        favoriteDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
      }));
    },

    loadMessages() {
      // 模拟消息数据
      this.messages = Array.from({ length: 25 }, (_, i) => ({
        id: i + 1,
        sender: {
          name: `用户${i + 1}`,
          avatar: `https://picsum.photos/seed/msg-user-${i}/40/40`
        },
        content: `这是第${i + 1}条消息内容`,
        type: ['reply', 'like', 'system'][i % 3],
        read: i > 5,
        createTime: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      }));
    },

    updateTabCounts() {
      this.profileTabs.find(tab => tab.key === 'history').count = this.watchHistory.length;
      this.profileTabs.find(tab => tab.key === 'favorites').count = this.favorites.length;

      const unreadCount = this.messages.filter(msg => !msg.read).length;
      this.profileTabs.find(tab => tab.key === 'messages').count = unreadCount;

      // 更新消息标签的未读数
      this.messageTabs.forEach(tab => {
        if (tab.key === 'all') {
          tab.unread = unreadCount;
        } else {
          tab.unread = this.messages.filter(msg => !msg.read && msg.type === tab.key).length;
        }
      });
    },

    switchTab(tabKey) {
      this.activeTab = tabKey;
      if (this.editMode) {
        this.cancelEdit();
      }
    },

    editProfile() {
      this.editMode = true;
    },

    saveProfile() {
      // 保存资料逻辑
      Object.assign(this.userProfile, this.editableProfile);
      this.editMode = false;
      console.log('保存用户资料');
    },

    cancelEdit() {
      this.editableProfile = { ...this.userProfile };
      this.editMode = false;
    },

    customizeBackground() {
      console.log('自定义背景');
    },

    toggleGroup(date) {
      const group = this.groupedHistory.find(g => g.date === date);
      if (group) {
        group.collapsed = !group.collapsed;
      }
    },

    clearAllHistory() {
      if (confirm('确定要清空所有观看记录吗？')) {
        this.watchHistory = [];
        this.updateTabCounts();
      }
    },

    continueWatch(item) {
      this.$router.push(`/play/${item.id}/${item.episode}`);
    },

    deleteHistoryItem(item) {
      const index = this.watchHistory.findIndex(h => h.id === item.id);
      if (index > -1) {
        this.watchHistory.splice(index, 1);
        this.updateTabCounts();
      }
    },

    sortFavorites() {
      // 排序逻辑在computed中处理
    },

    removeFavorite(item) {
      const index = this.favorites.findIndex(f => f.id === item.id);
      if (index > -1) {
        this.favorites.splice(index, 1);
        this.updateTabCounts();
      }
    },

    markAllRead() {
      this.messages.forEach(msg => {
        msg.read = true;
      });
      this.updateTabCounts();
    },

    formatNumber(num) {
      // 添加检查确保num是有效数字
      if (num === undefined || num === null || isNaN(num)) {
        return '0';
      }
      
      if (num >= 10000) return (num / 10000).toFixed(1) + '万';
      return num.toString();
    },

    formatDate(date) {
      console.log(new Date(date).toLocaleDateString('zh-CN'));
      return new Date(date).toLocaleDateString('zh-CN');
    },

    formatTime(date) {
      return new Date(date).toLocaleString('zh-CN');
    }
  }
}
</script>

<style scoped>
.user-profile-view {
  min-height: 100vh;
  background: #f5f7fa;
}

/* 背景图区域 */
.profile-background {
  height: 200px;
  background-size: cover;
  background-position: center;
  position: relative;
  padding-top: 60px;
}

.background-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.7));
}

.account-info-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 80px;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.2);
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
}

.account-info-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 2px solid white;
  overflow: hidden;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-basic-info {
  color: white;
}

.user-name {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 4px;
}

.user-bio {
  font-size: 14px;
  color: #e0e0e0;
  margin-bottom: 4px;
}

.level-badge {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.account-info-right {
  display: flex;
  gap: 12px;
}

.custom-bg-btn,
.edit-profile-btn {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.custom-bg-btn:hover,
.edit-profile-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* 内容区域 */
.profile-content {
  max-width: 1200px;
  margin: 32px auto 0;
  padding: 0 20px 40px;
}

/* 导航选项卡 */
.profile-tabs {
  display: flex;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 4px;
  margin-bottom: 24px;
}

.profile-tab {
  flex: 1;
  padding: 12px 16px;
  border: none;
  background: none;
  color: #6b7280;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.profile-tab:hover {
  color: #3a8bff;
}

.profile-tab.active {
  background: white;
  color: #3a8bff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.tab-count {
  font-size: 0.9rem;
  color: #9ca3af;
}

.profile-tab.active .tab-count {
  color: #3a8bff;
}

/* 选项卡内容容器 */
.tab-content-container {
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 个人信息内容 */
.info-layout {
  display: flex;
  gap: 40px;
}

.info-left {
  width: 30%;
  text-align: center;
}

.large-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  margin: 0 auto 20px;
  border: 3px solid #e5e7eb;
  overflow: hidden;
}

.large-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-stats {
  margin-bottom: 24px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.stat-icon {
  font-size: 1.5rem;
}

.stat-info {
  text-align: left;
}

.stat-value {
  font-size: 1.2rem;
  font-weight: 700;
  color: #111827;
}

.stat-label {
  font-size: 0.9rem;
  color: #6b7280;
}

.level-progress {
  text-align: left;
}

.level-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 0.9rem;
  color: #6b7280;
}

.progress-bar {
  height: 8px;
  background: #f3f4f6;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #3a8bff;
  transition: width 0.3s ease;
}

.info-right {
  flex: 1;
}

.info-section {
  margin-bottom: 32px;
}

.info-section h3 {
  font-size: 1.2rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

.info-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 500;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-group input,
.form-group select {
  padding: 12px;
  border: none;
  border-bottom: 1px solid #e5e7eb;
  background: transparent;
  font-size: 1rem;
  transition: border-color 0.2s ease;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-bottom-color: #3a8bff;
}

.form-group input:disabled {
  color: #9ca3af;
  cursor: not-allowed;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.save-btn {
  padding: 12px 24px;
  background: #3a8bff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

.cancel-btn {
  padding: 12px 24px;
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
}

/* 观看记录内容 */
.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.history-header h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #111827;
}

.clear-all-btn {
  padding: 8px 16px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.history-timeline {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.history-group {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.history-date {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e5e7eb;
}

.history-date h4 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.collapse-btn {
  padding: 4px 8px;
  background: none;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  color: #6b7280;
  cursor: pointer;
  font-size: 0.9rem;
}

.history-items {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.history-item:hover {
  background: #f9fafb;
}

.history-cover {
  width: 40px;
  height: 56px;
  flex-shrink: 0;
}

.history-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.history-info {
  flex: 1;
}

.history-title {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.history-episode {
  font-size: 0.9rem;
  color: #6b7280;
  margin-bottom: 2px;
}

.history-time {
  font-size: 0.8rem;
  color: #9ca3af;
}

.history-actions {
  display: flex;
  gap: 8px;
}

.continue-btn {
  padding: 6px 12px;
  background: #3a8bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
}

.delete-btn {
  padding: 6px 8px;
  background: none;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
}

/* 收藏内容 */
.favorites-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.favorites-header h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #111827;
}

.favorites-sort select {
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: white;
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 20px;
}

.favorite-item {
  text-align: center;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.favorite-item:hover {
  transform: translateY(-2px);
}

.favorite-cover {
  position: relative;
  width: 100%;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 8px;
}

.favorite-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.favorite-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.favorite-item:hover .favorite-overlay {
  opacity: 1;
}

.unfavorite-btn {
  padding: 8px 16px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
}

.favorite-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.favorite-date {
  font-size: 0.8rem;
  color: #9ca3af;
}

/* 消息内容 */
.message-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.message-tab {
  padding: 8px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: white;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.message-tab.active {
  background: #3a8bff;
  border-color: #3a8bff;
  color: white;
}

.unread-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #ef4444;
  color: white;
  font-size: 0.8rem;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

.message-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}

.mark-read-btn {
  padding: 8px 16px;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  position: relative;
  transition: background 0.2s ease;
}

.message-item.unread {
  background: #f0f8ff;
  border-left: 3px solid #3a8bff;
}

.message-item:hover {
  background: #f9fafb;
}

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
}

.message-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.message-content {
  flex: 1;
}

.message-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}

.message-sender {
  font-weight: 600;
  color: #111827;
}

.message-time {
  font-size: 0.9rem;
  color: #9ca3af;
}

.message-text {
  color: #374151;
  line-height: 1.5;
}

.unread-indicator {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 8px;
  height: 8px;
  background: #ef4444;
  border-radius: 50%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .account-info-bar {
    flex-direction: column;
    height: auto;
    padding: 16px;
    gap: 16px;
  }

  .account-info-left {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .profile-content {
    margin-top: 16px;
    padding: 0 12px 40px;
  }

  .tab-content-container {
    padding: 20px;
  }

  .info-layout {
    flex-direction: column;
    gap: 24px;
  }

  .info-left {
    width: 100%;
  }

  .favorites-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 16px;
  }

  .history-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .history-actions {
    align-self: stretch;
    justify-content: space-between;
  }
}
</style>
