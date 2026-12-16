import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const index = readFileSync(resolve('index.html'), 'utf8')
const manifest = JSON.parse(
  readFileSync(resolve('public/site.webmanifest'), 'utf8'),
) as {
  icons: Array<{ src: string; sizes: string; type: string }>
}

describe('favicon metadata', () => {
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
    ])
  })
})
