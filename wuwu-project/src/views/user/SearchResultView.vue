<template>
  <div class="search-result-view">
    <nav-view backgroundColor='white'></nav-view>
    
    <!-- 搜索结果标题区域 -->
    <div class="search-header">
      <div class="search-title-section">
        <h1 class="search-title">
          <span v-if="searchResult.length > 0">
            找到 "{{ searchKeyword }}" 相关结果 {{ totalResults }} 个
          </span>
          <span v-else-if="!loading">
            没有找到 "{{ searchKeyword }}" 相关结果
          </span>
          <span v-else>
            正在搜索 "{{ searchKeyword }}"...
          </span>
        </h1>
        <p class="search-subtitle" v-if="searchResult.length > 0">
          为您找到最相关的动漫内容
        </p>
        <p class="search-subtitle" v-else-if="!loading">
          试试其他关键词或调整排序方式
        </p>
      </div>
      <hr class="divider">
    </div>

    <!-- 简化的排序控制栏 -->
    <div class="sort-controls" v-if="searchResult.length > 0">
      <div class="sort-group">
        <label class="sort-label">排序：</label>
        <div class="sort-buttons">
          <button
            v-for="sort in sortOptions"
            :key="sort.value"
            :class="['sort-btn', { 'active': selectedSort === sort.value }]"
            @click="toggleSort(sort.value)"
          >
            {{ sort.label }}
            <span class="sort-indicator">
              <span :class="['sort-arrow', 'up', { 'active': selectedSort === sort.value && sortOrder === 'asc' }]">▲</span>
              <span :class="['sort-arrow', 'down', { 'active': selectedSort === sort.value && sortOrder === 'desc' }]">▼</span>
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- 搜索结果容器 -->
    <div class="search-result-container">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="skeleton-grid">
          <div v-for="n in 12" :key="n" class="skeleton-card">
            <div class="skeleton-image"></div>
            <div class="skeleton-title"></div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else-if="sortedResults.length === 0" class="empty-state">
        <div class="empty-icon">🔍</div>
        <h3 class="empty-title">没有找到相关结果</h3>
        <p class="empty-desc">试试调整搜索关键词</p>
      </div>

      <!-- 搜索结果网格 -->
      <div v-else class="results-grid">
        <div
          v-for="item in paginatedResults"
          :key="item.id"
          class="result-card"
          @click="goToPlay(item)"
        >
          <div class="card-image">
            <img :src="item.cover" :alt="item.title" @error="handleImageError" />
            <div class="card-overlay">
              <span class="play-btn">立即播放</span>
            </div>
            <div class="card-badge" v-if="item.badge">{{ item.badge }}</div>
          </div>
          <div class="card-content">
            <h3 class="card-title" :title="item.title">{{ item.title }}</h3>
            <div class="card-desc">简介：{{ item.description }}</div>
            <div class="card-tags">
              <span class="card-tag" v-for="tag in item.tags" :key="tag">{{ tag }}</span>
            </div>
            <div class="card-genres">
              <span class="card-genre" v-for="genre in item.genres" :key="genre">{{ genre }}</span>
            </div>	
            <div class="card-meta">
              <span class="card-year">{{ item.year }}</span>
              <span class="card-rating" v-if="item.rating">{{ item.rating }}分</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 简化分页控件 -->
      <div class="pagination">
        <button
          class="page-btn prev"
          @click="changePage(currentPage - 1)"
          :disabled="currentPage <= 1"
        >
          上一页
        </button>
        
        <div class="page-info">
          <span>第 {{ currentPage }} 页，共 {{ totalPages }} 页</span>
        </div>

        <button
          class="page-btn next"
          @click="changePage(currentPage + 1)"
          :disabled="currentPage >= totalPages"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import NavView from '../../components/common/NavView.vue';
import axios from 'axios';


export default {
  components: {
    NavView
  },
  name: 'SearchResultView',
  data() {
    return {
      searchKeyword: '',
      searchResult: [
        //animeId,//id
        //tags,//标签
        //genres,//标签
        //title,//标题
        //cover,//封面
        //year,//年份
        //rating,//评分
        //popularity,//收藏数
        //updateDay，//更新星期
        //preUpdateDate,//更新日期
        //badge,//更新状态
        //description，//简介
      ],
      loading: false,
      totalResults: 0,
      
      // 排序
      selectedSort: 'comprehensive',
      sortOrder: 'desc',
      
      // 分页
      currentPage: 1,
      pageSize: 12,
      
      // 排序选项（仅4个）
      sortOptions: [
        { label: '综合排序', value: 'comprehensive' },
        { label: '收藏人数', value: 'popularity' },
        { label: '更新日期', value: 'update' },
        { label: '最高评分', value: 'rating' },
      ]
    }
  },
  computed: {
    sortedResults() {
      let results = [...this.searchResult];
      
      results.sort((a, b) => {
        let aVal, bVal;
        switch (this.selectedSort) {
          case 'popularity':
            aVal = a.popularity || 0;
            bVal = b.popularity || 0;
            break;
          case 'update':
            aVal = new Date(a.updateDate || 0);
            bVal = new Date(b.updateDate || 0);
            break;
          case 'rating':
            aVal = a.rating || 0;
            bVal = b.rating || 0;
            break;
          case 'comprehensive':
            // 综合排序：评分 * 0.4 + 收藏数/1000 * 0.6
            aVal = (a.rating || 0) * 0.4 + (a.popularity || 0) / 1000 * 0.6;
            bVal = (b.rating || 0) * 0.4 + (b.popularity || 0) / 1000 * 0.6;
            break;
          default:
            return 0;
        }
        
        return this.sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      });
      
      return results;
    },
    paginatedResults() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.sortedResults.slice(start, end);
    },
    totalPages() {
      return Math.ceil(this.sortedResults.length / this.pageSize);
    }
  },
  created() {
    this.searchKeyword = this.$route.query.q || '';
  },
  mounted() {
    if (this.searchKeyword) {
      this.search();
    }
  },
  watch: {
    '$route'(to) {
      this.searchKeyword = to.query.q || '';
      this.currentPage = 1;
      if (this.searchKeyword) {
        this.search();
      }
    }
  },
  methods: {
    async search() {
      if (!this.searchKeyword.trim()) return;
      
      this.loading = true;
      try {
        const response = await axios.get('http://localhost:7071/search', 
          { params: { keyword: this.searchKeyword,page: this.currentPage, size: this.pageSize } });
        console.log('完整响应:', response);
        console.log('响应数据:', response.data.data);
        this.searchResult = this.transformSearchResults(response.data.data);
        console.log('搜索结果:', this.searchResult);
        this.totalResults = response.data.data.total;
        this.currentPage = 1;
      } catch (error) {
        console.error('搜索失败:', error);
        this.searchResult = this.getMockSearchResults();
        this.totalResults = this.searchResult.length;
      } finally {
        this.loading = false;
      }
    },
    
     transformSearchResults(data) {
      const results = [];
      for (let item of data.list) {
        results.push({
          id: item.animeId,
          title: item.title,
          cover: item.cover,
          year: item.year,
          rating: item.rating,
          popularity: item.popularity,
          updateDate: item.updateDate,
          badge: item.status ==='upcoming' ? '未上映' : item.status ==='completed' ? '完结' : `更新至${item.currentEpisode}话`,
          description: item.description,
          tags: item.tags ? item.tags.split('，') : [],
          genres: item.genres ? item.genres.split('，') : [],
        });
      }
      return results
    }, 
    
    getMockSearchResults() {
      const mockData = [];
      for (let i = 1; i <= 36; i++) {
        mockData.push({
          id: i,
          title: `${this.searchKeyword}相关动漫 ${i}`,
          cover: `https://picsum.photos/seed/search-${i}/300/400`,
          year: 2020 + (i % 5),
          rating: (8 + Math.random() * 2).toFixed(1),
          popularity: Math.floor(Math.random() * 10000),
          updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
          badge: i % 3 === 0 ? '完结' : `更新至第${i % 24 + 1}话`
        });
      }
      return mockData;
    },
    
    toggleSort(value) {
      if (this.selectedSort === value) {
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        this.selectedSort = value;
        this.sortOrder = 'desc'; // 默认降序
      }
      this.currentPage = 1;
    },
    
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    
    goToPlay(item) {
      const url =this.$router.resolve({
        path: `/play/${item.id}`,
      });
      window.open(url.href, '_blank');
    },
    
    handleImageError(event) {
      event.target.src = require('../../assets/load-failed.png');
    }
  }
}
</script>

<style scoped>
.search-result-view {
  min-height: 100vh;
  background: #fafafa;
}

/* 搜索标题区域 */
.search-header {
  max-width: 1200px;
  margin: 0 auto;
  padding: 80px 16px 20px;
}

.search-title-section {
  text-align: center;
  margin-bottom: 24px;
}

.search-title {
  font-size: 2rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 8px;
}

.search-subtitle {
  font-size: 1rem;
  color: #6b7280;
  margin: 0;
}

.divider {
  border: none;
  height: 1px;
  background: linear-gradient(90deg, transparent, #e5e7eb, transparent);
  margin: 0;
}

/* 排序控制栏 */
.sort-controls {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 16px;
  background: white;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.sort-group {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.sort-label {
  font-weight: 600;
  color: #374151;
  min-width: 60px;
}

.sort-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.sort-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  color: #6b7280;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sort-btn:hover {
  border-color: #3a8bff;
  color: #3a8bff;
}

.sort-btn.active {
  background: #3a8bff;
  border-color: #3a8bff;
  color: white;
}

.sort-indicator {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.sort-arrow {
  font-size: 8px;
  color: #9ca3af;
  transition: color 0.2s ease;
}

.sort-btn.active .sort-arrow.active {
  color: white;
}

/* 搜索结果容器 */
.search-result-container {
  max-width: 100%;
  min-width: 1200px;
  margin: none;
  padding: 0 64px 0px;
}

/* 加载状态 */
.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 20px;
}

.skeleton-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.skeleton-image {
  width: 100%;
  height: 240px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
}

.skeleton-title {
  height: 16px;
  margin: 12px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 4px;
}

@keyframes skeleton-loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 16px;
}

.empty-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 8px;
}

.empty-desc {
  color: #6b7280;
}

/* 结果网格 */
.results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.result-card {
  display: flex;
  background: transparent;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.result-card:hover {
  transform: translateY(-4px);
}

.card-image {
  position: relative;
  width: 185px;
  overflow: hidden;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.result-card:hover .card-image img {
  transform: scale(1.05);
}

.card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.result-card:hover .card-overlay {
  opacity: 1;
}

.play-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #111827;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
}

.card-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgba(255, 255, 255, 0.9);
  color: #111827;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.card-content {
  margin-left: 16px;
  width: 173px;
  display: flex;
  flex-direction: column;
  padding: 12px 0;
}

.card-title {
  height: 15%;
  font-size: 1.2rem;
  font-weight: 600;
  white-space: nowrap;/* 禁止换行 */
  color: #111827;
  margin:0px;
  overflow: hidden;/* 隐藏超出部分 */
  text-overflow: ellipsis;/* 显示省略号 */
}

.card-desc {
  height: 50%;
  font-size: 0.80rem;
  display: -webkit-box; /* 使用弹性盒模型 */
  line-clamp: 4; /* 限制显示两行 */
  color: #9ca3af;
  overflow: hidden; /* 隐藏超出部分 */
  text-overflow: ellipsis; /* 显示省略号 */
}

.card-tags {
  height: 10%;
}

.card-tag{
  font-size:0.9rem;
  background: #e0e0e0;
  padding:1.5px;
  border-radius: 2px;
}

.card-genres{
  transform: translateY(50%);
}

.card-genre{
  font-size:0.8rem;
  background: #e0e0e0;
  border-radius: 2px;
  padding:1.5px;
  margin-right:5px;
}

.card-meta {
  transform: translateY(100%);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  color: #9ca3af;
}

.card-rating {
  color: #f59e0b;
  font-weight: 600;
}

/* 简化分页控件 */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24px;
  margin-top: 40px;
}

.page-btn {
  padding: 10px 20px;
  border: 1px solid #e5e7eb;
  background: white;
  color: #374151;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
}

.page-btn:hover:not(:disabled) {
  border-color: #3a8bff;
  color: #3a8bff;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #6b7280;
  padding: 0 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-title {
    font-size: 1.5rem;
  }
  
  .sort-controls {
    padding: 16px;
  }
  
  .sort-group {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .results-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
  
  .pagination {
    flex-direction: column;
    gap: 16px;
  }
}

@media (max-width: 480px) {
  .card-image {
    height: 200px;
  }
}
</style>
