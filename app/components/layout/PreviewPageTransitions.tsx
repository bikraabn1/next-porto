'use client'

import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import styles from './PreviewPageTransitions.module.css'

export default function PreviewPageTransitions({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const previewSession = useRef(false)
  const pending = useRef<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [covering, setCovering] = useState(false)

  useEffect(() => {
    if (pathname === '/test') previewSession.current = true
    if (pending.current === pathname) {
      pending.current = null
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCovering(false), 100)
    }
  }, [pathname])

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  function navigate(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const anchor = (event.target as Element).closest<HTMLAnchorElement>('a[href]')
    if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return
    const destination = new URL(anchor.href, window.location.href)
    if (destination.origin !== window.location.origin || destination.pathname === pathname || (!previewSession.current && destination.pathname !== '/test')) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    event.preventDefault()
    if (pending.current) return
    pending.current = destination.pathname
    setCovering(true)
    timer.current = setTimeout(() => {
      router.push(`${destination.pathname}${destination.search}${destination.hash}`)
      timer.current = setTimeout(() => {
        pending.current = null
        setCovering(false)
      }, 8000)
    }, 320)
  }

  return <div className={styles.root} onClickCapture={navigate}>{children}<div className={`${styles.cover} ${covering ? styles.covering : ''}`} aria-hidden="true"><span>bikra abna.</span></div><span className={styles.status} role="status">{covering ? 'Opening page…' : ''}</span></div>
}
