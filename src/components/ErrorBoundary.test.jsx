import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ErrorBoundary from './ErrorBoundary'

let shouldThrow
function Flaky() {
  if (shouldThrow) throw new Error('boom')
  return <p>Screen content</p>
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldThrow = true
    // React and reportError both log the caught error; keep test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => vi.restoreAllMocks())

  it('shows a recovery message instead of crashing, and reports the error', () => {
    render(<ErrorBoundary><Flaky /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(console.error).toHaveBeenCalledWith('[DID] Unhandled error', expect.any(Error), expect.any(Object))
  })

  it('"Try again" renders the children again', async () => {
    render(<ErrorBoundary><Flaky /></ErrorBoundary>)
    shouldThrow = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.getByText('Screen content')).toBeInTheDocument()
  })

  it('clears the error when resetKey changes (navigating away)', () => {
    const { rerender } = render(<ErrorBoundary resetKey="/a"><Flaky /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    shouldThrow = false
    rerender(<ErrorBoundary resetKey="/b"><Flaky /></ErrorBoundary>)
    expect(screen.getByText('Screen content')).toBeInTheDocument()
  })

  it('full-page fallback offers only a reload', () => {
    render(<ErrorBoundary fullPage><Flaky /></ErrorBoundary>)
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload app' })).toBeInTheDocument()
  })
})
