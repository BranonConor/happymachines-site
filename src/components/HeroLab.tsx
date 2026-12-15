import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type Ref,
} from 'react'
import {
  calculatePointerAttraction,
  CANONICAL_UNDERSCORE_PATH,
  createMouthPath,
  getEmotionProfile,
} from './heroPhysics'

const GREATER_PATH = 'M60 108.238V102.313L76.3893 95.9652V95.2727L60 88.9248V83L80.0827 91.0023V100.236L60 108.238Z'
const UNDERSCORE_PATH = CANONICAL_UNDERSCORE_PATH
const STAR_PATH = 'M132.036 107.007L127.073 98.5044L127.765 95.8498L130.497 96.0037L137.076 103.352L132.036 107.007ZM123.495 107.007L118.455 103.352L125.034 96.0037L127.765 95.8498L128.458 98.5044L123.495 107.007ZM125.495 97.3503L115.8 95.2343L117.762 89.3095L126.765 93.3106L127.765 95.8498L125.495 97.3503ZM127.765 95.8498L125.649 94.1186L124.649 84.3081H130.881L129.881 94.1186L127.765 95.8498ZM130.035 97.3503L127.765 95.8498L128.765 93.3106L137.768 89.3095L139.73 95.2343L130.035 97.3503Z'
const MAX_SPRING_DISPLACEMENT = 8

type Pixel = [x: number, y: number, width: number, height: number]

const eyeAnnotations: Record<'greater' | 'star', {
  brow: Pixel[]
  surprise: Pixel[]
  tear: Pixel[]
}> = {
  greater: {
    brow: [
      [62, 80, 3.5, 1.1],
      [66.5, 79, 4.5, 1.1],
      [72, 78, 4, 1.1],
    ],
    surprise: [
      [56.5, 90.5, 1.2, 2.2],
      [55, 94, 1.2, 1.2],
      [56.5, 97, 1.2, 2.2],
    ],
    tear: [
      [66, 104.5, 1.4, 1.8],
      [66.5, 107.5, 1.1, 1.3],
      [66.9, 110, 0.8, 0.9],
    ],
  },
  star: {
    brow: [
      [119.5, 79, 3.5, 1.1],
      [124, 77.5, 4.8, 1.1],
      [130, 78.25, 5, 1.1],
    ],
    surprise: [
      [141.5, 89.5, 1.2, 2.2],
      [143, 93, 1.2, 1.2],
      [141.5, 96, 1.2, 2.2],
    ],
    tear: [
      [128.4, 105.5, 1.5, 1.9],
      [129, 108.5, 1.1, 1.4],
      [129.4, 111.2, 0.8, 0.9],
    ],
  },
}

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
  return isHeroVariant(storedVariant) ? storedVariant : 'obsidian'
}

function PixelCluster({
  className,
  pixels,
}: {
  className: string
  pixels: Pixel[]
}) {
  return (
    <g className={className}>
      {pixels.map(([x, y, width, height], index) => (
        <rect
          className="obsidian-pixel"
          key={`${x}-${y}`}
          x={x}
          y={y}
          width={width}
          height={height}
          style={{ '--pixel-index': index } as CSSProperties}
        />
      ))}
    </g>
  )
}

function MachineMark({
  className,
  underscoreRef,
  expressive = false,
}: {
  className: string
  underscoreRef?: Ref<SVGPathElement>
  expressive?: boolean
}) {
  return (
    <svg
      className={className}
      viewBox="50 50 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {expressive ? (
        <g className="obsidian-eye-group obsidian-eye-greater">
          <path className="machine-part machine-greater" d={GREATER_PATH} />
          <PixelCluster className="obsidian-brow" pixels={eyeAnnotations.greater.brow} />
          <PixelCluster className="obsidian-surprise-mark" pixels={eyeAnnotations.greater.surprise} />
          <PixelCluster className="obsidian-tear-trail obsidian-tear-greater" pixels={eyeAnnotations.greater.tear} />
        </g>
      ) : (
        <path className="machine-part machine-greater" d={GREATER_PATH} />
      )}
      <path
        className="machine-part machine-underscore"
        d={UNDERSCORE_PATH}
        ref={underscoreRef}
      />
      {expressive && (
        <g className="obsidian-eye-group obsidian-eye-star">
          <path className="machine-part machine-star" d={STAR_PATH} />
          <PixelCluster className="obsidian-brow" pixels={eyeAnnotations.star.brow} />
          <PixelCluster className="obsidian-surprise-mark" pixels={eyeAnnotations.star.surprise} />
          <PixelCluster className="obsidian-tear-trail obsidian-tear-star" pixels={eyeAnnotations.star.tear} />
        </g>
      )}
      {!expressive && <path className="machine-part machine-star" d={STAR_PATH} />}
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

function HeroVisual({
  variant,
  smilePathRef,
}: {
  variant: HeroVariant
  smilePathRef: Ref<SVGPathElement>
}) {
  if (variant === 'obsidian') {
    return (
      <div className="hero-visual hero-visual-obsidian" aria-hidden="true">
        <MachineMark className="obsidian-mark obsidian-mark-echo" />
        <MachineMark
          className="obsidian-mark obsidian-mark-primary"
          underscoreRef={smilePathRef}
          expressive
        />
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
  const smilePathRef = useRef<SVGPathElement>(null)
  const animationFrameRef = useRef<number | null>(null)
  const lastFrameRef = useRef(0)
  const physicsRef = useRef({
    x: 0,
    y: 0,
    velocityX: 0,
    velocityY: 0,
    proximity: 0,
    targetX: 0,
    targetY: 0,
    targetProximity: 0,
  })

  useEffect(() => {
    window.localStorage.setItem('happymachines-hero', variant)
    const url = new URL(window.location.href)
    url.searchParams.set('hero', variant)
    window.history.replaceState(window.history.state, '', url)
  }, [variant])

  useEffect(() => () => {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current)
    }
  }, [])

  const renderPhysics = () => {
    const hero = heroRef.current
    if (!hero) return
    const physics = physicsRef.current
    const emotion = getEmotionProfile(physics.proximity)
    hero.style.setProperty('--machine-x', `${physics.x}px`)
    hero.style.setProperty('--machine-y', `${physics.y}px`)
    hero.style.setProperty('--face-scale', `${emotion.faceScale}`)
    hero.style.setProperty('--face-compact', `${emotion.compaction}`)
    hero.style.setProperty('--brow-opacity', `${emotion.browOpacity}`)
    hero.style.setProperty('--surprise-opacity', `${emotion.surpriseOpacity}`)
    hero.style.setProperty('--tear-opacity', `${emotion.tearOpacity}`)
    hero.style.setProperty('--face-tilt', `${emotion.faceTilt}deg`)
    hero.style.setProperty('--star-scale', `${emotion.starScale}`)
    hero.style.setProperty('--star-rotate', `${emotion.starRotation}deg`)
    hero.style.setProperty('--greater-rotate', `${emotion.greaterRotation}deg`)
    hero.style.setProperty('--obsidian-glow-blur', `${5 + emotion.glow * 18}px`)
    hero.dataset.emotion = emotion.state
    smilePathRef.current?.setAttribute('d', createMouthPath(emotion.mouth))
  }

  const animatePhysics = (time: number) => {
    const physics = physicsRef.current
    const frameScale = lastFrameRef.current
      ? Math.min((time - lastFrameRef.current) / 16.67, 2)
      : 1
    lastFrameRef.current = time

    const positionSpring = 0.13 * frameScale
    const positionDamping = 0.48 ** frameScale
    physics.velocityX = (physics.velocityX + (physics.targetX - physics.x) * positionSpring) * positionDamping
    physics.velocityY = (physics.velocityY + (physics.targetY - physics.y) * positionSpring) * positionDamping
    physics.x += physics.velocityX * frameScale
    physics.y += physics.velocityY * frameScale
    const displacement = Math.hypot(physics.x, physics.y)
    if (displacement > MAX_SPRING_DISPLACEMENT) {
      const scale = MAX_SPRING_DISPLACEMENT / displacement
      physics.x *= scale
      physics.y *= scale
    }

    const proximityResponse = 1 - 0.78 ** frameScale
    physics.proximity += (
      physics.targetProximity - physics.proximity
    ) * proximityResponse

    renderPhysics()

    const isSettled = (
      Math.abs(physics.targetX - physics.x) < 0.02
      && Math.abs(physics.targetY - physics.y) < 0.02
      && Math.abs(physics.velocityX) < 0.02
      && Math.abs(physics.velocityY) < 0.02
      && Math.abs(physics.targetProximity - physics.proximity) < 0.002
    )

    if (isSettled) {
      physics.x = physics.targetX
      physics.y = physics.targetY
      physics.proximity = physics.targetProximity
      physics.velocityX = 0
      physics.velocityY = 0
      renderPhysics()
      animationFrameRef.current = null
      lastFrameRef.current = 0
      return
    }

    animationFrameRef.current = window.requestAnimationFrame(animatePhysics)
  }

  const startPhysics = () => {
    if (animationFrameRef.current === null) {
      animationFrameRef.current = window.requestAnimationFrame(animatePhysics)
    }
  }

  const resetPhysics = (immediate = false) => {
    const physics = physicsRef.current
    physics.targetX = 0
    physics.targetY = 0
    physics.targetProximity = 0

    if (immediate) {
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current)
      }
      animationFrameRef.current = null
      lastFrameRef.current = 0
      physics.x = 0
      physics.y = 0
      physics.velocityX = 0
      physics.velocityY = 0
      physics.proximity = 0
      renderPhysics()
      return
    }

    startPhysics()
  }

  const selectVariant = (nextVariant: HeroVariant) => {
    resetPhysics(true)
    setVariant(nextVariant)
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (
      event.pointerType === 'touch'
      || window.matchMedia('(pointer: coarse)').matches
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return

    if (variant === 'obsidian') {
      const face = heroRef.current?.querySelector<SVGSVGElement>('.obsidian-mark-echo')
      if (!face) return
      const attraction = calculatePointerAttraction({
        pointerX: event.clientX,
        pointerY: event.clientY,
        bounds: face.getBoundingClientRect(),
        maxDisplacement: window.innerWidth < 900 ? 4 : 6,
      })
      const physics = physicsRef.current
      physics.targetX = attraction.x
      physics.targetY = attraction.y
      physics.targetProximity = attraction.proximity
      startPhysics()
      return
    }

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    event.currentTarget.style.setProperty('--machine-x', `${x * 26}px`)
    event.currentTarget.style.setProperty('--machine-y', `${y * 18}px`)
  }

  const resetPointer = () => {
    if (variant === 'obsidian') {
      resetPhysics()
      return
    }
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
      <HeroVisual variant={variant} smilePathRef={smilePathRef} />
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
