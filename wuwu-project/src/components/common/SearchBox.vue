<template>
    <div class="search-box" style="background-color:white ; opacity: 0.5; border-radius: 6px;">
        <keep-alive>
            <input type="text" placeholder="搜索" class="search-input" v-model="searchKeyword"
                @keydown.enter="navigateToSearch()">
        </keep-alive>
        <button type="submit" class="search-btn" @click="navigateToSearch()"
            style="background-color: transparent; border: none; cursor: pointer; display: flex;align-items: center;">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd"
                    d="M16.3451 15.2003C16.6377 15.4915 16.4752 15.772 16.1934 16.0632C16.15 16.1279 16.0958 16.1818 16.0525 16.2249C15.7707 16.473 15.4456 16.624 15.1854 16.3652L11.6848 12.8815C10.4709 13.8198 8.97529 14.3267 7.44714 14.3267C3.62134 14.3267 0.5 11.2314 0.5 7.41337C0.5 3.60616 3.6105 0.5 7.44714 0.5C11.2729 0.5 14.3943 3.59538 14.3943 7.41337C14.3943 8.98802 13.8524 10.5087 12.8661 11.7383L16.3451 15.2003ZM2.13647 7.4026C2.13647 10.3146 4.52083 12.6766 7.43624 12.6766C10.3517 12.6766 12.736 10.3146 12.736 7.4026C12.736 4.49058 10.3517 2.1286 7.43624 2.1286C4.50999 2.1286 2.13647 4.50136 2.13647 7.4026Z"
                    fill="currentColor"></path>
            </svg>
        </button>
    </div>
</template>

<script>

export default {
    data() {
        return {
            searchKeyword: null,
            windowsChange:'_blank',
        }
    },

    methods: {
        Initialize() {
            if (this.$route.query.q !== undefined) {
                this.searchKeyword = this.$route.query.q;
                console.log(this.searchKeyword);
            }
           
            console.log(this.searchKeyword);
        },
        navigateToSearch() {
            if(this.$route.query.q === undefined){

            
            if (this.searchKeyword !== null && this.searchKeyword.trim() !== '') {
                const url = this.$router.resolve({
                    path: '/search',
                    query: {
                    q: this.searchKeyword,
                    }
                });
                /* console.log(this.$router); */
                window.open(url.href, '_blank');
            }
            else { alert('请输入搜索内容！'); }
        }
        else {
            this.$router.push({
                path: '/search',
                query: {
                    q: this.searchKeyword,
                }
            });
        }
        }
    },
    created() {
        this.Initialize();
    }
}


</script>

<style>
.search-box {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 0px;
    margin-bottom: 0px;
    border: 1px solid #303133;
    border-radius: 6px;
}

.search-input {
    width: 300px;
    height: 36px;
    padding: 0 15px;
    border: 0px solid #dce6df;
    border-radius: 6px;
    font-size: 14px;
    color: #606266;
    background-color: transparent;
    outline: none;
}
</style>
