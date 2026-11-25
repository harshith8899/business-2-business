// Uploads (or removes) the demo photos and resumes listed in out/manifest.json.
//
//   node supabase/seed/demo/upload-assets.mjs --dry-run   # list what would happen
//   node supabase/seed/demo/upload-assets.mjs             # upload (upsert)
//   node supabase/seed/demo/upload-assets.mjs --remove    # delete the demo files
//
// Needs SUPABASE_SERVICE_ROLE_KEY in the environment of the shell that runs it.
// It is read only from the environment and never written anywhere, so don't
// put it in a file under the repo. Bucket writes are RLS-scoped to the owning
// user, so the service role is the only non-interactive way to place files
// under 40 different demo users' folders.
// The project URL comes from VITE_SUPABASE_URL in .env.local / .env.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO = join(HERE, '..', '..', '..')
const args = new Set(process.argv.slice(2))
const DRY = args.has('--dry-run')
const REMOVE = args.has('--remove')

const manifestPath = join(HERE, 'out', 'manifest.json')
if (!existsSync(manifestPath)) throw new Error('out/manifest.json missing — run build.mjs first')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))

function envUrl() {
  for (const f of ['.env.local', '.env']) {
    const p = join(REPO, f)
    if (!existsSync(p)) continue
    const m = readFileSync(p, 'utf8').match(/^VITE_SUPABASE_URL=(.+)$/m)
    if (m && /^https?:\/\//.test(m[1].trim())) return m[1].trim()
  }
  throw new Error('VITE_SUPABASE_URL not found in .env.local / .env')
}

const byBucket = manifest.reduce((acc, f) => ((acc[f.bucket] ||= []).push(f), acc), {})
console.log(`${REMOVE ? 'Remove' : 'Upload'} ${manifest.length} files: ${Object.entries(byBucket).map(([b, l]) => `${l.length} → ${b}`).join(', ')}`)

if (DRY) {
  manifest.forEach(f => console.log(`  ${f.bucket}/${f.path}  <-  ${f.file}`))
  process.exit(0)
}

const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!key) throw new Error('Set SUPABASE_SERVICE_ROLE_KEY in this shell first (see README.md)')
const supabase = createClient(envUrl(), key, { auth: { persistSession: false, autoRefreshToken: false } })

let failed = 0
if (REMOVE) {
  for (const [bucket, files] of Object.entries(byBucket)) {
    const { data, error } = await supabase.storage.from(bucket).remove(files.map(f => f.path))
    if (error) { failed++; console.error(`  ${bucket}: ${error.message}`) } else console.log(`  ${bucket}: removed ${data.length}`)
  }
} else {
  for (const f of manifest) {
    const body = readFileSync(join(HERE, f.file))
    const { error } = await supabase.storage.from(f.bucket).upload(f.path, body, {
      contentType: f.contentType, cacheControl: '3600', upsert: true
    })
    if (error) { failed++; console.error(`  FAIL ${f.bucket}/${f.path}: ${error.message}`) } else console.log(`  ok   ${f.bucket}/${f.path}`)
  }
}
console.log(failed ? `${failed} failure(s)` : 'Done.')
process.exit(failed ? 1 : 0)
