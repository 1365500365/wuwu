import parseJwt from '@/utils/parseJwt.js'

function createJwt(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64')
  return `${header}.${body}.signature`
}

describe('parseJwt', () => {
  test('returns null for null input', () => {
    expect(parseJwt(null)).toBeNull()
  })

  test('returns null for undefined input', () => {
    expect(parseJwt(undefined)).toBeNull()
  })

  test('returns null for non-string input', () => {
    expect(parseJwt(12345)).toBeNull()
  })

  test('returns null for empty string', () => {
    expect(parseJwt('')).toBeNull()
  })

  test('returns null for a token with fewer than 3 parts', () => {
    expect(parseJwt('header.payload')).toBeNull()
  })

  test('returns null for a token with more than 3 parts', () => {
    expect(parseJwt('a.b.c.d')).toBeNull()
  })

  test('correctly decodes a valid JWT payload', () => {
    const payload = { userId: 1, username: 'testuser', exp: 9999999999 }
    const token = createJwt(payload)
    expect(parseJwt(token)).toEqual(payload)
  })

  test('handles base64url characters (- and _)', () => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256' })).toString('base64')
    const payload = { data: 'test+value/special' }
    const base64 = Buffer.from(JSON.stringify(payload)).toString('base64')
    const base64url = base64.replace(/\+/g, '-').replace(/\//g, '_')
    const token = `${header}.${base64url}.sig`
    expect(parseJwt(token)).toEqual(payload)
  })

  test('handles payload with unicode characters', () => {
    const payload = { username: '测试用户', role: 'admin' }
    const token = createJwt(payload)
    expect(parseJwt(token)).toEqual(payload)
  })

  test('returns null for invalid base64 in payload', () => {
    expect(parseJwt('header.!!!invalid!!!.sig')).toBeNull()
  })
})
