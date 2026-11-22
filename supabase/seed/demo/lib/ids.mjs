import { createHash } from 'node:crypto'

// Deterministic UUIDs (RFC 4122 v5-style, SHA-1 over a fixed namespace + name),
// so every run of build.mjs produces the same ids. That keeps the generated
// SQL idempotent (ON CONFLICT DO NOTHING) and lets storage paths, which embed
// profile/listing ids, line up with the rows.
const NAMESPACE = 'b2b-demo-seed-2026'

export function uid(name) {
  const h = createHash('sha1').update(`${NAMESPACE}:${name}`).digest()
  h[6] = (h[6] & 0x0f) | 0x50
  h[8] = (h[8] & 0x3f) | 0x80
  const hex = h.subarray(0, 16).toString('hex')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`
}

export const userId = key => uid(`user:${key}`)
export const demoEmail = key => `demo+${key}@example.com`
