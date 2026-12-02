import { useEffect, useState } from 'react'
import { promptInstall, usePwaInstall } from '../lib/pwaInstall'

const DISMISS_KEY = 'pwa-install-dismissed-at'
const DISMISS_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000 // 3 days

function recentlyDismissed() {
  try {
    return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < DISMISS_COOLDOWN_MS
  } catch {
    return false
  }
}

/**
 * One-time nudge that slides in when the browser offers an install prompt.
 * "Not now" hides it for a few days; the always-available entry point is
 * Profile → Install app (InstallAppSheet). Both share lib/pwaInstall.js.
 */
export default function InstallButton() {
  const { canPrompt } = usePwaInstall()
  const [visible, setVisible] = useState(false)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (!canPrompt) {
      setVisible(false)
      return
    }
    if (recentlyDismissed()) return
    // slight delay so it slides in after the page settles instead of popping in on load
    const timeout = setTimeout(() => setVisible(true), 600)
    return () => clearTimeout(timeout)
  }, [canPrompt])

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      // storage blocked — just hide for this session
    }
    setClosing(true)
    setTimeout(() => {
      setVisible(false)
      setClosing(false)
    }, 220)
  }

  const installApp = async () => {
    const outcome = await promptInstall()
    if (outcome === 'accepted') {
      setVisible(false)
    } else {
      dismiss()
    }
  }

  if (!canPrompt || !visible) return null

  return (
    <>
      <style>{`
        @keyframes pwa-slide-in {
          from { transform: translateY(24px) scale(0.97); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes pwa-slide-out {
          from { transform: translateY(0) scale(1); opacity: 1; }
          to { transform: translateY(16px) scale(0.97); opacity: 0; }
        }
        .pwa-install-card {
          animation: pwa-slide-in 0.32s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .pwa-install-card.closing {
          animation: pwa-slide-out 0.2s ease-in forwards;
        }
        .pwa-install-btn:hover {
          opacity: 0.85;
        }
        .pwa-dismiss-btn:hover {
          background: var(--color-steel-line, #868781) !important;
          color: var(--color-ink, #1c1c1a) !important;
        }
        @media (max-width: 480px) {
          .pwa-install-card {
            left: 12px !important;
            right: 12px !important;
            bottom: 12px !important;
            width: auto !important;
          }
        }
      `}</style>
      <div
        className={`pwa-install-card${closing ? ' closing' : ''}`}
        role="dialog"
        aria-label="Install app"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 9999,
          width: '340px',
          maxWidth: 'calc(100vw - 24px)',
          background: 'var(--color-paper, #f0f0eb)',
          border: '1.5px solid var(--color-ink, #1c1c1a)',
          borderRadius: '4px',
          boxShadow: '3px 3px 0 rgba(28, 28, 26, 0.9)',
          padding: '18px',
          fontFamily: 'var(--font-body, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <div
            aria-hidden="true"
            style={{
              flexShrink: 0,
              width: '40px',
              height: '40px',
              borderRadius: '4px',
              background: 'var(--color-marketplace, #c9861f)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M12 3v12m0 0l-4-4m4 4l4-4M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2"
                stroke="var(--color-ink, #1c1c1a)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                margin: 0,
                fontSize: '14.5px',
                fontWeight: 600,
                color: 'var(--color-ink, #1c1c1a)',
                lineHeight: 1.35,
              }}
            >
              Install this app
            </p>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: '13px',
                color: 'var(--color-ink-soft, rgba(28, 28, 26, 0.62))',
                opacity: 0.7,
                lineHeight: 1.4,
              }}
            >
              Add it to your home screen for faster access and an app-like experience.
            </p>
          </div>

          <button
            onClick={dismiss}
            aria-label="Dismiss"
            className="pwa-dismiss-btn"
            style={{
              flexShrink: 0,
              width: '26px',
              height: '26px',
              borderRadius: '7px',
              border: 'none',
              background: 'transparent',
              color: 'var(--color-ink-soft, rgba(28, 28, 26, 0.62))',
              opacity: 0.45,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              lineHeight: 1,
              transition: 'background 0.15s ease, color 0.15s ease',
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
          <button
            onClick={dismiss}
            className="pwa-dismiss-btn"
            style={{
              flex: '0 0 auto',
              padding: '9px 14px',
              borderRadius: '8px',
              border: '1px solid var(--color-steel-line, #868781)',
              background: 'transparent',
              color: 'var(--color-ink, #1c1c1a)',
              fontSize: '13.5px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'background 0.15s ease',
            }}
          >
            Not now
          </button>
          <button
            onClick={installApp}
            className="pwa-install-btn"
            style={{
              flex: 1,
              padding: '9px 14px',
              borderRadius: '8px',
              border: 'none',
              background: 'var(--color-ink, #1c1c1a)',
              color: 'var(--color-paper, #f0f0eb)',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background 0.15s ease',
            }}
          >
            Install app
          </button>
        </div>
      </div>
    </>
  )
}