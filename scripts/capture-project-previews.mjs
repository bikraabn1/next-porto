import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
const require = createRequire(import.meta.url)
const { chromium } = require(require.resolve('playwright', { paths: [fileURLToPath(new URL('../../porto-cms/', import.meta.url))] }))
const sharp = require('sharp')
const root = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(root, 'public/image/projects/responsive')
const manifestFile = path.join(root, 'app/public/datas/project-previews.json')
const targets = [
  { slug: 'bikras-web-portfolio', file: 'portfolio', url: process.env.PORTO_CAPTURE_URL || 'http://localhost:3000', fallbackImage: '/image/projects/porto-v2.png', screen: 'website' },
  { slug: 'sepasang', file: 'sepasang', url: 'https://dev-sepasang.bikraabna.tech', fallbackImage: '', screen: 'website' },
  { slug: 'smk-tamtama-kroya', file: 'smk-tamtama-kroya', url: 'https://smktamtamakroya.sch.id', fallbackImage: '', screen: 'website' },
  { slug: 'affiliator-perpuskita', file: 'affiliator-perpuskita', url: 'https://affiliate.mtisdigital.my.id', fallbackImage: '', screen: 'website' },
  { slug: 'kelola-perpuskita', file: 'kelola-perpuskita', url: 'https://kelola.mtisdigital.my.id', fallbackImage: '', screen: 'login' },
  { slug: 'lpmukp', file: 'lpmukp', url: 'https://lpmukp.kkp.go.id/', fallbackImage: '/image/projects/lpmukp.png', screen: 'website' },
  { slug: 'lentera-ai-agent-pln', file: 'lentera', url: 'https://insight-pln.id/login', fallbackImage: '/image/projects/lentera.jpeg', screen: 'login' },
]
const selected = process.argv.slice(2)
if (selected.some(slug => !targets.some(target => target.slug === slug))) throw new Error('Unknown project slug')
const manifest = JSON.parse(await readFile(manifestFile, 'utf8').catch(() => '{}'))
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser' })
try {
  for (const target of targets.filter(item => !selected.length || selected.includes(item.slug))) {
    const images = {}
    for (const device of [{ name: 'desktop', width: 1440, height: 1000, mobile: false }, { name: 'mobile', width: 390, height: 844, mobile: true }]) {
      const context = await browser.newContext({ viewport: { width: device.width, height: device.height }, deviceScaleFactor: 2, isMobile: device.mobile, hasTouch: device.mobile, colorScheme: 'light', reducedMotion: 'reduce' })
      try {
        const page = await context.newPage()
        if (target.file === 'portfolio') {
          await context.addInitScript(() => { try { sessionStorage.setItem('porto-intro-seen', '1'); localStorage.setItem('porto-theme', 'light') } catch {} })
        }
        const response = await page.goto(target.url, { waitUntil: 'load', timeout: 40000 })
        if (!response?.ok()) throw new Error(`${target.slug}: HTTP ${response?.status()}`)
        await page.evaluate(() => document.fonts.ready)
        if (target.file === 'portfolio') await page.waitForFunction(() => document.documentElement.dataset.portoIntro === 'done')
        if (target.file === 'lpmukp') {
          const close = page.getByRole('button', { name: 'Close banner', exact: true })
          await close.waitFor({ state: 'visible', timeout: 12000 }).catch(() => {})
          if (await close.isVisible()) {
            await close.click()
            await close.waitFor({ state: 'hidden' })
          }
        }
        await page.evaluate(async () => {
          const images = [...document.images].filter(img => { const rect = img.getBoundingClientRect(); return rect.top < innerHeight && rect.bottom > 0 })
          await Promise.all(images.map(img => img.decode().catch(() => {})))
        })
        await page.waitForTimeout(target.file === 'lpmukp' ? 1200 : 600)
        await page.mouse.move(device.width - 1, device.height - 1)
        const raw = await page.screenshot({ fullPage: false, animations: 'disabled', caret: 'hide', ...(target.file === 'portfolio' ? { style: 'nextjs-portal { display: none !important; }' } : {}) })
        const webp = await sharp(raw).webp({ quality: 90, effort: 6 }).toBuffer()
        const metadata = await sharp(webp).metadata()
        assert.equal(metadata.width, device.width * 2, `${target.slug}: unexpected screenshot width`)
        // Chromium can round the mobile visual viewport by one physical pixel.
        assert.ok(Math.abs(metadata.height - device.height * 2) <= 1, `${target.slug}: unexpected screenshot height`)
        const hash = createHash('sha256').update(webp).digest('hex').slice(0, 10)
        const filename = `${target.file}-${hash}-${device.name}.webp`
        await writeFile(path.join(output, filename), webp)
        images[device.name] = `/image/projects/responsive/${filename}`
        console.log(`${target.slug} ${device.name}: ${metadata.width}×${metadata.height}, ${Math.round(webp.length / 1024)} KiB`)
      } finally { await context.close() }
    }
    manifest[target.slug] = { ...images, fallbackImage: target.fallbackImage, screen: target.screen, capturedAt: new Date().toISOString() }
    await writeFile(manifestFile, JSON.stringify(manifest, null, 2) + '\n')
  }
} finally { await browser.close() }
