'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { FeatureSettings } from '@/app/public/datas/pages'
import Navigation from '@/app/components/ui/navigation/Navigation'
import { usePreviewTheme } from './ThemeToggle'

export default function SiteShell({ children, features }: { children: ReactNode; features: FeatureSettings }) {
  const theme = usePreviewTheme()
  const pathname = usePathname()
  return <div className="site-shell" data-theme={theme} data-home={pathname === '/' ? 'true' : undefined}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Navigation features={features} />
    <div id="main-content" tabIndex={-1}>{children}</div>
    {pathname !== '/' && <footer className="site-footer"><Link href="/">bikra abna.</Link><span>Fullstack development, with attention to the details.</span><div><a href="https://github.com/bikraabna" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://linkedin.com/in/bikraabna" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></div></footer>}
  </div>
}
