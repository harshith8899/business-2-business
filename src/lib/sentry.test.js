import { describe, it, expect } from 'vitest'
import { scrubUrl } from './sentry'

describe('scrubUrl', () => {
  it('filters auth codes and tokens in the query and the hash', () => {
    expect(scrubUrl('https://app.example.com/?code=abc123&next=/browse'))
      .toBe('https://app.example.com/?code=[Filtered]&next=/browse')
    expect(scrubUrl('https://app.example.com/#access_token=eyJ.x.y&refresh_token=r1&type=recovery'))
      .toBe('https://app.example.com/#access_token=[Filtered]&refresh_token=[Filtered]&type=recovery')
    expect(scrubUrl('wss://ref.supabase.co/realtime/v1/websocket?apikey=eyJ.a.b&vsn=1.0.0'))
      .toBe('wss://ref.supabase.co/realtime/v1/websocket?apikey=[Filtered]&vsn=1.0.0')
  })

  it('leaves ordinary URLs and non-strings alone', () => {
    expect(scrubUrl('/#/listing/42?tab=photos')).toBe('/#/listing/42?tab=photos')
    expect(scrubUrl(undefined)).toBeUndefined()
  })
})

