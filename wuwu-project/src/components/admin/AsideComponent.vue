<template>
    <div>
            <el-container>
                <el-aside width="210px" style="border-right: 1px solid #eee"><el-menu :default-openeds="['1']">
                        <el-submenu index="1">
                            <template slot="title"><i class="el-icon-message">系统信息管理</i>
                            </template>
                            <el-menu-item index="1-1"><router-link to="/dept">公告管理</router-link></el-menu-item>
                            <el-menu-item index="1-2"><router-link to="/dept">视频管理</router-link></el-menu-item>
                            <el-menu-item index="1-3"><router-link
                                    :to="{ name: 'UserController' }">用户管理</router-link></el-menu-item>
                        </el-submenu>
                        <el-submenu index="2">
                            <template slot="title"><i class="el-icon-message">评论互动管理</i>
                            </template>
                            <el-menu-item index="2-1"><router-link to="/dept">评论管理</router-link></el-menu-item>
                            <el-menu-item index="2-2"><router-link to="/dept">弹幕管理</router-link></el-menu-item>
                            <el-menu-item index="2-3"><router-link to="/dept">留言管理</router-link></el-menu-item>
                        </el-submenu>
                    </el-menu>
                </el-aside>
            </el-container>
    </div>
</template>

<script>
export default {
    name: "AsideComponent"
};
</script>
