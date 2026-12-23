#!/usr/bin/env node
// PR check for supabase/migrations (docs/RELEASE_PROCESS.md):
// - new migrations use timestamp names (`supabase migration new <name>`),
//   so two branches can never pick the same number again;
// - migrations already on the base branch are never edited, renamed or
//   deleted, because staging/production have already run them. Fix
//   forward with a new migration instead.
//
//   node scripts/check-migration-files.mjs <base-ref>     e.g. origin/main

import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const DIR = 'supabase/migrations/'
const NEW_NAME = /^supabase\/migrations\/\d{14}_[a-z0-9_]+\.sql$/

// lines: `git diff --name-status` output lines, e.g. "A\tpath", "R100\told\tnew"
export function checkMigrationChanges(lines) {
  const problems = []
  for (const line of lines.filter(Boolean)) {
    const [status, ...paths] = line.split('\t')
    const path = paths[paths.length - 1]
    if (!paths.some(p => p.startsWith(DIR))) continue
    if (status === 'A') {
      if (!NEW_NAME.test(path)) {
        problems.push(`${path}: new migrations must be named <14-digit timestamp>_<name>.sql. Create them with \`supabase migration new <name>\`.`)
      }
    } else {
      problems.push(`${paths.join(' → ')}: migrations already on main have run on staging (and maybe production), so they can't be ${status.startsWith('R') ? 'renamed' : status === 'D' ? 'deleted' : 'edited'}. Add a new migration instead.`)
    }
  }
  return problems
}

function main() {
  const base = process.argv[2]
  if (!base) {
    console.error('Usage: check-migration-files.mjs <base-ref>')
    process.exit(2)
  }
  const out = execFileSync('git', ['diff', '--name-status', '-M', `${base}...HEAD`, '--', DIR], { encoding: 'utf8' })
  const problems = checkMigrationChanges(out.split('\n'))
  for (const p of problems) console.error(`::error::${p}`)
  if (problems.length) process.exit(1)
  console.log('Migration files OK.')
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
