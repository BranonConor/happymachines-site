import { projects } from '../data/projects'

export type Publication = 'draft' | 'published'
export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; id: string; text: string }
  | { type: 'code'; language: string; caption: string; text: string }
  | { type: 'list'; items: string[] }

export type Source = { label: string; url: string }
export type Update = {
  slug: string
  publication: Publication
  date: string
  title: string
  summary: string
  blocks: ArticleBlock[]
  sources: Source[]
}
export type Experiment = {
  project: string
  publication: Publication
  question: string
  hypothesis: string
  why: string
  method: string
  status: string
  limitations: string
  sources: Source[]
  updates: Update[]
}
export type DraftUpdate = { project: string; update: Update }

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export function validateDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)
    || !Number.isFinite(parsed.getTime())
    || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`Invalid journal calendar date: ${date}`)
  }
}

export function formatDate(date: string) {
  validateDate(date)
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`))
}

export function sortUpdates(updates: Update[]) {
  return [...updates].sort((a, b) =>
    b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
}

export function validateExperiments(experiments: Experiment[]) {
  const ids = new Set<string>()
  for (const experiment of experiments) {
    if (!projects.some((project) => project.slug === experiment.project)
      || !slugPattern.test(experiment.project) || ids.has(experiment.project)) {
      throw new Error(`Unknown or duplicate journal project: ${experiment.project}`)
    }
    ids.add(experiment.project)
    const slugs = new Set<string>()
    for (const update of experiment.updates) {
      if (!slugPattern.test(update.slug) || slugs.has(update.slug)) {
        throw new Error(`Invalid or duplicate update slug: ${update.slug}`)
      }
      slugs.add(update.slug)
      validateDate(update.date)
      const headings = new Set<string>()
      for (const block of update.blocks) {
        if (block.type !== 'heading') continue
        if (!slugPattern.test(block.id) || headings.has(block.id)) {
          throw new Error(`Invalid or duplicate article heading: ${block.id}`)
        }
        headings.add(block.id)
      }
    }
    for (const source of [...experiment.sources, ...experiment.updates.flatMap((update) => update.sources)]) {
      if (!source.url.startsWith('https://')) {
        throw new Error(`Journal sources must use HTTPS: ${source.label}`)
      }
    }
  }
}

export function prepareExperiments(published: Experiment[], drafts: Experiment[] = [], draftUpdates: DraftUpdate[] = []) {
  for (const experiment of published) {
    if (experiment.publication !== 'published' || experiment.updates.some((update) => update.publication !== 'published')) {
      throw new Error(`Move draft content out of published.ts: ${experiment.project}`)
    }
  }
  if (drafts.some((experiment) => experiment.publication !== 'draft')
    || draftUpdates.some(({ update }) => update.publication !== 'draft')) {
    throw new Error('Publish approved content through published.ts, not the local draft collection.')
  }
  const experiments = [...published, ...drafts].map((experiment) => ({
    ...experiment,
    updates: [...experiment.updates],
  }))
  for (const { project, update } of draftUpdates) {
    const parent = experiments.find((experiment) => experiment.project === project)
    if (!parent) throw new Error(`Draft update has no parent experiment: ${project}`)
    parent.updates.push(update)
  }
  validateExperiments(experiments)
  return experiments
}

export function visibleExperiments(experiments: Experiment[], includeDrafts = false): Experiment[] {
  return experiments
    .filter((experiment) => includeDrafts || experiment.publication === 'published')
    .map((experiment) => ({
      ...experiment,
      updates: sortUpdates(experiment.updates.filter((update) =>
        includeDrafts || update.publication === 'published')),
    }))
}

export function experimentPath(project: string) {
  return `experiments/${project}/`
}

export function updatePath(project: string, slug: string) {
  return `${experimentPath(project)}updates/${slug}/`
}

export type JournalRoute =
  | { kind: 'home' }
  | { kind: 'index' }
  | { kind: 'experiment'; experiment: Experiment }
  | { kind: 'update'; experiment: Experiment; update: Update }
  | { kind: 'not-found' }

export function resolveRoute(pathname: string, base: string, experiments: Experiment[]): JournalRoute {
  if (pathname.endsWith('/index.html')) pathname = pathname.slice(0, -'index.html'.length)
  if (pathname === base || pathname === base.slice(0, -1)) return { kind: 'home' }
  if (!pathname.startsWith(base)) return { kind: 'not-found' }
  const path = `${pathname.slice(base.length).replace(/\/$/, '')}/`
  if (path === 'experiments/') return { kind: 'index' }
  for (const experiment of experiments) {
    if (path === experimentPath(experiment.project)) return { kind: 'experiment', experiment }
    const update = experiment.updates.find((item) =>
      path === updatePath(experiment.project, item.slug))
    if (update) return { kind: 'update', experiment, update }
  }
  return { kind: 'not-found' }
}

export function publicPaths(experiments: Experiment[]) {
  return ['experiments/', ...visibleExperiments(experiments).flatMap((experiment) => [
    experimentPath(experiment.project),
    ...experiment.updates.map((update) => updatePath(experiment.project, update.slug)),
  ])]
}
