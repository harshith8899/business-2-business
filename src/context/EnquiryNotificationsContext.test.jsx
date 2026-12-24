import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act, waitFor } from '@testing-library/react'

const auth = vi.hoisted(() => ({ value: { user: { id: 'u1' } } }))
vi.mock('./AuthContext', () => ({ useAuth: () => auth.value }))

const api = vi.hoisted(() => ({
  count: 0,
  handlers: null,
  unsubscribe: null,
  getUnreadEnquiryCount: null,
  subscribeToReceivedEnquiries: null
}))
vi.mock('../lib/api/enquiries', () => ({
  getUnreadEnquiryCount: (...args) => api.getUnreadEnquiryCount(...args),
  subscribeToReceivedEnquiries: (...args) => api.subscribeToReceivedEnquiries(...args)
}))

import { EnquiryNotificationsProvider, useEnquiryNotifications } from './EnquiryNotificationsContext'

function Probe() {
  const { unreadCount, latest } = useEnquiryNotifications()
  return (
    <>
      <p data-testid="count">{unreadCount}</p>
      <p data-testid="latest">{latest ? `${latest.id}:${latest.message}` : 'none'}</p>
    </>
  )
}

const renderProvider = () => render(<EnquiryNotificationsProvider><Probe /></EnquiryNotificationsProvider>)

describe('EnquiryNotificationsProvider', () => {
  beforeEach(() => {
    auth.value = { user: { id: 'u1' } }
    api.count = 2
    api.unsubscribe = vi.fn()
    api.getUnreadEnquiryCount = vi.fn(async () => api.count)
    api.subscribeToReceivedEnquiries = vi.fn((profileId, handlers) => {
      api.handlers = handlers
      return api.unsubscribe
    })
  })

  it('loads the unread count and subscribes to the signed-in user\'s received enquiries', async () => {
    renderProvider()
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('2'))
    expect(api.getUnreadEnquiryCount).toHaveBeenCalledWith('u1')
    expect(api.subscribeToReceivedEnquiries).toHaveBeenCalledWith('u1', expect.any(Object))
  })

  it('a new enquiry sets `latest` and re-counts', async () => {
    renderProvider()
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('2'))

    api.count = 3
    await act(async () => {
      api.handlers.onInsert({ id: 'e9', message: 'Is the lathe still available?' })
      api.handlers.onChange()
    })

    expect(screen.getByTestId('latest')).toHaveTextContent('e9:Is the lathe still available?')
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('3'))
  })

  it('re-counts when the app comes back to the foreground', async () => {
    renderProvider()
    await waitFor(() => expect(api.getUnreadEnquiryCount).toHaveBeenCalledTimes(1))

    api.count = 5
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('5'))
  })

  it('does nothing when signed out, and unsubscribes on sign-out', async () => {
    const { rerender } = renderProvider()
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('2'))

    auth.value = { user: null }
    rerender(<EnquiryNotificationsProvider><Probe /></EnquiryNotificationsProvider>)

    expect(api.unsubscribe).toHaveBeenCalled()
    expect(screen.getByTestId('count')).toHaveTextContent('0')
    expect(api.subscribeToReceivedEnquiries).toHaveBeenCalledTimes(1)
  })

  it('keeps the last count if loading fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    api.getUnreadEnquiryCount = vi.fn(async () => { throw new Error('offline') })
    renderProvider()
    await waitFor(() => expect(api.getUnreadEnquiryCount).toHaveBeenCalled())
    expect(screen.getByTestId('count')).toHaveTextContent('0')
    vi.restoreAllMocks()
  })
})
