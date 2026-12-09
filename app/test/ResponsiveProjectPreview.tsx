import Image from 'next/image'
import styles from './responsive-preview.module.css'

const previews: Record<string, string> = {
  'https://bikraabna.tech': 'portfolio',
  'https://lpmukp.kkp.go.id/': 'lpmukp',
}

export function hasResponsivePreview(url?: string) {
  return Boolean(url && previews[url])
}

export default function ResponsiveProjectPreview({ url, name }: { url: string; name: string }) {
  const slug = previews[url]
  return <figure className={styles.figure}>
    <div className={styles.composition}>
      <div className={`${styles.device} ${styles.desktop}`}><div className={styles.browserBar} aria-hidden="true"><span>● ● ●</span><span>{new URL(url).hostname}</span></div><Image src={`/image/projects/responsive/${slug}-desktop.webp`} alt={`${name}, desktop layout at 1440 pixels`} width={1440} height={1000} sizes="(max-width: 767px) 65vw, 550px" /></div>
      <div className={`${styles.device} ${styles.tablet}`}><Image src={`/image/projects/responsive/${slug}-tablet.webp`} alt={`${name}, tablet layout at 834 pixels`} width={834} height={1112} sizes="(max-width: 767px) 30vw, 240px" /></div>
      <div className={`${styles.device} ${styles.phone}`}><span className={styles.speaker} aria-hidden="true" /><Image src={`/image/projects/responsive/${slug}-mobile.webp`} alt={`${name}, mobile layout at 390 pixels`} width={390} height={844} sizes="(max-width: 767px) 20vw, 150px" /></div>
    </div>
    <figcaption>Desktop, tablet, and mobile. Screenshots captured at each viewport.</figcaption>
  </figure>
}
