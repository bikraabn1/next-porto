'use client'

import Image from 'next/image'
import { useMemo, useEffect } from 'react'
import { useChat, UIMessage } from '@ai-sdk/react'
import InputChat from './InputChat'
import Messages from './Messages'
import styles from './chat.module.css'

const STORAGE_KEY = 'jackson-bot-messages'
function getStoredMessages(): UIMessage[] {
  if (typeof window === 'undefined') return []
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved.filter(message => message && typeof message.id === 'string' && ['user', 'assistant', 'system'].includes(message.role) && Array.isArray(message.parts)) : []
  } catch { return [] }
}
export default function Chats() {
  const stored = useMemo(() => getStoredMessages(), [])
  const { messages, sendMessage, error, status } = useChat({ messages: stored, id: 'jackson-bot', onError: error => { if (process.env.NODE_ENV === 'development') console.error('Chat error:', error) } })
  useEffect(() => {
    if (messages.length) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)) } catch { /* Keep the conversation in memory when browser storage is unavailable. */ }
    }
  }, [messages])
  const loading = status === 'streaming' || status === 'submitted'
  return <div className={styles.chat}>
    <header className={styles.header}><Image src="/favicon-circle-red.png" alt="" width={36} height={36} /><div><h2>Jackson</h2><p>Ask about Bikra’s portfolio</p></div></header>
    {error && <p className={styles.error} role="alert">Unable to reach Jackson right now. Please try again.</p>}
    <Messages messages={messages} sendMessage={sendMessage} isLoading={loading} />
    <InputChat sendMessage={sendMessage} isLoading={loading} />
  </div>
}
