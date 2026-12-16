import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const index = readFileSync(resolve('index.html'), 'utf8')
const preview = readFileSync(resolve('public/og/happymachines-link-preview.png'))
const previewUrl = 'https://happymachines.xyz/og/happymachines-link-preview.png'

describe('social preview metadata', () => {
  it('uses custom-domain canonical and social image URLs', () => {
    expect(index).toContain('<link rel="canonical" href="https://happymachines.xyz/" />')
    expect(index).toContain('<meta property="og:url" content="https://happymachines.xyz/" />')
    expect(index).toContain(`<meta property="og:image" content="${previewUrl}" />`)
    expect(index).toContain(`<meta property="og:image:secure_url" content="${previewUrl}" />`)
    expect(index).toContain(`<meta name="twitter:image" content="${previewUrl}" />`)
    expect(index).toContain('property="og:image:alt"')
    expect(index).toContain('name="twitter:image:alt"')
  })

  it('ships a 1200 by 630 PNG', () => {
    expect(createHash('sha256').update(preview).digest('hex')).toBe(
      'ff9b1b17107afd3476b2b6e9e0f556a190121bb2438671fb7b0b5121029f2844',
    )
    expect(preview.subarray(1, 4).toString('ascii')).toBe('PNG')
    expect(preview.readUInt32BE(16)).toBe(1200)
    expect(preview.readUInt32BE(20)).toBe(630)
    expect(index).toContain('<meta property="og:image:width" content="1200" />')
    expect(index).toContain('<meta property="og:image:height" content="630" />')
    expect(index).toContain('<meta property="og:image:type" content="image/png" />')
  })
})
