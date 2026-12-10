import type { Metadata } from 'next'
import { getPageSettings, type CapabilityGroup, type HomePageSettings, type PortfolioSkills } from '../public/datas/pages'
import styles from './about.module.css'
import ContactForm from './ContactForm'

export const metadata: Metadata = {
  title: 'About',
  description: 'Meet Bikra Abna, a fullstack developer building responsive interfaces, real-time experiences, and web services. Get in touch about your next project.',
  alternates: { canonical: '/about' },
}

const fallbackCapabilities = [
  { title: 'Interfaces', skills: [{ name: 'React & TypeScript' }, { name: 'Next.js' }, { name: 'Responsive design' }] },
  { title: 'Real-time experiences', skills: [{ name: 'Socket.io' }, { name: 'Chat streaming' }, { name: 'REST API integration' }] },
  { title: 'Services & delivery', skills: [{ name: 'Python & FastAPI' }, { name: 'PostgreSQL' }, { name: 'Automated testing' }] },
]

export const dynamic = 'force-dynamic'

export default async function AboutPage() {
  const [settings, groups, skills] = await Promise.all([
    getPageSettings<HomePageSettings>('home'),
    getPageSettings<CapabilityGroup[]>('capabilities'),
    getPageSettings<PortfolioSkills>('skills'),
  ])
  const capabilities = skills ? [{ title: 'Hard skills', skills: skills.hardSkills.map(name => ({ name })) }, { title: 'Soft skills', skills: skills.softSkills.map(name => ({ name })) }].filter(group => group.skills.length) : groups?.length ? groups : fallbackCapabilities
  const cmsUrl = process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:5173'
  const configuredResume = settings?.resumeUrl
  const resumeUrl = !configuredResume || configuredResume === '/bikraabna.pdf'
    ? `${cmsUrl}/api/cv.pdf?download=1`
    : configuredResume.startsWith('/api/') ? `${cmsUrl}${configuredResume}` : configuredResume

  const contactAvailable = Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD && process.env.CONTACT_TO_EMAIL && process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)

  return <main className="site-page">
    <header className="page-heading"><div><p className="page-kicker">About / Behind the work</p><h1>A curious mind.<br /><span>Always building.</span></h1></div><p>I’m Bikra Abna. I build web applications, from the first interface to the services behind it.</p></header>
    <section className={styles.profile} aria-labelledby="profile-title">
      <div><p className="page-kicker">A little about me</p><h2 id="profile-title">Details make<br />the difference.</h2></div>
      <div className={styles.copy}><p>{settings?.bio || 'I’m Bikra Abna Filqiyast Dzaki. I work across frontend and backend development, with experience in real-time applications, AI feature integration, and automated testing.'}</p><p>I like figuring out how things work. Then making them work a little better. That can mean a layout that feels right on a phone, a conversation that streams smoothly, or a service that connects everything together.</p><div className="resume-actions"><a href={resumeUrl} download="Bikra_Abna_CV_ID.pdf" className="site-button" lang="id">Unduh CV · ID <span aria-hidden="true">↓</span></a><a href={`${cmsUrl}/api/cv.pdf?lang=en&download=1`} download="Bikra_Abna_CV_EN.pdf" className="site-button">Download CV · EN <span aria-hidden="true">↓</span></a></div></div>
    </section>
    <section className={styles.approach} aria-labelledby="approach-title"><div><p className="page-kicker">How I work</p><h2 id="approach-title">Understand it.<br />Build it. Refine it.</h2></div><div className={styles.steps}><article><span>01</span><h3>Start with the problem</h3><p>Understand who will use it, what they need, and where the difficult parts are.</p></article><article><span>02</span><h3>Connect the pieces</h3><p>Build the interface and services together, with care for different screens and everyday interactions.</p></article><article><span>03</span><h3>Check the details</h3><p>Test the important flows, listen to feedback, and keep improving what people actually use.</p></article></div></section>
    {capabilities.length > 0 && <section className={styles.skills} aria-labelledby="skills-title"><div><p className="page-kicker">What I work with</p><h2 id="skills-title">Across the stack.</h2></div><div className={styles.groups}>{capabilities.map(group => <article key={group.title}><h3>{group.title}</h3><ul className="site-tags">{group.skills.map(skill => <li key={skill.name}>{skill.name}</li>)}</ul></article>)}</div></section>}
    <section id="contact" tabIndex={-1} className={styles.contact} aria-labelledby="contact-title"><div><p className="page-kicker">Your turn</p><h2 id="contact-title">What are you<br />working on?</h2><p>A project, a role, or a question. Tell me a little about it.</p><a className={styles.email} href="mailto:bikraabn@gmail.com">bikraabn@gmail.com ↗</a><div className={styles.socials}><a href="https://linkedin.com/in/bikraabna" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="https://github.com/bikraabna" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div></div><ContactForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ''} available={contactAvailable} /></section>
  </main>
}
