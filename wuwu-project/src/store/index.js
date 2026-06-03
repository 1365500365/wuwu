
import Vue from 'vue'
import Vuex from 'vuex'
import parseJwt from '../utils/parseJwt'

Vue.use(Vuex)
//初始化管理员信息
const savedAdminToken = localStorage.getItem('adminToken')
const initialAdminInfo = (savedAdminToken ? parseJwt(savedAdminToken) : null) || {}
//初始化用户信息
const savedUserToken = localStorage.getItem('token')
const initialUserInfo = (savedUserToken ? parseJwt(savedUserToken) : null) || {}

const store = new Vuex.Store({
  
  modules: {
    //用户状态管理
    user: {
        userId: initialUserInfo.userId,
        username: initialUserInfo.username,
        avatar: initialUserInfo.avatar,
        userInfo: initialUserInfo,
      getters: {
      },
      mutations: {
      }
    },
    //管理员状态管理
    admin: {
      state: {
      adminId: initialAdminInfo.adminId,
      adminName: initialAdminInfo.adminName,
      avatar: initialAdminInfo.avatar,
      adminInfo: initialAdminInfo,
      },
      getters: {
      },
      mutations: {
        setAdminInfo(state, adminInfo) {
          state.adminInfo = adminInfo
        }
      }
    }
  }
})


export default store
