// Genera los iconos PNG de la app a partir de public/favicon.svg.
import { readFileSync } from 'node:fs'
import { launch } from './browser.mjs'

const svg = readFileSync('public/favicon.svg', 'utf8')
const browser = await launch()
const page = await browser.newPage()
for (const [file, size, pad] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['icon-maskable.png', 512, 0.1], ['apple-touch-icon.png', 180, 0.04]]) {
  await page.setViewportSize({ width: size, height: size })
  const inner = size * (1 - pad * 2)
  await page.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:${pad ? '#1d3b2f' : 'transparent'}"><div style="width:${inner}px;height:${inner}px">${svg}</div>`)
  await page.screenshot({ path: `public/${file}`, omitBackground: true })
}
await browser.close()
