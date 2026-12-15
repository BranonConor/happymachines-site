import type { Project } from '../data/projects'

export function ProjectCard({ project }: { project: Project }) {
  const handlePointerMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 5
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * -5
    event.currentTarget.style.setProperty('--rotate-x', `${y}deg`)
    event.currentTarget.style.setProperty('--rotate-y', `${x}deg`)
    event.currentTarget.style.setProperty('--pointer-x', `${event.clientX - bounds.left}px`)
    event.currentTarget.style.setProperty('--pointer-y', `${event.clientY - bounds.top}px`)
  }

  const resetCard = (event: React.PointerEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.setProperty('--rotate-x', '0deg')
    event.currentTarget.style.setProperty('--rotate-y', '0deg')
  }

  return (
    <a
      className={`project-card accent-${project.accent}`}
      href={project.url}
      target="_blank"
      rel="noreferrer"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetCard}
      aria-label={`View ${project.name} on GitHub`}
    >
      <span className="card-glow" aria-hidden="true" />
      <div className="project-topline">
        <span>{project.index}</span>
        <span>{project.type}</span>
        <span aria-hidden="true">↗</span>
      </div>
      <div className="project-glyph" aria-hidden="true">
        <span>{project.name.slice(0, 2).toUpperCase()}</span>
        <i />
      </div>
      <div className="project-copy">
        <h3>{project.name}</h3>
        <p>{project.description}</p>
      </div>
      <div className="project-meta">
        <span>{project.signal}</span>
        <span>{project.language}</span>
        <span>{project.updated}</span>
      </div>
    </a>
  )
}
