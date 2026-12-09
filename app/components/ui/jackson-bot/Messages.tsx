'use client'

import { useRef, useEffect } from 'react'
import type { UIMessage } from '@ai-sdk/react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import styles from './chat.module.css'

type Props = { messages: UIMessage[]; sendMessage?: (message: { text: string }) => Promise<void>; isLoading?: boolean }
const suggestions = ["What are Bikra's recent projects?", "Which tools does Bikra work with?", "Tell me about Bikra's experience", "How can I contact Bikra?"]
export default function Messages({ messages, sendMessage, isLoading }: Props) {
  const bottom = useRef<HTMLDivElement>(null)
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest' })
  }, [messages, isLoading])
  const last = messages[messages.length - 1]
  const typing = isLoading && (!last || last.role === 'user' || !last.parts.some(part => part.type === 'text' && part.text.length))
  return <div className={styles.messages} role="log" aria-label="Conversation with Jackson" aria-live="polite" aria-busy={Boolean(isLoading)}>
    {!messages.length ? <div className={styles.empty}><h3>What would you<br />like to know?</h3><p>Projects, experience, or the tools behind the work. Pick a question or write your own.</p><div className={styles.suggestions}>{suggestions.map(prompt => <button key={prompt} type="button" disabled={isLoading} onClick={() => { void sendMessage?.({ text: prompt }).catch(() => {}) }}>{prompt}</button>)}</div></div> : messages.map(message => <article key={message.id} className={`${styles.message} ${message.role === 'user' ? styles.user : ''}`}><span className={styles.messageLabel}>{message.role === 'user' ? 'You' : 'Jackson'}</span><div className={styles.bubble}>{message.parts.map((part, index) => part.type === 'text' ? <ReactMarkdown key={index} remarkPlugins={[remarkGfm]} components={{ a: props => <a {...props} target="_blank" rel="noopener noreferrer" /> }}>{part.text}</ReactMarkdown> : null)}</div></article>)}
    {typing && <p className={styles.typing} role="status">Jackson is thinking…</p>}
    <div ref={bottom} />
  </div>
}
