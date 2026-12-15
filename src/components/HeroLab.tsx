import { useEffect, useRef, useState, type PointerEvent } from 'react'

const GREATER_PATH = 'M60 108.238V102.313L76.3893 95.9652V95.2727L60 88.9248V83L80.0827 91.0023V100.236L60 108.238Z'
const UNDERSCORE_PATH = 'M87.0537 116.548V111.008H110.753V116.548H87.0537Z'
const STAR_PATH = 'M132.036 107.007L127.073 98.5044L127.765 95.8498L130.497 96.0037L137.076 103.352L132.036 107.007ZM123.495 107.007L118.455 103.352L125.034 96.0037L127.765 95.8498L128.458 98.5044L123.495 107.007ZM125.495 97.3503L115.8 95.2343L117.762 89.3095L126.765 93.3106L127.765 95.8498L125.495 97.3503ZM127.765 95.8498L125.649 94.1186L124.649 84.3081H130.881L129.881 94.1186L127.765 95.8498ZM130.035 97.3503L127.765 95.8498L128.765 93.3106L137.768 89.3095L139.73 95.2343L130.035 97.3503Z'

const heroVariants = [
  { id: 'precision', name: 'Measured Field' },
  { id: 'obsidian', name: 'Obsidian Signal' },
  { id: 'paper', name: 'Paper Machine' },
  { id: 'kinetic', name: 'Kinetic Glyph' },
] as const

type HeroVariant = (typeof heroVariants)[number]['id']

const isHeroVariant = (value: string | null): value is HeroVariant =>
  heroVariants.some((variant) => variant.id === value)

const getInitialVariant = (): HeroVariant => {
  const queryVariant = new URLSearchParams(window.location.search).get('hero')
  if (isHeroVariant(queryVariant)) return queryVariant

  const storedVariant = window.localStorage.getItem('happymachines-hero')
  return isHeroVariant(storedVariant) ? storedVariant : 'precision'
}

function MachineMark({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="50 50 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="machine-part machine-greater" d={GREATER_PATH} />
      <path className="machine-part machine-underscore" d={UNDERSCORE_PATH} />
      <path className="machine-part machine-star" d={STAR_PATH} />
    </svg>
  )
}

function SingleGlyph({
  className,
  path,
}: {
  className: string
  path: string
}) {
  return (
    <svg
      className={`kinetic-glyph ${className}`}
      viewBox="50 50 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={path} />
    </svg>
  )
}

function HeroVisual({ variant }: { variant: HeroVariant }) {
  if (variant === 'obsidian') {
    return (
      <div className="hero-visual hero-visual-obsidian" aria-hidden="true">
        <MachineMark className="obsidian-mark obsidian-mark-echo" />
        <MachineMark className="obsidian-mark obsidian-mark-primary" />
        <span className="obsidian-signal-line" />
        <span className="obsidian-index">SIGNAL / 01</span>
      </div>
    )
  }

  if (variant === 'paper') {
    return (
      <div className="hero-visual hero-visual-paper" aria-hidden="true">
        <img
          className="paper-wordmark"
          src={`${import.meta.env.BASE_URL}brand/brand-wordmark-transparent-dark.svg`}
          alt=""
        />
        <MachineMark className="paper-mark" />
        <span className="paper-registration paper-registration-one">+</span>
        <span className="paper-registration paper-registration-two">+</span>
        <span className="paper-edition">VOL. 01 / HUMAN × AGENT</span>
      </div>
    )
  }

  if (variant === 'kinetic') {
    return (
      <div className="hero-visual hero-visual-kinetic" aria-hidden="true">
        <div className="kinetic-frame" />
        <SingleGlyph className="kinetic-greater" path={GREATER_PATH} />
        <SingleGlyph className="kinetic-underscore" path={UNDERSCORE_PATH} />
        <SingleGlyph className="kinetic-star" path={STAR_PATH} />
        <span className="kinetic-caption">THREE PARTS / ONE OPEN QUESTION</span>
      </div>
    )
  }

  return (
    <div className="hero-visual hero-visual-precision" aria-hidden="true">
      <span className="precision-axis precision-axis-horizontal" />
      <span className="precision-axis precision-axis-vertical" />
      <MachineMark className="precision-mark" />
      <div className="precision-legend">
        <span>Human</span>
        <span>Agent</span>
        <span>Shared work</span>
        <span>Unknown</span>
      </div>
      <span className="precision-coordinate">X / 00—?</span>
    </div>
  )
}

export function HeroLab() {
  const [variant, setVariant] = useState<HeroVariant>(getInitialVariant)
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    window.localStorage.setItem('happymachines-hero', variant)
    const url = new URL(window.location.href)
    url.searchParams.set('hero', variant)
    window.history.replaceState(window.history.state, '', url)
  }, [variant])

  const selectVariant = (nextVariant: HeroVariant) => {
    setVariant(nextVariant)
    heroRef.current?.style.setProperty('--machine-x', '0px')
    heroRef.current?.style.setProperty('--machine-y', '0px')
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    event.currentTarget.style.setProperty('--machine-x', `${x * 26}px`)
    event.currentTarget.style.setProperty('--machine-y', `${y * 18}px`)
  }

  const resetPointer = () => {
    heroRef.current?.style.setProperty('--machine-x', '0px')
    heroRef.current?.style.setProperty('--machine-y', '0px')
  }

  const activeVariant = heroVariants.find((option) => option.id === variant)!

  return (
    <section
      className="hero"
      id="top"
      data-hero={variant}
      ref={heroRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <HeroVisual variant={variant} />
      <div className="hero-copy">
        <p className="hero-intro">Independent AI × Design lab</p>
        <h1>The interface is changing.</h1>
        <p className="hero-proposition">
          HappyMachines explores how people and agents might work, make, and think together.
        </p>
        <p className="hero-support">No one knows where this goes. That is the work.</p>
        <a className="text-link" href="#work">Explore the work <span>↓</span></a>
      </div>
      <div className="hero-lab-control" role="group" aria-label="Choose a hero experiment">
        <div className="hero-lab-label">
          <span>Hero lab</span>
          <strong aria-live="polite">{activeVariant.name}</strong>
        </div>
        <div className="hero-lab-options">
          {heroVariants.map((option, index) => (
            <button
              type="button"
              key={option.id}
              aria-label={`Show hero ${String(index + 1).padStart(2, '0')}: ${option.name}`}
              aria-pressed={variant === option.id}
              onClick={() => selectVariant(option.id)}
            >
              {String(index + 1).padStart(2, '0')}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
