import { describe, it, expect } from 'vitest'
import { planMigrations, projectRefFromUrl, summaryMarkdown } from './db-migrate.mjs'

const row = (local, remote) => ({ local, remote, time: local || remote })

describe('projectRefFromUrl', () => {
  it('reads the project ref from a Supabase URL', () => {
    expect(projectRefFromUrl('https://tnyleodpvqjzxddbczya.supabase.co')).toBe('tnyleodpvqjzxddbczya')
    expect(projectRefFromUrl('https://emhkmstsiaawslficmtw.supabase.co/')).toBe('emhkmstsiaawslficmtw')
  })

  it('rejects anything else', () => {
    expect(projectRefFromUrl('https://ci-placeholder.supabase.co')).toBeNull()
    expect(projectRefFromUrl('https://evil.example.com/tnyleodpvqjzxddbczya.supabase.co')).toBeNull()
    expect(projectRefFromUrl(undefined)).toBeNull()
  })
})

describe('planMigrations', () => {
  it('pushes migrations the database does not have yet', () => {
    const plan = planMigrations([row('038', '038'), row('039', ''), row('040', '')])
    expect(plan.action).toBe('push')
    expect(plan.pending).toEqual(['039', '040'])
  })

  it('does nothing when the database is up to date', () => {
    expect(planMigrations([row('001', '001'), row('002', '002')]).action).toBe('none')
  })

  it('skips migrations when rolling back to an older commit', () => {
    const plan = planMigrations([row('039', '039'), row('', '040')])
    expect(plan.action).toBe('skip')
    expect(plan.unknownRemote).toEqual(['040'])
  })

  it('fails when the history has diverged (e.g. a migration applied by hand under another ID)', () => {
    const plan = planMigrations([row('039', '039'), row('040', ''), row('', '20261223110008')])
    expect(plan.action).toBe('fail')
  })
})

describe('summaryMarkdown', () => {
  it('lists pending migrations for the job summary', () => {
    const md = summaryMarkdown({ mode: 'check', ref: 'abc', plan: planMigrations([row('040', '')]) })
    expect(md).toContain('`040`')
    expect(md).toContain('(check)')
  })
})
