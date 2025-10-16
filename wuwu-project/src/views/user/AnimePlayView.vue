<template>
  <div class="anime-play-view">
    <nav-view backgroundColor='white'></nav-view>

    <!-- 主内容区域 -->
    <div class="main-container">
      <div class="content-wrapper">
        <!-- 视频区域和选集列表 -->
        <div class="video-and-episodes">
          <!-- 视频播放器区域 -->
          <div class="video-section">
            <div class="player-wrapper">
              <video ref="videoPlayer" :src="currentEpisode.videoUrl" @loadedmetadata="onVideoLoaded"
                @timeupdate="onTimeUpdate" @ended="onVideoEnded" @click="togglePlay"></video>

              <!-- 播放器控制层 -->
              <div class="player-controls" :class="{ 'hidden': !showControls }">
                <!-- 弹幕显示区域 -->
                <div class="danmaku-container" ref="danmakuContainer">
                  <div v-for="danmaku in activeDanmaku" :key="danmaku.id" :class="['danmaku-item', danmaku.type]"
                    :style="danmaku.style">
                    {{ danmaku.text }}
                  </div>
                </div>

                <!-- 播放/暂停按钮 -->
                <div class="play-pause-overlay" @click="togglePlay">
                  <div v-if="!isPlaying" class="play-icon">▶</div>
                </div>

                <!-- 底部控制栏 -->
                <div class="control-bar">
                  <button class="control-btn" @click="togglePlay">
                    {{ isPlaying ? '⏸' : '▶' }}
                  </button>

                  <div class="progress-container">
                    <div class="progress-bar" @click="seekTo">
                      <div class="progress-buffer" :style="{ width: bufferProgress + '%' }"></div>
                      <div class="progress-played" :style="{ width: playProgress + '%' }"></div>
                      <div class="progress-thumb" :style="{ left: playProgress + '%' }"></div>
                    </div>
                    <div class="time-display">
                      {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
                    </div>
                  </div>

                  <div class="volume-container">
                    <button class="control-btn" @click="toggleMute">
                      {{ isMuted ? '🔇' : '🔊' }}
                    </button>
                    <div class="volume-slider">
                      <input type="range" min="0" max="100" v-model="volume" @input="setVolume" />
                    </div>
                  </div>

                  <button class="control-btn" @click="toggleDanmaku">
                    {{ showDanmaku ? '弹' : '弹' }}
                  </button>

                  <button class="control-btn" @click="toggleFullscreen">⛶</button>
                </div>
              </div>

            </div>
            <div class="video-bottom">
              
              <div class="online-viewers">
                <div class="viewer-count">{{ onlineCount }} 人正在观看</div>
              </div>
              <!-- 弹幕输入 -->
              <div class="danmaku-input">
                <input v-model="newDanmaku" type="text" placeholder="发个弹幕见证当下" @keyup.enter="sendDanmaku" />
                <div class="danmaku-options">
                  <select v-model="danmakuType" class="danmaku-type">
                    <option value="scroll">滚动</option>
                    <option value="top">顶部</option>
                    <option value="bottom">底部</option>
                  </select>
                  <input type="color" v-model="danmakuColor" class="danmaku-color"/>
                  <button @click="sendDanmaku">发送</button>
                </div>
              </div>
            </div>
            <!-- 在线观看人数 -->
          </div>

          <!-- 选集列表 -->
          <div class="episodes-section">
            <h2 class="section-title">选集</h2>
            <div class="episodes-list">
              <div v-for="episode in animeData.episodes" :key="episode.id"
                :class="['episode-item', { 'current': episode.id === currentEpisode.id, 'watched': episode.watched }]"
                @click="switchEpisode(episode)">
                <div class="episode-info-simple">
                  <h4>第{{ episode.number }}话 {{ episode.title }}</h4>
                  <div class="episode-stats">
                    <span>{{ formatNumber(episode.playCount) }} 播放</span>
                    <span>{{ formatDate(episode.updateTime) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 视频信息区域 -->
        <div class="video-info-section">
          <h1 class="video-title">
            {{ animeData.title }} 第{{ currentEpisode.number }}话 {{ currentEpisode.title }}
          </h1>

          <div class="video-meta">
            <span class="update-time">{{ formatDate(currentEpisode.updateTime) }}</span>
            <span class="video-stats">
              <span>{{ formatNumber(currentEpisode.playCount) }} 播放</span>
              <span>{{ formatNumber(currentEpisode.danmakuCount) }} 弹幕</span>
              <span>{{ formatNumber(currentEpisode.likes) }} 点赞</span>
            </span>
          </div>

          <div class="video-actions">
            <button :class="['action-btn', 'like-btn', { 'liked': isLiked }]" @click="toggleLike">
              👍 {{ isLiked ? '已赞' : '点赞' }}
            </button>
            <button :class="['action-btn', 'favorite-btn', { 'favorited': isFavorited }]" @click="toggleFavorite">
              ⭐ {{ isFavorited ? '已收藏' : '收藏' }}
            </button>
            <button class="action-btn share-btn" @click="shareVideo">
              📤 分享
            </button>
          </div>

          <div class="video-description">
            <p :class="{ 'expanded': descriptionExpanded }">{{ currentEpisode.description }}</p>
            <button v-if="currentEpisode.description && currentEpisode.description.length > 100" class="expand-btn"
              @click="descriptionExpanded = !descriptionExpanded">
              {{ descriptionExpanded ? '收起' : '展开' }}
            </button>
          </div>
        </div>

        <!-- 评论区 -->
        <div class="comments-section">
          <div class="comments-header">
            <h2 class="section-title">评论 ({{ comments.length }})</h2>
            <div class="comment-sort">
              <button :class="['sort-btn', { 'active': commentSort === 'hot' }]" @click="commentSort = 'hot'">
                热门
              </button>
              <button :class="['sort-btn', { 'active': commentSort === 'time' }]" @click="commentSort = 'time'">
                按时间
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
      </div>

      <!-- 侧边栏 -->
      <!--       <div class="sidebar">
        
        <div class="sidebar-section">
          <h3>推荐</h3>
          <p>相关推荐内容</p>
        </div>
      </div> -->
    </div>
  </div>
</template>

<script>
import NavView from '@/components/common/NavView.vue';

export default {
  components: {
    NavView
  },
  name: 'AnimePlayView',
  data() {
    return {
      animeData: {},
      currentEpisode: {},
      comments: [],

      // 播放器状态
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      playProgress: 0,
      bufferProgress: 0,
      volume: 100,
      isMuted: false,
      showControls: true,

      // 弹幕系统
      showDanmaku: true,
      newDanmaku: '',
      danmakuType: 'scroll',
      danmakuColor: '#ffffff',
      activeDanmaku: [],
      danmakuList: [],

      // 交互状态
      isLiked: false,
      isFavorited: false,
      descriptionExpanded: false,
      activeTab: 'episodes',
      commentSort: 'hot',
      newComment: '',
      onlineCount: 1234,

      // 控制器隐藏定时器
      controlsTimer: null,

      tabs: [
        { key: 'episodes', label: '选集' },
        { key: 'comments', label: '评论' }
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
    this.loadVideoData();
    this.loadDanmaku();
    this.loadComments();
  },
  mounted() {
    this.setupKeyboardShortcuts();
    this.setupControlsAutoHide();
  },
  beforeDestroy() {
    if (this.controlsTimer) {
      clearTimeout(this.controlsTimer);
    }
  },
  methods: {
    loadVideoData() {
      const animeId = this.$route.params.animeId;
      const episodeNumber = this.$route.params.episode;

      // 使用与其他组件一致的数据格式
      this.animeData = this.getMockAnimeData(animeId);
      this.currentEpisode = this.animeData.episodes.find(ep => ep.number == episodeNumber) || this.animeData.episodes[0];
    },

    getMockAnimeData(id) {
      const styles = ['原创', '漫画改', '小说改', '热血', '穿越', '奇幻', '战斗', '搞笑', '日常', '科幻'];

      return {
        id: id,
        title: `精彩动画作品 ${id}`,
        cover: `https://picsum.photos/seed/anime-${id}/400/600`,
        desc: `这是关于精彩动画作品 ${id} 的详细介绍，讲述了一个充满冒险和友情的精彩故事。`,
        year: 2015 + (parseInt(id) % 10),
        rating: (7 + Math.random() * 3).toFixed(1),
        status: parseInt(id) % 3 === 0 ? 'completed' : 'ongoing',
        tags: styles.slice(0, 3),
        popularity: Math.floor(Math.random() * 50000),
        updateDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        badge: parseInt(id) % 3 === 0 ? '完结' : `第${parseInt(id) % 50 + 1}话`,

        episodes: Array.from({ length: 12 }, (_, i) => ({
          id: i + 1,
          number: i + 1,
          title: `第${i + 1}话标题`,
          thumbnail: `https://picsum.photos/seed/ep-${id}-${i}/320/180`,
          duration: '24:30',
          playCount: Math.floor(Math.random() * 100000),
          danmakuCount: Math.floor(Math.random() * 5000),
          likes: Math.floor(Math.random() * 1000),
          updateTime: new Date(Date.now() - (12 - i) * 7 * 24 * 60 * 60 * 1000),
          watched: i < 5,
          videoUrl: `https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4`,
          description: `这是第${i + 1}话的详细介绍，讲述了主人公在这一集中的精彩冒险经历...`
        }))
      };
    },

    loadDanmaku() {
      // 模拟弹幕数据
      this.danmakuList = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        text: `弹幕内容${i + 1}`,
        time: Math.random() * 1440, // 24分钟内随机时间
        type: ['scroll', 'top', 'bottom'][Math.floor(Math.random() * 3)],
        color: '#ffffff',
        user: `用户${i + 1}`
      }));
    },

    loadComments() {
      this.comments = Array.from({ length: 30 }, (_, i) => ({
        id: i + 1,
        user: {
          name: `用户${i + 1}`,
          avatar: `https://picsum.photos/seed/user-${i}/50/50`
        },
        content: `这是第${i + 1}条评论内容，非常精彩的一集！`,
        likes: Math.floor(Math.random() * 500),
        createTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      }));
    },

    // 播放器控制
    togglePlay() {
      const video = this.$refs.videoPlayer;
      if (this.isPlaying) {
        video.pause();
      } else {
        video.play();
      }
      this.isPlaying = !this.isPlaying;
    },

    onVideoLoaded() {
      const video = this.$refs.videoPlayer;
      this.duration = video.duration;
    },

    onTimeUpdate() {
      const video = this.$refs.videoPlayer;
      this.currentTime = video.currentTime;
      this.playProgress = (this.currentTime / this.duration) * 100;

      // 显示当前时间的弹幕
      this.showDanmakuAtTime(this.currentTime);
    },

    onVideoEnded() {
      this.isPlaying = false;
      // 自动播放下一集
      this.playNextEpisode();
    },

    seekTo(event) {
      const progressBar = event.currentTarget;
      const rect = progressBar.getBoundingClientRect();
      const percent = (event.clientX - rect.left) / rect.width;
      const video = this.$refs.videoPlayer;
      video.currentTime = percent * this.duration;
    },

    setVolume() {
      const video = this.$refs.videoPlayer;
      video.volume = this.volume / 100;
    },

    toggleMute() {
      const video = this.$refs.videoPlayer;
      this.isMuted = !this.isMuted;
      video.muted = this.isMuted;
    },

    toggleDanmaku() {
      this.showDanmaku = !this.showDanmaku;
      if (!this.showDanmaku) {
        this.activeDanmaku = [];
      }
    },

    toggleFullscreen() {
      const player = this.$refs.videoPlayer;
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        player.requestFullscreen();
      }
    },

    // 弹幕系统
    sendDanmaku() {
      if (this.newDanmaku.trim()) {
        const danmaku = {
          id: Date.now(),
          text: this.newDanmaku,
          time: this.currentTime,
          type: this.danmakuType,
          color: this.danmakuColor,
          user: '当前用户'
        };

        this.danmakuList.push(danmaku);
        this.newDanmaku = '';

        // 立即显示弹幕
        this.displayDanmaku(danmaku);
      }
    },

    showDanmakuAtTime(currentTime) {
      if (!this.showDanmaku) return;

      const tolerance = 0.1;
      const newDanmaku = this.danmakuList.filter(d =>
        Math.abs(d.time - currentTime) < tolerance &&
        !this.activeDanmaku.find(ad => ad.id === d.id)
      );

      newDanmaku.forEach(danmaku => {
        this.displayDanmaku(danmaku);
      });
    },

    displayDanmaku(danmaku) {
      const container = this.$refs.danmakuContainer;
      if (!container) return;

      const displayDanmaku = {
        ...danmaku,
        style: this.calculateDanmakuStyle(danmaku)
      };

      this.activeDanmaku.push(displayDanmaku);

      // 5秒后移除弹幕
      setTimeout(() => {
        const index = this.activeDanmaku.findIndex(d => d.id === danmaku.id);
        if (index > -1) {
          this.activeDanmaku.splice(index, 1);
        }
      }, 5000);
    },

    calculateDanmakuStyle(danmaku) {
      const container = this.$refs.danmakuContainer;
      if (!container) return {};

      const containerHeight = container.clientHeight;

      let style = {
        color: danmaku.color,
        fontSize: '16px',
        position: 'absolute',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        zIndex: 1000
      };

      switch (danmaku.type) {
        case 'scroll':
          style.right = '-100%';
          style.top = Math.random() * (containerHeight - 30) + 'px';
          style.animation = `danmaku-scroll 5s linear`;
          break;
        case 'top':
          style.top = '10px';
          style.left = '50%';
          style.transform = 'translateX(-50%)';
          break;
        case 'bottom':
          style.bottom = '10px';
          style.left = '50%';
          style.transform = 'translateX(-50%)';
          break;
      }

      return style;
    },

    // 交互功能
    toggleLike() {
      this.isLiked = !this.isLiked;
      if (this.isLiked) {
        this.currentEpisode.likes++;
      } else {
        this.currentEpisode.likes--;
      }
    },

    toggleFavorite() {
      this.isFavorited = !this.isFavorited;
    },

    shareVideo() {
      console.log('分享视频');
    },

    switchEpisode(episode) {
      this.currentEpisode = episode;
      const video = this.$refs.videoPlayer;
      video.src = episode.videoUrl;
      video.load();

      // 更新URL
      this.$router.replace(`/play/${this.animeData.id}/${episode.number}`);
    },

    playNextEpisode() {
      const currentIndex = this.animeData.episodes.findIndex(ep => ep.id === this.currentEpisode.id);
      if (currentIndex < this.animeData.episodes.length - 1) {
        this.switchEpisode(this.animeData.episodes[currentIndex + 1]);
      }
    },

    // 评论功能
    submitComment() {
      if (this.newComment.trim()) {
        const comment = {
          id: Date.now(),
          user: {
            name: '当前用户',
            avatar: 'https://picsum.photos/seed/current-user/50/50'
          },
          content: this.newComment,
          likes: 0,
          createTime: new Date()
        };

        this.comments.unshift(comment);
        this.newComment = '';
      }
    },

    likeComment(comment) {
      comment.likes++;
    },

    replyComment(comment) {
      console.log('回复评论:', comment.id);
    },

    // 键盘快捷键
    setupKeyboardShortcuts() {
      document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        switch (e.code) {
          case 'Space':
            e.preventDefault();
            this.togglePlay();
            break;
          case 'ArrowLeft':
            e.preventDefault();
            this.$refs.videoPlayer.currentTime -= 5;
            break;
          case 'ArrowRight':
            e.preventDefault();
            this.$refs.videoPlayer.currentTime += 5;
            break;
          case 'KeyF':
            e.preventDefault();
            this.toggleFullscreen();
            break;
        }
      });
    },

    // 控制栏自动隐藏
    setupControlsAutoHide() {
      const playerWrapper = document.querySelector('.player-wrapper');

      playerWrapper.addEventListener('mousemove', () => {
        this.showControls = true;
        this.resetControlsTimer();
      });

      playerWrapper.addEventListener('mouseleave', () => {
        if (this.isPlaying) {
          this.showControls = false;
        }
      });
    },

    resetControlsTimer() {
      if (this.controlsTimer) {
        clearTimeout(this.controlsTimer);
      }

      if (this.isPlaying) {
        this.controlsTimer = setTimeout(() => {
          this.showControls = false;
        }, 3000);
      }
    },

    // 工具函数
    formatTime(seconds) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60);
      return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    },

    formatNumber(num) {
      if (num >= 100000000) return (num / 100000000).toFixed(1) + '亿';
      if (num >= 10000) return (num / 10000).toFixed(1) + '万';
      return num.toString();
    },

    formatDate(date) {
      return new Date(date).toLocaleDateString('zh-CN');
    }
  }
}
</script>

<style scoped>
.anime-play-view {
  min-height: 100vh;
  background: #f5f7fa;
}

.main-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 80px 20px 40px;
  display: flex;
  gap: 20px;
}

.content-wrapper {
  flex: 1;
  min-width: 0;
}

.video-and-episodes {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.video-section {
  flex: 1;
  min-width: 0;
}

/* 视频播放器区域 */
.player-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  background: #000;
  border-radius: 8px 8px 0 0;
  overflow: hidden;
}

.player-wrapper video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.player-controls {
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 60%, rgba(0, 0, 0, 0.8));
  transition: opacity 0.3s ease;
}

.player-controls.hidden {
  opacity: 0;
  pointer-events: none;
}

.danmaku-container {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.danmaku-item {
  position: absolute;
  color: white;
  font-size: 16px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
  user-select: none;
}

.danmaku-item.scroll {
  animation: danmaku-scroll 5s linear;
}

@keyframes danmaku-scroll {
  from {
    right: -100%;
  }

  to {
    right: 100%;
  }
}

.play-pause-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.play-icon {
  font-size: 4rem;
  color: white;
  opacity: 0.8;
}

.control-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: rgba(0, 0, 0, 0.8);
}

.control-btn {
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.progress-container {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  cursor: pointer;
  position: relative;
}

.progress-buffer {
  height: 100%;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 3px;
  transition: width 0.1s ease;
}

.progress-played {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  background: #3a8bff;
  border-radius: 3px;
  transition: width 0.1s ease;
}

.progress-thumb {
  position: absolute;
  top: 50%;
  width: 12px;
  height: 12px;
  background: #3a8bff;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: left 0.1s ease;
}

.time-display {
  color: white;
  font-size: 14px;
  min-width: 100px;
}

.volume-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.volume-slider input {
  width: 80px;
}

.danmaku-input {
  display: flex;
  align-items: center;

}

.danmaku-input input[type="text"] {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  color: rgb(0, 0, 0);
  width:600px ;
}

.danmaku-input input[type="text"]::placeholder {
  color: #9ca3af;
}

.danmaku-options {
  display: flex;
  align-items: center;
  gap: 8px;
}

.danmaku-type{
  border:none ;
  cursor: pointer;
}

.danmaku-color {
  /* 让输入框变为圆形 */
  border: 1px solid black;
  border-radius: 50%;
  padding: 0;
  background: transparent;
  width: 1.3rem;
  height: 1.3rem;
  cursor: pointer;
}

.danmaku-color::-webkit-color-swatch {
  border: none;
  border-radius: 50%;
}

.danmaku-color::-webkit-color-swatch-wrapper {
  padding: 0;
  border: none;
  border-radius: 50%;
}
/*   outline: none;
  width: 15px;
  height: auto;
  border:#000000 1.5px solid;
  border-radius: 50%;
  background: white;
  cursor: pointer;
} */

.danmaku-options button {
  padding: 8px 16px;
  background: #3a8bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

/* 在线观看人数 */
.online-viewers {
  align-content: center;
  
}

.viewer-count {
  font-size: 0.8rem;
  color: #6b7280;
}

/* 选集列表 */
.episodes-section {
  width: 300px;
  flex-shrink: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 20px;
  max-height: 500px;
  overflow-y: auto;
}

.video-bottom{
  background: white;
  height: 60px;
  display: flex;
  justify-content:space-between;
}

.section-title {
  font-size: 1.3rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

.episodes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.episode-item {
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.episode-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.episode-item.current {
  border-color: #3a8bff;
  background: #f0f8ff;
}

.episode-item.watched {
  opacity: 0.7;
}

.episode-info-simple h4 {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.episode-stats {
  display: flex;
  gap: 12px;
  font-size: 0.9rem;
  color: #6b7280;
}

/* 视频信息区域 */
.video-info-section {
  background: white;
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 20px;
}

.video-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 12px;
}

.video-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.update-time {
  color: #6b7280;
}

.video-stats {
  display: flex;
  gap: 16px;
  color: #6b7280;
}

.video-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.action-btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #e5e7eb;
  background: white;
  color: #374151;
}

.action-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.like-btn.liked {
  background: #3a8bff;
  color: white;
  border-color: #3a8bff;
}

.favorite-btn.favorited {
  background: #ef4444;
  color: white;
  border-color: #ef4444;
}

.video-description p {
  color: #4b5563;
  line-height: 1.6;
  max-height: 3.2em;
  overflow: hidden;
}

.video-description p.expanded {
  max-height: none;
}

.expand-btn {
  color: #3a8bff;
  background: none;
  border: none;
  cursor: pointer;
  margin-top: 8px;
}

/* 评论区 */
.comments-section {
  background: white;
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.comments-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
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

/* 侧边栏 */
.sidebar {
  width: 300px;
  flex-shrink: 0;
}

.sidebar-section {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
}

.sidebar-section h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 16px;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .video-and-episodes {
    flex-direction: column;
  }

  .episodes-section {
    width: 100%;
    max-height: none;
  }
}

@media (max-width: 768px) {
  .main-container {
    padding: 70px 10px 20px;
  }

  .control-bar {
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 16px;
  }

  .progress-container {
    order: -1;
    width: 100%;
  }

  .volume-container .volume-slider {
    display: none;
  }

  .video-title {
    font-size: 1.3rem;
  }

  .video-meta {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>