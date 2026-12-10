'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import styles from './entrance-loader.module.css'

export default function EntranceLoader() {
  const skipButton = useRef<HTMLButtonElement>(null)
  const emblem = useRef<HTMLDivElement>(null)
  const name = useRef<HTMLDivElement>(null)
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
    const animations: Animation[] = []
    const started = performance.now()

    function finish() {
      if (finished) return
      finished = true
      const restoreFocus = document.activeElement === skipButton.current
      clearTimeout(exitTimer)
      root.dataset.portoIntro = 'done'
      animations.forEach(animation => animation.cancel())
      if (shell) shell.inert = previouslyInert
      try { sessionStorage.setItem('porto-intro-seen', '1') } catch { /* The intro still completes when storage is blocked. */ }
      if (restoreFocus) {
        document.getElementById('main-content')?.focus({ preventScroll: true })
      }
    }

    function leave() {
      if (finished || root.dataset.portoIntro !== 'pending') return
      const brand = document.querySelector<HTMLAnchorElement>('a[aria-label="Bikra Abna home"]')
      const destinations = [brand?.querySelector('img'), brand?.querySelector('span')]
      const sources = [emblem.current, name.current]
      sources.forEach((source, index) => {
        const destination = destinations[index]
        if (!source || !destination) return
        const from = source.getBoundingClientRect()
        const to = destination.getBoundingClientRect()
        if (!from.width || !to.width) return
        animations.push(source.animate([
          { transform: 'none' },
          { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})` },
        ], { duration: 950, easing: 'cubic-bezier(.76, 0, .24, 1)', fill: 'forwards' }))
      })
      root.dataset.portoIntro = 'exiting'
      exitTimer = setTimeout(finish, 1000)
    }

    function onMotionChange() { if (reduced.matches) finish() }
    function onResize() { if (root.dataset.portoIntro === 'exiting') finish() }
    release.current = finish
    reduced.addEventListener('change', onMotionChange)
    window.addEventListener('resize', onResize)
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
      animations.forEach(animation => animation.cancel())
      reduced.removeEventListener('change', onMotionChange)
      window.removeEventListener('resize', onResize)
      if (shell) shell.inert = previouslyInert
      release.current = null
    }
  }, [])

  return <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Opening portfolio" onKeyDown={event => {
    if (event.key === 'Escape') release.current?.()
    if (event.key === 'Tab') { event.preventDefault(); skipButton.current?.focus({ preventScroll: true }) }
  }}>
    <div className={styles.backdrop} aria-hidden="true" />
    <div className={styles.identity} role="status" aria-label="Opening Bikra Abna’s portfolio">
      <div className={styles.brand}><div className={styles.emblem} ref={emblem}><Image src="/favicon-circle-red.png" alt="" width={88} height={88} priority /></div>
      <div className={styles.name} ref={name}><span>bikra abna<span className={styles.dot}>.</span></span></div></div>
      <p>Fullstack development</p>
    </div>
    <button ref={skipButton} type="button" className={styles.skip} onClick={() => release.current?.()}>Skip intro <span aria-hidden="true">↗</span></button>
  </div>
}
