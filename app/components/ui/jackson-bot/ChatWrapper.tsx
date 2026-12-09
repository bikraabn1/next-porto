'use client'
import dynamic from 'next/dynamic'
import styles from './chat.module.css'

const Chats = dynamic(() => import('./Chats'), { ssr: false, loading: () => <div className={styles.loading} role="status"><span className="loading-indicator" />Getting Jackson ready…</div> })
export default function ChatWrapper() { return <Chats /> }
