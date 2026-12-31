import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'

const notifications = vi.hoisted(() => ({ value: null }))
vi.mock('../context/EnquiryNotificationsContext', () => ({
  useEnquiryNotifications: () => notifications.value
}))

import NewEnquiryToast, { TOAST_VISIBLE_MS } from './NewEnquiryToast'

function Where() {
  const location = useLocation()
  return <p data-testid="where">{location.pathname}|{location.state?.openReceived ? 'received' : ''}</p>
}

const renderToast = () => render(
  <MemoryRouter initialEntries={['/browse']}>
    <NewEnquiryToast />
    <Routes><Route path="*" element={<Where />} /></Routes>
  </MemoryRouter>
)

describe('NewEnquiryToast', () => {
  beforeEach(() => {
    notifications.value = {
      latest: { id: 'e9', message: '  Is the CNC lathe   still available? ' },
      dismissLatest: vi.fn()
    }
  })
  afterEach(() => vi.useRealTimers())

  it('renders nothing without a new enquiry', () => {
    notifications.value.latest = null
    renderToast()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows a tidy preview of the message', () => {
    renderToast()
    expect(screen.getByRole('status')).toHaveTextContent('New enquiry')
    expect(screen.getByText('Is the CNC lathe still available?')).toBeInTheDocument()
  })

  it('shortens long messages', () => {
    notifications.value.latest.message = 'x'.repeat(200)
    renderToast()
    expect(screen.getByText(/^x+…$/).textContent).toHaveLength(91)
  })

  it('tapping it opens the enquiry on the Received tab and dismisses it', () => {
    renderToast()
    fireEvent.click(screen.getByRole('button', { name: /New enquiry/ }))
    expect(screen.getByTestId('where')).toHaveTextContent('/enquiries/e9|received')
    expect(notifications.value.dismissLatest).toHaveBeenCalled()
  })

  it('hides itself after a few seconds', () => {
    vi.useFakeTimers()
    renderToast()
    act(() => { vi.advanceTimersByTime(TOAST_VISIBLE_MS) })
    expect(notifications.value.dismissLatest).toHaveBeenCalled()
  })
})
