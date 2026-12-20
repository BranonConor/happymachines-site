import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const index = readFileSync(resolve('index.html'), 'utf8')
const favicon = readFileSync(resolve('public/favicon.svg'), 'utf8')
const darkFavicon = readFileSync(resolve('public/favicon-dark.svg'), 'utf8')
const appleTouchIcon = readFileSync(resolve('public/apple-touch-icon.png'))
const icon192 = readFileSync(resolve('public/icon-192.png'))
const icon512 = readFileSync(resolve('public/icon-512.png'))
const ico = readFileSync(resolve('public/favicon.ico'))
const manifest = JSON.parse(
  readFileSync(resolve('public/site.webmanifest'), 'utf8'),
) as {
  icons: Array<{ src: string; sizes: string; type: string }>
}

describe('favicon metadata', () => {
  it('uses the exact fixed-color HappyMachines harness favicon artwork', () => {
    expect(createHash('sha256').update(favicon).digest('hex')).toBe(
      '57ab8ec775bdc64e4b0c38bbb12e8146afcda116520f5937e7f20d8f74261d12',
    )
    expect(createHash('sha256').update(darkFavicon).digest('hex')).toBe(
      '1ddebd1b160ecbe8ad6079c3941db09fa691966e1a88518bb68d4a58e8a3be32',
    )
    expect(favicon).toContain('viewBox="0 0 100 100"')
    expect(favicon.match(/fill="#25282A"/g)).toHaveLength(3)
    expect(favicon).not.toContain('<style>')
    expect(favicon).toContain('M10 58.238V52.3132')
    expect(favicon).toContain('M37.0537 66.5481V61.008')
    expect(favicon).toContain('M82.0356 57.0069L77.0727')
    expect(darkFavicon).toContain('fill="#F8F3E5"')
    expect(darkFavicon).toContain('M9.57593 58.3225V52.3977')
    expect(darkFavicon).toContain('M36.6296 66.6325V61.0925')
    expect(darkFavicon).toContain('M81.6116 57.0913L76.6486')
  })

  it('uses Vite-transformable icon references with light and dark variants', () => {
    expect(index).toContain(
      'href="/favicon.svg" sizes="any" media="(prefers-color-scheme: light)"',
    )
    expect(index).toContain(
      'href="/favicon-dark.svg" sizes="any" media="(prefers-color-scheme: dark)"',
    )
    expect(index).toContain('href="/favicon.ico" sizes="16x16 32x32 48x48"')
    expect(index.match(/rel="apple-touch-icon"/g)).toHaveLength(1)
    expect(index).toContain(
      '<link rel="apple-touch-icon" type="image/png" sizes="180x180" href="/apple-touch-icon.png" />',
    )
    expect(index).toContain('href="/site.webmanifest"')
    expect(index).not.toContain('%BASE_URL%favicon')
  })

  it('keeps manifest icon paths relative to its deployment base', () => {
    expect(manifest.icons).toEqual([
      {
        src: 'favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: 'apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: 'icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: 'icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ])
  })

  it('ships centered PNG sizes and a multi-size ICO fallback', () => {
    expect(appleTouchIcon.readUInt32BE(16)).toBe(180)
    expect(appleTouchIcon.readUInt32BE(20)).toBe(180)
    expect(icon192.readUInt32BE(16)).toBe(192)
    expect(icon192.readUInt32BE(20)).toBe(192)
    expect(icon512.readUInt32BE(16)).toBe(512)
    expect(icon512.readUInt32BE(20)).toBe(512)
    expect(ico.readUInt16LE(0)).toBe(0)
    expect(ico.readUInt16LE(2)).toBe(1)
    expect(ico.readUInt16LE(4)).toBe(3)
  })

  it('ships opaque truecolor Home Screen PNGs without transparency', () => {
    for (const png of [appleTouchIcon, icon192, icon512]) {
      expect(png.subarray(0, 8)).toEqual(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      )
      expect(png[24]).toBe(8)
      expect(png[25]).toBe(2)

      const chunks: string[] = []
      for (let offset = 8; offset < png.length;) {
        chunks.push(png.toString('ascii', offset + 4, offset + 8))
        offset += png.readUInt32BE(offset) + 12
      }
      expect(chunks).not.toContain('tRNS')
    }
  })
})
