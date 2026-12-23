import { describe, it, expect } from 'vitest'
import { checkMigrationChanges } from './check-migration-files.mjs'

describe('checkMigrationChanges', () => {
  it('accepts a new timestamp-named migration', () => {
    expect(checkMigrationChanges(['A\tsupabase/migrations/20261224093000_add_notifications.sql'])).toEqual([])
  })

  it('rejects a new numbered migration', () => {
    const problems = checkMigrationChanges(['A\tsupabase/migrations/041_add_notifications.sql'])
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain('supabase migration new')
  })

  it('rejects editing, deleting or renaming an existing migration', () => {
    const problems = checkMigrationChanges([
      'M\tsupabase/migrations/039_favorites.sql',
      'D\tsupabase/migrations/038_resumes_storage.sql',
      'R100\tsupabase/migrations/040_public_landing_previews.sql\tsupabase/migrations/20261223000000_public_landing_previews.sql'
    ])
    expect(problems).toHaveLength(3)
    expect(problems[0]).toContain('edited')
    expect(problems[1]).toContain('deleted')
    expect(problems[2]).toContain('renamed')
  })

  it('ignores files outside supabase/migrations', () => {
    expect(checkMigrationChanges(['M\tsupabase/config.toml', 'A\tsrc/App.jsx', ''])).toEqual([])
  })
})
