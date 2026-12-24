import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from './AuthContext'
import { getUnreadEnquiryCount, subscribeToReceivedEnquiries } from '../lib/api/enquiries'

const EnquiryNotificationsContext = createContext(null)

export function useEnquiryNotifications() {
  const context = useContext(EnquiryNotificationsContext)
  if (!context) {
    throw new Error('useEnquiryNotifications must be used within EnquiryNotificationsProvider')
  }
  return context
}

/**
 * In-app enquiry notifications for the signed-in user:
 * - `unreadCount`: received enquiries not yet read (Enquiries tab badge),
 *   kept live by Supabase Realtime and re-counted whenever the app comes
 *   back to the foreground, since the socket may have dropped meanwhile;
 * - `latest`: the newest enquiry that arrived while the app was open (the
 *   "New enquiry" toast), until dismissed.
 */
export function EnquiryNotificationsProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [unreadCount, setUnreadCount] = useState(0)
  const [latest, setLatest] = useState(null)

  const refresh = useCallback(async () => {
    if (!userId) return
    try {
      setUnreadCount(await getUnreadEnquiryCount(userId))
    } catch (err) {
      // Non-fatal: the badge just keeps its last value.
      console.error('Error loading unread enquiries:', err)
    }
  }, [userId])

  useEffect(() => {
    setUnreadCount(0)
    setLatest(null)
    if (!userId) return

    refresh()
    const unsubscribe = subscribeToReceivedEnquiries(userId, {
      onInsert: enquiry => setLatest({ id: enquiry.id, message: enquiry.message }),
      onChange: refresh
    })
    const onVisible = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [userId, refresh])

  const dismissLatest = useCallback(() => setLatest(null), [])

  const value = useMemo(
    () => ({ unreadCount, latest, dismissLatest, refresh }),
    [unreadCount, latest, dismissLatest, refresh]
  )

  return (
    <EnquiryNotificationsContext.Provider value={value}>
      {children}
    </EnquiryNotificationsContext.Provider>
  )
}
