<template>
    <div class="user-container">
        <el-form :inline="true" :model="searchForm" class="user-search-form">
            <el-form-item label="用户id">
                <el-input v-model="searchForm.userId" placeholder="例:10000000"></el-input>
            </el-form-item>
            <el-form-item label="用户名">
                <el-input v-model="searchForm.userName" placeholder="例:1365500365"></el-input>
            </el-form-item>
            <el-form-item label="昵称">
                <el-input v-model="searchForm.name" placeholder="例:哇哈哈"></el-input>
            </el-form-item>
            <el-form-item label="性别">
                <el-select v-model="searchForm.gender" placeholder="性别">
                    <el-option label="男" value="1"></el-option>
                    <el-option label="女" value="2"></el-option>
                </el-select>
            </el-form-item>
            <!-- 日期选择器 -->
            <el-date-picker v-model="searchForm.registerTime" type="daterange" range-separator="至" start-placeholder="开始日期"
                end-placeholder="结束日期">
            </el-date-picker>
            <el-form-item>
                <el-button type="primary" @click="onSubmit" style="margin-left: 13px;">查询</el-button>
            </el-form-item>
        </el-form>
        <div class="table-container">
            <!--  {{ tableData }} -->
            <el-table :data="tableData" border>
                <el-table-column prop="name" label="姓名" width="180"></el-table-column>
                <el-table-column prop="image" label="头像" width="180">
                    <template v-slot="scope">
                        <img :src="scope.row.image || '/default-image.png'" style="width: 25px; height: 25px" />
                    </template>
                </el-table-column>
                <el-table-column prop="gender" label="性别" width="140">
                    <template v-slot="scope">
                        {{ genderMap[scope.row.gender] || '未知' }}
                    </template>
                </el-table-column>
                <el-table-column prop="level" label="等级" width="140"></el-table-column>
                <el-table-column prop="registerTime" label="注册日期" width="180"></el-table-column>
                <el-table-column prop="lastLoginTime" label="最后操作时间" width="230"></el-table-column>
                <el-table-column prop="lastLoginIp" label="最后登录ip" width="230"></el-table-column>
                <el-table-column label="操作">
                    <template v-slot="scope">
                        <el-button type="primary" size="mini">编辑</el-button>
                        <el-button type="danger" @click="onDel(scope.row.id)" size="mini">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>
        <br />
        <!-- 分页 -->
        <el-pagination background @size-change="handleSizeChange" @current-change="handleCurrentChange"
            :current-page="currentPage" :page-sizes="[20, 50, 100, 200]" :page-size="pageSize"
            layout="total, sizes, prev, pager, next, jumper" :total="total">
        </el-pagination>

    </div>
</template>

<script>
import { adminRequest } from "@/utils/request";

const GENDER_MAP = {
    '1': '男',
    '2': '女'
};

export default {
    components: {

    },
    name: "UserController",
    data() {
        return {
            // 表格数据
            tableData: [{
                id: 1,
                name: "张三",
                image: "https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif",
                gender: 1,
                level: "工程师",
                registerTime: "2021-01-01",
                lastLoginTime: "2021-01-01 10:00:00",
                lastLoginIp: "127.0.0.1",
                state: 1,
            }, {
            }],
            // 查询条件
            searchForm: {
                userId: "",
                userName: "",
                name: "",
                gender: "",
                registerTime: [],
            },
            //分页相关数据
            currentPage: 1,
            pageSize: 20,
            total: 0,
        };
    },
    computed: {
        genderMap() {
            return GENDER_MAP;
        }
    },
    methods: {
        async onDel(id) {
            try {
                await adminRequest.delete(`/users/delete/${id}`);
                this.$message.success('删除成功');
                this.fetchTableData(); // 刷新数据
            } catch (error) {
                console.error('删除失败:', error);
                this.$message.error('删除失败，请稍后重试');
            }
        },
        async onSubmit() {
            try {
                this.currentPage = 1; // 重置页码
                this.fetchTableData(); // 刷新数据
            } catch (error) {
                console.error('查询失败:', error);
            }
        },
        handleSizeChange(val) {
            this.pageSize = val;
            this.fetchTableData();
        },
        handleCurrentChange(val) {
            this.currentPage = val;
            this.fetchTableData();
        },
        async fetchTableData() {
            try {
                // 添加分页参数和查询参数
                const params = {
                    page: this.currentPage,
                    size: this.pageSize,
                    userId: this.searchForm.userId,
                    userName: this.searchForm.userName,
                    name: this.searchForm.name,
                    gender: this.searchForm.gender,
                    StartDate: this.searchForm.registerTime[0],
                    EndDate: this.searchForm.registerTime[1],
                };
                Object.keys(params).forEach(key => {
                    if (params[key] === '' || params[key] === null || params[key] === undefined) {
                        delete params[key];
                    }
                });
                //模拟请求数据
                //const response = await axios.get("https://apifoxmock.com/m1/5850093-5535974-default/user/getById", { params }); 
                console.log('请求参数:', params);
                const response = await adminRequest.get("/getUsers", { params });
                console.log('完整响应:', response);
                console.log('响应数据:', response.data.data);

                // 多种可能的数据结构处理
                if (response.data && response.data.data && Array.isArray(response.data.data.list)) {
                    this.tableData = response.data.data.list;
                    this.total = response.data.data.total;
                }
                else if (response.data && Array.isArray(response.data.data)) {
                    this.tableData = response.data.data;
                } else if (Array.isArray(response.data)) {
                    this.tableData = response.data;
                } else if (response.data && Array.isArray(response.data.records)) {
                    this.tableData = response.data.records;
                } else {
                    console.warn('响应数据结构异常:', response.data);
                    this.tableData = []; // 确保tableData是数组
                }

                console.log('处理后的tableData:', this.tableData);
            } catch (error) {
                console.error('获取数据失败:', error);
                this.tableData = []; // 发生错误时确保tableData是空数组
            }
        }
    },
    mounted() {

        this.fetchTableData();
        /*         axios
                .get("https://apifoxmock.com/m1/5850093-5535974-default/user/getById")
                .then((response) => {
                  console.log(response.data);
                  this.tableData = response.data.data;
                }); */
    }

};
</script>

<style>
.user-search-form {
    border: 2px solid #832ae347;
    border-radius: 10px;
    background: white;
    margin: 10px;
    padding: 10px;
}

.user-search-form .el-form-item {
    margin-right: 50px !important;
}

.table-container {
    margin-top: 10px;
    height: 400px;
    overflow: auto;
}

/* .user-container {
    
} */
</style>