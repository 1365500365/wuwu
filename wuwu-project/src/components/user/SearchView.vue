<template>
    <div class="search-view">

        <nav-view backgroundColor='white'></nav-view>
        <div class="search-result-title">
            <div v-if="searchResult.length > 0" class="search-title">
                <h2>找到 "{{ searchKeyword }}"如下结果</h2>
            </div>
            <div class="search-result">
                <div v-for="item in searchResult" :key="item.id" class="search-item">

                </div>
                <div v-if="searchResult.length === 0" class="search-failed">
                    <h2>没有找到 "{{ searchKeyword }}"相关结果</h2>
                </div>
            </div>
        </div>
        <hr>
        <div class="search-result-container">

        </div>
    </div>
</template>

<script>
import NavView from '../common/NavView.vue';
import axios from 'axios';
export default {
    components: {
        NavView
    },
    name: 'SearchView',
    data() {
        return {
            searchKeyword: null,
            searchResult: []
        }
    },
    props: {

    },
    created() {
        this.searchKeyword = this.$route.query.q;
        console.log(this.searchKeyword);
    },

    mounted() {
        this.search();
    },
    // 监听路由变化
    watch: {
        '$route'(to) {
            // 当路由发生变化时，更新搜索关键词并重新搜索
            this.searchKeyword = to.query.q;
            this.search();
        }
    },
    methods: {

        handleSearch() {
            console.log('搜索:', this.$router);
        },
        search() {
            axios.get('/api/search', {
                params: {
                    q: this.searchKeyword
                }
            }).then(response => {
                console.log(response);
                this.searchResult = response.data;
            }).catch(error => {
                console.log(error);
            });
        }
    },
}
</script>

<style scoped>
.search-view {
    min-height: 200vh;
}



.search-result-title {
    margin-top: 8%;
}
/* .search-result-container {
    
} */
</style>
