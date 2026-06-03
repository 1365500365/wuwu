import Vue from 'vue'
import VueRouter from 'vue-router'
import HomeView from '../views/user/HomeView.vue'
import AdminView from '@/views/admin/AdminView.vue'
import parseJwt from '@/utils/parseJwt'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'home',
    component: HomeView,
    children: [
      
    ]
  },
  {
    path: '/search',
    name: "search",
    component: () => import('@/views/user/SearchResultView.vue'),
  },
  {
    path: '/index',
    name:'index',
    component:()=>import('@/views/user/AnimeIndexView.vue'),
  },
  {
    path:'/rank',
    name:"rank",
    component:()=>import('@/views/user/AnimeRankView.vue'),
  },
  {
    path: '/admin',
    name: 'admin',
    component: AdminView,

    /* redirect: '/admin/NoticeController',
    children: [
      {
        path: 'UserController',
        name: 'UserController',
        component:() => import('@/components/admin/UserController.vue')
      },
      {
        path: 'VideoController',
        name: 'VideoController',
        component: () => import('@/components/admin/VideoController.vue')
      },
      {
        path: 'CommentController',
        name: 'CommentController',
        component: () => import('@/components/admin/CommentController.vue')
      },
      {
        path: 'BulletController',
        name: 'BulletController',
        component: () => import('@/components/admin/BulletController.vue')
      },
      {
        path: 'MessageController',
        name: 'MessageController',
        component: () => import('@/components/admin/MessageController.vue')
      },
      {
        path: 'NoticeController',
        name: 'NoticeController',
        component: () => import('@/components/admin/NoticeController.vue')
      }

    ] */
  },
  {
    path: '/adminLogin',
    name: 'adminLogin',
    component: () => import('@/views/admin/LoginView.vue')
  },
  {
    path:'/profile',
    name:'profile',
    component:()=>import('@/views/user/UserProfileView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path:'/detail/:id',
    name:'detail',
    component:()=>import('@/views/user/AnimeDetailView.vue'),
  },
  {
    path:'/play/:episode',
    name:'play',
    component:()=>import('@/views/user/AnimePlayView.vue'),
/*     component:()=>import('@/views/user/VideoPlayView.vue'), */
  },
]

const router = new VueRouter({
  mode: 'history',
  routes
})

// 路由守卫
router.beforeEach((to,_from,next) => {
  //管理员login验证
  if (to.path === '/admin') {
    const token = localStorage.getItem('adminToken')
    if (!token || token === 'null') {
      next('/adminLogin')
      return
    }
    const decodedToken = parseJwt(token)
    if (!decodedToken || decodedToken.exp < Date.now() / 1000) {
      localStorage.removeItem('adminToken')
      next('/adminLogin')
      return
    }
    next()
    return
  }

  //用户login验证
  if (to.meta && to.meta.requiresAuth) {
    const userToken = localStorage.getItem('token')
    if (!userToken || userToken === 'null') {
      next('/home')
      return
    }
    const decodedUserToken = parseJwt(userToken)
    if (!decodedUserToken || decodedUserToken.exp < Date.now() / 1000) {
      localStorage.removeItem('token')
      next('/home')
      return
    }
  }

  next()
})

export default router