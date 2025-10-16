<template>
    <div class="home">
        <NavView></NavView>
        <CoverCarousel></CoverCarousel>
        <new-anime-schedule cover-ratio="3:4"></new-anime-schedule>
        <VideoContainer></VideoContainer>
        <guess-you-like cover-ratio="3:4"></guess-you-like>
        <BackTop></BackTop>
    </div>
</template>


<script>
import NavView from '@/components/common/NavView.vue';
import CoverCarousel from '@/components/user/CoverCarousel.vue';
//import GuessYouLike from '@/components/user/GuessYouLike.vue';
import BackTop from '@/components/common/BackTop.vue';
import VideoContainer from '@/components/user/VideoContainer.vue';
import NewAnimeSchedule from '@/components/user/NewAnimeSchedule.vue';
import GuessYouLike from '@/components/common/GuessYouLike.vue';
export default {
    name: 'HomeView',
    components: {
        NavView,
        VideoContainer,
        CoverCarousel,
        GuessYouLike,
        BackTop,
        NewAnimeSchedule,
    },
    methods: {
    },
}
</script>


<style>
@import '@/style/global.css';

</style>