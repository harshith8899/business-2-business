import { describe, it, expect, beforeEach } from 'vitest'
import { saveReturnPath, consumeReturnPath } from './authReturn'

describe('authReturn', () => {
  beforeEach(() => sessionStorage.clear())

  it('returns a saved in-app path once', () => {
    saveReturnPath('/marketplace/abc')
    expect(consumeReturnPath()).toBe('/marketplace/abc')
    expect(consumeReturnPath()).toBeNull()
  })

  it('ignores full URLs and protocol-relative paths', () => {
    saveReturnPath('https://evil.example')
    expect(consumeReturnPath()).toBeNull()
    saveReturnPath('//evil.example')
    expect(consumeReturnPath()).toBeNull()
  })

  it('ignores Home, since that is the default anyway', () => {
    saveReturnPath('/')
    expect(consumeReturnPath()).toBeNull()
  })

  it('expires after 30 minutes', () => {
    saveReturnPath('/jobs/1')
    expect(consumeReturnPath(Date.now() + 31 * 60 * 1000)).toBeNull()
  })
})
