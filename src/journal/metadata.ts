import { projects } from '../data/projects'
import { experimentPath, updatePath, type JournalRoute } from './model'

const origin = 'https://happymachines.xyz/'

export function routeMetadata(route: JournalRoute, local = false) {
  let title = 'HappyMachines — AI x design lab'
  let description = 'HappyMachines is an AI x design lab. We build technology to explore new paradigms in human x agent interaction/product design.'
  let path = ''
  let draft = false
  if (route.kind === 'index') {
    title = 'Experiment journal — HappyMachines'
    description = "The thinking behind the experiments. What I'm trying, what I'm learning, and what I still don't know."
    path = 'experiments/'
  } else if (route.kind === 'experiment' || route.kind === 'update') {
    const project = projects.find((item) => item.slug === route.experiment.project)!
    draft = route.experiment.publication === 'draft'
    title = `${project.name}: ${route.experiment.question} — HappyMachines`
    description = route.experiment.hypothesis
    path = experimentPath(project.slug)
    if (route.kind === 'update') {
      title = `${route.update.title} — ${project.name} — HappyMachines`
      description = route.update.summary
      path = updatePath(project.slug, route.update.slug)
      draft ||= route.update.publication === 'draft'
    }
  } else if (route.kind === 'not-found') {
    title = 'Page not found — HappyMachines'
    description = "This page isn't in the published experiment journal."
  }
  return {
    title, description,
    canonical: route.kind === 'not-found' || draft ? null : `${origin}${path}`,
    robots: local || draft || route.kind === 'not-found' ? 'noindex, nofollow' : 'index, follow',
    type: route.kind === 'update' ? 'article' : 'website',
  }
}

export type PageMetadata = ReturnType<typeof routeMetadata>

export function applyMetadata(metadata: PageMetadata) {
  document.title = metadata.title
  const tags: [string, string, string | null][] = [
    ['name', 'description', metadata.description],
    ['name', 'robots', metadata.robots],
    ['name', 'twitter:title', metadata.title],
    ['name', 'twitter:description', metadata.description],
    ['property', 'og:title', metadata.title],
    ['property', 'og:description', metadata.description],
    ['property', 'og:type', metadata.type],
    ['property', 'og:url', metadata.canonical],
  ]
  for (const [attribute, name, content] of tags) {
    const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`)
    if (content === null) {
      existing?.remove()
      continue
    }
    const element = existing ?? document.createElement('meta')
    element.setAttribute(attribute, name)
    element.content = content
    if (!existing) document.head.append(element)
  }
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!metadata.canonical) canonical?.remove()
  else {
    const link = canonical ?? document.createElement('link')
    link.rel = 'canonical'
    link.href = metadata.canonical
    if (!canonical) document.head.append(link)
  }
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]!)

export function renderDocument(template: string, markup: string, metadata: PageMetadata) {
  const head = [
    `<title>${escapeHtml(metadata.title)}</title>`,
    `<meta name="description" content="${escapeHtml(metadata.description)}">`,
    `<meta name="robots" content="${metadata.robots}">`,
    `<meta property="og:title" content="${escapeHtml(metadata.title)}">`,
    `<meta property="og:description" content="${escapeHtml(metadata.description)}">`,
    `<meta property="og:type" content="${metadata.type}">`,
    `<meta name="twitter:title" content="${escapeHtml(metadata.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(metadata.description)}">`,
    ...(metadata.canonical ? [
      `<link rel="canonical" href="${metadata.canonical}">`,
      `<meta property="og:url" content="${metadata.canonical}">`,
    ] : []),
  ].join('\n    ')
  return template
    .replace(/<title>.*?<\/title>/s, '')
    .replace(/<meta (?:name="(?:description|robots|twitter:title|twitter:description)"|property="(?:og:title|og:description|og:type|og:url)")[^>]*>/g, '')
    .replace(/<link rel="canonical"[^>]*>/g, '')
    .replace('</head>', `${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
}
