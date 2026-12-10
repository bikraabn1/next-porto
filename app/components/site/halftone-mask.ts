export function createHalftoneMask(width: number, height: number) {
  const front = Math.round(Math.min(480, Math.max(180, width * .3)))
  const skew = Math.round(Math.min(width * .2, height * .2))
  const bands = 24
  const patterns: string[] = []
  const strips: string[] = []
  for (let index = 0; index < bands; index++) {
    const radius = 4.6 * (1 - index / bands)
    patterns.push(`<pattern id="d${index}" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="${radius.toFixed(2)}" fill="white"/><circle cx="9" cy="3" r="${(radius * .94).toFixed(2)}" fill="white"/><circle cx="3" cy="9" r="${(radius * 1.04).toFixed(2)}" fill="white"/><circle cx="9" cy="9" r="${(radius * .98).toFixed(2)}" fill="white"/></pattern>`)
    const left = width + front * index / bands
    const right = width + front * (index + 1) / bands + .5
    strips.push(`<path d="M${left} 0H${right}L${right + skew} ${height}H${left + skew}Z" fill="url(#d${index})"/>`)
  }
  const start = width + front + skew + 2
  const imageWidth = start + width + 2
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${imageWidth}" height="${height}" viewBox="0 0 ${imageWidth} ${height}"><defs>${patterns.join('')}</defs><path d="M0 0H${width + .5}L${width + skew + .5} ${height}H0Z" fill="white"/>${strips.join('')}</svg>`
  return { image: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, size: `${imageWidth}px ${height}px`, start: `${-start}px 0px` }
}
