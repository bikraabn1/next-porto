'use client'

import Script from 'next/script'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { usePreviewTheme } from '../components/site/ThemeToggle'
import styles from './contact-form.module.css'

interface Turnstile {
  render: (element: HTMLElement, options: {
    sitekey: string; theme: string; size: string; action: string;
    callback: (token: string) => void;
    'expired-callback': () => void; 'error-callback': () => void;
  }) => string
  remove: (id: string) => void
  reset: (id: string) => void
}

declare global { interface Window { turnstile?: Turnstile } }

export default function ContactForm({ siteKey, available }: { siteKey: string; available: boolean }) {
  const theme = usePreviewTheme()
  const container = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const token = useRef('')
  const sending = useRef(false)
  const [scriptReady, setScriptReady] = useState(false)
  const [scriptAttempt, setScriptAttempt] = useState(0)
  const [verifiedTheme, setVerifiedTheme] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [notice, setNotice] = useState('')
  const [verificationError, setVerificationError] = useState(false)

  useEffect(() => {
    if (window.location.hash !== '#contact') return
    // The streamed section can arrive after Next.js attempts its hash scroll.
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById('contact')
      section?.scrollIntoView({ behavior: 'instant', block: 'start' })
      section?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (!available || !scriptReady || !container.current || !window.turnstile) return
    const turnstile = window.turnstile
    const element = container.current
    let currentSize = ''
    const observer = new ResizeObserver(() => {
      const size = element.clientWidth < 300 ? 'compact' : 'flexible'
      if (size === currentSize) return
      currentSize = size
      if (widget.current !== null) turnstile.remove(widget.current)
      token.current = ''
      setVerifiedTheme(null)
      widget.current = turnstile.render(element, {
        sitekey: siteKey, theme, size, action: 'contact',
        callback: value => { token.current = value; setVerifiedTheme(theme); setVerificationError(false) },
        'expired-callback': () => { token.current = ''; setVerifiedTheme(null) },
        'error-callback': () => { token.current = ''; setVerifiedTheme(null); setVerificationError(true) },
      })
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      if (widget.current !== null) turnstile.remove(widget.current)
      widget.current = null
      token.current = ''
    }
  }, [available, scriptReady, siteKey, theme])

  function retryVerification() {
    setVerificationError(false)
    if (widget.current !== null) window.turnstile?.reset(widget.current)
    else {
      setScriptReady(false)
      setScriptAttempt(attempt => attempt + 1)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!available || sending.current) return
    if (!token.current) { setStatus('error'); setNotice('Please complete the verification before sending.'); return }
    const form = event.currentTarget
    const fields = new FormData(form)
    sending.current = true
    setStatus('sending')
    setNotice('Sending your message…')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fields.get('name'), email: fields.get('email'), message: fields.get('message'), turnstileToken: token.current }),
        signal: AbortSignal.timeout(35000),
      })
      const result = await response.json()
      if (!response.ok || result.ok !== true) {
        setStatus('error')
        setNotice(typeof result.error === 'string' ? result.error : 'Your message could not be sent. Please try again.')
      } else {
        form.reset()
        setStatus('success')
        setNotice('Your message has been sent. Thanks for getting in touch.')
      }
    } catch {
      setStatus('error')
      setNotice('Delivery could not be confirmed. Your message is still here. Try again later or email me directly.')
    } finally {
      sending.current = false
      token.current = ''
      setVerifiedTheme(null)
      if (widget.current !== null) window.turnstile?.reset(widget.current)
    }
  }

  return <>
    {available && <Script key={scriptAttempt} src={`https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&retry=${scriptAttempt}`} strategy="afterInteractive" onReady={() => setScriptReady(true)} onError={() => setVerificationError(true)} />}
    <form className={styles.form} onSubmit={submit} aria-label="Contact Bikra" aria-busy={status === 'sending'}>
      {!available && <div className={styles.unavailable}><p>The form isn’t available right now. You can reach me directly at <a href="mailto:bikraabn@gmail.com">bikraabn@gmail.com</a>.</p></div>}
      <fieldset disabled={!available || status === 'sending'}><legend className={styles.legend}>Send me a message</legend>
        <label htmlFor="contact-name">Your name</label><input id="contact-name" name="name" autoComplete="name" required maxLength={100} />
        <label htmlFor="contact-email">Email address</label><input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} />
        <label htmlFor="contact-message">What do you have in mind?</label><textarea id="contact-message" name="message" required maxLength={5000} rows={6} />
      </fieldset>
      <p className={styles.privacy}>Your details are used to receive and reply to this message.</p>
      {available && <div className={styles.verification}><div ref={container} />{!scriptReady && !verificationError && <p>Loading verification…</p>}{verificationError && <p role="alert">Verification couldn’t load. <button type="button" onClick={retryVerification}>Try again</button> or <a href="mailto:bikraabn@gmail.com">email me directly</a>.</p>}</div>}
      <button className="site-button site-button-primary" type="submit" disabled={!available || verifiedTheme !== theme || status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'} <span aria-hidden="true">↗</span></button>
      <p className={styles.status} role="status" aria-live="polite" data-state={status}>{notice}</p>
      <noscript>Please enable JavaScript to use this form, or email bikraabn@gmail.com directly.</noscript>
    </form>
  </>
}
