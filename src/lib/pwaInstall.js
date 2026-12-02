import { useSyncExternalStore } from 'react'

/**
 * Single owner of the browser's PWA install prompt.
 *
 * `beforeinstallprompt` fires once per page load (Chromium only), often
 * before React mounts — so it's captured here at module load (imported from
 * main.jsx) and shared with every consumer: the auto-popup InstallButton and
 * the always-available "Install app" row in Profile.
 *
 * Safari/iOS and Firefox never fire it; consumers fall back to manual
 * "Add to Home Screen" instructions there (see InstallAppSheet).
 */
let deferredPrompt = null
let installed = false
const listeners = new Set()

function emit() {
  listeners.forEach(listener => listener())
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    installed = true
    emit()
  })
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Whether the app is currently running as an installed PWA. */
export function isStandalone() {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
}

export function isIOS() {
  if (typeof navigator === 'undefined') return false
  // iPadOS 13+ reports itself as Mac; touch support tells them apart.
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

/**
 * Shows the native install prompt. Resolves to 'accepted' | 'dismissed', or
 * 'unavailable' when the browser hasn't offered one (use instructions then).
 */
export async function promptInstall() {
  const prompt = deferredPrompt
  if (!prompt) return 'unavailable'
  // A captured prompt can only be shown once.
  deferredPrompt = null
  emit()
  prompt.prompt()
  const { outcome } = await prompt.userChoice
  return outcome
}

/** `{ canPrompt, installed }` — re-renders when either changes. */
export function usePwaInstall() {
  const canPrompt = useSyncExternalStore(subscribe, () => !!deferredPrompt, () => false)
  const isInstalled = useSyncExternalStore(subscribe, () => installed || isStandalone(), () => false)
  return { canPrompt, installed: isInstalled }
}
