import { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Journal } from './Journal'
import { draftExperiments } from './drafts'
import { publishedExperiments } from './published'
import {
  formatDate, prepareExperiments, publicPaths, resolveRoute, sortUpdates,
  validateDate, validateExperiments, visibleExperiments, type Experiment,
} from './model'
import { applyMetadata, renderDocument, routeMetadata } from './metadata'

const myelin = draftExperiments.find((experiment) => experiment.project === 'myelin')!
const article = myelin.updates[0]
const published: Experiment = {
  ...myelin, publication: 'published',
  updates: [{ ...article, publication: 'published' }],
}

describe('journal publication contract', () => {
  it('keeps all starter prose in local drafts and validates the full catalog', () => {
    expect(publishedExperiments).toEqual([])
    expect(draftExperiments).toHaveLength(6)
    expect(draftExperiments.every((experiment) => experiment.publication === 'draft')).toBe(true)
    expect(() => validateExperiments(draftExperiments)).not.toThrow()
    expect(visibleExperiments(draftExperiments)).toEqual([])
    expect(publicPaths(draftExperiments)).toEqual(['experiments/'])
    expect(visibleExperiments(draftExperiments, true)).toHaveLength(6)
  })

  it('suppresses children of draft parents, and hides draft updates on public parents', () => {
    expect(visibleExperiments([{ ...myelin, updates: published.updates }])).toEqual([])
    const mixed = { ...published, updates: [...published.updates, { ...article, slug: 'next-question' }] }
    expect(visibleExperiments([mixed])[0].updates).toEqual(published.updates)
    expect(publicPaths([mixed])).toEqual([
      'experiments/',
      'experiments/myelin/',
      'experiments/myelin/updates/growing-without-losing-the-intent/',
    ])
    expect(resolveRoute('/experiments/myelin/updates/next-question/', '/', visibleExperiments([mixed]))).toEqual({ kind: 'not-found' })
  })

  it('requires physical separation of public and draft content and supports local updates', () => {
    expect(() => prepareExperiments([myelin])).toThrow('Move draft content')
    expect(() => prepareExperiments([{ ...published, updates: [article] }])).toThrow('Move draft content')
    expect(() => prepareExperiments([], [published])).toThrow('Publish approved content')
    expect(() => prepareExperiments([], [], [{ project: 'myelin', update: article }])).toThrow('no parent')
    const experiments = prepareExperiments([published], [], [
      { project: 'myelin', update: { ...article, slug: 'next-question' } },
    ])
    expect(experiments[0].updates).toHaveLength(2)
    expect(published.updates).toHaveLength(1)
    expect(visibleExperiments(experiments)[0].updates).toHaveLength(1)
  })

  it('rejects invalid content identities, duplicate slugs and headings', () => {
    expect(() => validateExperiments([myelin, myelin])).toThrow('duplicate')
    expect(() => validateExperiments([{ ...myelin, project: 'not-a-project' }])).toThrow('Unknown')
    expect(() => validateExperiments([{ ...myelin, updates: [article, article] }])).toThrow('duplicate')
    expect(() => validateExperiments([{ ...myelin, updates: [{ ...article, slug: '../escape' }] }])).toThrow('slug')
    expect(() => validateExperiments([{ ...myelin, updates: [{ ...article, blocks: [
      { type: 'heading', id: 'same', text: 'One' }, { type: 'heading', id: 'same', text: 'Two' },
    ] }] }])).toThrow('heading')
  })

  it('validates calendar days and displays/sorts without local timezone shifts', () => {
    for (const date of ['2026-02-29', '2026-13-01', '2026-12-32', '12/19/2026', '2026-12-19T00:00:00Z']) {
      expect(() => validateDate(date)).toThrow('calendar date')
    }
    expect(() => validateDate('2024-02-29')).not.toThrow()
    expect(formatDate('2026-12-19')).toBe('19 December 2026')
    const updates = [
      { ...article, date: '2026-12-18', slug: 'old' },
      { ...article, slug: 'z' }, { ...article, slug: 'a' },
    ]
    expect(sortUpdates(updates).map((update) => update.slug)).toEqual(['a', 'z', 'old'])
    expect(updates[0].slug).toBe('old')
  })

  it.each(['/', '/happymachines-site/'])('resolves nested direct paths with base %s', (base) => {
    const experiments = visibleExperiments([published])
    expect(resolveRoute(base, base, experiments).kind).toBe('home')
    expect(resolveRoute(`${base}index.html`, base, experiments).kind).toBe('home')
    expect(resolveRoute(`${base}experiments`, base, experiments).kind).toBe('index')
    expect(resolveRoute(`${base}experiments/myelin/`, base, experiments).kind).toBe('experiment')
    expect(resolveRoute(`${base}experiments/myelin/index.html`, base, experiments).kind).toBe('experiment')
    expect(resolveRoute(`${base}experiments/myelin/updates/${article.slug}/`, base, experiments).kind).toBe('update')
    expect(resolveRoute(`${base}experiments/missing/`, base, experiments).kind).toBe('not-found')
    expect(resolveRoute(`${base}experiments/myelin/extra/`, base, experiments).kind).toBe('not-found')
  })
})

describe('journal reading surfaces and metadata', () => {
  it('provides an honest public empty state, with no links to drafts', () => {
    render(<Journal route={{ kind: 'index' }} experiments={[]} base="/" />)
    expect(screen.getByText(/stories aren't published yet/)).toBeInTheDocument()
    expect(document.querySelector('a[href="/experiments/myelin/"]')).toBeNull()
  })

  it('connects overview, timeline and nested update with explicit draft notice', () => {
    render(<Journal route={{ kind: 'experiment', experiment: myelin }} experiments={[myelin]} base="/happymachines-site/" />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(myelin.question)
    expect(screen.getByRole('complementary', { name: 'Draft notice' })).toHaveTextContent('Local draft')
    expect(screen.getByRole('link', { name: /Growing Myelin/ })).toHaveAttribute('href', `/happymachines-site/experiments/myelin/updates/${article.slug}/`)
    expect(screen.getByRole('link', { name: /Myelin live site/ })).toHaveAttribute('href', 'https://branonconor.github.io/myelin/')
  })

  it('renders readable article semantics, exact code and parent navigation', () => {
    render(<Journal route={{ kind: 'update', experiment: myelin, update: article }} experiments={[myelin]} base="/" />)
    const body = screen.getByRole('article')
    expect(within(body).getByRole('heading', { level: 1 })).toHaveTextContent(article.title)
    expect(body.querySelector('time')).toHaveAttribute('dateTime', '2026-12-19')
    expect(body.querySelectorAll('pre')).toHaveLength(5)
    expect(body.querySelector('pre code')?.textContent).toBe(article.blocks.find((block) => block.type === 'code')?.text)
    expect(screen.getByRole('link', { name: /Back to Myelin updates/ })).toHaveAttribute('href', '/experiments/myelin/#updates-heading')
    expect(body).toHaveTextContent("I can't call those failures fixed")
    expect(body).toHaveTextContent('enhanced route remains local-only')
  })

  it('writes static metadata and escapes authored text without exposing draft canonicals', () => {
    const template = readFileSync('index.html', 'utf8')
    const route = { kind: 'update' as const, experiment: published, update: published.updates[0] }
    const metadata = routeMetadata(route)
    const html = renderDocument(template, '<article>Rendered article</article>', metadata)
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.title).toBe(`${article.title} — Myelin — HappyMachines`)
    expect(doc.querySelectorAll('meta[name="description"]')).toHaveLength(1)
    expect(doc.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article')
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`https://happymachines.xyz/experiments/myelin/updates/${article.slug}/`)
    expect(doc.querySelector('article')?.textContent).toBe('Rendered article')
    const escaped = renderDocument(template, '', { ...metadata, title: '<script>bad</script>', description: '" & <' })
    expect(escaped).toContain('&lt;script&gt;bad&lt;/script&gt;')
    const draftMetadata = routeMetadata({ ...route, experiment: myelin, update: article })
    expect(draftMetadata.canonical).toBeNull()
    expect(draftMetadata.robots).toBe('noindex, nofollow')
    const draftDoc = new DOMParser().parseFromString(renderDocument(template, '', draftMetadata), 'text/html')
    expect(draftDoc.querySelector('link[rel="canonical"]')).toBeNull()
    expect(draftDoc.querySelector('meta[property="og:url"]')).toBeNull()
    expect(routeMetadata({ kind: 'not-found' }).robots).toBe('noindex, nofollow')
    expect(routeMetadata({ kind: 'index' }, true).robots).toBe('noindex, nofollow')
  })

  it('updates browser metadata with the same values as static generation', () => {
    const metadata = routeMetadata({ kind: 'update', experiment: published, update: published.updates[0] })
    applyMetadata(metadata)
    expect(document.title).toBe(metadata.title)
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', metadata.canonical)
    applyMetadata(routeMetadata({ kind: 'not-found' }))
    expect(document.querySelector('link[rel="canonical"]')).toBeNull()
  })

  it('hydrates the same nested article markup without recoverable errors', async () => {
    const props = {
      route: { kind: 'update' as const, experiment: published, update: published.updates[0] },
      experiments: [published], base: '/happymachines-site/',
    }
    const container = document.createElement('div')
    document.body.append(container)
    container.innerHTML = renderToString(<Journal {...props} />)
    const onRecoverableError = vi.fn()
    let root: ReturnType<typeof hydrateRoot>
    await act(async () => { root = hydrateRoot(container, <Journal {...props} />, { onRecoverableError }) })
    expect(onRecoverableError).not.toHaveBeenCalled()
    await act(async () => root.unmount())
    container.remove()
  })
})
