'use client'
import { useEffect } from 'react'
import Link from 'next/link'
export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { if (process.env.NODE_ENV === 'development') console.error('Unhandled runtime error:', error) }, [error])
  return <main className="status-page"><p className="page-kicker">Something didn’t load</p><h1>Let’s give it<br /><span>another try.</span></h1><p>The portfolio couldn’t load this page. Try again, or head back home.</p><div className="status-actions"><button className="site-button site-button-primary" type="button" onClick={reset}>Try again ↻</button><Link className="site-button" href="/">Back to home ↗</Link></div></main>
}
