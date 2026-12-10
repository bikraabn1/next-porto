import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProjects } from '../public/datas/projects'
import { getFeatureSettings } from '../public/datas/pages'
import ResponsiveProjectPreview from '../components/site/ResponsiveProjectPreview'
import styles from './projects.module.css'

export const metadata: Metadata = { title: 'Selected projects', description: 'Web applications, real-time tools, and contributions by Bikra Abna.', alternates: { canonical: '/projects' } }

export default async function ProjectsPage() {
  const [projects, features] = await Promise.all([getProjects(), getFeatureSettings()])
  if (!features.enableProjectsPage) notFound()
  return <main className="site-page">
    <header className="page-heading"><div><p className="page-kicker">Work / {String(projects.length).padStart(2, '0')} projects</p><h1>Ideas turned<br />into <span>interfaces.</span></h1></div><p>A collection of web applications, real-time tools, and the work I contributed along the way.</p></header>
    {projects.length ? <div className={styles.grid}>{projects.map((project, index) => <article key={project.title} className={`${styles.project} ${project.featured ? styles.featured : ''}`}>
      <div className={styles.artwork}><ResponsiveProjectPreview slug={project.slug} url={project.webLink} name={project.title} image={project.imageLink} priority={index === 0} /></div>
      <div className={styles.copy}><p className={styles.meta}>{String(index + 1).padStart(2, '0')} / {project.isInternal ? 'Team project' : 'Personal project'}</p><h2>{project.title.replace('`', '’')}</h2><p>{project.description}</p><ul className="site-tags" aria-label="Technologies">{project.techStack.map(tech => <li key={tech}>{tech}</li>)}</ul><div className={styles.links}>{project.webLink && <a className="site-button" href={project.webLink} target="_blank" rel="noopener noreferrer">Visit website ↗</a>}{project.githubLink && project.githubLink !== '#' && <a className="site-button" href={project.githubLink} target="_blank" rel="noopener noreferrer">View source ↗</a>}{project.isInternal && !project.webLink && <span>Internal project · No public demo</span>}</div></div>
    </article>)}</div> : <p className={styles.empty}>The project collection is being updated. Please check back soon.</p>}
  </main>
}
