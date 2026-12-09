'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { PROJECT_DATAS } from '@/app/public/datas/projects'
import { EXPERIENCE_DATAS } from '@/app/public/datas/experiences'
import type { Project } from '@/app/types'
import styles from './workshop.module.css'
import Billiards from './Billiards'
import ResponsiveProjectPreview, { hasResponsivePreview } from './ResponsiveProjectPreview'
import ThemeToggle, { usePreviewTheme } from './ThemeToggle'

const featured = [PROJECT_DATAS[1], PROJECT_DATAS[2]]
const archive = PROJECT_DATAS.filter(project => !featured.includes(project))
const resumeUrl = `${process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:5173'}/api/cv.pdf?download=1`
const capabilities = [
  { title: 'Interfaces', items: ['React & TypeScript', 'Next.js', 'Tailwind CSS', 'Responsive component systems'] },
  { title: 'Real-time experiences', items: ['Socket.io & WebSockets', 'Zustand', 'Chat streaming', 'REST API integration'] },
  { title: 'Services & delivery', items: ['Python & FastAPI', 'PostgreSQL', 'Automated testing', 'Git & CI/CD'] },
]

function title(project: Project) {
  return project.title.replace('`', '’')
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M4 12h15m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function ProjectLinks({ project }: { project: Project }) {
  return <div className={styles.projectLinks}>
    {project.webLink && <a href={project.webLink} target="_blank" rel="noopener noreferrer">Visit website <Arrow diagonal /></a>}
    {project.githubLink && project.githubLink !== '#' && <a href={project.githubLink} target="_blank" rel="noopener noreferrer">View source <Arrow diagonal /></a>}
    {project.isInternal && !project.webLink && <span>Internal project · No public demo</span>}
  </div>
}

export default function PortfolioPreview() {
  const theme = usePreviewTheme()
  const root = useRef<HTMLElement>(null)
  const hero = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)
  const [selected, setSelected] = useState<Project | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const element = root.current
    if (!element) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let heroHeight = hero.current?.offsetHeight || window.innerHeight
    const update = () => {
      frame = 0
      element.style.setProperty('--scroll', reduced.matches ? '0' : String(Math.min(1, window.scrollY / heroHeight)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const onResize = () => {
      heroHeight = hero.current?.offsetHeight || window.innerHeight
      onScroll()
    }
    element.dataset.motion = 'enabled'
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).dataset.visible = 'true'
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })
    element.querySelectorAll('[data-reveal]').forEach(item => observer.observe(item))
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    reduced.addEventListener('change', onScroll)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      reduced.removeEventListener('change', onScroll)
      cancelAnimationFrame(frame)
      delete element.dataset.motion
    }
  }, [])

  useEffect(() => {
    const element = dialog.current
    if (!selected || !element) return
    element.showModal()
    element.scrollTop = 0
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = overflow
      lastTrigger.current?.focus()
    }
  }, [selected])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  function openProject(project: Project, trigger: HTMLElement) {
    lastTrigger.current = trigger
    setSelected(project)
  }

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    const destination = document.getElementById(event.currentTarget.hash.slice(1))
    if (!destination) return
    event.preventDefault()
    destination.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    window.history.replaceState(null, '', event.currentTarget.hash)
    setMenuOpen(false)
    destination.focus({ preventScroll: true })
  }

  return <main className={styles.page} ref={root} data-theme={theme}>
    <header className={styles.header}>
      <Link className={styles.wordmark} href="/test"><Image className={styles.brandIcon} src="/favicon-circle-red.png" alt="" width={36} height={36} /><span className={styles.wordmarkText}>bikra abna<span className={styles.wordmarkDot}>.</span></span></Link>
      <nav id="preview-navigation" className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ''}`} aria-label="Portfolio">
        <a href="#work" onClick={navigate}>Work <span>07</span></a>
        <a href="#about" onClick={navigate}>About</a>
        <a href="#career" onClick={navigate}>Experience</a>
        <a className={styles.navContact} href="#contact" onClick={navigate}>Let’s talk <Arrow diagonal /></a>
      </nav>
      <div className={styles.headerControls}><ThemeToggle theme={theme} />
<button ref={menuButton} className={styles.menuButton} type="button" aria-expanded={menuOpen} aria-controls="preview-navigation" onClick={() => setMenuOpen(value => !value)}>{menuOpen ? 'Close menu' : 'Menu'}</button>
      </div>
    </header>

    <section className={styles.hero} ref={hero} aria-labelledby="hero-title">
      <div className={styles.heroMeta}><span>Independent thinking. Fullstack development.</span><span>Portfolio / Selected work</span></div>
      <h1 id="hero-title" tabIndex={-1} className={styles.heroTitle}><span className={styles.titleLine}><span>Complex systems.</span></span><span className={styles.titleLine}><span>Clear interfaces<span className={styles.coral}>.</span></span></span></h1>
      <div className={styles.heroBottom}>
        <div className={styles.heroCopy}>
          <p>I’m Bikra Abna, a fullstack developer turning ideas into web applications people can actually use.</p>
          <a className={styles.primary} href="#work" onClick={navigate}>Explore my work <Arrow diagonal /></a>
          <a className={styles.heroAbout} href="#about" onClick={navigate}>A little about me</a>
        </div>
        <div className={styles.deck} aria-label="Featured project previews">
          <div className={styles.backCard} aria-hidden="true"><Image src={featured[1].imageLink} alt="" width={700} height={430} sizes="(max-width: 767px) 75vw, 500px" /></div>
          <button className={styles.frontCard} type="button" aria-haspopup="dialog" aria-label="Open Hisho AI project" onClick={event => openProject(featured[0], event.currentTarget)}>
            <span className={styles.previewBar}><span>Hisho AI</span><span>Product interface <Arrow diagonal /></span></span>
            <Image src={featured[0].imageLink} alt="Hisho AI application interface" width={900} height={550} priority sizes="(max-width: 767px) 85vw, 650px" />
            <span className={styles.previewCaption}>Real-time conversations, thoughtfully built.</span>
          </button>
          <span className={styles.deckNote}>A few things I’ve helped bring to life</span>
        </div>
      </div>
      <div className={styles.heroFooter}><span>Frontend · Backend · Everything in between</span><a href="#work" onClick={navigate}>Scroll to discover <span aria-hidden="true">↓</span></a></div>
    </section>

    <section id="work" tabIndex={-1} className={styles.work} aria-labelledby="work-title">
      <div className={styles.sectionHeading} data-reveal><p className={styles.sectionLabel}>01 / Selected work</p><h2 id="work-title">A little less talk.<br />A little more <span>building.</span></h2><p>Real applications. Different challenges.<br />Here’s where I’ve put my skills to work.</p></div>
      <div className={styles.projectStack}>
        {featured.map((project, index) => <article key={project.title} className={`${styles.featureCard} ${index === 1 ? styles.featureCardSecond : ''}`} style={{ '--card-order': index } as CSSProperties}>
          <div className={styles.featureCopy}>
            <div className={styles.featureMeta}><span>0{index + 1}</span><span>Team project</span></div>
            <div><h3>{index === 0 ? 'Hisho AI' : 'Lentera'}</h3><p className={styles.featureSubtitle}>{index === 0 ? 'A secretary for the everyday.' : 'A better way to find answers.'}</p></div>
            <p className={styles.contribution}>{index === 0 ? 'Real-time chat streaming and calendar interfaces for a Japanese AI secretary application.' : 'Chatbot interactions and application state for PLN’s internal HR and HC assistants.'}</p>
            <div className={styles.featureBottom}><span>{index === 0 ? 'React · TypeScript · GraphQL' : 'Next.js · Socket.io · Zustand'}</span><button type="button" aria-haspopup="dialog" onClick={event => openProject(project, event.currentTarget)}>Project notes <Arrow diagonal /></button></div>
          </div>
          <button className={styles.featureMedia} type="button" aria-label={`Open ${title(project)} project`} aria-haspopup="dialog" onClick={event => openProject(project, event.currentTarget)}><Image src={project.imageLink} alt={`${title(project)} interface`} width={1000} height={700} sizes="(max-width: 767px) 90vw, 60vw" /><span className={styles.mediaArrow}><Arrow diagonal /></span></button>
        </article>)}
      </div>
      <Billiards />
      <details className={styles.archive}>
        <summary><span>More from the archive <span className={styles.archiveCount}>05</span></span><span className={styles.archivePlus} aria-hidden="true">+</span></summary>
        <div className={styles.archiveRows}>{archive.map((project, index) => <button type="button" key={project.title} aria-haspopup="dialog" className={styles.archiveRow} onClick={event => openProject(project, event.currentTarget)}><span className={styles.archiveNumber}>{String(index + 3).padStart(2, '0')}</span><span>{title(project)}</span><span className={styles.archiveTech}>{project.techStack.slice(0, 2).join(' / ')}</span><Arrow diagonal /></button>)}</div>
      </details>
      <Link href="/projects" className={styles.archiveLink}>View complete project archive <Arrow diagonal /></Link>
    </section>

    <section id="about" tabIndex={-1} className={styles.about} aria-labelledby="about-title">
      <div className={styles.aboutIntro} data-reveal><p className={styles.sectionLabel}>02 / Behind the work</p><h2 id="about-title">A developer.<br />A curious mind.<br /><span>Always building.</span></h2></div>
      <div className={styles.aboutCopy} data-reveal><p>I like figuring out how things work. Then making them work a little better.</p><p>I’m Bikra Abna Filqiyast Dzaki. I work across frontend and backend development, with experience in real-time applications, AI feature integration, and automated testing.</p><p>From a responsive layout to a streaming conversation, I care about the details that make an application feel right.</p><a href={resumeUrl} download="Bikra_Abna_CV.pdf" className={styles.outlineButton}>Download resume <span aria-hidden="true">↓</span></a></div>
      <div id="capabilities" tabIndex={-1} className={styles.capabilities} aria-label="Capabilities">{capabilities.map((group, index) => <details key={group.title} className={styles.capability} open={index === 0} data-reveal style={{ '--delay': `${index * 70}ms` } as CSSProperties}><summary><span className={styles.capabilityNumber}>0{index + 1}</span><span>{group.title}</span><span className={styles.capabilityPlus} aria-hidden="true">+</span></summary><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></details>)}</div>
    </section>

    <section id="career" tabIndex={-1} className={styles.career} aria-labelledby="career-title">
      <div className={styles.careerHeading} data-reveal><p className={styles.sectionLabel}>03 / Along the way</p><h2 id="career-title">Good work comes<br />from <span>doing the work.</span></h2><Link href="/experience" className={styles.outlineButton}>Full experience <Arrow diagonal /></Link></div>
      <ol className={styles.timeline}>{EXPERIENCE_DATAS.slice(0, 3).map((experience, index) => <li key={experience.company} data-reveal style={{ '--delay': `${index * 70}ms` } as CSSProperties}><p className={styles.period}>{experience.period}</p><h3>{experience.role}</h3><p className={styles.company}>{experience.company}</p><p className={styles.experienceDescription}>{experience.highlights[0]}</p></li>)}</ol>
    </section>

    <footer id="contact" tabIndex={-1} className={styles.contact}>
      <div className={styles.contactTop}><p className={styles.sectionLabel}>04 / Your turn</p><p>Have a project, a role,<br />or just a good question?</p></div>
      <h2 data-reveal>Let’s make<br /><span>something work.</span></h2>
      <div className={styles.contactActions}><a href="https://linkedin.com/in/bikraabna" target="_blank" rel="noopener noreferrer" className={styles.primary}>Talk on LinkedIn <Arrow diagonal /></a><a href="https://github.com/bikraabna" target="_blank" rel="noopener noreferrer" className={styles.githubLink}>Find me on GitHub <Arrow diagonal /></a></div>
      <div className={styles.footerBottom}><span>Bikra Abna Filqiyast Dzaki</span><Link href="/">Current portfolio <Arrow diagonal /></Link><a href="#hero-title" onClick={navigate}>Back to top ↑</a></div>
    </footer>

    <dialog ref={dialog} className={styles.dialog} aria-labelledby="project-dialog-title" onCancel={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) setSelected(null) }}>
      {selected && <div className={styles.dialogInner}><header className={styles.dialogHeader}><span>Project notes</span><button type="button" autoFocus aria-label="Close project" onClick={() => setSelected(null)}>Close <span aria-hidden="true">×</span></button></header><h2 id="project-dialog-title">{title(selected)}</h2>{selected.webLink && hasResponsivePreview(selected.webLink) ? <ResponsiveProjectPreview url={selected.webLink} name={title(selected)} /> : <Image className={styles.dialogImage} src={selected.imageLink} alt={`${title(selected)} interface`} width={1000} height={650} sizes="(max-width: 767px) 90vw, 700px" />}<p className={styles.dialogLabel}>{selected.isInternal ? 'Team project / My contribution' : 'Personal project'}</p><p className={styles.dialogDescription}>{selected.title.includes('Portfolio') ? 'My personal portfolio, built with Next.js, React, TypeScript, and Tailwind CSS.' : selected.description}</p><ul className={styles.tags} aria-label="Technologies">{selected.techStack.map(tech => <li key={tech}>{tech}</li>)}</ul><ProjectLinks project={selected} /></div>}
    </dialog>
  </main>
}
