<template>
    <div class="login-view">
        <button type="button" class="login-button" @click="dialogVisible = true"><img src="../../assets/user.png"
                alt="user" height="30"></button>
        <div v-if="dialogVisible" class="modal-overlay" @click="handleClose">
            <div class="modal-container" @click.stop>
                <div class="modal-header">
                    <h3>账号登录</h3>
                    <button class="close-button" @click="handleClose">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="login-logo">
                        <form class="login-form">
                            <div class="form-item">
                                <label for="userName">账号：</label>
                                <input id="userName" type="text" v-model="form.userName" autocomplete="on">
                            </div>
                            <div class="form-item">
                                <label for="password">密码：</label>
                                <input id="password" type="password" v-model="form.password" autocomplete="on">
                            </div>
                        </form>
                        <div class="login-error" v-if="loginError">{{loginError}}</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="register-button" @click="register(form.userName, form.password)">注 册</button>
                    <button class="login-button-primary" @click="login(form.userName, form.password)">登 录</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import axios from 'axios';
export default {
    name: 'LoginView',
    data() {
        return {
            dialogVisible: false,
            form: {
                userName: '',
                password: ''
            },
            loginError: null,

        };
    },
    methods: {
        handleClose() {
            this.dialogVisible = false;
        },
        register(userName, password) {
            console.log('register');
            axios.post('http://localhost:7071/register', {
                userName,
                password
            }).then(res => {
                console.log(res);
                if (res.data.success || res.data.code === 1) {
                    this.loginError = null;
                    alert('注册成功，请登录');
                } else {
                    this.loginError = res.data.msg || '注册失败，请稍后重试';
                }
            }).catch(err => {
                console.error('注册请求失败:', err);
                this.loginError = '网络错误，请稍后重试';
            });
        },

        login(userName, password) {
            console.log('login');
            axios.post('http://localhost:7071/login',
                {
                    userName,
                    password
                }
            ).then(res => {
                console.log(res);
                if (res.data.success) {
                    this.dialogVisible = false;
                    localStorage.setItem('token', res.data.token);
                } else {
                    this.loginError = res.data.msg || '登录失败，请检查账号密码';
                }

            }
            ).catch(err => {
                console.error('登录请求失败:', err);
                this.loginError = '网络错误，请稍后重试';
            });
        }

    },

};
</script>
<style>
.login-button {
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
}

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2000;
}

.modal-container {
    background: #fff;
    border-radius: 4px;
    width: 30%;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.modal-header {
    padding: 20px 20px 10px;
    border-bottom: 1px solid #e8eaec;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-header h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 500;
}

.close-button {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    padding: 0;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-body {
    padding: 20px;
}

.login-logo {
    text-align: center;
}

.login-form {
    width: 100%;
}

.form-item {
    display: flex;
    margin-bottom: 20px;
    align-items: center;
}

.form-item label {
    width: 80px;
    text-align: left;
    margin-right: 10px;
}

.form-item input {
    flex: 1;
    padding: 8px 10px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    font-size: 14px;
}

.modal-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 20px 20px;
}

.register-button,
.login-button-primary {
    padding: 9px 15px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
}

.register-button {
    background: #fff;
    border: 1px solid #dcdfe6;
    color: #606266;
}

.login-button-primary {
    background: #409eff;
    border: 1px solid #409eff;
    color: #fff;
}
</style>