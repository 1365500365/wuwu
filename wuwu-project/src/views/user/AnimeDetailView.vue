<template>
  <div class="anime-detail-view">
    <nav-view backgroundColor='white'></nav-view>

    <!-- 动画主信息区域 -->
    <div class="anime-header">
      <div class="anime-main-info">
        <div class="anime-cover">
          <img :src="animeData.cover" :alt="animeData.title" @error="handleImageError" />
        </div>

        <div class="anime-info">
          <h1 class="anime-title">{{ animeData.title }}</h1>
          <p class="anime-subtitle" v-if="animeData.originalTitle">{{ animeData.originalTitle }}</p>

          <div class="anime-stats">
            <span class="stat-item">
              <i class="icon">📺</i>
              {{ formatNumber(animeData.playCount) }} 播放
            </span>
            <span class="stat-item">
              <i class="icon">❤️</i>
              {{ formatNumber(animeData.followCount) }} 追番
            </span>
            <span class="stat-item">
              <i class="icon">💬</i>
              {{ formatNumber(animeData.danmakuCount) }} 弹幕
            </span>
            <span class="stat-item rating">
              <i class="icon">⭐</i>
              {{ animeData.rating }} 分
            </span>
          </div>

          <div class="anime-actions">
            <button :class="['action-btn', 'follow-btn', { 'followed': isFollowed }]" @click="toggleFollow">
              {{ isFollowed ? '已追番' : '追番' }}
            </button>
            <button class="action-btn share-btn" @click="shareAnime">分享</button>
            <button :class="['action-btn', 'collect-btn', { 'collected': isCollected }]" @click="toggleCollect">
              {{ isCollected ? '已收藏' : '收藏' }}
            </button>
          </div>

          <div class="anime-tags">
            <span v-for="tag in animeData.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>

          <div class="anime-meta">
            <div class="meta-item">
              <span class="meta-label">制作公司：</span>
              <span class="meta-value">{{ animeData.studio }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">首播日期：</span>
              <span class="meta-value">{{ animeData.year }}年</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">话数：</span>
              <span class="meta-value">{{ animeData.episodeCount }} 话</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">状态：</span>
              <span class="meta-value">{{ animeData.status === 'completed' ? '完结' : '连载中' }}</span>
            </div>
          </div>

          <div class="anime-description">
            <p :class="{ 'expanded': descriptionExpanded }">{{ animeData.desc }}</p>
            <button class="expand-btn" @click="descriptionExpanded = !descriptionExpanded"
              v-if="animeData.desc && animeData.desc.length > 100">
              {{ descriptionExpanded ? '收起' : '展开' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 选项卡导航 -->
    <div class="content-tabs">
      <div class="tab-nav">
        <button v-for="tab in tabs" :key="tab.key" :class="['tab-btn', { 'active': activeTab === tab.key }]"
          @click="activeTab = tab.key">
          {{ tab.label }}
        </button>
      </div>

      <!-- 主要内容区域 -->
      <div class="content-main">
        <div class="tab-content">
          <!-- 简介选项卡 -->
          <div v-if="activeTab === 'synopsis'" class="synopsis-content">
            <div class="synopsis-section">
              <h3>剧情简介</h3>
              <p>{{ animeData.fullDescription || animeData.desc }}</p>
            </div>

            <div class="staff-section">
              <h3>制作人员</h3>
              <div class="staff-list">
                <div v-for="staff in animeData.staff" :key="staff.role" class="staff-item">
                  <span class="staff-role">{{ staff.role }}：</span>
                  <span class="staff-name">{{ staff.name }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 选集选项卡 -->
          <div v-if="activeTab === 'episodes'" class="episodes-content">
            <div class="episodes-header">
              <h3>选集 ({{ animeData.episodes.length }})</h3>
              <button class="batch-action-btn">批量操作</button>
            </div>
            <div class="episodes-grid">
              <div v-for="episode in animeData.episodes" :key="episode.id" class="episode-card"
                @click="playEpisode(episode)">
                <div class="episode-thumb">
                  <img :src="episode.thumbnail" :alt="`第${episode.number}话`" />
                  <div class="episode-overlay">
                    <span class="play-icon">▶</span>
                  </div>
                  <div class="episode-duration">{{ episode.duration }}</div>
                  <div v-if="episode.watched" class="watched-indicator">已看</div>
                </div>
                <div class="episode-info">
                  <h4 class="episode-title">第{{ episode.number }}话 {{ episode.title }}</h4>
                  <div class="episode-stats">
                    <span>{{ formatNumber(episode.playCount) }} 播放</span>
                    <span>{{ formatNumber(episode.danmakuCount) }} 弹幕</span>
                  </div>
                  <p class="episode-date">{{ formatDate(episode.updateTime) }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 评论选项卡 -->
          <div v-if="activeTab === 'comments'" class="comments-content">
            <div class="comments-header">
              <h3>评论 ({{ comments.length }})</h3>
              <div class="comment-sort">
                <button :class="['sort-btn', { 'active': commentSort === 'hot' }]" @click="commentSort = 'hot'">
                  热门
                </button>
                <button :class="['sort-btn', { 'active': commentSort === 'latest' }]" @click="commentSort = 'latest'">
                  最新
                </button>
              </div>
            </div>

            <div class="comment-input">
              <textarea v-model="newComment" placeholder="发表你的看法..." class="comment-textarea"></textarea>
              <div class="comment-actions">
                <button class="emoji-btn">😊</button>
                <button class="submit-btn" @click="submitComment">发表评论</button>
              </div>
            </div>

            <div class="comments-list">
              <div v-for="comment in sortedComments" :key="comment.id" class="comment-item">
                <div class="comment-avatar">
                  <img :src="comment.user.avatar" :alt="comment.user.name" />
                </div>
                <div class="comment-content">
                  <div class="comment-header">
                    <span class="comment-user">{{ comment.user.name }}</span>
                    <span class="comment-time">{{ formatDate(comment.createTime) }}</span>
                  </div>
                  <p class="comment-text">{{ comment.content }}</p>
                  <div class="comment-footer">
                    <button class="comment-action" @click="likeComment(comment)">
                      👍 {{ comment.likes }}
                    </button>
                    <button class="comment-action" @click="replyComment(comment)">
                      回复
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 相关推荐选项卡 -->
          <div v-if="activeTab === 'related'" class="related-content">
            <div class="related-section">
              <h3>相似作品</h3>
              <div class="related-grid">
                <div v-for="item in relatedAnime" :key="item.id" class="related-card" @click="goToDetail(item)">
                  <img :src="item.cover" :alt="item.title" />
                  <h4>{{ item.title }}</h4>
                  <p>{{ item.year }}年</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 侧边栏 -->
        <div class="content-sidebar">
          <div class="sidebar-section rating-section">
            <h3>综合评分</h3>
            <div class="rating-display">
              <div class="rating-score">{{ animeData.rating }}</div>
              <div class="rating-stars">
                <span v-for="n in 5" :key="n"
                  :class="['star', { 'filled': n <= Math.floor(animeData.rating / 2) }]">⭐</span>
              </div>
              <div class="rating-count">{{ animeData.ratingCount }} 人评分</div>
            </div>
          </div>

          <div class="sidebar-section stats-section">
            <h3>收藏统计</h3>
            <div class="stats-list">
              <div class="stat-row">
                <span class="stat-label">想看</span>
                <span class="stat-value">{{ formatNumber(animeData.wantToWatch) }}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">在看</span>
                <span class="stat-value">{{ formatNumber(animeData.watching) }}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">看过</span>
                <span class="stat-value">{{ formatNumber(animeData.completed) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import NavView from '@/components/common/NavView.vue';

export default {
  components: {
    NavView
  },
  name: 'AnimeDetailView',
  data() {
    return {
      animeData: {},
      comments: [],
      relatedAnime: [],
      activeTab: 'synopsis',
      descriptionExpanded: false,
      isFollowed: false,
      isCollected: false,
      commentSort: 'hot',
      newComment: '',
      tabs: [
        { key: 'synopsis', label: '简介' },
        { key: 'episodes', label: '选集' },
        { key: 'comments', label: '评论' },
        { key: 'related', label: '相关推荐' }
      ]
    }
  },
  computed: {
    sortedComments() {
      return [...this.comments].sort((a, b) => {
        if (this.commentSort === 'hot') {
          return b.likes - a.likes;
        } else {
          return new Date(b.createTime) - new Date(a.createTime);
        }
      });
    }
  },
  created() {
    this.loadAnimeData();
  },
  methods: {
    loadAnimeData() {
      const id = this.$route.params.id;
      // 使用与搜索和索引组件一致的数据格式
      this.animeData = this.getMockAnimeData(id);
      this.comments = this.getMockComments();
      this.relatedAnime = this.getMockRelatedAnime();
    },

    getMockAnimeData(id) {
      const styles = ['原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑', '日常', '科幻', '萌系', '治愈', '校园', '少儿', '恋爱', '少女', '魔法', '冒险', '历史', '机战', '运动', '励志', '音乐', '推理', '美食', '偶像', '职场'];
      const statusList = ['ongoing', 'completed'];

      return {
        id: id,
        title: `精彩动画作品 ${id}`,
        originalTitle: `Anime Work ${id}`,
        cover: `https://picsum.photos/seed/anime-${id}/400/600`,
        desc: `这是关于精彩动画作品 ${id} 的详细介绍，讲述了一个充满冒险和友情的精彩故事。主人公在这个奇幻的世界中经历了各种挑战，最终成长为真正的英雄。`,
        year: 2015 + (parseInt(id) % 10),
        rating: (7 + Math.random() * 3).toFixed(1),
        status: statusList[parseInt(id) % 2],
        tags: styles.slice(0, 3 + (parseInt(id) % 3)),
        popularity: Math.floor(Math.random() * 50000),
        updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        badge: parseInt(id) % 3 === 0 ? '完结' : `第${parseInt(id) % 50 + 1}话`,

        // 详情页特有数据
        playCount: Math.floor(Math.random() * 10000000) + 1000000,
        followCount: Math.floor(Math.random() * 500000) + 50000,
        danmakuCount: Math.floor(Math.random() * 1000000) + 100000,
        studio: `制作公司${parseInt(id) % 5 + 1}`,
        episodeCount: parseInt(id) % 3 === 0 ? 12 : 24,
        ratingCount: Math.floor(Math.random() * 10000) + 1000,
        wantToWatch: Math.floor(Math.random() * 100000) + 10000,
        watching: Math.floor(Math.random() * 200000) + 20000,
        completed: Math.floor(Math.random() * 150000) + 15000,

        staff: [
          { role: '导演', name: `导演${parseInt(id) % 10 + 1}` },
          { role: '编剧', name: `编剧${parseInt(id) % 10 + 1}` },
          { role: '角色设计', name: `设计师${parseInt(id) % 10 + 1}` }
        ],

        episodes: Array.from({ length: 12 }, (_, i) => ({
          id: i + 1,
          number: i + 1,
          title: `第${i + 1}话标题`,
          thumbnail: `https://picsum.photos/seed/ep-${id}-${i}/320/180`,
          duration: '24:30',
          playCount: Math.floor(Math.random() * 100000),
          danmakuCount: Math.floor(Math.random() * 5000),
          updateTime: new Date(Date.now() - (12 - i) * 7 * 24 * 60 * 60 * 1000),
          watched: i < 5
        }))
      };
    },

    getMockComments() {
      return Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        user: {
          name: `用户${i + 1}`,
          avatar: `https://picsum.photos/seed/user-${i}/50/50`
        },
        content: `这是第${i + 1}条评论内容，非常精彩的动画作品！`,
        likes: Math.floor(Math.random() * 1000),
        createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      }));
    },

    getMockRelatedAnime() {
      return Array.from({ length: 8 }, (_, i) => {
        const id = 100 + i;
        const styles = ['原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑'];
        return {
          id: id,
          title: `精彩动画作品 ${id}`,
          cover: `https://picsum.photos/seed/anime-${id}/300/400`,
          year: 2015 + (i % 10),
          rating: (7 + Math.random() * 3).toFixed(1),
          status: i % 3 === 0 ? 'completed' : 'ongoing',
          tags: [styles[i % styles.length]],
          popularity: Math.floor(Math.random() * 50000),
          updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
          badge: i % 3 === 0 ? '完结' : `第${i % 50 + 1}话`
        };
      });
    },

    formatNumber(num) {
      if (num >= 100000000) return (num / 100000000).toFixed(1) + '亿';
      if (num >= 10000) return (num / 10000).toFixed(1) + '万';
      return num.toString();
    },

    formatDate(date) {
      return new Date(date).toLocaleDateString('zh-CN');
    },

    toggleFollow() {
      this.isFollowed = !this.isFollowed;
    },

    toggleCollect() {
      this.isCollected = !this.isCollected;
    },

    shareAnime() {
      console.log('分享动画');
    },

    playEpisode(episode) {
      this.$router.push(`/play/${this.animeData.id}/${episode.number}`);
    },

    submitComment() {
      if (this.newComment.trim()) {
        console.log('提交评论:', this.newComment);
        this.newComment = '';
      }
    },

    likeComment(comment) {
      comment.likes++;
    },

    replyComment(comment) {
      console.log('回复评论:', comment.id);
    },

    goToDetail(item) {
      this.$router.push(`/anime/${item.id}`);
    },

    handleImageError(event) {
      event.target.src = '/placeholder.svg?height=600&width=400&text=封面加载失败';
    }
  }
}
</script>

<style scoped>
.anime-detail-view {
  min-height: 100vh;
  background: #f5f7fa;
}

/* 动画主信息区域 */
.anime-header {
  background: white;
  padding: 80px 0 40px;
}

.anime-main-info {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  gap: 40px;
}

.anime-cover {
  flex-shrink: 0;
}

.anime-cover img {
  width: 300px;
  height: 450px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.anime-info {
  flex: 1;
}

.anime-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
}

.anime-subtitle {
  font-size: 1.2rem;
  color: #6b7280;
  margin-bottom: 20px;
}

.anime-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 1rem;
  color: #374151;
}

.stat-item.rating {
  color: #f59e0b;
  font-weight: 600;
}

.anime-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.action-btn {
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.follow-btn {
  background: #3a8bff;
  color: white;
}

.follow-btn.followed {
  background: #10b981;
}

.share-btn,
.collect-btn {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #e5e7eb;
}

.collect-btn.collected {
  background: #fef3c7;
  color: #d97706;
  border-color: #fbbf24;
}

.action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.anime-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.tag {
  padding: 6px 12px;
  background: #e0f2fe;
  color: #0369a1;
  border-radius: 16px;
  font-size: 0.9rem;
}

.anime-meta {
  margin-bottom: 24px;
}

.meta-item {
  display: flex;
  margin-bottom: 8px;
}

.meta-label {
  width: 80px;
  color: #6b7280;
  font-weight: 500;
}

.meta-value {
  color: #374151;
}

.anime-description p {
  color: #4b5563;
  line-height: 1.6;
  max-height: 3.2em;
  overflow: hidden;
}

.anime-description p.expanded {
  max-height: none;
}

.expand-btn {
  color: #3a8bff;
  background: none;
  border: none;
  cursor: pointer;
  margin-top: 8px;
}

/* 选项卡导航 */
.content-tabs {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.tab-nav {
  display: flex;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 24px;
}

.tab-btn {
  padding: 16px 24px;
  border: none;
  background: none;
  color: #6b7280;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  color: #3a8bff;
}

.tab-btn.active {
  color: #3a8bff;
  border-bottom-color: #3a8bff;
}

/* 主要内容区域 */
.content-main {
  display: flex;
  gap: 40px;
}

.tab-content {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 简介内容 */
.synopsis-section,
.staff-section {
  margin-bottom: 32px;
}

.synopsis-section h3,
.staff-section h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

.staff-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.staff-item {
  display: flex;
  gap: 8px;
}

.staff-role {
  color: #6b7280;
  font-weight: 500;
}

/* 选集内容 */
.episodes-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.episodes-header h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #111827;
}

.batch-action-btn {
  padding: 8px 16px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  color: #374151;
  cursor: pointer;
}

.episodes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.episode-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
}

.episode-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.episode-thumb {
  position: relative;
  width: 100%;
  height: 160px;
}

.episode-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.episode-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.episode-card:hover .episode-overlay {
  opacity: 1;
}

.play-icon {
  color: white;
  font-size: 2rem;
}

.episode-duration {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
}

.watched-indicator {
  position: absolute;
  top: 8px;
  left: 8px;
  background: #10b981;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
}

.episode-info {
  padding: 16px;
}

.episode-title {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.episode-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 8px;
  font-size: 0.9rem;
  color: #6b7280;
}

.episode-date {
  font-size: 0.8rem;
  color: #9ca3af;
}

/* 评论内容 */
.comments-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.comments-header h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #111827;
}

.comment-sort {
  display: flex;
  gap: 8px;
}

.sort-btn {
  padding: 6px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: white;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sort-btn.active {
  background: #3a8bff;
  border-color: #3a8bff;
  color: white;
}

.comment-input {
  margin-bottom: 32px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
}

.comment-textarea {
  width: 100%;
  min-height: 80px;
  border: none;
  outline: none;
  resize: vertical;
  font-family: inherit;
}

.comment-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.emoji-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
}

.submit-btn {
  padding: 8px 16px;
  background: #3a8bff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f3f4f6;
}

.comment-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.comment-content {
  flex: 1;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.comment-user {
  font-weight: 600;
  color: #111827;
}

.comment-time {
  font-size: 0.9rem;
  color: #9ca3af;
}

.comment-text {
  color: #374151;
  line-height: 1.6;
  margin-bottom: 12px;
}

.comment-footer {
  display: flex;
  gap: 16px;
}

.comment-action {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  font-size: 0.9rem;
}

.comment-action:hover {
  color: #3a8bff;
}

/* 相关推荐内容 */
.related-section h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
}

.related-card {
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.related-card:hover {
  transform: translateY(-2px);
}

.related-card img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 8px;
}

.related-card h4 {
  font-size: 0.9rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}

.related-card p {
  font-size: 0.8rem;
  color: #6b7280;
}

/* 侧边栏 */
.content-sidebar {
  width: 300px;
  flex-shrink: 0;
}

.sidebar-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.sidebar-section h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

/* 评分区域 */
.rating-display {
  text-align: center;
  margin-bottom: 20px;
}

.rating-score {
  font-size: 2.5rem;
  font-weight: 700;
  color: #f59e0b;
  margin-bottom: 8px;
}

.rating-stars {
  margin-bottom: 8px;
}

.star {
  font-size: 1.2rem;
  color: #d1d5db;
}

.star.filled {
  color: #f59e0b;
}

.rating-count {
  font-size: 0.9rem;
  color: #6b7280;
}

/* 统计区域 */
.stats-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  color: #6b7280;
}

.stat-value {
  font-weight: 600;
  color: #111827;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .anime-main-info {
    flex-direction: column;
    gap: 20px;
  }

  .anime-cover img {
    width: 200px;
    height: 300px;
    margin: 0 auto;
    display: block;
  }

  .content-main {
    flex-direction: column;
    gap: 20px;
  }

  .content-sidebar {
    width: 100%;
  }

  .episodes-grid {
    grid-template-columns: 1fr;
  }
}
</style>
