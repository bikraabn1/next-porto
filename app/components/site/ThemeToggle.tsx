'use client'

import { useState, useSyncExternalStore, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import styles from './portfolio.module.css'

let memoryTheme: string | null = null
let themeTransitionRunning = false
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
  const [switching, setSwitching] = useState(false)

  async function toggle(event: MouseEvent<HTMLButtonElement>) {
    if (themeTransitionRunning) return
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    let applied = false
    const apply = () => {
      if (applied) return
      applied = true
      memoryTheme = nextTheme
      try { localStorage.setItem('porto-theme', memoryTheme) } catch { /* Keep the theme for this tab when storage is unavailable. */ }
      flushSync(() => window.dispatchEvent(new Event('porto-theme-change')))
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { apply(); return }

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = bounds.left + bounds.width / 2
    const y = bounds.top + bounds.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const clips = [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
    const root = document.documentElement
    themeTransitionRunning = true
    setSwitching(true)
    root.dataset.themeTransition = 'radial'
    let veil: HTMLDivElement | undefined
    try {
      if (document.startViewTransition) {
        const transition = document.startViewTransition(apply)
        try {
          await transition.ready
          await root.animate({ clipPath: clips }, {
            duration: 850, easing: 'cubic-bezier(.65, 0, .25, 1)',
            pseudoElement: '::view-transition-new(root)',
          }).finished
        } finally {
          transition.skipTransition()
          await transition.finished.catch(() => {})
        }
      } else {
        veil = document.createElement('div')
        veil.className = 'theme-reveal-veil'
        veil.setAttribute('aria-hidden', 'true')
        veil.style.background = nextTheme === 'dark' ? '#082e30' : '#e6efef'
        document.body.appendChild(veil)
        await veil.animate({ clipPath: clips }, { duration: 550, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' }).finished
        apply()
        await veil.animate({ opacity: [1, 0] }, { duration: 250, fill: 'forwards' }).finished
      }
    } catch {
      apply()
    } finally {
      veil?.remove()
      delete root.dataset.themeTransition
      themeTransitionRunning = false
      setSwitching(false)
    }
  }
  return <button className={styles.themeToggle} type="button" onClick={toggle} disabled={switching} data-switching={switching} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} aria-pressed={theme === 'dark'}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{theme === 'dark' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.7 13.1A8.6 8.6 0 0 1 10.9 3.3 8.7 8.7 0 1 0 20.7 13.1Z" />}</svg></button>
}
