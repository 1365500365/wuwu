<template>
  <div class="anime-index-view">
    <nav-view></nav-view>
    <!-- 页面标题 -->
    <div class="index-header">
      <h1 class="index-title">动画索引</h1>
      <p class="index-subtitle">发现更多精彩动画作品</p>
      <hr class="divider">
    </div>

    <!-- 完整筛选系统 -->
    <div class="filter-system">
      <!-- 状态筛选 -->
      <div class="filter-section">
        <h3 class="filter-section-title">状态</h3>
        <div class="filter-buttons">
          <button
            v-for="status in statusOptions"
            :key="status.value"
            :class="['filter-btn', { 'active': selectedStatus === status.value }]"
            @click="setStatus(status.value)"
          >
            {{ status.label }}
          </button>
        </div>
      </div>

      <!-- 年份筛选 -->
      <div class="filter-section">
        <h3 class="filter-section-title">年份</h3>
        <div class="filter-dropdown">
          <button class="dropdown-toggle" @click="toggleYearDropdown">
            年份筛选 ({{ selectedYears.length }})
            <span :class="['dropdown-arrow', { 'open': showYearDropdown }]">▼</span>
          </button>
          <div v-show="showYearDropdown" class="dropdown-content">
            <div class="filter-grid">
              <label
                v-for="year in yearOptions"
                :key="year.value"
                class="filter-checkbox"
              >
                <input
                  type="checkbox"
                  :value="year.value"
                  v-model="selectedYears"
                  @change="applyFilters"
                />
                <span class="checkbox-label">{{ year.label }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- 风格筛选 -->
      <div class="filter-section">
        <h3 class="filter-section-title">风格</h3>
        <div class="filter-dropdown">
          <button class="dropdown-toggle" @click="toggleStyleDropdown">
            风格筛选 ({{ selectedStyles.length }})
            <span :class="['dropdown-arrow', { 'open': showStyleDropdown }]">▼</span>
          </button>
          <div v-show="showStyleDropdown" class="dropdown-content style-dropdown">
            <div class="filter-grid">
              <label
                v-for="style in styleOptions"
                :key="style.value"
                class="filter-checkbox"
              >
                <input
                  type="checkbox"
                  :value="style.value"
                  v-model="selectedStyles"
                  @change="applyFilters"
                />
                <span class="checkbox-label">{{ style.label }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <!-- 排序控制 -->
      <div class="filter-section">
        <h3 class="filter-section-title">排序</h3>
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

      <!-- 筛选操作 -->
      <div class="filter-actions">
        <button class="clear-btn" @click="clearAllFilters" v-if="hasActiveFilters">
          清除筛选 ({{ activeFilterCount }})
        </button>
        <span class="result-count">共找到 {{ filteredResults.length }} 部作品</span>
      </div>
    </div>

    <!-- 动画列表容器 -->
    <div class="anime-list-container">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <div class="skeleton-grid">
          <div v-for="n in 21" :key="n" class="skeleton-card">
            <div class="skeleton-image"></div>
            <div class="skeleton-title"></div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else-if="filteredResults.length === 0" class="empty-state">
        <div class="empty-icon">📺</div>
        <h3 class="empty-title">没有找到符合条件的动画</h3>
        <p class="empty-desc">试试调整筛选条件</p>
        <button class="clear-filters-btn" @click="clearAllFilters" v-if="hasActiveFilters">
          清除所有筛选条件
        </button>
      </div>

      <!-- 动画网格 -->
      <div v-else class="anime-grid">
        <div
          v-for="item in paginatedResults"
          :key="item.id"
          class="anime-card"
          @click="goToDetail(item)"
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
          </div>
        </div>
      </div>

      <!-- 分页控件 -->
      <div class="pagination" v-if="totalPages > 1">
        <button
          class="page-btn prev"
          @click="changePage(currentPage - 1)"
          :disabled="currentPage <= 1"
        >
          上一页
        </button>
        
        <div class="page-numbers">
          <button
            v-for="page in visiblePages"
            :key="page"
            :class="['page-btn', { 'active': page === currentPage, 'ellipsis': page === '...' }]"
            @click="page !== '...' && changePage(page)"
            :disabled="page === '...'"
          >
            {{ page }}
          </button>
        </div>

        <button
          class="page-btn next"
          @click="changePage(currentPage + 1)"
          :disabled="currentPage >= totalPages"
        >
          下一页
        </button>

        <div class="page-controls">
          <select v-model="pageSize" @change="changePageSize" class="page-size-select">
            <option value="21">21条/页</option>
            <option value="42">42条/页</option>
            <option value="63">63条/页</option>
          </select>
          
          <div class="page-jump">
            <span>跳转到</span>
            <input
              v-model.number="jumpPage"
              type="number"
              :min="1"
              :max="totalPages"
              class="jump-input"
              @keyup.enter="jumpToPage"
            />
            <button class="jump-btn" @click="jumpToPage">确定</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import NavView from '../../components/common/NavView.vue';

export default {
  components: { NavView },
  name: 'AnimeIndexView',
  data() {
    return {
      animeList: [],
      loading: false,
      
      // 筛选条件
      selectedStatus: 'all',
      selectedYears: [],
      selectedStyles: [],
      selectedSort: 'popularity',
      sortOrder: 'desc',
      
      // 下拉菜单状态
      showYearDropdown: false,
      showStyleDropdown: false,
      
      // 分页
      currentPage: 1,
      pageSize: 21,
      jumpPage: 1,
      
      // 筛选选项
      statusOptions: [
        { label: '全部', value: 'all' },
        { label: '连载', value: 'ongoing' },
        { label: '完结', value: 'completed' }
      ],
      yearOptions: [
        { label: '2025', value: '2025' },
        { label: '2024', value: '2024' },
        { label: '2023', value: '2023' },
        { label: '2022', value: '2022' },
        { label: '2021', value: '2021' },
        { label: '2020', value: '2020' },
        { label: '2019', value: '2019' },
        { label: '2018', value: '2018' },
        { label: '2017', value: '2017' },
        { label: '2016', value: '2016' },
        { label: '2015', value: '2015' },
        { label: '2014-2010', value: '2014-2010' },
        { label: '2009-2005', value: '2009-2005' },
        { label: '2004-2000', value: '2004-2000' },
        { label: '90年代', value: '1990s' },
        { label: '80年代', value: '1980s' },
        { label: '更早', value: 'earlier' }
      ],
      styleOptions: [
        { label: '原创', value: 'original' },
        { label: '漫画改', value: 'manga' },
        { label: '小说改', value: 'novel' },
        { label: '游戏改', value: 'game' },
        { label: '特摄', value: 'tokusatsu' },
        { label: '布袋戏', value: 'puppet' },
        { label: '热血', value: 'action' },
        { label: '穿越', value: 'isekai' },
        { label: '奇幻', value: 'fantasy' },
        { label: '战斗', value: 'battle' },
        { label: '搞笑', value: 'comedy' },
        { label: '日常', value: 'slice-of-life' },
        { label: '科幻', value: 'sci-fi' },
        { label: '萌系', value: 'moe' },
        { label: '治愈', value: 'healing' },
        { label: '校园', value: 'school' },
        { label: '少儿', value: 'kids' },
        { label: '泡面', value: 'short' },
        { label: '恋爱', value: 'romance' },
        { label: '少女', value: 'shoujo' },
        { label: '魔法', value: 'magic' },
        { label: '冒险', value: 'adventure' },
        { label: '历史', value: 'historical' },
        { label: '架空', value: 'alternate' },
        { label: '机战', value: 'mecha' },
        { label: '神魔', value: 'supernatural' },
        { label: '声控', value: 'voice' },
        { label: '运动', value: 'sports' },
        { label: '励志', value: 'inspirational' },
        { label: '音乐', value: 'music' },
        { label: '推理', value: 'mystery' },
        { label: '社团', value: 'club' },
        { label: '智斗', value: 'strategy' },
        { label: '催泪', value: 'tearjerker' },
        { label: '美食', value: 'food' },
        { label: '偶像', value: 'idol' },
        { label: '乙女', value: 'otome' },
        { label: '职场', value: 'workplace' }
      ],
      sortOptions: [
        { label: '收藏人数', value: 'popularity' },
        { label: '更新日期', value: 'update' },
        { label: '最高评分', value: 'rating' }
      ]
    }
  },
  computed: {
    filteredResults() {
      let results = [...this.animeList];
      
      // 状态筛选
      if (this.selectedStatus !== 'all') {
        results = results.filter(item => item.status === this.selectedStatus);
      }
      
      // 年份筛选
      if (this.selectedYears.length > 0) {
        results = results.filter(item => {
          return this.selectedYears.some(year => {
            if (year === '2014-2010') return item.year >= 2010 && item.year <= 2014;
            if (year === '2009-2005') return item.year >= 2005 && item.year <= 2009;
            if (year === '2004-2000') return item.year >= 2000 && item.year <= 2004;
            if (year === '1990s') return item.year >= 1990 && item.year <= 1999;
            if (year === '1980s') return item.year >= 1980 && item.year <= 1989;
            if (year === 'earlier') return item.year < 1980;
            return item.year.toString() === year;
          });
        });
      }
      
      // 风格筛选
      if (this.selectedStyles.length > 0) {
        results = results.filter(item => {
          return this.selectedStyles.some(style => 
            item.tags && item.tags.includes(style)
          );
        });
      }
      
      // 排序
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
      return this.filteredResults.slice(start, end);
    },
    totalPages() {
      return Math.ceil(this.filteredResults.length / this.pageSize);
    },
    visiblePages() {
      const pages = [];
      const total = this.totalPages;
      const current = this.currentPage;
      
      if (total <= 10) {
        for (let i = 1; i <= total; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        
        if (current > 4) {
          pages.push('...');
        }
        
        const start = Math.max(2, current - 2);
        const end = Math.min(total - 1, current + 2);
        
        for (let i = start; i <= end; i++) {
          pages.push(i);
        }
        
        if (current < total - 3) {
          pages.push('...');
        }
        
        pages.push(total);
      }
      
      return pages;
    },
    hasActiveFilters() {
      return this.selectedStatus !== 'all' || 
             this.selectedYears.length > 0 || 
             this.selectedStyles.length > 0;
    },
    activeFilterCount() {
      let count = 0;
      if (this.selectedStatus !== 'all') count++;
      count += this.selectedYears.length;
      count += this.selectedStyles.length;
      return count;
    }
  },
  mounted() {
    this.loadAnimeList();
    this.jumpPage = this.currentPage;
    
    // 点击外部关闭下拉菜单
    document.addEventListener('click', this.handleClickOutside);
  },
  beforeDestroy() {
    document.removeEventListener('click', this.handleClickOutside);
  },
  watch: {
    currentPage(newVal) {
      this.jumpPage = newVal;
    }
  },
  methods: {
    async loadAnimeList() {
      this.loading = true;
      try {
        const response = await axios.get('/api/anime/list');
        this.animeList = this.transformAnimeData(response.data);
      } catch (error) {
        console.error('加载动画列表失败:', error);
        this.animeList = this.getMockAnimeData();
      } finally {
        this.loading = false;
      }
    },
    
    transformAnimeData(data) {
      return data.map(item => ({
        id: item.id,
        title: item.title || item.name,
        cover: item.cover || item.poster,
        year: item.year || new Date().getFullYear(),
        rating: item.rating || item.score,
        status: item.status || 'ongoing',
        tags: item.tags || [],
        popularity: item.popularity || Math.floor(Math.random() * 10000),
        updateDate: item.updateDate || new Date().toISOString(),
        badge: item.badge || (item.status === 'completed' ? '完结' : '更新中')
      }));
    },
    
    getMockAnimeData() {
      const mockData = [];
      const styles = ['original', 'manga', 'novel', 'action', 'comedy', 'romance', 'fantasy', 'sci-fi'];
      
      for (let i = 1; i <= 200; i++) {
        mockData.push({
          id: i,
          title: `精彩动画作品 ${i}`,
          cover: `https://picsum.photos/seed/anime-${i}/300/400`,
          year: 2015 + (i % 10),
          rating: (7 + Math.random() * 3).toFixed(1),
          status: i % 3 === 0 ? 'completed' : 'ongoing',
          tags: [styles[i % styles.length]],
          popularity: Math.floor(Math.random() * 50000),
          updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
          badge: i % 3 === 0 ? '完结' : `更新至第${i % 50 + 1}话`
        });
      }
      return mockData;
    },
    
    setStatus(value) {
      this.selectedStatus = value;
      this.applyFilters();
    },
    
    toggleSort(value) {
      if (this.selectedSort === value) {
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        this.selectedSort = value;
        this.sortOrder = 'desc';
      }
      this.applyFilters();
    },
    
    applyFilters() {
      this.currentPage = 1;
    },
    
    clearAllFilters() {
      this.selectedStatus = 'all';
      this.selectedYears = [];
      this.selectedStyles = [];
      this.selectedSort = 'popularity';
      this.sortOrder = 'desc';
      this.currentPage = 1;
    },
    
    toggleYearDropdown() {
      this.showYearDropdown = !this.showYearDropdown;
      /* 展开互不影响 */
/*       this.showStyleDropdown = false; */
    },
    
    toggleStyleDropdown() {
      this.showStyleDropdown = !this.showStyleDropdown;
      /* 展开互不影响 */
/*       this.showYearDropdown = false; */
    },
    
    /* 检测鼠标点击事件是否在框内，否则关闭下拉菜单 */    
/*     handleClickOutside(event) {
      if (!event.target.closest('.filter-dropdown')) {
        this.showYearDropdown = false;
        this.showStyleDropdown = false;
      }
    }, */
    
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    
    jumpToPage() {
      if (this.jumpPage >= 1 && this.jumpPage <= this.totalPages) {
        this.changePage(this.jumpPage);
      }
    },
    
    changePageSize() {
      this.currentPage = 1;
      this.jumpPage = 1;
    },
    
    goToDetail(item) {
      this.$router.push(`/anime/${item.id}`);
    },
    
    handleImageError(event) {
      event.target.src =require('@/assets/load-failed.png');//默认路径
    }
  }
}
</script>

<style scoped>
.anime-index-view {
  min-height: 100vh;
  background: #fafafa;
  padding-top: 40px;
}

/* 页面标题 */
.index-header {
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 16px 20px;
  text-align: center;
}

.index-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
}

.index-subtitle {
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

/* 筛选系统 */
.filter-system {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px 16px;
  background: white;
  border-radius: 16px;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.filter-section {
  margin-bottom: 24px;
}

.filter-section-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 12px;
}

.filter-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 8px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  background: white;
  color: #6b7280;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  border-color: #3a8bff;
  color: #3a8bff;
}

.filter-btn.active {
  background: #3a8bff;
  border-color: #3a8bff;
  color: white;
}

/* 下拉筛选 */
.filter-dropdown {
  position: relative;
  display: inline;
}

.dropdown-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 140px;
}

.dropdown-toggle:hover {
  border-color: #3a8bff;
}

.dropdown-arrow {
  font-size: 12px;
  transition: transform 0.2s ease;
}

.dropdown-arrow.open {
  transform: rotate(180deg);
}

.dropdown-content {
  position: relative;
  max-width: 100%;
  top: 100%;
  left: 0;
  right: 0;
  background: transparent;
/*   border: 1px solid #e5e7eb; */
/*   border-radius: 8px; */
/*   box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1); */
  z-index: 100;
  max-height: 300px;
/*   overflow-y: auto; */
}

.style-dropdown {
  max-width: 100%;
  
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); /* 每列最小宽度75px，最大占1份可用空间 */
  gap: 2px;
  padding: 8px;
}

.filter-checkbox {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 6px;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.filter-checkbox:hover {
  background: #f9fafb;
}

.filter-checkbox input[type="checkbox"] {
  margin: 0;
}

.checkbox-label {
  font-size: 14px;
  color: #374151;
}

/* 排序按钮 */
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

/* 筛选操作 */
.filter-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #f3f4f6;
}

.clear-btn {
  padding: 8px 16px;
  background: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.clear-btn:hover {
  background: #dc2626;
}

.result-count {
  color: #6b7280;
  font-size: 14px;
}

/* 动画列表容器 */
.anime-list-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 16px 40px;
}

/* 加载状态 */
.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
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
  height: 220px;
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
  margin-bottom: 24px;
}

.clear-filters-btn {
  padding: 10px 20px;
  background: #3a8bff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.clear-filters-btn:hover {
  background: #2563eb;
}

/* 动画网格 */
.anime-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.anime-card {
  background: transparent;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.anime-card:hover {
  transform: translateY(-4px);
}

.card-image {
  position: relative;
  width: 100%;
  height: 220px;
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

.anime-card:hover .card-image img {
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

.anime-card:hover .card-overlay {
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
  padding: 12px 0;
}

.card-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
  text-align: center;
}

/* 高级分页控件 */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 40px;
}

.page-numbers {
  display: flex;
  gap: 4px;
}

.page-btn {
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  background: white;
  color: #374151;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 40px;
}

.page-btn:hover:not(:disabled) {
  border-color: #3a8bff;
  color: #3a8bff;
}

.page-btn.active {
  background: #3a8bff;
  border-color: #3a8bff;
  color: white;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-btn.ellipsis {
  border: none;
  background: transparent;
  cursor: default;
}

.page-controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-size-select {
  padding: 6px 8px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  background: white;
}

.page-jump {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #6b7280;
}

.jump-input {
  width: 60px;
  padding: 6px 8px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  text-align: center;
}

.jump-btn {
  padding: 6px 12px;
  background: #3a8bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.jump-btn:hover {
  background: #2563eb;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .index-title {
    font-size: 2rem;
  }
  
  .filter-system {
    padding: 16px;
  }
  
  .filter-section {
    margin-bottom: 20px;
  }
  
  .style-dropdown {
    width: 300px;
  }
  
  .filter-grid {
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  }
  
  .anime-grid {
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 16px;
  }
  
  .pagination {
    flex-direction: column;
    gap: 16px;
  }
  
  .page-controls {
    flex-direction: column;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .anime-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .card-image {
    height: 180px;
  }
  
  .style-dropdown {
    width: 250px;
  }
}
</style>
