<template>
  <el-container>
    <el-header>
      <div class="login-header">后台管理系统登录页面</div>
    </el-header>
    <el-container class="login-body">
      <div class="login-container">
        <el-form :model="form" :rules="rules" ref="form" label-width="80px">
          <h2>登录</h2>
          <el-form-item label="用户名" prop="adminName">
            <el-input v-model="form.adminName"></el-input>
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input type="password" v-model="form.password"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleLogin">登录</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-container>
    

  </el-container>


</template>

<script>
import axios from 'axios';

export default {
  name: "adminLogin",
  data() {
    return {
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 15, message: '长度在 3 到 15 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码至少6位', trigger: 'blur' }
        ]
      },
      form: {
        username: '',
        password: ''
      }
    }
  },

  methods: {
    // 登录处理
    async handleLogin() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          try {
            const response = await axios.post('http://localhost:7070/login', {
              adminName: this.form.adminName,
              password: this.form.password
            });
            if (response.data.code === 200) {
              // 登录成功，保存token并跳转到首页
              localStorage.setItem('adminToken', response.data.data);
              console.log(localStorage.getItem('adminToken'));
              this.$message.success('登录成功');
              this.$router.push('/admin');
            } else {
              this.$message.error(response.data.msg || '登录失败，请检查账号密码');
            }
          } catch (error) {
            console.error('管理员登录失败:', error);
            this.$message.error('网络错误，请稍后重试');
          }
        }
      })
    }
  }
}
</script>

<style scoped>
 header {
  color: #000000;
  background-color: #f5f5f5;
}
.login-header{
  position: relative;
  align-content: center;
  text-align: center;
  font-size: 30px;
  font-weight: bold;
  height: 60px;
}

.login-container {
  width: 400px;
  margin: 100px auto;
  padding: 50px;
  padding-top: 20px;
  background-color: rgba(159, 159, 159, 0.4) ;
  border-radius: 10px;
  box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
}

.login-container h2 {
  text-align: center;
  margin-bottom: 20px;
}

.login-container .el-form-item {
  margin-bottom: 20px;
}

.login-container .el-form-item:last-child {
  margin-bottom: 0;
}

.login-container .el-input {
  width: 100%;
}

.login-container .el-button {
  width: 100%;
}

.login-container .el-form-item.is-error .el-input {
  border-color: #f56c6c;
}

.login-container .el-form-item.is-error .el-input:focus {
  border-color: #f56c6c;
  outline: 0;
}

.login-container .el-form-item.is-error .el-form-item__error {
  color: #f56c6c;
}
</style>