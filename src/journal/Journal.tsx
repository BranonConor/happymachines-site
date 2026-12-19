import { projects } from '../data/projects'
import {
  experimentPath, formatDate, updatePath,
  type ArticleBlock, type Experiment, type JournalRoute, type Source,
} from './model'
import './journal.css'

function DraftNotice() {
  return (
    <aside className="draft-notice" aria-label="Draft notice">
      <strong>Local draft</strong>
      <span>Working copy for review. Not included in the published site.</span>
    </aside>
  )
}

function Sources({ sources }: { sources: Source[] }) {
  return (
    <ul className="journal-sources">
      {sources.map((source) => (
        <li key={source.url}><a href={source.url}>{source.label} <span aria-hidden="true">↗</span></a></li>
      ))}
    </ul>
  )
}

function Blocks({ blocks }: { blocks: ArticleBlock[] }) {
  return blocks.map((block, index) => {
    switch (block.type) {
      case 'heading': return <h2 id={block.id} key={block.id}>{block.text}</h2>
      case 'paragraph': return <p key={index}>{block.text}</p>
      case 'list': return <ul key={index}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>
      case 'code': return (
        <figure className="journal-code" key={index}>
          <figcaption>{block.caption} <span>{block.language}</span></figcaption>
          <pre tabIndex={0} aria-label={block.caption}><code>{block.text}</code></pre>
        </figure>
      )
    }
  })
}

function Timeline({ experiment, base }: { experiment: Experiment; base: string }) {
  return (
    <section className="journal-section" aria-labelledby="updates-heading">
      <div className="journal-margin"><span className="journal-kicker">The work, over time</span></div>
      <div className="journal-section-body">
        <h2 id="updates-heading">Observations &amp; updates.</h2>
        {experiment.updates.length ? (
          <ol className="journal-timeline">
            {experiment.updates.map((update) => (
              <li key={update.slug}>
                <div className="journal-kicker">
                  <time dateTime={update.date}>{formatDate(update.date)}</time>
                  {update.publication === 'draft' ? <span className="draft-label">Draft</span> : null}
                </div>
                <h3><a href={`${base}${updatePath(experiment.project, update.slug)}`}>{update.title} <span aria-hidden="true">↗</span></a></h3>
                <p>{update.summary}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="journal-empty">No outcomes to report here yet. This is the starting question; observations will follow when there is something to share.</p>
        )}
      </div>
    </section>
  )
}

export function Journal({ route, experiments, base }: {
  route: Exclude<JournalRoute, { kind: 'home' }>
  experiments: Experiment[]
  base: string
}) {
  if (route.kind === 'not-found') {
    return (
      <div className="journal-shell">
        <p className="journal-kicker">404 / Not in the journal</p>
        <h1>This page isn't here.</h1>
        <p className="journal-deck">It may be an unpublished draft, or the address may be wrong.</p>
        <a className="journal-back" href={`${base}experiments/`}>Back to the experiment journal <span aria-hidden="true">↗</span></a>
      </div>
    )
  }

  if (route.kind === 'index') {
    const latest = experiments.flatMap((experiment) =>
      experiment.updates.map((update) => ({ experiment, update })))
      .sort((a, b) => b.update.date.localeCompare(a.update.date)
        || updatePath(a.experiment.project, a.update.slug).localeCompare(updatePath(b.experiment.project, b.update.slug)))
    return (
      <div className="journal-shell">
        <a className="journal-back" href={`${base}#work`}>← Back to the lab</a>
        {experiments.some((experiment) => experiment.publication === 'draft'
          || experiment.updates.some((update) => update.publication === 'draft')) ? <DraftNotice /> : null}
        <header className="journal-heading">
          <p className="journal-kicker">HappyMachines / Field notes</p>
          <h1>Questions.<br />Attempts.<br /><span className="journal-outline">What follows.</span></h1>
          <p className="journal-deck">The thinking behind the experiments. What I'm trying, what I'm learning, and what I still don't know.</p>
        </header>
        {latest.length ? (
          <section className="journal-feature" aria-labelledby="latest-heading">
            <div>
              <p className="journal-kicker" id="latest-heading">Latest observation / {projects.find((project) => project.slug === latest[0].experiment.project)!.name}</p>
              <time className="journal-kicker" dateTime={latest[0].update.date}>{formatDate(latest[0].update.date)}</time>
              {latest[0].update.publication === 'draft' ? <span className="draft-label">Draft</span> : null}
            </div>
            <div>
              <h2><a href={`${base}${updatePath(latest[0].experiment.project, latest[0].update.slug)}`}>{latest[0].update.title} <span aria-hidden="true">↗</span></a></h2>
              <p>{latest[0].update.summary}</p>
            </div>
          </section>
        ) : null}
        <section aria-labelledby="journal-experiments">
          <div className="journal-list-heading"><h2 id="journal-experiments">Open questions.</h2><span className="journal-kicker">{String(experiments.length).padStart(2, '0')} experiments</span></div>
          {experiments.length ? (
            <ol className="journal-catalog">
              {experiments.map((experiment) => {
                const project = projects.find((item) => item.slug === experiment.project)!
                return (
                  <li className={`accent-${project.accent}`} key={project.slug}>
                    <a href={`${base}${experimentPath(project.slug)}`}>
                      <span className="journal-number">{project.index}</span>
                      <div className="journal-catalog-copy">
                        <div className="journal-kicker">{project.name} / {project.category}</div>
                        <h3>{experiment.question}</h3>
                        <span className="journal-catalog-status">{experiment.updates.length ? `${experiment.updates.length} update${experiment.updates.length === 1 ? '' : 's'}` : 'Starting question'}{experiment.publication === 'draft' ? ' / Draft' : ''}</span>
                      </div>
                      <span className="journal-arrow" aria-hidden="true">↗</span>
                    </a>
                  </li>
                )
              })}
            </ol>
          ) : (
            <div className="journal-empty">
              <p>The experiments are underway. Their stories aren't published yet.</p>
              <a href={`${base}#work`}>Explore the projects and their source ↗</a>
            </div>
          )}
        </section>
      </div>
    )
  }

  const { experiment } = route
  const project = projects.find((item) => item.slug === experiment.project)!
  const isUpdate = route.kind === 'update'
  const isDraft = experiment.publication === 'draft' || (isUpdate && route.update.publication === 'draft')
  return (
    <article className={`journal-shell accent-${project.accent}`}>
      <nav className="journal-breadcrumbs" aria-label="Breadcrumb">
        <a href={`${base}experiments/`}>Experiment journal</a>
        <span aria-hidden="true">/</span>
        {isUpdate ? <a href={`${base}${experimentPath(project.slug)}`}>{project.name}</a> : <span aria-current="page">{project.name}</span>}
        {isUpdate ? <><span aria-hidden="true">/</span><span aria-current="page">Observation</span></> : null}
      </nav>
      {isDraft ? <DraftNotice /> : null}
      <header className={`journal-heading ${isUpdate ? 'journal-article-heading' : ''}`}>
        <p className="journal-kicker"><span className="journal-dot" />Experiment {project.index} / {project.name}</p>
        <h1>{isUpdate ? route.update.title : experiment.question}</h1>
        <p className="journal-deck">{isUpdate ? route.update.summary : project.description}</p>
        {isUpdate ? (
          <div className="journal-byline"><span>By Branon</span><span aria-hidden="true">/</span><time dateTime={route.update.date}>{formatDate(route.update.date)}</time></div>
        ) : <p className="journal-kicker">{project.status}</p>}
      </header>
      {isUpdate ? (
        <>
          <div className="journal-section journal-reading">
            <aside className="journal-margin">
              <nav aria-label="In this article" className="journal-contents">
                <p className="journal-kicker">In this observation</p>
                {route.update.blocks.filter((block) => block.type === 'heading').map((block) =>
                  <a key={block.id} href={`#${block.id}`}>{block.text}</a>)}
              </nav>
            </aside>
            <div className="journal-prose">
              <Blocks blocks={route.update.blocks} />
              <section className="journal-article-sources" aria-labelledby="sources-heading">
                <h2 id="sources-heading">Source &amp; further reading</h2>
                <p>The linked project documents can evolve. This observation describes the work known at its date, not a new test run.</p>
                <Sources sources={route.update.sources} />
              </section>
              <a className="journal-back" href={`${base}${experimentPath(project.slug)}#updates-heading`}>← Back to {project.name} updates</a>
            </div>
          </div>
        </>
      ) : (
        <>
          <section className="journal-section" aria-labelledby="hypothesis-heading">
            <div className="journal-margin"><p className="journal-kicker">01 / The premise</p></div>
            <div className="journal-prose">
              <h2 id="hypothesis-heading">The hypothesis.</h2><p className="journal-lead">{experiment.hypothesis}</p>
              <h2>Why I'm exploring it</h2><p>{experiment.why}</p>
            </div>
          </section>
          <section className="journal-section" aria-labelledby="method-heading">
            <div className="journal-margin"><p className="journal-kicker">02 / In practice</p></div>
            <div className="journal-prose">
              <h2 id="method-heading">How I'm testing it.</h2><p>{experiment.method}</p>
              <div className="journal-status"><h3>Where it stands</h3><p>{experiment.status}</p></div>
              <h3>What I can't claim yet</h3><p>{experiment.limitations}</p>
              <Sources sources={experiment.sources} />
            </div>
          </section>
          <Timeline experiment={experiment} base={base} />
        </>
      )}
    </article>
  )
}
