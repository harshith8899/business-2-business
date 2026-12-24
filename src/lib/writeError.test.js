import { describe, it, expect } from 'vitest'
import { writeErrorMessage } from './writeError'

describe('writeErrorMessage', () => {
  it('shows the database message when a write is rate-limited', () => {
    const err = { code: 'PT429', message: 'You\'ve sent a lot of enquiries in the last hour. Please wait a while and try again.' }
    expect(writeErrorMessage(err, 'Failed to send enquiry.')).toBe(err.message)
  })

  it('falls back for any other error, without leaking its message', () => {
    expect(writeErrorMessage({ code: '42501', message: 'new row violates row-level security policy' }, 'Failed to send enquiry.'))
      .toBe('Failed to send enquiry.')
    expect(writeErrorMessage(new TypeError('Failed to fetch'), 'Failed to send enquiry.')).toBe('Failed to send enquiry.')
    expect(writeErrorMessage(undefined, 'Failed to send enquiry.')).toBe('Failed to send enquiry.')
  })
})
