import captures from './project-previews.json'

type Preview = { desktop: string; mobile: string; fallbackImage: string; screen: string; capturedAt: string }
const registry: Record<string, Preview> = captures
const legacyUrls: Record<string, string> = {
  'https://bikraabna.tech': 'bikras-web-portfolio',
  'https://lpmukp.kkp.go.id': 'lpmukp',
}

export function projectPreview(slug?: string, image?: string, url?: string): Preview | undefined {
  const key = slug || (url ? legacyUrls[url.replace(/\/$/, '')] : undefined)
  const preview = key ? registry[key] : undefined
  if (!preview || (image && image !== preview.fallbackImage && image !== preview.desktop)) return undefined
  return preview
}
