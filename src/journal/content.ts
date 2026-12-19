import { publishedExperiments } from './published'
import { prepareExperiments, visibleExperiments } from './model'

export async function loadExperiments() {
  // Vite removes this import and its content from both production bundles.
  const drafts = import.meta.env.DEV ? await import('./drafts') : null
  const experiments = prepareExperiments(publishedExperiments, drafts?.draftExperiments, drafts?.draftUpdates)
  return visibleExperiments(experiments, import.meta.env.DEV)
}
