'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import type { FeatureSettings } from '@/app/public/datas/pages'
import ThemeToggle, { usePreviewTheme } from '@/app/components/site/ThemeToggle'
import styles from '@/app/components/site/portfolio.module.css'

export default function Navigation({ features }: { features?: FeatureSettings }) {
  const pathname = usePathname()
  const theme = usePreviewTheme()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const menus = [
    ...(features?.enableProjectsPage !== false ? [{ label: 'Work', href: '/projects' }] : []),
    { label: 'About', href: '/about' },
    ...(features?.enableExperiencePage !== false ? [{ label: 'Experience', href: '/experience' }] : []),
    ...(features?.enableJacksonBot !== false ? [{ label: 'Assistant', href: '/jackson-bot' }] : []),
  ]
  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [open])
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    setOpen(false)
    const destination = new URL(event.currentTarget.href)
    if (destination.pathname !== pathname || !destination.hash) return
    const target = document.getElementById(destination.hash.slice(1))
    if (!target) return
    event.preventDefault()
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    target.focus({ preventScroll: true })
    window.history.replaceState(null, '', destination.hash)
  }
  return <header className={styles.header}>
    <Link className={styles.wordmark} href="/" aria-label="Bikra Abna home" onClick={() => setOpen(false)}><Image className={styles.brandIcon} src="/favicon-circle-red.png" alt="" width={36} height={36} priority /><span className={styles.wordmarkText}>bikra abna<span className={styles.wordmarkDot}>.</span></span></Link>
    <nav id="site-navigation" className={`${styles.navigation} ${open ? styles.navigationOpen : ''}`} aria-label="Portfolio">{menus.map(menu => <Link key={menu.label} href={menu.href} onClick={navigate} aria-current={pathname === menu.href ? 'page' : undefined}>{menu.label}</Link>)}<Link className={styles.navContact} href="/about#contact" onClick={navigate}>Let’s talk <span aria-hidden="true">↗</span></Link></nav>
    <div className={styles.headerControls}><ThemeToggle theme={theme} /><button ref={trigger} className={styles.menuButton} type="button" aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(value => !value)}>{open ? 'Close menu' : 'Menu'}</button></div>
  </header>
}
