<template>
  <div>
    <button v-show="showBackTop" class="backtop" type="button" aria-label="回到顶部" @click="scrollToTop">
      ↑
    </button>
  </div>
</template>

<script>
export default {
  name: 'BackTop',
  data() {
    return {
      showBackTop: false
    }
  },
  methods: {
    scrollToTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    handleScroll() {
      this.showBackTop = window.scrollY > 300
    },
  },
  mounted() {
    window.addEventListener('scroll', this.handleScroll, { passive: true })
  },
  beforeDestroy() {
    window.removeEventListener('scroll', this.handleScroll)
  }
}
</script>

<style scoped>
.backtop {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 50;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #ffffff;
  color: #000000;
  border: none;
  box-shadow: 0 10px 24px rgba(1, 175, 249, 0.445);
  cursor: pointer;
  transition: opacity .2s ease;
}

.backtop:hover {
  opacity: .9;
}

</style>