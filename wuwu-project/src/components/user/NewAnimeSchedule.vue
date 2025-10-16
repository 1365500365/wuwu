<template>
  <section class="nas">
    <!-- 第一行：控制栏 -->
    <div class="nas__header">
      <h2 class="nas__title">动画时间线</h2>
      <div class="nas__weekdays">
        <button
          v-for="day in weekdays"
          :key="day.key"
          :class="['nas__day-btn', { 'nas__day-btn--active': currentDay === day.key }]"
          @click="handleDayClick(day.key)"
          type="button"
        >
          {{ day.label }}
        </button>
      </div>
    </div>

    <!-- 第二行：内容区 -->
    <div class="nas__content">
      <button
        :class="['nas__arrow', 'nas__arrow--left', { 'nas__arrow--disabled': currentPage <= 0 }]"
        @click="handleSwipe(-1)"
        :disabled="currentPage <= 0"
        type="button"
        aria-label="上一页"
      >
        ←
      </button>

      <div class="nas__slider-container">
        <div
          class="nas__slider"
          :style="{ transform: `translateX(-${currentPage * sliderWidth}px)` }"
        >
          <div
            v-for="item in currentDayVideos"
            :key="item.id"
            class="nas__video-item"
          >
            <a
              class="nas__video-link"
              :aria-label="'播放 ' + item.title"
              :href="buildPlayHref(item)"
              target="_blank"
              rel="noopener"
            >
              <div class="nas__video-cover">
                <div class="nas__video-ratio" :style="{ paddingTop: coverPaddingTop }">
                  <img :src="item.cover" :alt="item.title + ' 封面图'" @error="handleImageError" />
                  <div class="nas__video-mask" aria-hidden="true"></div>
                  <div class="nas__video-badge" v-if="item.badge">{{ item.badge }}</div>
                  <div class="nas__video-play"></div>
                </div>
              </div>
              <div class="nas__video-title" :title="item.title">{{ item.title }}</div>
            </a>
          </div>
        </div>
      </div>

      <button
        :class="['nas__arrow', 'nas__arrow--right', { 'nas__arrow--disabled': currentPage >= maxPage }]"
        @click="handleSwipe(1)"
        :disabled="currentPage >= maxPage"
        type="button"
        aria-label="下一页"
      >
        →
      </button>
    </div>
  </section>
</template>

<script>
export default {
  name: 'NewAnimeSchedule',
  props: {
    // 路由配置（与GuessYouLike保持一致）
    playRouteName: { type: String, default: 'play' },
    playRoutePath: { type: String, default: '' },
    playRouteParamKey: { type: String, default: 'id' },
    
    // 封面比例
    coverRatio: { type: [String, Number], default: '16:9' },
    
    // 每页显示的视频数量
    itemsPerPage: { type: Number, default: 6 },
    
    // 外部数据
    data: { type: Array, default: null }
  },
  data() {
    return {
      currentDay: 'Monday', // 当前选中的星期
      currentPage: 0, // 当前页码
      items: [],
      weekdays: [
        { key: 'Monday', label: '周一' },
        { key: 'Tuesday', label: '周二' },
        { key: 'Wednesday', label: '周三' },
        { key: 'Thursday', label: '周四' },
        { key: 'Friday', label: '周五' }
      ],
      sliderWidth: 1100 // 每页滑动的宽度，根据容器宽度调整
    }
  },
  computed: {
    // 当前星期的视频列表
    currentDayVideos() {
      return this.items.filter(item => item.updateDay === this.currentDay)
    },
    // 最大页数
    maxPage() {
      return Math.max(0, Math.ceil(this.currentDayVideos.length / this.itemsPerPage) - 1)
    },
    // 封面比例
    coverPaddingTop() {
      const r = this.coverRatio
      if (typeof r === 'number') return r + '%'
      if (typeof r === 'string') {
        if (r.endsWith('%')) return r
        const parts = r.split(':').map(Number)
        if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
          const [w, h] = parts
          return (h / w * 100).toFixed(6) + '%'
        }
      }
      return '56.25%' // 兜底 16:9
    }
  },
  methods: {
    // 星期按钮点击
    handleDayClick(day) {
      this.currentDay = day
      this.currentPage = 0 // 重置页码
    },
    
    // 翻页
    handleSwipe(direction) {
      const newPage = this.currentPage + direction
      if (newPage >= 0 && newPage <= this.maxPage) {
        this.currentPage = newPage
      }
    },
    
    // 生成播放页链接
    buildPlayHref(item) {
      if (item.playHref) return item.playHref
      if (this.playRoutePath) {
        return `${this.playRoutePath.replace(/\/$/, '')}/${item.id}`
      }
      if (this.playRouteName) {
        // 根据实际路由配置构造完整URL
        return `/${this.playRouteName}/${item.id}`
      }
      // 兜底：指向番剧详情页
      return `/anime/${item.id}`
    },
    
    // 获取当前星期
    getCurrentDay() {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      const today = new Date().getDay()
      // 如果是周末，默认显示周一
      return days[today] === 'Sunday' || days[today] === 'Saturday' ? 'Monday' : days[today]
    },
    
    // 构建示例数据（与GuessYouLike.vue保持一致）
    buildFallbackData() {
      const styles = ['原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑', '日常', '科幻', '萌系', '治愈', '校园', '少儿', '恋爱', '少女', '魔法', '冒险', '历史', '机战', '运动', '励志', '音乐', '推理', '美食', '偶像', '职场'];
      
      // 为不同星期创建视频数据
      const dayMapping = {
        'Monday': ['原创', '热血', '校园'],
        'Tuesday': ['漫画改', '恋爱', '搞笑'],
        'Wednesday': ['奇幻', '穿越', '科幻'],
        'Thursday': ['战斗', '冒险', '历史'],
        'Friday': ['治愈', '日常', '音乐']
      };
      
      return Array.from({ length: 30 }, (_, i) => {
        const id =1 + i;
        const days = Object.keys(dayMapping);
        const day = days[i % days.length];
        
        return {
          id,
          title: `精彩动画作品 ${id}`,
          cover: `https://picsum.photos/seed/anime-${i}/640/360`,
          desc: `这是关于精彩动画作品 ${id} 的详细介绍，讲述了一个充满冒险和友情的精彩故事。`,
          year: 2015 + (i % 10),
          rating: (7 + Math.random() * 3).toFixed(1),
          status: i % 3 === 0 ? 'completed' : 'ongoing',
          tags: styles.slice(i % 3, (i % 3) + 2), // 每个项目2个标签
          popularity: Math.floor(Math.random() * 50000),
          createTime: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
          badge: i % 3 === 0 ? '完结' : `第${i % 50 + 1}话`,
          updateText: `播放量 · ${(100 + i * 7)}万`,
          updateDay: day, // 星期几更新
          fileSize: Math.floor(Math.random() * 1000000000),
          duration: Math.floor(Math.random() * 7200),
          resolution: `${1920 + i}x${1080 + i}`
        };
      });
    },
    
    handleImageError(event) {
      event.target.src = require('../../assets/load-failed.png');
    }
  },
  mounted() {
    this.items = Array.isArray(this.data) && this.data.length ? this.data : this.buildFallbackData()
    this.currentDay = this.getCurrentDay() // 设置当前星期为默认选中
  }
}
</script>

<style scoped>
.nas {
  max-width: 100%; /* 1200px * 1.1 */
  margin: 0 50px;
  padding: 12px 16px 40px;
  color: #111827;
  font-size: 14px;
}

/* 第一行：控制栏 */
.nas__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  margin-bottom: 12px;
}

.nas__title {
  font-size: 24px;
  font-weight: 600;
}

.nas__weekdays {
  display: flex;
  gap: 0;
}

.nas__day-btn {
  padding: 8px 16px;
  border: none;
  background: transparent;
  color: #999;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.nas__day-btn:hover {
  color: #3a8bff;
}

.nas__day-btn--active {
  color: #3a8bff;
  background: linear-gradient(to top, rgba(58, 139, 255, 0.2) 0%, transparent 70%);
  box-shadow: 0 4px 0 -1px rgba(58, 139, 255, 0.7);
}

/* 第二行：内容区 */
.nas__content {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 280px; /* 与猜你喜欢单行高度一致 */
}

.nas__arrow {
  width: 40px;
  height: 40px;
  border: 1px solid #e5e7eb;
  border-radius: 50%;
  background: #fff;
  color: #374151;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.nas__arrow:hover:not(.nas__arrow--disabled) {
  background: #f9fafb;
  border-color: #d1d5db;
}

.nas__arrow--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nas__slider-container {
  flex: 1;
  overflow: hidden;
  height: 100%;
}

.nas__slider {
  display: flex;
  gap: 16px;
  transition: transform 0.3s ease;
  height: 100%;
}

.nas__video-item {
  flex-shrink: 0;
  width: 180px; /* 与猜你喜欢卡片宽度一致 */
}

.nas__video-link {
  display: block;
  text-decoration: none;
  color: inherit;
  height: 100%;
}

.nas__video-cover {
  position: relative;
  width: 100%;
  margin-bottom: 8px;
}

.nas__video-ratio {
  position: relative;
  width: 100%;
}

.nas__video-ratio img {
  border-radius: 10%;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1);
  transition: transform .3s ease;
}

/* 封面放大效果 */
/* .nas__video-link:hover .nas__video-ratio img {
  transform: scale(1.06);
} */

.nas__video-mask {
  border-radius: 10%;
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.0) 40%, rgba(0, 0, 0, .55) 100%);
}

.nas__video-badge {
  position: absolute;
  left: 8px;
  top: 8px;
  background: rgba(255, 255, 255, .92);
  color: #111827;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .08);
}

.nas__video-play {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity .2s ease;
}

.nas__video-play::before {
  content: "立即播放";
  background: rgba(255, 255, 255, .92);
  color: #111827;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 999px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, .12);
}

.nas__video-link:hover .nas__video-play {
  opacity: 1;
}

.nas__video-title {
  color: #111827;
  font-weight: 600;
  font-size: 13px;
  text-align: center;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
}

/* 响应式 */
@media (max-width: 640px) {
  .nas {
    padding-left: 12px;
    padding-right: 12px;
  }
  
  .nas__header {
    flex-direction: column;
    height: auto;
    gap: 12px;
  }
  
  .nas__weekdays {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .nas__video-item {
    width: 150px;
  }
}
</style>