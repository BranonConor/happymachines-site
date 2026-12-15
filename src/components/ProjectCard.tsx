import type { Project } from '../data/projects'

export function ProjectCard({ project }: { project: Project }) {
  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 3
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * -3
    event.currentTarget.style.setProperty('--rotate-x', `${y}deg`)
    event.currentTarget.style.setProperty('--rotate-y', `${x}deg`)
  }

  const resetCard = (event: React.PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--rotate-x', '0deg')
    event.currentTarget.style.setProperty('--rotate-y', '0deg')
  }

  const content = (
    <>
      <div className="project-topline">
        <span>{project.index}</span>
        <span>{project.category}</span>
        <div className={`project-signature signature-${project.identity.kind}`}>
          {project.identity.kind === 'image' ? (
            <>
              <img
                src={`${import.meta.env.BASE_URL}${project.identity.src}`}
                alt={project.identity.alt}
                className={project.identity.treatment === 'cover' ? 'signature-cover' : ''}
              />
              {project.identity.label ? <small>{project.identity.label}</small> : null}
            </>
          ) : (
            <strong aria-hidden="true">{project.identity.lineOne.slice(0, 2)}</strong>
          )}
        </div>
        <span aria-hidden="true">{project.url ? '↗' : '—'}</span>
      </div>
      <div className="project-copy">
        <h3>{project.name}</h3>
        <p>{project.description}</p>
      </div>
      <div className="project-status">
        <span>{project.status}</span>
        <span>{project.url ? 'Open repository' : 'No public repository'}</span>
      </div>
    </>
  )

  const className = [
    'project-card',
    `accent-${project.accent}`,
    project.size === 'wide' ? 'project-wide' : '',
    project.url ? 'project-linked' : 'project-private',
  ]
    .filter(Boolean)
    .join(' ')

  if (!project.url) {
    return (
      <article
        className={className}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetCard}
      >
        {content}
      </article>
    )
  }

  return (
    <a
      className={className}
      href={project.url}
      target="_blank"
      rel="noreferrer"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetCard}
      aria-label={`View ${project.name} project`}
    >
      {content}
    </a>
  )
}
