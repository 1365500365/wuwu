<template>
  <section class="gyl">
    <div class="gyl__header">
      <h2 class="gyl__title">猜你喜欢</h2>
      <a class="gyl__more" :href="moreHref" target="_blank" rel="noopener">更多 ›</a>
    </div>

    <ul class="gyl__grid" role="list">
      <li v-for="item in visibleItems" :key="item.id" class="gyl-card">
        <a class="gyl-card__link" :href="buildPlayHref(item)" :aria-label="'播放 ' + item.title" target="_blank" rel="noopener">
          <div class="gyl-card__cover">
            <div class="gyl-card__ratio" :style="{ paddingTop: coverPaddingTop }">
              <img :src="item.cover" :alt="item.title + ' 封面图'" @error="handleImageError" />
              <div class="gyl-card__mask" aria-hidden="true"></div>
              <div class="gyl-card__badge" v-if="item.badge">{{ item.badge }}</div>
              <div class="gyl-card__play"></div>
              <div class="gyl-card__title" :title="item.title">{{ item.title }}</div>
            </div>
          </div>

          <div class="gyl-card__meta">
            <p class="gyl-card__desc" :title="item.desc">{{ item.desc }}</p>
            <div class="gyl-card__tags">
              <span v-for="(t, i) in (item.tags || []).slice(0, 2)" :key="i" class="gyl-tag">{{ t }}</span>
              <span class="gyl-card__stat">{{ item.updateText }}</span>
            </div>
          </div>
        </a>
      </li>
    </ul>

    <div class="gyl__actions">
      <button v-if="visibleCount < items.length" class="gyl-btn gyl-btn--primary" type="button" @click="loadMore">
        加载更多
      </button>
      <a v-else class="gyl-btn" :href="moreHref" target="_blank" rel="noopener">查看更多番剧</a>
    </div>
  </section>
</template>

<script>
export default {
  name: 'GuessYouLike',
  props: {
    // 路由到"播放页"的路由名（推荐）
    playRouteName: { type: String, default: 'play' },
    // 若不用路由名，可用基础路径
    playRoutePath: { type: String, default: '' },
    // 动态参数名，默认为 id
    playRouteParamKey: { type: String, default: 'id' },

    // "更多"页：优先使用路由名
    moreRouteName: { type: String, default: 'anime-more' },
    // 或者直接用路径
    moreRoutePath: { type: String, default: '' },

    // 首屏数量 + 每次加载数量
    initialCount: { type: Number, default: 12 },
    pageSize: { type: Number, default: 12 },

    // 外部数据
    data: { type: Array, default: null },
    // 支持 '16:9' 或 56.25（百分比）
    coverRatio: { type: [String, Number], default: '16:9' }
  },
  data() {
    return {
      items: [],
      visibleCount: this.initialCount,
    }
  },
  computed: {
    visibleItems() {
      return this.items.slice(0, this.visibleCount)
    },
    // 更多页的目标
    moreHref() {
      if (this.moreRoutePath) return this.moreRoutePath
      // 如果有路由名称，我们需要构造完整的URL路径
      if (this.moreRouteName) {
        // 这里根据实际路由配置进行调整
        return `/${this.moreRouteName}`
      }
      return '/anime/index' // 修改：指向统一的索引页
    },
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
    // 生成播放页路由目标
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
    
    loadMore() {
      this.visibleCount = Math.min(this.visibleCount + this.pageSize, this.items.length)
    },
    
    // 修改：使用与其他组件一致的数据格式
    buildFallbackData() {
      const styles = ['原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑', '日常', '科幻', '萌系', '治愈', '校园', '少儿', '恋爱', '少女', '魔法', '冒险', '历史', '机战', '运动', '励志', '音乐', '推理', '美食', '偶像', '职场'];
      
      return Array.from({ length: 24 }, (_, i) => {
        const id = i + 1;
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
          updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
          badge: i % 3 === 0 ? '完结' : `第${i % 50 + 1}话`,
          updateText: `播放量 · ${(100 + i * 7)}万`
        };
      });
    },
    
    handleImageError(event) {
      event.target.src = require('../../assets/load-failed.png');
    }
  },
  mounted() {
    this.items = Array.isArray(this.data) && this.data.length ? this.data : this.buildFallbackData()
  }
}
</script>

<style scoped>
.gyl {
  max-width: 100%;
  padding: 12px 140px 40px;
  display: flex;
  flex-direction: column;
  color: #111827;
  font-size: 14px;
}

.gyl__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.gyl__title {
  font-size: 18px;
  font-weight: 600;
}

.gyl__more {
  color: #3f3f46;
  text-decoration: none;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 6px 10px;
}

.gyl__more:hover {
  background: #f5f5f5;
}

.gyl__grid {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
}

.gyl-card__link {
  display: block;
  background: transparent;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: box-shadow .2s ease;
}

.gyl-card__link:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, .08);
}

.gyl-card__cover {
  position: relative;
  width: 100%;
}

.gyl-card__ratio {
  position: relative;
  width: 100%;
}

.gyl-card__ratio img {
  border-radius: 10%;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1);
  transition: transform .3s ease;
}

.gyl-card__link:hover .gyl-card__ratio img {
  transform: scale(1.06);
}

.gyl-card__badge {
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

.gyl-card__play {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity .2s ease;
}

.gyl-card__play::before {
  content: "立即播放";
  background: rgba(255, 255, 255, .92);
  color: #111827;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 999px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, .12);
}

.gyl-card__link:hover .gyl-card__play {
  opacity: 1;
}

.gyl-card__title {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 8px;
  color: #fff;
  font-weight: 600;
  font-size: 13px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, .6);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.gyl-card__meta {
  padding: 8px 12px 12px;
}

.gyl-card__desc {
  margin: 0 0 6px;
  color: #6b7280;
  font-size: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.gyl-card__tags {
  display:flex;
  align-items: center;
  gap: 6px;
}

.gyl-tag {
  display:flex;
  white-space: nowrap;
/*   background: #f3f4f6; */
  color: #374151;
  font-size: 11px;
  padding: 2px 0px;
  border-radius: 6px;
}

.gyl-card__stat {
  white-space: nowrap;
  margin-left: auto;
  color: #9ca3af;
  font-size: 11px;
}

.gyl__actions {
  display: flex;
  justify-content: center;
  margin-top: 18px;
}

.gyl-btn {
  border: 1px solid #e5e7eb;
  padding: 8px 14px;
  border-radius: 8px;
  color: #3f3f46;
  text-decoration: none;
  background: #fff;
}

.gyl-btn:hover {
  background: #f5f5f5;
}

.gyl-btn--primary {
  background: #18181b;
  color: #fff;
  border-color: #18181b;
}

.gyl-btn--primary:hover {
  opacity: .92;
}

@media (max-width: 640px) {
  .gyl {
    padding-left: 12px;
    padding-right: 12px;
  }

  .gyl__grid {
    grid-gap: 12px;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
</style>
