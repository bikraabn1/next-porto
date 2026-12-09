import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getExperiences } from '../public/datas/experiences'
import { getCertifications } from '../public/datas/certification'
import { getFeatureSettings } from '../public/datas/pages'
import styles from './experience.module.css'

export const metadata: Metadata = { title: 'Experience', description: 'Roles, responsibilities, and learning along Bikra Abna’s development career.', alternates: { canonical: '/experience' } }

export default async function ExperiencePage() {
  const [experiences, certifications, features] = await Promise.all([getExperiences(), getCertifications(), getFeatureSettings()])
  if (!features.enableExperiencePage) notFound()
  return <main className="site-page">
    <header className="page-heading"><div><p className="page-kicker">Experience / Along the way</p><h1>Learning by<br /><span>building.</span></h1></div><p>Working with teams, taking on new challenges, and getting a little better with every project.</p></header>
    <div className={styles.timeline}>{experiences.map((experience, index) => <article className={styles.entry} key={`${experience.company}-${experience.period}`}><div className={styles.when}><p>{experience.period}</p><span>{String(index + 1).padStart(2, '0')}</span>{/present/i.test(experience.period) && <span className={styles.current}>Current role</span>}</div><div className={styles.details}><p className={styles.company}>{experience.company}</p><h2>{experience.role}</h2><ul className={styles.highlights}>{experience.highlights.map(item => <li key={item}>{item}</li>)}</ul><ul className="site-tags" aria-label="Technologies">{experience.stack.map(tech => <li key={tech}>{tech}</li>)}</ul></div></article>)}</div>
    {!experiences.length && <p className={styles.empty}>Experience details are being updated. Please check back soon.</p>}
    {certifications.length > 0 && <section className={styles.certifications} aria-labelledby="certifications-title"><div><p className="page-kicker">Keeping curious</p><h2 id="certifications-title">More to learn.<br /><span>Always.</span></h2></div><ul>{certifications.map(certification => <li key={certification.name}><span>{certification.name}</span><a href={certification.url} target="_blank" rel="noopener noreferrer" aria-label={`View certificate: ${certification.name}`}>View certificate ↗</a></li>)}</ul></section>}
  </main>
}
