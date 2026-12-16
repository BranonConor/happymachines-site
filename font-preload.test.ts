// @vitest-environment node

import { existsSync, readFileSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { build } from 'vite'

const temporaryDirectories: string[] = []

afterAll(async () => {
  await Promise.all(
    temporaryDirectories.map((directory) => rm(directory, { recursive: true, force: true })),
  )
})

describe('critical font preloads', () => {
  it.each([
    ['GitHub Pages', '/happymachines-site/'],
    ['Vercel root', '/'],
  ])('emits base-aware, deduplicated font assets for %s', async (_name, base) => {
    const temporaryRoot = await mkdtemp(join(tmpdir(), 'happymachines-fonts-'))
    temporaryDirectories.push(temporaryRoot)
    const outDir = join(temporaryRoot, 'dist')

    await build({
      base,
      build: {
        emptyOutDir: true,
        outDir,
      },
      logLevel: 'silent',
    })

    const html = readFileSync(join(outDir, 'index.html'), 'utf8')
    const preloadHrefs = Array.from(
      html.matchAll(
        /<link rel="preload" href="([^"]+\.woff2)" as="font" type="font\/woff2" crossorigin(?:="")?\s*\/?>/g,
      ),
      ([, href]) => href,
    )
    expect(preloadHrefs).toHaveLength(2)
    expect(preloadHrefs.every((href) => href.startsWith(`${base}assets/`))).toBe(true)

    const cssHref = html.match(/href="([^"]+\.css)"/)?.[1]
    expect(cssHref).toBeDefined()
    const cssPath = resolve(outDir, cssHref!.slice(base.length))
    const css = readFileSync(cssPath, 'utf8')

    preloadHrefs.forEach((href) => {
      const emittedFont = resolve(outDir, href.slice(base.length))
      expect(existsSync(emittedFont)).toBe(true)
      expect(css).toContain(basename(href))
    })

    const expectedPublicAssets = [
      'favicon.svg',
      'favicon-dark.svg',
      'favicon.ico',
      'apple-touch-icon.png',
      'site.webmanifest',
    ]
    expectedPublicAssets.forEach((asset) => {
      expect(html).toContain(`href="${base}${asset}"`)
      expect(existsSync(join(outDir, asset))).toBe(true)
    })
  }, 120_000)
})
