'use client'

import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import styles from './portfolio.module.css'

let memoryTheme: string | null = null
function snapshot() {
  if (memoryTheme) return memoryTheme
  try {
    const saved = localStorage.getItem('porto-theme') || localStorage.getItem('porto-preview-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* Private browsing can block storage. */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
function subscribe(update: () => void) {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  window.addEventListener('porto-theme-change', update)
  window.addEventListener('storage', update)
  media.addEventListener('change', update)
  return () => {
    window.removeEventListener('porto-theme-change', update)
    window.removeEventListener('storage', update)
    media.removeEventListener('change', update)
  }
}
export function usePreviewTheme() {
  return useSyncExternalStore(subscribe, snapshot, () => 'light')
}

export default function ThemeToggle({ theme }: { theme: string }) {
  function toggle() {
    const apply = () => {
      memoryTheme = theme === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem('porto-theme', memoryTheme) } catch { /* Keep the theme for this tab when storage is unavailable. */ }
      flushSync(() => window.dispatchEvent(new Event('porto-theme-change')))
    }
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(apply)
    } else apply()
  }
  return <button className={styles.themeToggle} type="button" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} aria-pressed={theme === 'dark'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{theme === 'dark' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.7 13.1A8.6 8.6 0 0 1 10.9 3.3 8.7 8.7 0 1 0 20.7 13.1Z" />}</svg></button>
}
