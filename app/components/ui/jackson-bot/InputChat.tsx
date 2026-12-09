'use client'

import { useState } from 'react'
import type { SyntheticEvent } from 'react'
import styles from './chat.module.css'

type Props = { sendMessage: (message: { text: string }) => Promise<void>; isLoading?: boolean }
export default function InputChat({ sendMessage, isLoading }: Props) {
  const [input, setInput] = useState('')
  async function submit(event: SyntheticEvent) {
    event.preventDefault()
    if (!input.trim() || isLoading) return
    const text = input.trim()
    setInput('')
    try { await sendMessage({ text }) } catch { setInput(text) }
  }
  return <form className={styles.composer} onSubmit={submit}><label htmlFor="jackson-message">Your message</label><div className={styles.inputRow}><input id="jackson-message" value={input} onChange={event => setInput(event.target.value)} disabled={isLoading} placeholder="Ask about a project or skill…" autoComplete="off" /><button type="submit" disabled={!input.trim() || isLoading}>{isLoading ? 'Sending…' : 'Send'}</button></div></form>
}
