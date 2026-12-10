'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import styles from './entrance-loader.module.css'

export default function EntranceLoader() {
  const skipButton = useRef<HTMLButtonElement>(null)
  const release = useRef<(() => void) | null>(null)

  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.portoIntro !== 'pending') return
    const shell = document.querySelector<HTMLElement>('.site-shell')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const previouslyInert = shell?.inert || false
    if (shell) shell.inert = true
    skipButton.current?.focus({ preventScroll: true })
    let exitTimer: ReturnType<typeof setTimeout>
    let finished = false
    const started = performance.now()

    function finish() {
      if (finished) return
      finished = true
      clearTimeout(exitTimer)
      root.dataset.portoIntro = 'done'
      if (shell) shell.inert = previouslyInert
      try { sessionStorage.setItem('porto-intro-seen', '1') } catch { /* The intro still completes when storage is blocked. */ }
      if (document.activeElement === skipButton.current) {
        document.getElementById('main-content')?.focus({ preventScroll: true })
      }
    }

    function leave() {
      if (finished || root.dataset.portoIntro !== 'pending') return
      root.dataset.portoIntro = 'exiting'
      exitTimer = setTimeout(finish, 650)
    }

    function onMotionChange() { if (reduced.matches) finish() }
    release.current = finish
    reduced.addEventListener('change', onMotionChange)
    const maximum = setTimeout(leave, 1800)
    const ready = Promise.all([
      document.fonts.ready,
      document.readyState === 'complete' ? Promise.resolve() : new Promise<void>(resolve => window.addEventListener('load', () => resolve(), { once: true })),
    ])
    let readyTimer: ReturnType<typeof setTimeout>
    void ready.then(() => { if (!finished) readyTimer = setTimeout(leave, Math.max(0, 850 - (performance.now() - started))) })

    return () => {
      finished = true
      clearTimeout(maximum)
      clearTimeout(readyTimer)
      clearTimeout(exitTimer)
      reduced.removeEventListener('change', onMotionChange)
      if (shell) shell.inert = previouslyInert
      release.current = null
    }
  }, [])

  return <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Opening portfolio" onKeyDown={event => {
    if (event.key === 'Escape') release.current?.()
    if (event.key === 'Tab') { event.preventDefault(); skipButton.current?.focus({ preventScroll: true }) }
  }}>
    <div className={styles.identity} role="status" aria-label="Opening Bikra Abna’s portfolio">
      <div className={styles.emblem}><Image src="/favicon-circle-red.png" alt="" width={88} height={88} priority /><span className={styles.orbit} aria-hidden="true" /></div>
      <div className={styles.name}><span>bikra abna<span className={styles.dot}>.</span></span></div>
      <p>Fullstack development</p>
    </div>
    <button ref={skipButton} type="button" className={styles.skip} onClick={() => release.current?.()}>Skip intro <span aria-hidden="true">↗</span></button>
  </div>
}
