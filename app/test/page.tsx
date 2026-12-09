import type { Metadata } from 'next'
import Home from '../page'

export const metadata: Metadata = {
  title: 'Portfolio Design Preview',
  alternates: { canonical: '/test' },
  robots: { index: false, follow: false },
}

export default Home
