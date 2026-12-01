import { useEffect, useState } from 'react'
import { isIOS, promptInstall, usePwaInstall } from '../lib/pwaInstall'
import './InstallAppSheet.css'

const IOS_STEPS = [
  <>Tap the <strong>Share</strong> button in Safari's toolbar</>,
  <>Scroll and choose <strong>Add to Home Screen</strong></>,
  <>Tap <strong>Add</strong></>
]

const BROWSER_STEPS = [
  <>Open your browser's <strong>menu</strong> (⋮ or ⋯)</>,
  <>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong></>,
  <>Confirm, then open DID from your home screen</>
]

/**
 * Bottom-sheet install popup behind Profile → Install app. Uses the native
 * prompt when the browser has offered one; otherwise (iOS Safari, Firefox,
 * or Chrome after the prompt was used up) shows manual steps.
 */
function InstallAppSheet({ onClose }) {
  const { canPrompt, installed } = usePwaInstall()
  const [installing, setInstalling] = useState(false)
  const [justInstalled, setJustInstalled] = useState(false)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleInstall = async () => {
    setInstalling(true)
    const outcome = await promptInstall()
    setInstalling(false)
    if (outcome === 'accepted') setJustInstalled(true)
  }

  const done = installed || justInstalled
  const steps = isIOS() ? IOS_STEPS : BROWSER_STEPS

  return (
    <div className="install-sheet__backdrop" onClick={onClose}>
      <div
        className="install-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-sheet-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="install-sheet__icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2" />
          </svg>
        </div>

        <h2 id="install-sheet-title" className="install-sheet__title">
          {done ? 'DID is installed' : 'Install the DID app'}
        </h2>
        <p className="install-sheet__hint">
          {done
            ? 'Open it any time from your home screen or app list.'
            : 'Open DID straight from your home screen — full screen, faster to load, no browser tabs.'}
        </p>

        {!done && !canPrompt && (
          <ol className="install-sheet__steps">
            {steps.map((step, i) => (
              <li key={i} className="install-sheet__step">
                <span className="install-sheet__step-num">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        )}

        <div className="install-sheet__actions">
          {!done && canPrompt && (
            <button type="button" className="btn btn--primary btn--block" onClick={handleInstall} disabled={installing}>
              {installing ? 'Opening…' : 'Install app'}
            </button>
          )}
          <button type="button" className={`btn btn--block ${done || !canPrompt ? 'btn--primary' : 'btn--ghost'}`} onClick={onClose}>
            {done || !canPrompt ? 'Got it' : 'Not now'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default InstallAppSheet
