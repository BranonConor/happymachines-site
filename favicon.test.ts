import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const index = readFileSync(resolve('index.html'), 'utf8')
const favicon = readFileSync(resolve('public/favicon.svg'), 'utf8')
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
    expect(favicon).toContain('viewBox="0 0 100 100"')
    expect(favicon.match(/fill="#25282A"/g)).toHaveLength(3)
    expect(favicon).not.toContain('<style>')
    expect(favicon).toContain('M10 58.238V52.3132')
    expect(favicon).toContain('M37.0537 66.5481V61.008')
    expect(favicon).toContain('M82.0356 57.0069L77.0727')
  })

  it('uses deployment-base-aware icon references', () => {
    expect(index).toContain('href="%BASE_URL%favicon.svg"')
    expect(index).toContain('href="%BASE_URL%favicon.ico"')
    expect(index).toContain('href="%BASE_URL%apple-touch-icon.png"')
    expect(index).toContain('href="%BASE_URL%site.webmanifest"')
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
})
