import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ChatWrapper from '../components/ui/jackson-bot/ChatWrapper'
import { getFeatureSettings } from '../public/datas/pages'

export const metadata: Metadata = { title: 'Jackson assistant', description: 'Ask about Bikra Abna’s projects, skills, and experience.', alternates: { canonical: '/jackson-bot' } }

export default async function JacksonBotPage() {
  const features = await getFeatureSettings()
  if (!features.enableJacksonBot) notFound()
  return <main className="site-page"><header className="page-heading"><div><p className="page-kicker">Jackson / Portfolio assistant</p><h1>A conversation<br />about <span>the work.</span></h1></div><p>Ask about my projects, the tools I use, or what I’ve been working on.</p></header><ChatWrapper /></main>
}
