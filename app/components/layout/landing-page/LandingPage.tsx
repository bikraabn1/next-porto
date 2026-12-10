'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import type { ExperienceItem } from '@/app/public/datas/experiences'
import type { CapabilityGroup, FeatureSettings, HomePageSettings, PortfolioSkills } from '@/app/public/datas/pages'
import type { Project } from '@/app/types'
import styles from '@/app/components/site/portfolio.module.css'
import Billiards from '@/app/components/site/Billiards'
import ResponsiveProjectPreview from '@/app/components/site/ResponsiveProjectPreview'
import { projectPreview } from '@/app/public/datas/project-previews'
import { usePreviewTheme } from '@/app/components/site/ThemeToggle'

const defaultCapabilities = [
  { title: 'Interfaces', items: ['React & TypeScript', 'Next.js', 'Tailwind CSS', 'Responsive component systems'] },
  { title: 'Real-time experiences', items: ['Socket.io & WebSockets', 'Zustand', 'Chat streaming', 'REST API integration'] },
  { title: 'Services & delivery', items: ['Python & FastAPI', 'PostgreSQL', 'Automated testing', 'Git & CI/CD'] },
]

interface LandingPageProps {
  initialProjects: Project[]
  experiences: ExperienceItem[]
  pageSettings?: HomePageSettings
  capabilities?: CapabilityGroup[]
  skills?: PortfolioSkills
  features?: FeatureSettings
}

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

export default function LandingPage({ initialProjects, experiences, pageSettings, capabilities: capabilityGroups, features, skills }: LandingPageProps) {
  const pinned = initialProjects.filter(project => project.featured)
  const featured = (pinned.length ? pinned : initialProjects).slice(0, 2)
  const archive = initialProjects.filter(project => !featured.includes(project))
  const cmsUrl = process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:5173'
  const configuredResume = pageSettings?.resumeUrl
  const resumeUrl = !configuredResume || configuredResume === '/bikraabna.pdf'
    ? `${cmsUrl}/api/cv.pdf?download=1`
    : configuredResume.startsWith('/api/') ? `${cmsUrl}${configuredResume}` : configuredResume
  const capabilities = skills ? [{ title: 'Hard skills', items: skills.hardSkills }, { title: 'Soft skills', items: skills.softSkills }].filter(group => group.items.length) : capabilityGroups?.length
    ? capabilityGroups.map(group => ({ title: group.title.charAt(0) + group.title.slice(1).toLowerCase(), items: group.skills.map(skill => skill.name) }))
    : defaultCapabilities
  const customHeadline = pageSettings?.headline && !pageSettings.headline.startsWith('Fullstack Developer crafting high-grade') ? pageSettings.headline : null
  const sectionOrder = pageSettings?.sectionOrder?.length ? pageSettings.sectionOrder : ['hero', 'deliverables', 'matrix', 'timeline']
  const theme = usePreviewTheme()
  const root = useRef<HTMLElement>(null)
  const hero = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)
  const [selected, setSelected] = useState<Project | null>(null)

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
    destination.focus({ preventScroll: true })
  }

  return <main className={styles.page} ref={root} data-theme={theme}>
    <section data-home-section="hero" hidden={!sectionOrder.includes('hero')} style={{ order: sectionOrder.indexOf('hero') }} className={styles.hero} ref={hero} aria-labelledby="hero-title">
      <div className={styles.heroMeta}><span>Independent thinking. Fullstack development.</span><span>Portfolio / Selected work</span></div>
      <h1 id="hero-title" tabIndex={-1} className={styles.heroTitle}>{customHeadline || <><span className={styles.titleLine}><span>Complex systems.</span></span><span className={styles.titleLine}><span>Clear interfaces<span className={styles.coral}>.</span></span></span></>}</h1>
      <div className={styles.heroBottom}>
        <div className={styles.heroCopy}>
          <p>I’m Bikra Abna, a fullstack developer turning ideas into web applications people can actually use.</p>
          <a className={styles.primary} href="#work" onClick={navigate}>Explore my work <Arrow diagonal /></a>
          <Link className={styles.heroAbout} href="/about">A little about me</Link>
        </div>
        {featured.length > 0 && <div className={styles.deck} aria-label="Featured project previews">
          {featured[1] && <div className={styles.backCard} aria-hidden="true"><Image src={featured[1].imageLink} alt="" width={700} height={430} sizes="(max-width: 767px) 75vw, 500px" /></div>}
          <button className={styles.frontCard} type="button" aria-haspopup="dialog" aria-label={`Open ${title(featured[0])} project`} onClick={event => openProject(featured[0], event.currentTarget)}>
            <span className={styles.previewBar}><span>{title(featured[0])}</span><span>Product interface <Arrow diagonal /></span></span>
            {featured[0].webLink || projectPreview(featured[0].slug, featured[0].imageLink) || !featured[0].imageLink ? <ResponsiveProjectPreview slug={featured[0].slug} url={featured[0].webLink} name={title(featured[0])} image={featured[0].imageLink} priority /> : <Image src={featured[0].imageLink} alt={`${title(featured[0])} interface`} width={900} height={550} priority sizes="(max-width: 767px) 85vw, 650px" />}
            <span className={styles.previewCaption}>Real-time conversations, thoughtfully built.</span>
          </button>
          <span className={styles.deckNote}>A few things I’ve helped bring to life</span>
        </div>}
      </div>
      <div className={styles.heroFooter}><span>Frontend · Backend · Everything in between</span><a href="#work" onClick={navigate}>Scroll to discover <span aria-hidden="true">↓</span></a></div>
    </section>

    <section data-home-section="deliverables" hidden={!sectionOrder.includes('deliverables')} style={{ order: sectionOrder.indexOf('deliverables') }} id="work" tabIndex={-1} className={styles.work} aria-labelledby="work-title">
      <div className={styles.sectionHeading} data-reveal><p className={styles.sectionLabel}>01 / Selected work</p><h2 id="work-title">A little less talk.<br />A little more <span>building.</span></h2><p>Real applications. Different challenges.<br />Here’s where I’ve put my skills to work.</p></div>
      <div className={styles.projectStack}>
        {featured.map((project, index) => <article key={project.title} className={`${styles.featureCard} ${index === 1 ? styles.featureCardSecond : ''}`} style={{ '--card-order': index } as CSSProperties}>
          <div className={styles.featureCopy}>
            <div className={styles.featureMeta}><span>0{index + 1}</span><span>{project.isInternal ? 'Team project' : 'Personal project'}</span></div>
            <div><h3>{title(project)}</h3><p className={styles.featureSubtitle}>{project.isInternal ? 'My contribution to a shared product.' : 'From idea to a working application.'}</p></div>
            <p className={styles.contribution}>{project.description}</p>
            <div className={styles.featureBottom}><span>{project.techStack.slice(0, 3).join(' · ')}</span><button type="button" aria-haspopup="dialog" onClick={event => openProject(project, event.currentTarget)}>Project notes <Arrow diagonal /></button></div>
          </div>
          <button className={styles.featureMedia} type="button" aria-label={`Open ${title(project)} project`} aria-haspopup="dialog" onClick={event => openProject(project, event.currentTarget)}>{project.webLink || projectPreview(project.slug, project.imageLink) || !project.imageLink ? <ResponsiveProjectPreview slug={project.slug} url={project.webLink} name={title(project)} image={project.imageLink} /> : <Image src={project.imageLink} alt={`${title(project)} interface`} width={1000} height={700} sizes="(max-width: 767px) 90vw, 60vw" />}<span className={styles.mediaArrow}><Arrow diagonal /></span></button>
        </article>)}
      </div>
      <Billiards />
      {archive.length > 0 && <details className={styles.archive}>
        <summary><span>More from the archive <span className={styles.archiveCount}>{String(archive.length).padStart(2, '0')}</span></span><span className={styles.archivePlus} aria-hidden="true">+</span></summary>
        <div className={styles.archiveRows}>{archive.map((project, index) => <button type="button" key={project.title} aria-haspopup="dialog" className={styles.archiveRow} onClick={event => openProject(project, event.currentTarget)}><span className={styles.archiveNumber}>{String(index + 3).padStart(2, '0')}</span><span>{title(project)}</span><span className={styles.archiveTech}>{project.techStack.slice(0, 2).join(' / ')}</span><Arrow diagonal /></button>)}</div>
      </details>}
      {features?.enableProjectsPage !== false && <Link href="/projects" className={styles.archiveLink}>View complete project archive <Arrow diagonal /></Link>}
    </section>

    <section data-home-section="matrix" hidden={!sectionOrder.includes('matrix')} style={{ order: sectionOrder.indexOf('matrix') }} id="about" tabIndex={-1} className={styles.about} aria-labelledby="about-title">
      <div className={styles.aboutIntro} data-reveal><p className={styles.sectionLabel}>02 / Behind the work</p><h2 id="about-title">A developer.<br />A curious mind.<br /><span>Always building.</span></h2></div>
      <div className={styles.aboutCopy} data-reveal><p>I like figuring out how things work. Then making them work a little better.</p><p>{pageSettings?.bio || "I’m Bikra Abna Filqiyast Dzaki. I work across frontend and backend development, with experience in real-time applications, AI feature integration, and automated testing."}</p><div className="resume-actions"><Link href="/about" className={`${styles.outlineButton} resume-more`}>More about me <Arrow diagonal /></Link><a href={resumeUrl} download="Bikra_Abna_CV_ID.pdf" className={styles.outlineButton} lang="id">Unduh CV · ID <span aria-hidden="true">↓</span></a><a href={`${cmsUrl}/api/cv.pdf?lang=en&download=1`} download="Bikra_Abna_CV_EN.pdf" className={styles.outlineButton}>Download CV · EN <span aria-hidden="true">↓</span></a></div></div>
      {capabilities.length > 0 && <div id="capabilities" tabIndex={-1} className={styles.capabilities} data-skill-groups={skills ? true : undefined} aria-label="Capabilities">{capabilities.map((group, index) => <details key={group.title} className={styles.capability} open={index === 0} data-reveal style={{ '--delay': `${index * 70}ms` } as CSSProperties}><summary><span className={styles.capabilityNumber}>0{index + 1}</span><span>{group.title}</span><span className={styles.capabilityPlus} aria-hidden="true">+</span></summary><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></details>)}</div>}
    </section>

    <section data-home-section="timeline" hidden={!sectionOrder.includes('timeline')} style={{ order: sectionOrder.indexOf('timeline') }} id="career" tabIndex={-1} className={styles.career} aria-labelledby="career-title">
      <div className={styles.careerHeading} data-reveal><p className={styles.sectionLabel}>03 / Along the way</p><h2 id="career-title">Good work comes<br />from <span>doing the work.</span></h2>{features?.enableExperiencePage !== false && <Link href="/experience" className={styles.outlineButton}>Full experience <Arrow diagonal /></Link>}</div>
      <ol className={styles.timeline}>{experiences.slice(0, 3).map((experience, index) => <li key={experience.company} data-reveal style={{ '--delay': `${index * 70}ms` } as CSSProperties}><p className={styles.period}>{experience.period}</p><h3>{experience.role}</h3><p className={styles.company}>{experience.company}</p><p className={styles.experienceDescription}>{experience.highlights[0]}</p></li>)}</ol>
    </section>

    <footer id="contact" tabIndex={-1} className={styles.contact}>
      <div className={styles.contactTop}><p className={styles.sectionLabel}>04 / Your turn</p><p>Have a project, a role,<br />or just a good question?</p></div>
      <h2 data-reveal>Let’s make<br /><span>something work.</span></h2>
      <div className={styles.contactActions}><Link href="/about#contact" className={styles.primary}>Send me a message <Arrow diagonal /></Link><a href="https://github.com/bikraabna" target="_blank" rel="noopener noreferrer" className={styles.githubLink}>Find me on GitHub <Arrow diagonal /></a></div>
      <div className={styles.footerBottom}><span>Bikra Abna Filqiyast Dzaki</span><a href="https://github.com/bikraabna" target="_blank" rel="noopener noreferrer">GitHub <Arrow diagonal /></a><a href="#hero-title" onClick={navigate}>Back to top ↑</a></div>
    </footer>

    <dialog ref={dialog} className={styles.dialog} aria-labelledby="project-dialog-title" onCancel={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) setSelected(null) }}>
      {selected && <div className={styles.dialogInner}><header className={styles.dialogHeader}><span>Project notes</span><button type="button" autoFocus aria-label="Close project" onClick={() => setSelected(null)}>Close <span aria-hidden="true">×</span></button></header><h2 id="project-dialog-title">{title(selected)}</h2>{selected.webLink || projectPreview(selected.slug, selected.imageLink) || !selected.imageLink ? <ResponsiveProjectPreview slug={selected.slug} url={selected.webLink} name={title(selected)} image={selected.imageLink} /> : <Image className={styles.dialogImage} src={selected.imageLink} alt={`${title(selected)} interface`} width={1000} height={650} sizes="(max-width: 767px) 90vw, 700px" />}<p className={styles.dialogLabel}>{selected.isInternal ? 'Team project / My contribution' : 'Personal project'}</p><p className={styles.dialogDescription}>{selected.title.includes('Portfolio') ? 'My personal portfolio, built with Next.js, React, TypeScript, and Tailwind CSS.' : selected.description}</p><ul className={styles.tags} aria-label="Technologies">{selected.techStack.map(tech => <li key={tech}>{tech}</li>)}</ul><ProjectLinks project={selected} /></div>}
    </dialog>
  </main>
}
