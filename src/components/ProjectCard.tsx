import type { Project } from '../data/projects'

const orbitGlyphs = '.:+*01_=/\\<>'

const createOrbitBatch = (
  seed: number,
  radiusX: number,
  radiusY: number,
  count: number,
  offset: number,
) => {
  const x: number[] = []
  const y: number[] = []
  const glyphs: string[] = []

  for (let index = 0; index < count; index += 1) {
    const angle = offset + index / count * Math.PI * 2
    const jitter = Math.sin((index + 1) * (seed + 1) * 1.73)
    x.push(110 + Math.cos(angle) * (radiusX + jitter * 2.2))
    y.push(110 + Math.sin(angle) * (radiusY + jitter * 1.1))
    glyphs.push(orbitGlyphs[(index * 5 + seed * 3) % orbitGlyphs.length])
  }

  return {
    x: x.join(' '),
    y: y.join(' '),
    glyphs: glyphs.join(''),
  }
}

const orbitBatches = [
  createOrbitBatch(2, 88, 34, 42, -0.18),
  createOrbitBatch(5, 76, 46, 34, 0.1),
  createOrbitBatch(8, 96, 25, 30, 0.26),
]

function ProjectIdentity({
  project,
  floated = false,
}: {
  project: Project
  floated?: boolean
}) {
  if (project.identity.kind === 'image') {
    return (
      <img
        src={`${import.meta.env.BASE_URL}${project.identity.src}`}
        alt={floated ? '' : project.identity.alt}
        className={project.identity.treatment === 'cover' ? 'signature-cover' : ''}
        aria-hidden={floated || undefined}
      />
    )
  }

  return (
    <strong aria-hidden="true">
      {floated ? project.identity.lineOne : project.identity.lineOne.slice(0, 2)}
    </strong>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (
      event.pointerType === 'touch'
      || window.innerWidth <= 900
      || !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 1.8
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * -1.8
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
        <span aria-hidden="true">{project.url ? '↗' : '—'}</span>
      </div>
      <div className={`project-moving-mark signature-${project.identity.kind}`} aria-hidden="true">
        <ProjectIdentity project={project} floated />
        {project.identity.kind === 'image' && project.identity.label
          ? <small>{project.identity.label}</small>
          : null}
      </div>
      <div className="project-orbit" aria-hidden="true">
        <svg className="project-orbit-layer project-orbit-back" viewBox="0 0 220 220">
          <defs>
            <clipPath id={`orbit-back-${project.index}`}>
              <rect x="0" y="0" width="220" height="110" />
            </clipPath>
          </defs>
          <g clipPath={`url(#orbit-back-${project.index})`}>
            <ellipse cx="110" cy="110" rx="92" ry="38" />
            {orbitBatches.map((batch, index) => (
              <text
                x={batch.x}
                y={batch.y}
                key={index}
                className={`project-orbit-batch project-orbit-batch-${index + 1}`}
              >
                {batch.glyphs}
              </text>
            ))}
          </g>
        </svg>
        <svg className="project-orbit-layer project-orbit-front" viewBox="0 0 220 220">
          <defs>
            <clipPath id={`orbit-front-${project.index}`}>
              <rect x="0" y="110" width="220" height="110" />
            </clipPath>
          </defs>
          <g clipPath={`url(#orbit-front-${project.index})`}>
            <ellipse cx="110" cy="110" rx="92" ry="38" />
            {orbitBatches.map((batch, index) => (
              <text
                x={batch.x}
                y={batch.y}
                key={index}
                className={`project-orbit-batch project-orbit-batch-${index + 1}`}
              >
                {batch.glyphs}
              </text>
            ))}
          </g>
        </svg>
      </div>
      <div className="project-copy">
        <h3>{project.name}</h3>
        <p>{project.description}</p>
      </div>
      <div className="project-status">
        <span>{project.status}</span>
        <span>
          {project.url
            ? project.destinationLabel ?? 'Open repository'
            : 'No public repository'}
        </span>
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
      aria-label={project.linkLabel ?? `View ${project.name} project`}
    >
      {content}
    </a>
  )
}
