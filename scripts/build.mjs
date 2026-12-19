import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

await build()
const serverDirectory = resolve('.journal-build')
try {
  await build({
    build: {
      ssr: 'src/prerender.tsx',
      outDir: serverDirectory,
      copyPublicDir: false,
    },
  })
  const { renderPages } = await import(pathToFileURL(resolve(serverDirectory, 'prerender.js')).href)
  const pages = await renderPages(await readFile('dist/index.html', 'utf8'))
  for (const page of pages) {
    const destination = resolve('dist', page.file)
    await mkdir(dirname(destination), { recursive: true })
    await writeFile(destination, page.html)
  }
  console.log(`Generated ${pages.length} journal documents (published content only).`)
} finally {
  await rm(serverDirectory, { recursive: true, force: true })
}
