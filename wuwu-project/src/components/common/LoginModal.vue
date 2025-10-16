<template>
  <div class="modal-overlay" @click="handleClose">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <h3>{{ isRegisterMode ? '用户注册' : '账号登录' }}</h3>
        <button class="close-button" @click="handleClose">&times;</button>
      </div>
      
      <div class="modal-body">
        <form class="auth-form" @submit.prevent="handleSubmit">
          <div class="form-item">
            <div class="logo-container">
              <label for="userName">用户名 </label>
              <input 
                id="userName" 
                type="text" 
                v-model="form.userName" 
                @input="validateField('userName')"
                @blur="validateField('userName')"
                autocomplete="username"
                required
                :disabled="loading"
                :class="{ 'input-error': formErrors.userName }"
              >
            </div>
            <div v-if="formErrors.userName" class="error-message">{{ formErrors.userName }}</div>
          </div>
          
          <div class="form-item">

            <div class="password-input-container">
              <label for="password">密码</label>
              <input 
                id="password" 
                :type="showPassword ? 'text' : 'password'" 
                v-model="form.password" 
                @input="validateField('password')"
                @blur="validateField('password')"
                autocomplete="current-password"
                required
                :disabled="loading"
                :class="{ 'input-error': formErrors.password }"
              >
              <button type="button" class="toggle-password" @click="togglePasswordVisibility">
                {{ showPassword ? '隐藏' : '显示' }}
              </button>
            </div>
            <div v-if="formErrors.password" class="error-message">{{ formErrors.password }}</div>
          </div>
          
          <div v-if="isRegisterMode" class="form-item">
            <div class="password-input-container">
              <label for="confirmPassword">确认密码</label>
              <input 
                id="confirmPassword" 
                :type="showConfirmPassword ? 'text' : 'password'" 
                v-model="form.confirmPassword" 
                @input="validateField('confirmPassword')"
                @blur="validateField('confirmPassword')"
                autocomplete="new-password"
                required
                :disabled="loading"
                :class="{ 'input-error': formErrors.confirmPassword }"
              >
              <button type="button" class="toggle-password" @click="toggleConfirmPasswordVisibility">
                {{ showConfirmPassword ? '隐藏' : '显示' }}
              </button>
            </div>
            <div v-if="formErrors.confirmPassword" class="error-message">{{ formErrors.confirmPassword }}</div>
          </div>
          
          <div v-if="isRegisterMode" class="form-item">
            <div class="email-input-container"> 
              <label for="email">邮箱</label>
              <input 
                id="email" 
                type="email" 
                v-model="form.email" 
                @input="validateField('email')"
                @blur="validateField('email')"
                autocomplete="email"
                :disabled="loading"
                :class="{ 'input-error': formErrors.email }"
              >
              <button 
                type="button" 
                class="send-code-button" 
                @click="handleSendCode" 
                :disabled="!isQQEmail || loading"
              >
                发送验证码
              </button>
            </div>
            <div v-if="formErrors.email" class="error-message">{{ formErrors.email }}</div>

          </div>
          
          <div v-if="isRegisterMode" class="form-item">
            <div class="code-input-container">

              <label for="code">验证码</label>
              <input 
                id="code" 
                type="text" 
                v-model="form.code" 
                @input="validateField('code')"
                @blur="validateField('code')"
                autocomplete="off"
                style="width: 80px;"
                required
                :disabled="loading"
                :class="{ 'input-error': formErrors.code }"
              >
            </div>
            <div v-if="formErrors.code" class="error-message">{{ formErrors.code }}</div>
          </div>
        </form>
        
        <div class="auth-error" v-if="errorMessage">
          {{ errorMessage }}
        </div>
        
        <div class="auth-success" v-if="successMessage">
          {{ successMessage }}
        </div>
      </div>
      
      <div class="modal-footer">
        <button 
          class="switch-mode-button" 
          @click="toggleMode"
          :disabled="loading"
        >
          {{ isRegisterMode ? '已有账号？去登录' : '没有账号？去注册' }}
        </button>
        
        <button 
          class="auth-button-primary" 
          @click="handleSubmit"
          :disabled="loading"
        >
          {{ loading ? '处理中...' : (isRegisterMode ? '注册' : '登录') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { authUtils } from '@/utils/auth'
import parseJwt from '@/utils/parseJwt'
import {userRequest } from '@/utils/request';

export default {
  name: 'LoginModal',
  data() {
    return {
      isRegisterMode: false,
      loading: false,
      errorMessage: '',
      successMessage: '',
      showPassword: false,
      showConfirmPassword: false,
      form: {
        userName: '',
        password: '',
        confirmPassword: '',
        email: '',
        code: ''
      },
      formErrors: {
        userName: '',
        password: '',
        confirmPassword: '',
        email: '',
        code: ''
      },
      // 用于跟踪字段是否已被触摸
      touchedFields: {
        userName: false,
        password: false,
        confirmPassword: false,
        email: false,
        code: false
      }
    }
  },
  
  computed: {
    isFormValid() {
      if (this.isRegisterMode) {
        // 注册模式下验证所有字段
        return this.form.userName && 
               this.form.password && 
               this.form.confirmPassword &&
               this.form.password === this.form.confirmPassword &&
               this.isEmailValid &&
               this.form.code;
      }
      
      // 登录模式下验证用户名和密码
      return this.form.userName && this.form.password;
    },
    
    isEmailValid() {
      if (!this.form.email) return false;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(this.form.email);
    },
    
    isQQEmail() {
      if (!this.form.email) return false;
      return this.form.email.endsWith('@qq.com');
    }
  },
  
  methods: {
    validateField(fieldName) {
      // 标记字段已被触摸
      this.touchedFields[fieldName] = true;
      
      switch (fieldName) {
        case 'userName':
          if (!this.form.userName) {
            this.formErrors.userName = '';
          } else if (this.form.userName.length < 3 || this.form.userName.length > 20) {
            this.formErrors.userName = '用户名长度应在3-20个字符之间';
          } else {
            this.formErrors.userName = '';
          }
          break;
          
        case 'password':
          if (!this.form.password) {
            this.formErrors.password = '';
          } else if (this.form.password.length < 6 || this.form.password.length > 20) {
            this.formErrors.password = '密码长度应在6-20个字符之间';
          } else {
            this.formErrors.password = '';
          }
          break;
          
        case 'confirmPassword':
          if (!this.form.confirmPassword) {
            this.formErrors.confirmPassword = '';
          } else if (this.form.password !== this.form.confirmPassword) {
            this.formErrors.confirmPassword = '两次输入的密码不一致';
          } else {
            this.formErrors.confirmPassword = '';
          }
          break;
          
        case 'email':
          if (!this.form.email) {
            this.formErrors.email = '';
          } else if (!this.isEmailValid) {
            this.formErrors.email = '请输入有效的邮箱地址';
          } else if (this.isRegisterMode && !this.isQQEmail) {
            this.formErrors.email = '当前仅支持QQ邮箱';
          } else {
            this.formErrors.email = '';
          }
          break;
          
        case 'code':
          if (!this.form.code) {
            this.formErrors.code = '';
          } else {
            this.formErrors.code = '';
          }
          break;
      }
    },
    
    validateForm() {
      // 验证所有字段
      Object.keys(this.form).forEach(field => {
        this.touchedFields[field] = true;
        this.validateField(field);
      });
    },
    
    clearFormErrors() {
      this.formErrors = {
        userName: '',
        password: '',
        confirmPassword: '',
        email: '',
        code: ''
      };
      this.touchedFields = {
        userName: false,
        password: false,
        confirmPassword: false,
        email: false,
        code: false
      };
    },
    
    togglePasswordVisibility() {
      this.showPassword = !this.showPassword;
    },
    
    toggleConfirmPasswordVisibility() {
      this.showConfirmPassword = !this.showConfirmPassword;
    },
    
    handleSendCode() {
      this.validateField('email');
      
      if (!this.form.email) {
        this.formErrors.email = '请输入邮箱';
        return;
      }
      
      if (!this.isEmailValid) {
        this.formErrors.email = '请输入有效的邮箱地址';
        return;
      }
      
      if (this.isRegisterMode && !this.isQQEmail) {
        this.formErrors.email = '当前仅支持QQ邮箱';
        return;
      }
      
      axios.post('http://localhost:7071/sendCode', { email: this.form.email })
        .then(response => {
          if (response.data.code === 1) {
            this.successMessage = response.data.msg ||'验证码已发送，请注意查收';
          } else {
            this.errorMessage = response.data.msg || '验证码发送失败，请稍后重试';
          }
        })
        .catch(() => {
          this.errorMessage = '发送验证码失败，请稍后重试';
        });
    },
    
    handleClose() {
      this.$emit('close');
    },
    
    toggleMode() {
      this.isRegisterMode = !this.isRegisterMode;
      this.clearMessages();
      this.resetForm();
      this.clearFormErrors();
    },
    
    resetForm() {
      this.form = {
        userName: '',
        password: '',
        confirmPassword: '',
        email: '',
        code: ''
      };
    },
    
    clearMessages() {
      this.errorMessage = '';
      this.successMessage = '';
    },
    
    async handleSubmit() {
      // 清除之前的错误信息
      this.clearFormErrors();
      
      // 验证表单
      this.validateForm();
      
      if (!this.isFormValid || this.loading) return;
      
      this.clearMessages();
      
      if (this.isRegisterMode) {
        await this.handleRegister();
      } else {
        await this.handleLogin();
      }
    },
    
    async handleLogin() {
      this.loading = true;
      try {
        const response = await axios.post('http://localhost:7071/login', {
          userName: this.form.userName,
          password: this.form.password
        });
        
        if (response.data.data) {
          localStorage.setItem('token', response.data.data);
          const userInfo = parseJwt(response.data.data);
          authUtils.setUserInfo(userInfo);
          this.successMessage = '登录成功！';
          setTimeout(() => {
            this.$emit('login-success', userInfo);
          }, 1000);
        } else {
          this.errorMessage = response.data.msg || '登录失败，请检查账号密码';
        }
      } catch (error) {
        this.errorMessage = '网络错误，请稍后重试';
      } finally {
        this.loading = false;
      }
    },
    
    async handleRegister() {
      this.loading = true;
      
      // 检查必填字段
      if (!this.form.userName || !this.form.password || !this.form.email || !this.form.code) {
        this.errorMessage = '请填写完整信息';
        this.loading = false;
        return;
      }
      
      // 检查密码一致性
      if (this.form.password !== this.form.confirmPassword) {
        this.errorMessage = '两次输入的密码不一致';
        this.loading = false;
        return;
      }
      
      try {
        const response = await userRequest.post('http://localhost:7071/register', {
          userName: this.form.userName,
          password: this.form.password,
          email: this.form.email,
          code: this.form.code
        });
        
        if (response.data.code === 1) {
          this.successMessage = '注册成功！请登录';
          this.isRegisterMode = false;
          this.resetForm();
        } else {
          this.errorMessage = response.data.msg || '注册失败，请稍后重试';
        }
      } catch (error) {
        this.errorMessage = '网络错误，请稍后重试';
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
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
  backdrop-filter: blur(4px);
}

.modal-container {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 450px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  padding: 24px 24px 16px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #111827;
}

.close-button {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  padding: 4px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  color: #6b7280;
  transition: all 0.2s ease;
}

.close-button:hover {
  background: #f3f4f6;
  color: #374151;
}

.modal-body {
  padding: 24px;
}

.auth-form {
  width: 100%;
}

.form-item {
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
}

.form-item label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
  display: inline-block; 
  width: 60px; /* 设置固定宽度 */
}

.form-item input {
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.form-item input:focus {
  outline: none;
  border-color: #3a8bff;
  box-shadow: 0 0 0 3px rgba(58, 139, 255, 0.1);
}

.form-item input:disabled {
  background: #f9fafb;
  color: #9ca3af;
  cursor: not-allowed;
}

.input-error {
  border-color: #dc2626 !important;
}

.password-input-container {
  position: relative;
}

/* .password-input-container input {
  padding-right: 60px;
} */

.email-input-container {
  position: relative;

}

.email-input-container label { 
  display: inline-block;
  margin-bottom: 6px;
}

.code-input-container label { 
  display: inline-block;
  margin-bottom: 6px;
}

.toggle-password {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #3a8bff;
  cursor: pointer;
  font-size: 12px;
  padding: 4px;
}

.send-code-button {
  position: absolute;
  right: 8px;
  top:50%;
  transform: translateY(-50%);
  padding: 8px 12px;
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.send-code-button:disabled {
  background: #f9fafb;
  color: #9ca3af;
  cursor: not-allowed;
}

.auth-error {
  background: #fef2f2;
  color: #dc2626;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  margin-top: 16px;
  border: 1px solid #fecaca;
}

.auth-success {
  background: #f0fdf4;
  color: #16a34a;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  margin-top: 16px;
  border: 1px solid #bbf7d0;
}

.error-message {
  color: #dc2626;
  font-size: 12px;
  margin-top: 4px;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px 24px;
  gap: 12px;
}

.switch-mode-button {
  background: none;
  border: none;
  color: #3a8bff;
  cursor: pointer;
  font-size: 14px;
  text-decoration: underline;
  padding: 8px 0;
  transition: color 0.2s ease;
}

.switch-mode-button:hover:not(:disabled) {
  color: #2563eb;
}

.switch-mode-button:disabled {
  color: #9ca3af;
  cursor: not-allowed;
  text-decoration: none;
}

.auth-button-primary {
  background: #3a8bff;
  border: none;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
  min-width: 100px;
}

.auth-button-primary:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(58, 139, 255, 0.3);
}

.auth-button-primary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

@media (max-width: 480px) {
  .modal-container {
    width: 95%;
    margin: 20px;
  }
  
  .modal-header,
  .modal-body,
  .modal-footer {
    padding-left: 16px;
    padding-right: 16px;
  }
  
  .modal-footer {
    flex-direction: column;
    gap: 16px;
  }
  
  .auth-button-primary {
    width: 100%;
  }
}
</style>