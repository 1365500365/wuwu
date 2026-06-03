// Test router guard logic in isolation
import parseJwt from '@/utils/parseJwt.js'

function createJwt(payload) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = btoa(JSON.stringify(payload))
  return `${header}.${body}.signature`
}

// Replicate the guard logic from router/index.js for unit testing
function adminGuard(to, next) {
  if (to.path === '/admin') {
    const token = localStorage.getItem('adminToken')
    if (!token || token === 'null') {
      next('/adminLogin')
    } else {
      const decodedToken = parseJwt(token)
      if (!decodedToken || decodedToken.exp < Date.now() / 1000) {
        next('/adminLogin')
      } else {
        next()
      }
    }
  } else {
    next()
  }
}

beforeEach(() => {
  localStorage.clear()
  jest.clearAllMocks()
})

describe('admin route guard', () => {
  test('redirects to /adminLogin when no token exists', () => {
    const next = jest.fn()
    adminGuard({ path: '/admin' }, next)
    expect(next).toHaveBeenCalledWith('/adminLogin')
  })

  test('redirects to /adminLogin when token is "null" string', () => {
    localStorage.setItem('adminToken', 'null')
    const next = jest.fn()
    adminGuard({ path: '/admin' }, next)
    expect(next).toHaveBeenCalledWith('/adminLogin')
  })

  test('redirects to /adminLogin when token is expired', () => {
    const pastExp = Math.floor(Date.now() / 1000) - 3600
    const token = createJwt({ exp: pastExp, adminId: 1 })
    localStorage.setItem('adminToken', token)
    const next = jest.fn()
    adminGuard({ path: '/admin' }, next)
    expect(next).toHaveBeenCalledWith('/adminLogin')
  })

  test('allows navigation when token is valid and not expired', () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600
    const token = createJwt({ exp: futureExp, adminId: 1 })
    localStorage.setItem('adminToken', token)
    const next = jest.fn()
    adminGuard({ path: '/admin' }, next)
    expect(next).toHaveBeenCalledWith()
  })

  test('allows navigation for non-admin paths without checking token', () => {
    const next = jest.fn()
    adminGuard({ path: '/home' }, next)
    expect(next).toHaveBeenCalledWith()
  })

  test('allows navigation for /search path', () => {
    const next = jest.fn()
    adminGuard({ path: '/search' }, next)
    expect(next).toHaveBeenCalledWith()
  })

  test('redirects when token has invalid format', () => {
    localStorage.setItem('adminToken', 'invalid-token')
    const next = jest.fn()
    adminGuard({ path: '/admin' }, next)
    expect(next).toHaveBeenCalledWith('/adminLogin')
  })
})
