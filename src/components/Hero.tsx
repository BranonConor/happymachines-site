import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
  type Ref,
} from 'react'
import {
  CANONICAL_UNDERSCORE_PATH,
  AUTO_EMOTION_SEQUENCE,
  createMorphingMouthPath,
  getEmotionInterpolationAmount,
  getWheelEmotionProfile,
  mapEmotionWheel,
  shouldAutoCycleEmotions,
  type EmotionProfile,
  type EmotionState,
} from './heroPhysics'

const GREATER_PATH = 'M60 108.238V102.313L76.3893 95.9652V95.2727L60 88.9248V83L80.0827 91.0023V100.236L60 108.238Z'
const UNDERSCORE_PATH = CANONICAL_UNDERSCORE_PATH
const STAR_PATH = 'M132.036 107.007L127.073 98.5044L127.765 95.8498L130.497 96.0037L137.076 103.352L132.036 107.007ZM123.495 107.007L118.455 103.352L125.034 96.0037L127.765 95.8498L128.458 98.5044L123.495 107.007ZM125.495 97.3503L115.8 95.2343L117.762 89.3095L126.765 93.3106L127.765 95.8498L125.495 97.3503ZM127.765 95.8498L125.649 94.1186L124.649 84.3081H130.881L129.881 94.1186L127.765 95.8498ZM130.035 97.3503L127.765 95.8498L128.765 93.3106L137.768 89.3095L139.73 95.2343L130.035 97.3503Z'
export const HERO_CREAM = '#F8F3E5'

type DitherDot = [cx: number, cy: number, radius: number, opacity: number]

const noise = (index: number, seed: number) => {
  const value = Math.sin((index + 1) * 12.9898 + seed * 78.233) * 43758.5453
  return value - Math.floor(value)
}

const createDitherBrow = ({
  centerX,
  baselineY,
  width,
  arch,
  slope,
  seed,
}: {
  centerX: number
  baselineY: number
  width: number
  arch: number
  slope: number
  seed: number
}): DitherDot[] => {
  const dots: DitherDot[] = []
  const columns = Math.floor(width / 0.68)

  for (let column = 0; column <= columns; column += 1) {
    const normalizedX = column / columns * 2 - 1
    const x = centerX + normalizedX * width / 2
    const curveY = baselineY - arch * (1 - normalizedX ** 2) + slope * normalizedX

    for (let row = -3; row <= 3; row += 1) {
      const index = column * 7 + row + 3
      const density = 0.88 - Math.abs(row) * 0.09 - Math.abs(normalizedX) * 0.08
      if (noise(index, seed) > density) continue

      dots.push([
        x + (noise(index, seed + 3) - 0.5) * 0.2,
        curveY + row * 0.48 + (noise(index, seed + 7) - 0.5) * 0.16,
        0.11 + noise(index, seed + 11) * 0.11,
        0.52 + (1 - Math.abs(row) / 4) * 0.48,
      ])
    }
  }

  return dots
}

const createDitherTrail = (
  startX: number,
  startY: number,
  seed: number,
): DitherDot[] => {
  const dots: DitherDot[] = []

  for (let row = 0; row < 24; row += 1) {
    const progress = row / 23
    const count = progress < 0.35 ? 5 : progress < 0.7 ? 4 : 2
    for (let column = 0; column < count; column += 1) {
      const index = row * 4 + column
      const density = 0.98 - progress * 0.55
      if (noise(index, seed) > density) continue

      const spread = 1.15 - progress * 0.45
      dots.push([
        startX + (column - (count - 1) / 2) * 0.46 * spread
          + (noise(index, seed + 5) - 0.5) * 0.24,
        startY + row * 0.5 + (noise(index, seed + 9) - 0.5) * 0.18,
        0.1 + (1 - progress) * 0.11 + noise(index, seed + 13) * 0.05,
        0.42 + (1 - progress) * 0.58,
      ])
    }
  }

  return dots
}

const createDitherBurst = (
  centerX: number,
  centerY: number,
  direction: -1 | 1,
  seed: number,
): DitherDot[] => {
  const dots: DitherDot[] = []

  for (let ray = 0; ray < 5; ray += 1) {
    for (let step = 0; step < 12; step += 1) {
      const index = ray * 12 + step
      if (noise(index, seed) > 0.8 - step * 0.04) continue
      dots.push([
        centerX + direction * (step * 0.52 + ray * 0.24),
        centerY + (ray - 2) * 0.8 + step * (ray - 2) * 0.08,
        0.1 + noise(index, seed + 4) * 0.1,
        0.5 + (1 - step / 12) * 0.5,
      ])
    }
  }

  return dots
}

const createJoySparkles = (
  centerX: number,
  centerY: number,
  seed: number,
): DitherDot[] => {
  const dots: DitherDot[] = []

  for (let ray = 0; ray < 8; ray += 1) {
    const angle = ray / 8 * Math.PI * 2
    for (let step = 0; step < 4; step += 1) {
      const index = ray * 4 + step
      const radius = 7.5 + step * 1.45 + noise(index, seed) * 0.9
      dots.push([
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius,
        0.13 + noise(index, seed + 3) * 0.09,
        0.45 + (1 - step / 4) * 0.55,
      ])
    }
  }

  return dots
}

const eyeAnnotations: Record<'greater' | 'star', {
  curiousBrow: DitherDot[]
  surpriseBrow: DitherDot[]
  surprise: DitherDot[]
  tear: DitherDot[]
  joy: DitherDot[]
}> = {
  greater: {
    curiousBrow: createDitherBrow({
      centerX: 70,
      baselineY: 81.1,
      width: 18,
      arch: 0.55,
      slope: -1.5,
      seed: 3,
    }),
    surpriseBrow: createDitherBrow({
      centerX: 70,
      baselineY: 81.2,
      width: 19,
      arch: 4.3,
      slope: 0,
      seed: 13,
    }),
    surprise: createDitherBurst(57.5, 91.5, -1, 23),
    tear: createDitherTrail(66.7, 104.8, 33),
    joy: createJoySparkles(70, 95.5, 83),
  },
  star: {
    curiousBrow: createDitherBrow({
      centerX: 127.75,
      baselineY: 78.4,
      width: 20,
      arch: 2.2,
      slope: 0.8,
      seed: 43,
    }),
    surpriseBrow: createDitherBrow({
      centerX: 127.75,
      baselineY: 81.2,
      width: 21,
      arch: 4.6,
      slope: 0,
      seed: 53,
    }),
    surprise: createDitherBurst(141, 91, 1, 63),
    tear: createDitherTrail(128.9, 105.7, 73),
    joy: createJoySparkles(127.75, 95.65, 93),
  },
}

const asciiDense = ['#', '*', '0', '1', '+']
const asciiMid = ['+', '=', ':', '*', '_']
const asciiEdge = ['.', ':', '/', '\\', '>', '<']

const getAsciiGlyph = (opacity: number, index: number, seed: number) => {
  const palette = opacity > 0.82
    ? asciiDense
    : opacity > 0.62
      ? asciiMid
      : asciiEdge
  return palette[Math.floor(noise(index, seed) * palette.length)]
}

function AsciiCluster({
  className,
  dots,
  seed,
  kind = 'annotation',
}: {
  className: string
  dots: DitherDot[]
  seed: number
  kind?: 'annotation' | 'tear' | 'joy'
}) {
  const minimumY = Math.min(...dots.map(([, y]) => y))
  const maximumY = Math.max(...dots.map(([, y]) => y))
  const span = Math.max(maximumY - minimumY, 1)
  const batches = new Map<string, {
    x: number[]
    y: number[]
    glyphs: string[]
    opacity: number
    phase: number | null
  }>()

  dots.forEach(([cx, cy, , opacity], index) => {
    const opacityStep = opacity > 0.82 ? 2 : opacity > 0.62 ? 1 : 0
    const phase = kind === 'tear'
      ? Math.min(2, Math.floor((cy - minimumY) / span * 3))
      : null
    const key = `${opacityStep}-${phase ?? 'none'}`
    const batch = batches.get(key) ?? {
      x: [],
      y: [],
      glyphs: [],
      opacity: [0.48, 0.7, 0.92][opacityStep],
      phase,
    }

    batch.x.push(cx)
    batch.y.push(cy)
    batch.glyphs.push(getAsciiGlyph(opacity, index, seed))
    batches.set(key, batch)
  })

  return (
    <g className={className}>
      {Array.from(batches.values()).map((batch, index) => (
        <text
          className={[
            'obsidian-ascii-cell',
            batch.opacity < 0.62 ? 'obsidian-ascii-edge' : '',
            batch.phase !== null ? `obsidian-tear-phase-${batch.phase}` : '',
          ].filter(Boolean).join(' ')}
          key={`${batch.phase ?? 'annotation'}-${batch.opacity}`}
          x={batch.x.join(' ')}
          y={batch.y.join(' ')}
          fontSize={0.8}
          style={{
            '--cell-opacity': batch.opacity,
            '--cell-delay': `${index * -0.13}s`,
          } as CSSProperties}
        >
          {batch.glyphs.join('')}
        </text>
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
          <AsciiCluster className="obsidian-brow obsidian-brow-curious" dots={eyeAnnotations.greater.curiousBrow} seed={3} />
          <AsciiCluster className="obsidian-brow obsidian-brow-surprise" dots={eyeAnnotations.greater.surpriseBrow} seed={13} />
          <AsciiCluster className="obsidian-surprise-mark" dots={eyeAnnotations.greater.surprise} seed={23} />
          <AsciiCluster className="obsidian-tear-trail obsidian-tear-greater" dots={eyeAnnotations.greater.tear} seed={33} kind="tear" />
          <AsciiCluster className="obsidian-joy obsidian-joy-greater" dots={eyeAnnotations.greater.joy} seed={83} kind="joy" />
        </g>
      ) : (
        <path className="machine-part machine-greater" d={GREATER_PATH} />
      )}
      {expressive ? (
        <g className="obsidian-mouth-group">
          <path
            className="machine-part machine-underscore"
            d={UNDERSCORE_PATH}
            fillRule="evenodd"
            ref={underscoreRef}
          />
        </g>
      ) : (
        <path className="machine-part machine-underscore" d={UNDERSCORE_PATH} />
      )}
      {expressive && (
        <g className="obsidian-eye-group obsidian-eye-star">
          <path className="machine-part machine-star" d={STAR_PATH} />
          <AsciiCluster className="obsidian-brow obsidian-brow-curious" dots={eyeAnnotations.star.curiousBrow} seed={43} />
          <AsciiCluster className="obsidian-brow obsidian-brow-surprise" dots={eyeAnnotations.star.surpriseBrow} seed={53} />
          <AsciiCluster className="obsidian-surprise-mark" dots={eyeAnnotations.star.surprise} seed={63} />
          <AsciiCluster className="obsidian-tear-trail obsidian-tear-star" dots={eyeAnnotations.star.tear} seed={73} kind="tear" />
          <AsciiCluster className="obsidian-joy obsidian-joy-star" dots={eyeAnnotations.star.joy} seed={93} kind="joy" />
        </g>
      )}
      {!expressive && <path className="machine-part machine-star" d={STAR_PATH} />}
    </svg>
  )
}

function HeroVisual({
  smilePathRef,
}: {
  smilePathRef: Ref<SVGPathElement>
}) {
  return (
    <div className="hero-visual hero-visual-obsidian" aria-hidden="true">
      <MachineMark className="obsidian-mark obsidian-mark-echo" />
      <MachineMark
        className="obsidian-mark obsidian-mark-primary"
        underscoreRef={smilePathRef}
        expressive
      />
    </div>
  )
}

const interpolateProfile = (
  current: EmotionProfile,
  target: EmotionProfile,
  amount: number,
): EmotionProfile => {
  const interpolate = (start: number, end: number) => start + (end - start) * amount

  return {
    state: target.state,
    proximity: interpolate(current.proximity, target.proximity),
    faceScale: interpolate(current.faceScale, target.faceScale),
    compaction: interpolate(current.compaction, target.compaction),
    browOpacity: interpolate(current.browOpacity, target.browOpacity),
    surpriseOpacity: interpolate(current.surpriseOpacity, target.surpriseOpacity),
    tearOpacity: interpolate(current.tearOpacity, target.tearOpacity),
    joyOpacity: interpolate(current.joyOpacity, target.joyOpacity),
    faceTilt: interpolate(current.faceTilt, target.faceTilt),
    starScale: interpolate(current.starScale, target.starScale),
    starRotation: interpolate(current.starRotation, target.starRotation),
    greaterRotation: interpolate(current.greaterRotation, target.greaterRotation),
    glow: interpolate(current.glow, target.glow),
    mouthKind: target.mouthKind,
    surpriseMouthOpacity: interpolate(
      current.surpriseMouthOpacity,
      target.surpriseMouthOpacity,
    ),
    mouth: {
      left: interpolate(current.mouth.left, target.mouth.left),
      center: interpolate(current.mouth.center, target.mouth.center),
      right: interpolate(current.mouth.right, target.mouth.right),
      width: interpolate(current.mouth.width, target.mouth.width),
      thickness: interpolate(current.mouth.thickness, target.mouth.thickness),
    },
  }
}

const profileDistance = (current: EmotionProfile, target: EmotionProfile) => Math.max(
  Math.abs(current.faceScale - target.faceScale),
  Math.abs(current.browOpacity - target.browOpacity),
  Math.abs(current.surpriseOpacity - target.surpriseOpacity),
  Math.abs(current.tearOpacity - target.tearOpacity),
  Math.abs(current.joyOpacity - target.joyOpacity),
  Math.abs(current.surpriseMouthOpacity - target.surpriseMouthOpacity),
  Math.abs(current.faceTilt - target.faceTilt),
  Math.abs(current.starScale - target.starScale),
  Math.abs(current.starRotation - target.starRotation),
  Math.abs(current.greaterRotation - target.greaterRotation),
  Math.abs(current.mouth.left - target.mouth.left),
  Math.abs(current.mouth.center - target.mouth.center),
  Math.abs(current.mouth.right - target.mouth.right),
  Math.abs(current.mouth.width - target.mouth.width),
  Math.abs(current.mouth.thickness - target.mouth.thickness),
)

export function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const smilePathRef = useRef<SVGPathElement>(null)
  const animationFrameRef = useRef<number | null>(null)
  const lastFrameRef = useRef(0)
  const faceBoundsRef = useRef<DOMRect | null>(null)
  const latestPointerRef = useRef({ x: 0, y: 0, pending: false })
  const isVisibleRef = useRef(true)
  const isIntersectingRef = useRef(true)
  const autoTimerRef = useRef<number | null>(null)
  const autoIndexRef = useRef(0)
  const autoModeRef = useRef(false)
  const reducedMotionRef = useRef(false)
  const physicsRef = useRef({
    profile: getWheelEmotionProfile('neutral', 0),
    targetState: 'neutral' as EmotionState,
    targetIntensity: 0,
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  })

  const renderPhysics = useCallback(() => {
    const hero = heroRef.current
    if (!hero) return
    const physics = physicsRef.current
    const emotion = physics.profile
    hero.style.setProperty('--machine-x', `${physics.x}px`)
    hero.style.setProperty('--machine-y', `${physics.y}px`)
    hero.style.setProperty('--face-scale', `${emotion.faceScale}`)
    hero.style.setProperty('--face-compact', `${emotion.compaction}`)
    hero.style.setProperty('--brow-opacity', `${emotion.browOpacity}`)
    hero.style.setProperty('--surprise-opacity', `${emotion.surpriseOpacity}`)
    hero.style.setProperty('--tear-opacity', `${emotion.tearOpacity}`)
    hero.style.setProperty('--joy-opacity', `${emotion.joyOpacity}`)
    hero.style.setProperty('--face-tilt', `${emotion.faceTilt}deg`)
    hero.style.setProperty('--star-scale', `${emotion.starScale}`)
    hero.style.setProperty('--star-rotate', `${emotion.starRotation}deg`)
    hero.style.setProperty('--greater-rotate', `${emotion.greaterRotation}deg`)
    hero.dataset.emotion = emotion.state
    smilePathRef.current?.setAttribute(
      'd',
      createMorphingMouthPath(emotion.mouth, emotion.surpriseMouthOpacity),
    )
  }, [])

  const animatePhysics = useCallback(function tick(time: number) {
    const physics = physicsRef.current
    const latestPointer = latestPointerRef.current
    const bounds = faceBoundsRef.current

    if (latestPointer.pending && bounds && isVisibleRef.current) {
      const wheel = mapEmotionWheel({
        pointerX: latestPointer.x,
        pointerY: latestPointer.y,
        bounds,
        previousState: physics.targetState,
      })
      physics.targetState = wheel.state
      physics.targetIntensity = wheel.intensity
      physics.targetX = wheel.pullX
      physics.targetY = wheel.pullY
      latestPointer.pending = false
    }

    const frameScale = lastFrameRef.current
      ? Math.min((time - lastFrameRef.current) / 16.67, 2)
      : 1
    lastFrameRef.current = time

    const targetProfile = getWheelEmotionProfile(
      physics.targetState,
      physics.targetIntensity,
    )
    const expressionResponse = getEmotionInterpolationAmount(
      frameScale,
      autoModeRef.current,
    )
    physics.profile = interpolateProfile(
      physics.profile,
      targetProfile,
      expressionResponse,
    )
    const expressionSettled = profileDistance(physics.profile, targetProfile) < 0.002
    if (expressionSettled) {
      physics.profile = targetProfile
    }

    const positionResponse = 1 - 0.48 ** frameScale
    physics.x += (physics.targetX - physics.x) * positionResponse
    physics.y += (physics.targetY - physics.y) * positionResponse
    const displacement = Math.hypot(physics.x, physics.y)
    if (displacement > 5) {
      const bound = 5 / displacement
      physics.x *= bound
      physics.y *= bound
    }

    renderPhysics()

    const isSettled = (
      expressionSettled
      && Math.abs(physics.targetX - physics.x) < 0.02
      && Math.abs(physics.targetY - physics.y) < 0.02
    )

    if (isSettled) {
      physics.profile = targetProfile
      physics.x = physics.targetX
      physics.y = physics.targetY
      renderPhysics()
      animationFrameRef.current = null
      lastFrameRef.current = 0
      return
    }

    animationFrameRef.current = window.requestAnimationFrame(tick)
  }, [renderPhysics])

  const startPhysics = useCallback(() => {
    if (!isVisibleRef.current) return
    if (animationFrameRef.current === null) {
      animationFrameRef.current = window.requestAnimationFrame(animatePhysics)
    }
  }, [animatePhysics])

  const resetPhysics = useCallback((immediate = false) => {
    const physics = physicsRef.current
    latestPointerRef.current.pending = false
    physics.targetState = 'neutral'
    physics.targetIntensity = 0
    physics.targetX = 0
    physics.targetY = 0

    if (immediate) {
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current)
      }
      animationFrameRef.current = null
      lastFrameRef.current = 0
      physics.profile = getWheelEmotionProfile('neutral', 0)
      physics.x = 0
      physics.y = 0
      renderPhysics()
      return
    }

    startPhysics()
  }, [renderPhysics, startPhysics])

  const setEmotionTarget = useCallback((state: EmotionState) => {
    const physics = physicsRef.current
    latestPointerRef.current.pending = false
    physics.targetState = state
    physics.targetIntensity = state === 'neutral' ? 0 : 1
    physics.targetX = 0
    physics.targetY = 0
    startPhysics()
  }, [startPhysics])

  const stopAutoLoop = useCallback((reset = true) => {
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current)
      autoTimerRef.current = null
    }
    if (reset) {
      autoIndexRef.current = 0
      resetPhysics(true)
    }
  }, [resetPhysics])

  const startAutoLoop = useCallback(function cycle(index = autoIndexRef.current) {
    if (
      !autoModeRef.current
      || reducedMotionRef.current
      || !isVisibleRef.current
    ) return

    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current)
    }
    autoIndexRef.current = index
    const step = AUTO_EMOTION_SEQUENCE[index]
    setEmotionTarget(step.state)
    autoTimerRef.current = window.setTimeout(
      () => {
        autoIndexRef.current = (index + 1) % AUTO_EMOTION_SEQUENCE.length
        cycle(autoIndexRef.current)
      },
      step.hold,
    )
  }, [setEmotionTarget])

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return

    const updateBounds = () => {
      faceBoundsRef.current = hero
        .querySelector<SVGSVGElement>('.obsidian-mark-echo')
        ?.getBoundingClientRect() ?? null
    }
    const setMotionState = () => {
      isVisibleRef.current = isIntersectingRef.current && !document.hidden
      hero.dataset.motion = isVisibleRef.current ? 'active' : 'paused'
      if (!isVisibleRef.current) {
        stopAutoLoop(false)
      } else if (autoModeRef.current) {
        startAutoLoop()
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersectingRef.current = entry.isIntersecting
        setMotionState()
      },
      { threshold: 0.01 },
    )
    const handleVisibility = () => setMotionState()

    updateBounds()
    observer.observe(hero)
    window.addEventListener('resize', updateBounds)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateBounds)
      document.removeEventListener('visibilitychange', handleVisibility)
      stopAutoLoop(false)
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }
      lastFrameRef.current = 0
    }
  }, [startAutoLoop, stopAutoLoop])

  useEffect(() => {
    const coarsePointer = window.matchMedia('(pointer: coarse)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const updateInteractionMode = () => {
      reducedMotionRef.current = reducedMotion.matches
      autoModeRef.current = shouldAutoCycleEmotions({
        viewportWidth: window.innerWidth,
        coarsePointer: coarsePointer.matches,
        reducedMotion: reducedMotion.matches,
      })

      if (autoModeRef.current && isVisibleRef.current) {
        autoIndexRef.current = 0
        startAutoLoop()
      } else {
        stopAutoLoop(true)
      }
    }

    updateInteractionMode()
    coarsePointer.addEventListener('change', updateInteractionMode)
    reducedMotion.addEventListener('change', updateInteractionMode)
    window.addEventListener('resize', updateInteractionMode)

    return () => {
      coarsePointer.removeEventListener('change', updateInteractionMode)
      reducedMotion.removeEventListener('change', updateInteractionMode)
      window.removeEventListener('resize', updateInteractionMode)
    }
  }, [startAutoLoop, stopAutoLoop])

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (
      event.pointerType === 'touch'
      || autoModeRef.current
      || reducedMotionRef.current
    ) return

    if (!faceBoundsRef.current) {
      faceBoundsRef.current = heroRef.current
        ?.querySelector<SVGSVGElement>('.obsidian-mark-echo')
        ?.getBoundingClientRect() ?? null
    }
    latestPointerRef.current = {
      x: event.clientX,
      y: event.clientY,
      pending: true,
    }
    startPhysics()
  }

  const resetPointer = () => {
    if (!autoModeRef.current) resetPhysics()
  }
  const refreshBounds = () => {
    faceBoundsRef.current = heroRef.current
      ?.querySelector<SVGSVGElement>('.obsidian-mark-echo')
      ?.getBoundingClientRect() ?? null
  }

  return (
    <section
      className="hero"
      id="top"
      ref={heroRef}
      data-motion="active"
      style={{ '--hero-cream': HERO_CREAM } as CSSProperties}
      onPointerEnter={refreshBounds}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <HeroVisual smilePathRef={smilePathRef} />
      <div className="hero-copy">
        <p className="hero-intro">AI x design lab</p>
        <h1>INTERFACES ARE CHANGING.</h1>
        <p className="hero-proposition">
          We build technology to explore new paradigms in human x agent interaction/product design.
        </p>
        <a className="text-link" href="#work">Explore the work <span>↓</span></a>
      </div>
    </section>
  )
}
