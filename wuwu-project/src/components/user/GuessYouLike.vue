<template>
  <section class="gyl">
    <div class="gyl__header">
      <h2 class="gyl__title">猜你喜欢</h2>
      <router-link class="gyl__more" :to="moreTo">更多 ›</router-link>
    </div>

    <ul class="gyl__grid" role="list">
      <li v-for="item in visibleItems" :key="item.id" class="gyl-card">
        <router-link class="gyl-card__link" :to="buildPlayTo(item)" :aria-label="'播放 ' + item.title">
          <div class="gyl-card__cover">
            <div class="gyl-card__ratio" :style="{ paddingTop: coverPaddingTop }">
              <img :src="item.cover" :alt="item.title + ' 封面图'" />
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
        </router-link>
      </li>
    </ul>

    <div class="gyl__actions">
      <button v-if="visibleCount < items.length" class="gyl-btn gyl-btn--primary" type="button" @click="loadMore">
        加载更多
      </button>
      <router-link v-else class="gyl-btn" :to="moreTo">查看更多番剧</router-link>
    </div>


  </section>
</template>

<script>
export default {
  name: 'GuessYouLike',
  props: {
    // 路由到“播放页”的路由名（推荐）。例如：{ name: 'play', path: '/play/:id' }
    playRouteName: { type: String, default: 'play' },
    // 若不用路由名，可用基础路径（会自动在末尾拼 /:id），例如 '/play'
    playRoutePath: { type: String, default: '' },
    // 动态参数名，默认为 id（对应路由定义里的 :id）
    playRouteParamKey: { type: String, default: 'id' },

    // “更多”页：优先使用路由名
    moreRouteName: { type: String, default: 'anime-more' },
    // 或者直接用路径
    moreRoutePath: { type: String, default: '' },

    // 首屏数量 + 每次加载数量
    initialCount: { type: Number, default: 12 },
    pageSize: { type: Number, default: 12 },

    // 外部数据（可传入 [{ id, title, cover, ... }]）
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
    moreTo() {
      if (this.moreRouteName) return { name: this.moreRouteName }
      if (this.moreRoutePath) return this.moreRoutePath
      return '/anime/more'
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
    buildPlayTo(item) {
      if (item.playTo) return item.playTo // 若外部已准备好路由对象，直接使用
      if (this.playRouteName) {
        return {
          name: this.playRouteName,
          params: { [this.playRouteParamKey]: item.id }
        }
      }
      if (this.playRoutePath) {
        // 简单路径拼接：/play/:id
        return `${this.playRoutePath.replace(/\/$/, '')}/${item.id}`
      }
      // 兜底（若有人仍使用了纯 URL）
      return item.playUrl || `/play/${item.id}`
    },
    loadMore() {
      this.visibleCount = Math.min(this.visibleCount + this.pageSize, this.items.length)
    },
    
    buildFallbackData() {
      const seeds = [
        { title: '机械勇者', tags: ['科幻', '热血'] },
        { title: '樱花校园物语', tags: ['校园', '恋爱'] },
        { title: '异界食堂', tags: ['奇幻', '治愈'] },
        { title: '荒原求生记', tags: ['冒险', '生存'] },
        { title: '时空旅人', tags: ['穿越', '悬疑'] },
        { title: '天空之城传说', tags: ['冒险', '幻想'] },
        { title: '魔导书店', tags: ['奇幻', '日常'] },
        { title: '忍者之刃', tags: ['动作', '热血'] },
        { title: '海上列车', tags: ['冒险', '群像'] },
        { title: '深海之歌', tags: ['治愈', '音乐'] },
        { title: '星际邮差', tags: ['科幻', '公路'] },
        { title: '狼人之夜', tags: ['惊悚', '悬疑'] },
        { title: '森林守护队', tags: ['环保', '亲子'] },
        { title: '炼金术士笔记', tags: ['奇幻', '成长'] },
        { title: '银色滑板', tags: ['运动', '青春'] },
        { title: '微光旅店', tags: ['治愈', '群像'] },
        { title: '代号：晨星', tags: ['科幻', '谍战'] },
        { title: '怪物便利店', tags: ['搞笑', '日常'] },
        { title: '浮空庭院', tags: ['奇幻', '冒险'] },
        { title: '纸飞机计划', tags: ['青春', '励志'] },
        { title: '港湾之夏', tags: ['治愈', '青春'] },
        { title: '白夜侦探社', tags: ['悬疑', '推理'] },
        { title: '极地光影', tags: ['自然', '纪录'] },
        { title: '荒城幽语', tags: ['悬疑', '奇幻'] }
      ]
      return seeds.map((s, i) => {
        const id = 1000 + i
        return {
          id,
          title: s.title,
          cover: `https://picsum.photos/seed/anime-${i}/640/360`,
          // 也可传 playTo: { name: 'play', params: { id } }
          playUrl: `/play/${id}`,
          desc: `这是《${s.title}》的简介，占位文案用于展示两行效果。`,
          tags: s.tags,
          badge: i % 3 === 0 ? `更新至 第${6 + (i % 10)} 话` : i % 3 === 1 ? `评分 9.${i % 10}` : '完结',
          updateText: `播放量 · ${100 + i * 7}万`
        }
      })
    }
  },
  mounted() {
    this.items = Array.isArray(this.data) && this.data.length ? this.data : this.buildFallbackData()
   
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this.handleScroll)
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
  background:transparent;
  /* border: 1px solid #eee; */
  /* border-radius: 12px; */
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
/* 卡片背景色 */
/* .gyl-card__mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.0) 40%, rgba(0, 0, 0, .55) 100%);
}
 */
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
  display: flex;
  align-items: center;
  gap: 6px;
}

.gyl-tag {
  background: #f3f4f6;
  color: #374151;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 6px;
}

.gyl-card__stat {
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



/* @media (max-width: 640px) {
  .gyl {
    padding-left: 12px;
    padding-right: 12px;
  }

  .gyl__grid {
    grid-gap: 12px;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
} */
</style>