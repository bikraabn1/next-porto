import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createHalftoneMask } from '../app/components/site/halftone-mask.ts'

const require = createRequire(import.meta.url)
const requireNext = createRequire(require.resolve('next/package.json'))
const sharp = requireNext('sharp')

for (const [width, height] of [[390, 844], [768, 1024], [1440, 1000], [2560, 1440]]) {
  test(`mask fully hides at entry and fully reveals at rest: ${width} × ${height}`, async () => {
    const mask = createHalftoneMask(width, height)
    const svg = decodeURIComponent(mask.image.slice('url("data:image/svg+xml,'.length, -2))
    const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const entryOffset = -parseFloat(mask.start)
    let mixedFrontPixels = 0
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        assert.equal(data[(y * info.width + x) * 4 + 3], 255, `rest must be solid at ${x}, ${y}`)
        assert.equal(data[(y * info.width + x + entryOffset) * 4 + 3], 0, `entry must be empty at ${x}, ${y}`)
      }
      for (let x = width; x < entryOffset; x++) {
        const alpha = data[(y * info.width + x) * 4 + 3]
        if (alpha > 0 && alpha < 255) mixedFrontPixels++
      }
    }
    assert.ok(mixedFrontPixels > height, 'the moving front must contain the antialiased dot texture')
  })
}
