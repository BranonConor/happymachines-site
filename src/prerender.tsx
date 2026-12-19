import { renderToString } from 'react-dom/server'
import App from './App'
import { loadExperiments } from './journal/content'
import { publicPaths, resolveRoute } from './journal/model'
import { renderDocument, routeMetadata } from './journal/metadata'

export async function renderPages(template: string) {
  const experiments = await loadExperiments()
  return [...publicPaths(experiments), '404.html'].map((path) => {
    const pathname = `${import.meta.env.BASE_URL}${path}`
    const route = resolveRoute(pathname, import.meta.env.BASE_URL, experiments)
    const markup = renderToString(<App pathname={pathname} experiments={experiments} />)
    return {
      file: path === '404.html' ? path : `${path}index.html`,
      html: renderDocument(template, markup, routeMetadata(route)),
    }
  })
}
