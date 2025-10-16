<template>
  <div class="anime-rank-view">
    <nav-view backgroundColor='white'></nav-view>

    <!-- 页面标题 -->
    <div class="rank-header">
      <h1 class="rank-title">动画排行榜</h1>
      <p class="rank-subtitle">发现最受欢迎的动画作品</p>
      <hr class="divider">
    </div>

    <!-- 排行榜选项卡 -->
    <div class="rank-container">
      <div class="rank-tabs">
        <button v-for="tab in rankTabs" :key="tab.key" :class="['rank-tab', { 'active': activeTab === tab.key }]"
          @click="switchTab(tab.key)">
          {{ tab.label }}
        </button>
      </div>

      <!-- 排行榜内容 -->
      <div class="rank-content">
        <div v-if="loading" class="loading-state">
          <div class="skeleton-list">
            <div v-for="n in 10" :key="n" class="skeleton-rank-item">
              <div class="skeleton-rank-number"></div>
              <div class="skeleton-cover"></div>
              <div class="skeleton-info">
                <div class="skeleton-title"></div>
                <div class="skeleton-tags"></div>
              </div>
              <div class="skeleton-value"></div>
            </div>
          </div>
        </div>

        <div v-else class="rank-list">
          <div v-for="(item, index) in currentRankData" :key="item.id" class="rank-item" @click="goToDetail(item)">
            <!-- 排名序号 -->
            <div :class="['rank-number', getRankClass(index + 1)]">
              {{ index + 1 }}
            </div>

            <!-- 动画封面 -->
            <div class="rank-cover">
              <img :src="item.cover" :alt="item.title" @error="handleImageError" />
            </div>

            <!-- 动画信息 -->
            <div class="rank-info">
              <h3 class="rank-item-title" :title="item.title">{{ item.title }}</h3>
              <div class="rank-tags">
                <span v-for="(tag, tagIndex) in item.tags.slice(0, 3)" :key="tagIndex" class="rank-tag">
                  {{ tag }}
                </span>
                <span v-if="item.tags.length > 3" class="more-tags">
                  +{{ item.tags.length - 3 }}更多
                </span>
              </div>
              <div class="anime-descs">
                <span class="anime-desc">
                  {{ item.desc }}
                </span>
              </div>

            </div>

            <!-- 排行参考值 -->
            <div class="rank-value">
              <div class="value-number">{{ formatRankValue(item, activeTab) }}</div>
              <div class="value-unit">{{ getRankUnit(activeTab) }}</div>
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
  name: 'AnimeRankView',
  data() {
    return {
      activeTab: 'popular',
      loading: false,
      rankData: {
        popular: [],
        collected: [],
        rated: [],
        viewed: []
      },
      rankTabs: [
        { key: 'popular', label: '最近热门' },
        { key: 'collected', label: '最多收藏' },
        { key: 'rated', label: '最高评分' },
        { key: 'viewed', label: '最多观看' }
      ]
    }
  },
  computed: {
    currentRankData() {
      return this.rankData[this.activeTab] || [];
    }
  },
  created() {
    this.loadRankData();
  },
  methods: {
    switchTab(tabKey) {
      this.activeTab = tabKey;
      if (this.rankData[tabKey].length === 0) {
        this.loadRankData();
      }
    },

    async loadRankData() {
      this.loading = true;
      try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 800));

        // 生成与其他组件一致的模拟数据
        this.rankData[this.activeTab] = this.generateMockRankData(this.activeTab);
      } catch (error) {
        console.error('加载排行榜数据失败:', error);
      } finally {
        this.loading = false;
      }
    },

    generateMockRankData(type) {
      const styles = ['原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑', '日常', '科幻', '萌系', '治愈', '校园', '少儿', '恋爱', '少女', '魔法', '冒险', '历史', '机战', '运动', '励志', '音乐', '推理', '美食', '偶像', '职场'];

      const baseData = Array.from({ length: 10 }, (_, i) => {
        const id = i + 1;
        return {
          id: `${type}-${id}`,
          title: `精彩动画作品 ${id}`,
          cover: `https://picsum.photos/seed/rank-${type}-${i}/300/400`,
          desc: `这是关于精彩动画作品 ${id} 的详细介绍，讲述了一个充满冒险和友情的精彩故事。`,
          year: 2015 + (i % 10),
          rating: (7 + Math.random() * 3).toFixed(1),
          status: i % 3 === 0 ? 'completed' : 'ongoing',
          tags: this.getRandomTags(styles),
          popularity: Math.floor(Math.random() * 50000) + 10000,
          updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
          badge: i % 3 === 0 ? '完结' : `第${i % 50 + 1}话`,

          // 排行榜特有数据
          collected: Math.floor(Math.random() * 500000) + 50000,
          viewed: Math.floor(Math.random() * 10000000) + 1000000
        };
      });

      // 根据类型排序
      switch (type) {
        case 'popular':
          return baseData.sort((a, b) => b.popularity - a.popularity);
        case 'collected':
          return baseData.sort((a, b) => b.collected - a.collected);
        case 'rated':
          return baseData.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
        case 'viewed':
          return baseData.sort((a, b) => b.viewed - a.viewed);
        default:
          return baseData;
      }
    },

    getRandomTags(allTags) {
      const tagCount = Math.floor(Math.random() * 4) + 2; // 2-5个标签
      const shuffled = [...allTags].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, tagCount);
    },

    getRankClass(rank) {
      if (rank === 1) return 'gold';
      if (rank === 2) return 'silver';
      if (rank === 3) return 'bronze';
      return 'normal';
    },

    formatRankValue(item, type) {
      switch (type) {
        case 'popular':
          return this.formatNumber(item.popularity);
        case 'collected':
          return this.formatNumber(item.collected);
        case 'rated':
          return item.rating;
        case 'viewed':
          return this.formatNumber(item.viewed);
        default:
          return '0';
      }
    },

    getRankUnit(type) {
      switch (type) {
        case 'popular':
          return '热度';
        case 'collected':
          return '收藏';
        case 'rated':
          return '分';
        case 'viewed':
          return '播放';
        default:
          return '';
      }
    },

    formatNumber(num) {
      if (num >= 100000000) return (num / 100000000).toFixed(1) + '亿';
      if (num >= 10000) return (num / 10000).toFixed(1) + '万';
      return num.toString();
    },

    goToDetail(item) {
      // 提取真实的动画ID（去掉类型前缀）
      const realId = item.id.split('-')[1];
      this.$router.push(`/anime/${realId}`);
    },

    handleImageError(event) {
      event.target.src = require('../../assets/load-failed.png');
    }
  }
}
</script>

<style scoped>
.anime-rank-view {
  min-height: 100vh;
  background: #f5f7fa;
}

/* 页面标题 */
.rank-header {
  max-width: 1200px;
  margin: 0 auto;
  padding: 80px 16px 20px;
  text-align: center;
}

.rank-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
}

.rank-subtitle {
  font-size: 1.1rem;
  color: #6b7280;
  margin-bottom: 24px;
}

.divider {
  border: none;
  height: 1px;
  background: linear-gradient(90deg, transparent, #e5e7eb, transparent);
  margin: 0;
}

/* 排行榜容器 */
.rank-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px 40px;
}

/* 选项卡 */
.rank-tabs {
  display: flex;
  background: white;
  border-radius: 12px;
  padding: 8px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.rank-tab {
  flex: 1;
  padding: 16px 24px;
  border: none;
  background: none;
  color: #6b7280;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s ease;
  position: relative;
}

.rank-tab:hover {
  color: #3a8bff;
  background: #f8fafc;
}

.rank-tab.active {
  color: #3a8bff;
  background: #f0f8ff;
  box-shadow: 0 2px 0 #3a8bff;
}

/* 排行榜内容 */
.rank-content {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 加载状态 */
.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.skeleton-rank-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border-radius: 8px;
}

.skeleton-rank-number {
  width: 50px;
  height: 50px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 4px;
}

.skeleton-cover {
  width: 80px;
  height: 112px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 4px;
}

.skeleton-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;

}

.skeleton-title {
  height: 20px;
  width: 60%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 4px;
}

.skeleton-tags {
  height: 16px;
  width: 80%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 4px;
}

.skeleton-value {
  width: 80px;
  height: 40px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 4px;
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

/* 排行榜列表 */
.rank-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rank-item {
  display: flex;
  gap: 16px;
  padding: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.rank-item:hover {
  background: #f9f9f9;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 排名序号 */
.rank-number {
  margin: auto;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  border-radius: 4px;
  color: white;
}

.rank-number.gold {
  background: linear-gradient(135deg, #FFD700, #FFA500);
  box-shadow: 0 2px 8px rgba(255, 215, 0, 0.3);
}

.rank-number.silver {
  background: linear-gradient(135deg, #C0C0C0, #A8A8A8);
  box-shadow: 0 2px 8px rgba(192, 192, 192, 0.3);
}

.rank-number.bronze {
  background: linear-gradient(135deg, #CD7F32, #B8860B);
  box-shadow: 0 2px 8px rgba(205, 127, 50, 0.3);
}

.rank-number.normal {
  background: #f0f0f0;
  color: #6b7280;
}

/* 动画封面 */
.rank-cover {
  width: 80px;
  height: 112px;
  flex-shrink: 0;
}

.rank-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

/* 动画信息 */
.rank-info {
  flex: 1;
  min-width: 0;
  padding-left: 16px;
}

.rank-item-title {
  margin: auto;
  font-size: 16px;
  font-weight: 500;
  color: #111827;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.rank-tags {
  margin: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.rank-tag {
  padding: 4px 8px;
  background: #e0f2fe;
  color: #0369a1;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.more-tags {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.anime-descs {
  margin-top:8px;
  
}

.anime-desc{
  font-size: small;
  color: #6b7280;
  margin-bottom: 8px;
}

/* 排行参考值 */
.rank-value {
  width: 80px;
  text-align: right;
  flex-shrink: 0;
}

.value-number {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 2px;
}

.value-unit {
  font-size: 12px;
  color: #6b7280;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .rank-title {
    font-size: 2rem;
  }

  .rank-tabs {
    flex-direction: column;
    gap: 4px;
  }

  .rank-tab {
    padding: 12px 16px;
  }

  .rank-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px 12px;
  }

  .rank-number {
    align-self: flex-start;
  }

  .rank-cover {
    align-self: center;
  }

  .rank-info {
    padding-left: 0;
    width: 100%;
    text-align: center;
  }

  .rank-value {
    align-self: center;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .rank-container {
    padding: 0 12px 40px;
  }

  .rank-content {
    padding: 16px;
  }

  .rank-item {
    padding: 12px;
  }

  .rank-cover {
    width: 60px;
    height: 84px;
  }

  .rank-number {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }
}
</style>
