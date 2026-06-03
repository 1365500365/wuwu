<template>
  <div  class="cover-carousel">
    <!-- 轮播项容器，通过transform实现水平滑动 -->
    <div class="carousel-container" :style="{ transform: `translateX(-${currentIndex * 100}%)` }">
      <!-- 遍历所有封面项，动态生成轮播内容 -->
      <div v-for="item in coverItems" :key="item.id" class="carousel-item">
        <!-- 封面链接，点击后跳转到播放页面 -->
        <a :href="item.link" class="cover-link">
          <!-- 封面图片 -->
          <img :src="item.coverImage + '/'+ item.id" :alt="item.title" class="cover-image" />
          <!-- 封面悬停信息层 -->
          <div class="cover-overlay">
            <h3>{{ item.title }}</h3>
          </div>
        </a>
      </div>
    </div>

    <!-- 左侧导航箭头 -->
    <button class="carousel-arrow left-arrow" @click="prevSlide" aria-label="上一张">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"
          stroke-linejoin="round" />
      </svg>
    </button>

    <!-- 右侧导航箭头 -->
    <button class="carousel-arrow right-arrow" @click="nextSlide" aria-label="下一张">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"
          stroke-linejoin="round" />
      </svg>
    </button>

    <!-- 轮播指示器 -->
    <div class="carousel-indicators">
      <span v-for="(item, index) in coverItems" :key="index" :class="{ active: index === currentIndex }"
        @click="setCurrentIndex(index)"></span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AnimatedCoverCarousel',
  data() {
    return {
      currentIndex: 0,
      coverItems: [],
      interval: null
    }
  },
  computed: {
    currentItem() {
      return this.coverItems[this.currentIndex];
    }
  },
  mounted() {
    this.fetchCoverItems();
    this.startAutoPlay();
  },
  methods: {
    async fetchCoverItems() {
      try {
        // 模拟 API 请求获取数据
        // 实际项目中应该替换为真实的 API 调用
        const response = await fetch('http://127.0.0.1:4523/m2/5899396-5586252-default/333836185');
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        this.coverItems = data;
      } catch (error) {
        console.error('获取轮播图数据失败:', error);
        // 出错时使用默认数据
        this.coverItems = [
          {
            id: 1,
            title: '动画标题1',
            coverImage: '',
            link: '/play/1'
          },
          {
            id: 2,
            title: '动画标题2',
            coverImage: '',
            link: '/play/2'
          },
          {
            id: 3,
            title: '动画标题3',
            coverImage: '',
            link: '/play/3'
          }
        ];
      }
    },
    setCurrentIndex(index) {
      this.currentIndex = index;
    },
    nextSlide() {
      this.currentIndex = (this.currentIndex + 1) % this.coverItems.length;
    },
    prevSlide() {
      this.currentIndex = (this.currentIndex - 1 + this.coverItems.length) % this.coverItems.length;
    },
    startAutoPlay() {
      this.interval = setInterval(this.nextSlide, 3000);
    },
    stopAutoPlay() {
      clearInterval(this.interval);
    },

  },
  beforeDestroy() {
    this.stopAutoPlay();
  }
}
</script>

<style scoped>
/* 轮播图容器 */
.cover-carousel {
  position: relative;
  overflow: hidden;
  width: 100%;
  /* 使用 aspect-ratio 确保固定比例 */
  aspect-ratio: 16/9;
  max-height: 465px;;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 轮播项容器，使用flex布局实现水平排列 */
.carousel-container {
  display: flex;
  transition: transform 0.5s ease-in-out;
  width: 100%;
  height: 100%;
}

/* 单个轮播项 */
.carousel-item {
  min-width: 100%;
  position: relative;
  flex-shrink: 0;
}

/* 封面链接样式 */
.cover-link {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
}

/* 封面图片样式 */
.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

/* 封面悬停信息层 */
.cover-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  color: white;
  padding: 20px;
  transform: translateY(100%);
  transition: transform 0.3s ease;
}

/* 鼠标悬停时显示信息层 */
.cover-link:hover .cover-overlay {
  transform: translateY(0);
}

/* 标题样式 */
.cover-overlay h3 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

/* 轮播箭头样式 */
.carousel-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.5);
  border: none;
  color: white;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 10;
}

.carousel-arrow:hover {
  background: rgba(0, 0, 0, 0.8);
  transform: translateY(-50%) scale(1.1);
}

.carousel-arrow.left-arrow {
  left: 20px;
}

.carousel-arrow.right-arrow {
  right: 20px;
}

/* 轮播指示器容器 */
.carousel-indicators {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 10;
}

/* 指示器样式 */
.carousel-indicators span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0);
  border: 1px solid rgb(0, 0, 0);
  cursor: pointer;
  transition: background-color 0.3s ease;
}

/* 当前激活的指示器 */
.carousel-indicators span.active {
  background-color: rgb(84, 194, 245);
}

/* 响应式设计 */
/* @media (max-width: 768px) {
  .cover-carousel {
    aspect-ratio: 16/9;
    max-height: 200px;
  }

  .cover-overlay h3 {
    font-size: 1rem;
  }

  .cover-overlay {
    padding: 10px;
  }

  .carousel-arrow {
    width: 40px;
    height: 40px;
  }

  .carousel-arrow.left-arrow {
    left: 10px;
  }

  .carousel-arrow.right-arrow {
    right: 10px;
  }
} */

/* 超小屏幕优化 */
/* @media (max-width: 480px) {
  .cover-carousel {
    max-height: 150px;
  }

  .cover-overlay h3 {
    font-size: 0.875rem;
  }

  .cover-overlay {
    padding: 8px;
  }

  .carousel-arrow {
    width: 30px;
    height: 30px;
  }

  .carousel-arrow svg {
    width: 16px;
    height: 16px;
  }
} */
</style>