import type { Metadata } from 'next'
import localFont from 'next/font/local'
import PortfolioPreview from './Workshop'

const interTight = localFont({
  src: './inter-tight.ttf',
  variable: '--font-preview',
  weight: '100 900',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Portfolio Design Preview',
  description: 'Selected web applications and engineering work by Bikra Abna.',
  alternates: { canonical: '/test' },
  robots: { index: false, follow: false },
}

export default function TestPage() {
  return <div className={interTight.variable}><PortfolioPreview /></div>
}
