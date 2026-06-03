// Test Vuex store mutations
import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

describe('admin store mutations', () => {
  let store

  beforeEach(() => {
    store = new Vuex.Store({
      modules: {
        admin: {
          namespaced: true,
          state: () => ({
            adminId: null,
            adminName: null,
            avatar: null,
            adminInfo: {},
          }),
          mutations: {
            setAdminInfo(state, adminInfo) {
              state.adminInfo = adminInfo
            },
          },
        },
      },
    })
  })

  test('setAdminInfo updates adminInfo in state', () => {
    const info = { adminId: 1, adminName: 'admin', avatar: 'url' }
    store.commit('admin/setAdminInfo', info)
    expect(store.state.admin.adminInfo).toEqual(info)
  })

  test('setAdminInfo can overwrite existing adminInfo', () => {
    store.commit('admin/setAdminInfo', { adminId: 1 })
    store.commit('admin/setAdminInfo', { adminId: 2, adminName: 'new' })
    expect(store.state.admin.adminInfo).toEqual({ adminId: 2, adminName: 'new' })
  })

  test('setAdminInfo can be set to empty object', () => {
    store.commit('admin/setAdminInfo', { adminId: 1 })
    store.commit('admin/setAdminInfo', {})
    expect(store.state.admin.adminInfo).toEqual({})
  })

  test('initial state has null fields', () => {
    expect(store.state.admin.adminId).toBeNull()
    expect(store.state.admin.adminName).toBeNull()
    expect(store.state.admin.avatar).toBeNull()
  })
})
