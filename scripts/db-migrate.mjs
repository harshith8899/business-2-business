#!/usr/bin/env node
// Applies (or previews) database migrations for one environment, from CI.
// See docs/RELEASE_PROCESS.md.
//
//   node scripts/db-migrate.mjs check --expected-ref <ref>   list pending, change nothing
//   node scripts/db-migrate.mjs apply --expected-ref <ref>   apply pending migrations
//
// Env: VITE_SUPABASE_URL (the build's project; must match --expected-ref),
//      SUPABASE_ACCESS_TOKEN (required in CI), SUPABASE_DB_PASSWORD (optional;
//      without it the CLI uses a temporary login role).
//
// Safety:
// - Refuses to run if the build's Supabase URL isn't the expected project,
//   so a wrong secret can't deploy staging code against production or the
//   reverse.
// - Releasing an older commit (rollback) whose migrations are all already
//   applied is fine: nothing to push, the app deploy goes ahead.
// - If the database has migrations this commit doesn't know AND this commit
//   has migrations the database doesn't, history has diverged: stop.

import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdtempSync, cpSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export function projectRefFromUrl(url) {
  const match = /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/.exec((url || '').trim())
  return match ? match[1] : null
}

// rows: `supabase migration list --output-format json` → .migrations
export function planMigrations(rows) {
  const pending = rows.filter(r => r.local && !r.remote).map(r => r.local)
  const unknownRemote = rows.filter(r => r.remote && !r.local).map(r => r.remote)
  if (pending.length && unknownRemote.length) {
    return {
      action: 'fail',
      pending,
      unknownRemote,
      reason: 'Database migration history has diverged from this commit. The database has migrations this commit does not, and this commit has migrations the database does not. Fix the history (supabase migration repair) before deploying.'
    }
  }
  if (unknownRemote.length) {
    return {
      action: 'skip',
      pending,
      unknownRemote,
      reason: 'The database is ahead of this commit (e.g. releasing an older commit to roll back the app). No migrations to apply; the database is left as it is.'
    }
  }
  if (!pending.length) return { action: 'none', pending, unknownRemote, reason: 'Database is up to date.' }
  return { action: 'push', pending, unknownRemote, reason: `${pending.length} migration(s) to apply.` }
}

export function summaryMarkdown({ mode, ref, plan }) {
  const lines = [`### Database migrations (${mode}) on \`${ref}\``, '', plan.reason]
  if (plan.pending.length) lines.push('', '**Pending in this commit:**', ...plan.pending.map(v => `- \`${v}\``))
  if (plan.unknownRemote.length) lines.push('', '**In the database but not in this commit:**', ...plan.unknownRemote.map(v => `- \`${v}\``))
  return lines.join('\n') + '\n'
}

function supabase(args, workdir) {
  const extra = process.env.SUPABASE_DB_PASSWORD ? ['--password', process.env.SUPABASE_DB_PASSWORD] : []
  return execFileSync('supabase', [...args, '--workdir', workdir, ...extra], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    // On Windows the npm-installed CLI is supabase.cmd, which needs a shell.
    shell: process.platform === 'win32'
  })
}

function lastJsonLine(output) {
  const line = output.trim().split('\n').filter(l => l.trim().startsWith('{')).pop()
  if (!line) throw new Error(`No JSON in CLI output:\n${output}`)
  return JSON.parse(line)
}

function main() {
  const [mode, flag, expectedRef] = process.argv.slice(2)
  if (!['check', 'apply'].includes(mode) || flag !== '--expected-ref' || !expectedRef) {
    console.error('Usage: db-migrate.mjs <check|apply> --expected-ref <project-ref>')
    process.exit(2)
  }

  const ref = projectRefFromUrl(process.env.VITE_SUPABASE_URL)
  if (ref !== expectedRef) {
    console.error(`::error::VITE_SUPABASE_URL points at project "${ref ?? 'unrecognised URL'}", but this environment must use "${expectedRef}". Check this environment's secrets.`)
    process.exit(1)
  }
  // In CI the token comes from the environment's secrets. Locally the CLI
  // uses your own `supabase login`, so `check` works from a laptop too.
  if (process.env.CI && !process.env.SUPABASE_ACCESS_TOKEN) {
    console.error('::error::SUPABASE_ACCESS_TOKEN is not set for this environment.')
    process.exit(1)
  }

  // Link a throwaway copy, never the checkout, so a developer's local link
  // (supabase/.temp) is irrelevant and nothing else can be targeted.
  const workdir = mkdtempSync(join(tmpdir(), 'db-migrate-'))
  mkdirSync(join(workdir, 'supabase'))
  cpSync('supabase/migrations', join(workdir, 'supabase', 'migrations'), { recursive: true })
  cpSync('supabase/config.toml', join(workdir, 'supabase', 'config.toml'))

  supabase(['link', '--project-ref', ref], workdir)
  const rows = lastJsonLine(supabase(['migration', 'list', '--linked', '--output-format', 'json'], workdir)).migrations
  const plan = planMigrations(rows)

  console.log(plan.reason)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryMarkdown({ mode, ref, plan }))

  if (plan.action === 'fail') {
    console.error(`::error::${plan.reason}`)
    process.exit(1)
  }
  if (plan.action === 'skip') console.log(`::warning::${plan.reason}`)
  if (mode === 'apply' && plan.action === 'push') {
    // No --include-all: a pending migration older than the newest applied one
    // makes the CLI stop instead of applying out of order.
    supabase(['db', 'push', '--linked', '--yes'], workdir)
    console.log('Migrations applied.')
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
