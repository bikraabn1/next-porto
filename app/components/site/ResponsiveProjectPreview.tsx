import Image from 'next/image'
import styles from './responsive-preview.module.css'
import { projectPreview } from '@/app/public/datas/project-previews'

export default function ResponsiveProjectPreview({ slug, url, name, image, priority = false }: { slug?: string; url?: string; name: string; image: string; priority?: boolean }) {
  const preview = projectPreview(slug, image, url)
  const screen = preview?.screen === 'login' ? 'login screen' : 'website preview'
  let host = 'Application preview'
  try { if (url) host = new URL(url).hostname } catch { /* A preview still works without a valid public URL. */ }
  return <figure className={styles.figure}>
    <div className={styles.composition} data-mobile={Boolean(preview)}>
      <div className={`${styles.device} ${styles.desktop}`}>
        <div className={styles.safariBar} aria-hidden="true"><span className={styles.traffic}><i /><i /><i /></span><span className={styles.address}>{host}</span><span className={styles.toolbar}>↥</span></div>
        {preview || image ? <Image src={preview?.desktop || image} alt={`${name}, desktop ${screen}`} width={1440} height={1000} priority={priority} sizes="(max-width: 767px) 85vw, 800px" /> : <div className={styles.pending}><p>Project preview pending</p><strong>{name}</strong><p>A screenshot will be added here.</p></div>}
      </div>
      {preview && <div className={`${styles.device} ${styles.phone}`}><span className={styles.speaker} aria-hidden="true" /><Image src={preview.mobile} alt={`${name}, mobile ${screen} captured at 390 pixels`} width={390} height={844} sizes="(max-width: 767px) 24vw, 200px" /></div>}
    </div>
    {preview && <figcaption>{preview.screen === 'login' ? 'Login screen, captured on desktop and mobile.' : 'Desktop and mobile, captured at their own viewport sizes.'}</figcaption>}
  </figure>
}
