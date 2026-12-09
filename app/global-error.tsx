'use client'
import './globals.css'
import { interTight } from './fonts'
import { usePreviewTheme } from './components/site/ThemeToggle'
export default function GlobalError({ reset }: { reset: () => void }) {
  const theme = usePreviewTheme()
  return <html lang="en"><body className={interTight.variable}><div className="site-shell" data-theme={theme}><main className="status-page"><p className="page-kicker">Something didn’t load</p><h1>Let’s give it<br /><span>another try.</span></h1><p>The portfolio is temporarily unavailable. Please try again in a moment.</p><div className="status-actions"><button className="site-button site-button-primary" type="button" onClick={reset}>Try again ↻</button><button className="site-button" type="button" onClick={() => window.location.assign('/')}>Reload portfolio ↗</button></div></main></div></body></html>
}
