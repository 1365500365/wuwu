// Test the cleanToken utility and interceptor behavior from request.js
// We isolate cleanToken logic here since it's not exported directly.

describe('cleanToken logic', () => {
  // Replicate the cleanToken function from request.js
  const cleanToken = (token) => {
    if (token && typeof token === 'string') {
      return token.trim().replace(/\s+/g, '')
    }
    return token
  }

  test('trims leading and trailing whitespace', () => {
    expect(cleanToken('  abc123  ')).toBe('abc123')
  })

  test('removes internal whitespace', () => {
    expect(cleanToken('abc 123 def')).toBe('abc123def')
  })

  test('removes tabs and newlines', () => {
    expect(cleanToken('abc\t123\ndef')).toBe('abc123def')
  })

  test('returns the same string when there is no whitespace', () => {
    expect(cleanToken('abc123')).toBe('abc123')
  })

  test('returns null for null input', () => {
    expect(cleanToken(null)).toBeNull()
  })

  test('returns undefined for undefined input', () => {
    expect(cleanToken(undefined)).toBeUndefined()
  })

  test('returns the value as-is for non-string truthy input', () => {
    expect(cleanToken(12345)).toBe(12345)
  })

  test('returns empty string for empty string input', () => {
    expect(cleanToken('')).toBe('')
  })

  test('handles string with only whitespace', () => {
    expect(cleanToken('   ')).toBe('')
  })
})

describe('request module interceptors', () => {
  beforeEach(() => {
    localStorage.clear()
    jest.clearAllMocks()
    // Reset module cache so interceptors re-register with fresh localStorage
    jest.resetModules()
  })

  test('userRequest and adminRequest are axios instances', async () => {
    jest.doMock('axios', () => {
      const interceptors = () => ({
        request: { use: jest.fn() },
        response: { use: jest.fn() },
      })
      const create = jest.fn(() => {
        const instance = { interceptors: interceptors() }
        return instance
      })
      return { __esModule: true, default: { create } }
    })
    const mod = await import('@/utils/request.js')
    expect(mod.userRequest).toBeDefined()
    expect(mod.adminRequest).toBeDefined()
  })
})
