import Image from 'next/image'
import styles from './responsive-preview.module.css'

const previews: Record<string, string> = {
  'https://bikraabna.tech': 'portfolio',
  'https://lpmukp.kkp.go.id/': 'lpmukp',
}

export default function ResponsiveProjectPreview({ url, name, image, priority = false }: { url?: string; name: string; image: string; priority?: boolean }) {
  const slug = url ? previews[url] : undefined
  let host = 'Application preview'
  try { if (url) host = new URL(url).hostname } catch { /* A preview still works without a valid public URL. */ }
  return <figure className={styles.figure}>
    <div className={styles.composition} data-mobile={Boolean(slug)}>
      <div className={`${styles.device} ${styles.desktop}`}>
        <div className={styles.safariBar} aria-hidden="true"><span className={styles.traffic}><i /><i /><i /></span><span className={styles.address}>{host}</span><span className={styles.toolbar}>↥</span></div>
        {slug || image ? <Image src={slug ? `/image/projects/responsive/${slug}-desktop.webp` : image} alt={`${name}, desktop website preview`} width={1440} height={1000} priority={priority} sizes="(max-width: 767px) 85vw, 800px" /> : <div className={styles.pending}><p>Project preview pending</p><strong>{name}</strong><p>A screenshot will be added here.</p></div>}
      </div>
      {slug && <div className={`${styles.device} ${styles.phone}`}><span className={styles.speaker} aria-hidden="true" /><Image src={`/image/projects/responsive/${slug}-mobile.webp`} alt={`${name}, mobile layout captured at 390 pixels`} width={390} height={844} sizes="(max-width: 767px) 24vw, 200px" /></div>}
    </div>
    {slug && <figcaption>Desktop and mobile, captured at their own viewport sizes.</figcaption>}
  </figure>
}
