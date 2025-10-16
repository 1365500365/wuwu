<template>
  <div class="video-play-view">
    <nav-view backgroundColor='white'></nav-view>

    <!-- 视频播放器区域 -->
    <div class="video-container">
      <div class="video-player">
        <div class="player-wrapper">
          <video v-show="!videoLoadError" ref="videoPlayer" :src="videoData.accessUrl" @loadedmetadata="onVideoLoaded"
            @timeupdate="onTimeUpdate" @ended="onVideoEnded" @click="togglePlay" @error="onVideoError"
            crossorigin="anonymous">
          </video>

          <!-- 视频加载错误提示 -->
          <div v-if="videoLoadError" class="video-error-overlay">
            <div class="error-content">
              <div class="error-icon">⚠️</div>
              <h3>视频加载失败</h3>
              <p>{{ errorMessage || '无法加载视频资源，请检查网络连接或稍后重试' }}</p>
              <button class="retry-btn" @click="retryLoadVideo">重新加载</button>
            </div>
          </div>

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

        <!-- 弹幕输入 -->
        <div class="danmaku-input">
          <input v-model="newDanmaku" type="text" placeholder="发个弹幕见证当下" @keyup.enter="sendDanmaku" maxlength="100" />
          <div class="danmaku-options">
            <select v-model="danmakuType">
              <option value="scroll">滚动</option>
              <option value="top">顶部</option>
              <option value="bottom">底部</option>
            </select>
            <input type="color" v-model="danmakuColor" />
            <button @click="sendDanmaku">发送</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 视频信息区域 -->
    <div class="video-info-container">
      <div class="video-main-content">
        <div class="video-info">
          <h1 class="video-title">
            {{ videoData.fileName }}
          </h1>

          <div class="video-meta">
            <span class="update-time">{{ formatDate(videoData.createTime) }}</span>
            <span class="video-stats">
              <span>{{ formatFileSize(videoData.fileSize) }}</span>
              <span>{{ videoData.resolution || '未知分辨率' }}</span>
              <span>{{ formatDuration(videoData.duration) || '未知时长' }}</span>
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
            <p>这是一个精彩的视频内容，展示了丰富的视觉效果和优质的音频体验。</p>
          </div>
        </div>

        <!-- 选项卡内容 -->
        <div class="content-tabs">
          <div class="tab-nav">
            <button v-for="tab in tabs" :key="tab.key" :class="['tab-btn', { 'active': activeTab === tab.key }]"
              @click="activeTab = tab.key">
              {{ tab.label }}
            </button>
          </div>

          <div class="tab-content">
            <!-- 相关视频 -->
            <div v-if="activeTab === 'related'" class="related-videos">
              <div v-for="video in relatedVideos" :key="video.videoId"
                :class="['video-item', { 'current': video.videoId === videoData.videoId }]" @click="switchVideo(video)">
                <div class="video-thumb">
                  <img :src="getVideoThumbnail(video)" :alt="video.fileName" />
                  <div class="video-duration">{{ formatDuration(video.duration) }}</div>
                </div>
                <div class="video-info">
                  <h4>{{ video.fileName }}</h4>
                  <div class="video-stats">
                    <span>{{ formatFileSize(video.fileSize) }}</span>
                    <span>{{ formatDate(video.createTime) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 评论区 */-->
            <div v-if="activeTab === 'comments'" class="comments-section">
              <div class="comments-header">
                <h3>评论 ({{ comments.length }})</h3>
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
        </div>
      </div>

      <!-- 侧边栏 -->
      <div class="video-sidebar">
        <div class="sidebar-section">
          <h3>视频信息</h3>
          <div class="video-details">
            <p><strong>视频ID:</strong> {{ videoData.videoId }}</p>
            <p><strong>文件大小:</strong> {{ formatFileSize(videoData.fileSize) }}</p>
            <p><strong>分辨率:</strong> {{ videoData.resolution || '未知' }}</p>
            <p><strong>时长:</strong> {{ formatDuration(videoData.duration) || '未知' }}</p>
            <p><strong>上传时间:</strong> {{ formatDate(videoData.createTime) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import NavView from '@/components/common/NavView.vue';
import axios from 'axios';

export default {
  components: {
    NavView
  },
  name: 'VideoPlayView',
  data() {
    return {
      videoData: {},
      relatedVideos: [],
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
      activeTab: 'related',
      commentSort: 'hot',
      newComment: '',

      // 控制器隐藏定时器
      controlsTimer: null,

      // 视频加载错误处理
      videoLoadError: false,
      errorMessage: '',

      tabs: [
        { key: 'related', label: '相关视频' },
        { key: 'comments', label: '评论' }
      ],

      // API基础地址
      apiBaseUrl: 'http://localhost:7070'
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
    this.loadRelatedVideos();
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
    // 加载视频数据
    async loadVideoData() {
      const videoId = this.$route.params.videoId;

      try {
        const response = await axios.get(`${this.apiBaseUrl}/api/video/${videoId}`);

        if (response.data && response.data.code === 200) {
          this.videoData = response.data.data;
          // 重置错误状态
          this.videoLoadError = false;
          this.errorMessage = '';
          console.log('视频数据加载成功:', this.videoData);
        } else {
          this.videoLoadError = true;
          this.errorMessage = response.data?.message || '视频不存在';
          console.error('视频加载失败:', this.errorMessage);
        }
      } catch (error) {
        console.error('加载视频数据失败:', error);
        this.videoLoadError = true;
        this.errorMessage = '加载视频失败，请检查网络连接';
      }
    },

    // 重新加载视频
    async retryLoadVideo() {
      this.videoLoadError = false;
      this.errorMessage = '';
      await this.loadVideoData();
    },

    // 加载相关视频
    async loadRelatedVideos() {
      try {
        const response = await axios.get(`${this.apiBaseUrl}/api/video/list`, {
          params: { page: 1, size: 10 }
        });

        if (response.data && response.data.code === 200) {
          this.relatedVideos = response.data.data.list || [];
        }
      } catch (error) {
        console.error('加载相关视频失败:', error);
      }
    },

    loadDanmaku() {
      // 模拟弹幕数据
      this.danmakuList = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        text: `弹幕内容${i + 1}`,
        time: Math.random() * (this.duration || 1440), // 视频时长内随机时间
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
        content: `这是第${i + 1}条评论内容，视频质量很不错！`,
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
      console.log('视频加载完成，时长:', this.duration);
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
      // 可以自动播放下一个相关视频
      this.playNextVideo();
    },

    onVideoError(event) {
      console.error('视频播放错误:', event);
      this.videoLoadError = true;
      this.errorMessage = '视频播放失败，请检查网络连接或视频文件';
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
      this.$message.success(this.isLiked ? '已点赞' : '取消点赞');
    },

    toggleFavorite() {
      this.isFavorited = !this.isFavorited;
      this.$message.success(this.isFavorited ? '已收藏' : '取消收藏');
    },

    shareVideo() {
      // 复制当前页面URL到剪贴板
      const url = window.location.href;
      navigator.clipboard.writeText(url).then(() => {
        this.$message.success('视频链接已复制到剪贴板');
      }).catch(() => {
        this.$message.error('复制失败，请手动复制链接');
      });
    },

    switchVideo(video) {
      this.$router.push(`/video/${video.videoId}`);
    },

    playNextVideo() {
      if (this.relatedVideos.length > 0) {
        const nextVideo = this.relatedVideos[0];
        this.switchVideo(nextVideo);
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
        this.$message.success('评论发表成功');
      }
    },

    likeComment(comment) {
      comment.likes++;
      this.$message.success('点赞成功');
    },

    replyComment(comment) {
      this.$message.info('回复功能开发中...');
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

      if (playerWrapper) {
        playerWrapper.addEventListener('mousemove', () => {
          this.showControls = true;
          this.resetControlsTimer();
        });

        playerWrapper.addEventListener('mouseleave', () => {
          if (this.isPlaying) {
            this.showControls = false;
          }
        });
      }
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
      if (!seconds) return '00:00';
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = Math.floor(seconds % 60);
      return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    },

    formatFileSize(bytes) {
      if (!bytes) return '0 B';
      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    formatDuration(seconds) {
      if (!seconds) return '';

      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = Math.floor(seconds % 60);

      if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      } else {
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
      }
    },

    formatDate(date) {
      if (!date) return '';
      return new Date(date).toLocaleString('zh-CN');
    },

    getVideoThumbnail(video) {
      // 如果有缩略图URL则使用，否则使用占位图
      return video.thumbnailUrl || `https://picsum.photos/seed/video-${video.videoId}/320/180`;
    }
  }
}
</script>
<style scoped>
.video-play-view {
  min-height: 100vh;
  background: #000;
}

/* 视频播放器区域 */
.video-container {
  background: #000;
  padding-top: 60px;
}

.video-player {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.player-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  background: #000;
  border-radius: 8px;
  overflow: hidden;
}

.player-wrapper video {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.video-error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  text-align: center;
  z-index: 10;
}

.error-content {
  max-width: 80%;
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.error-content h3 {
  font-size: 1.5rem;
  margin-bottom: 10px;
}

.error-content p {
  margin-bottom: 20px;
  color: #ccc;
}

.retry-btn {
  padding: 10px 20px;
  background: #3a8bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.retry-btn:hover {
  background: #2a7af0;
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
  gap: 12px;
  margin-top: 16px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
}

.danmaku-input input[type="text"] {
  flex: 1;
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.danmaku-input input[type="text"]::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.danmaku-options {
  display: flex;
  align-items: center;
  gap: 8px;
}

.danmaku-options select,
.danmaku-options input[type="color"] {
  padding: 4px;
  border: none;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.danmaku-options button {
  padding: 8px 16px;
  background: #3a8bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

/* 视频信息区域 */
.video-info-container {
  background: #f5f7fa;
  padding: 24px 0;
}

.video-main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  gap: 40px;
}

.video-info {
  flex: 1;
}

.video-title {
  font-size: 1.8rem;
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
}

/* 选项卡内容 */
.content-tabs {
  margin-top: 32px;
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

.tab-content {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 相关视频 */
.related-videos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.video-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.video-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.video-item.current {
  border-color: #3a8bff;
  background: #f0f8ff;
}

.video-thumb {
  position: relative;
  width: 120px;
  height: 68px;
  flex-shrink: 0;
}

.video-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.video-duration {
  position: absolute;
  bottom: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 2px 6px;
  border-radius: 2px;
  font-size: 0.8rem;
}

.video-item .video-info h4 {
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

.video-item .video-stats {
  display: flex;
  gap: 12px;
  font-size: 0.9rem;
  color: #6b7280;
}

/* 评论区 */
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
  /* space-y: 20px; */
  margin-top: 20px;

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
.video-sidebar {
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

.video-details p {
  margin: 8px 0;
  color: #606266;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .video-main-content {
    flex-direction: column;
    gap: 20px;
  }

  .video-sidebar {
    width: 100%;
  }

  .related-videos {
    grid-template-columns: 1fr;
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
}
</style>