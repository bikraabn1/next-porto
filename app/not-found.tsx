import Link from 'next/link'
export default function NotFound() {
  return <main className="status-page"><p className="page-kicker">404 / Page not found</p><h1>A little<br /><span>off track.</span></h1><p>This page may have moved, or the address may be incomplete. Let’s get you back to the work.</p><div className="status-actions"><Link className="site-button site-button-primary" href="/">Back to home ↗</Link><a className="site-button" href="https://linkedin.com/in/bikraabna" target="_blank" rel="noopener noreferrer">Get in touch ↗</a></div></main>
}
