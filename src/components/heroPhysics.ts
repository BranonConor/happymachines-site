export const CANONICAL_UNDERSCORE_PATH = 'M87.0537 116.548V111.008H110.753V116.548H87.0537Z'
export const EMOTION_THRESHOLDS = {
  curious: 0.18,
  surprised: 0.4,
  sad: 0.64,
  smile: 0.86,
} as const

type AttractionBounds = {
  left: number
  top: number
  width: number
  height: number
}

type AttractionInput = {
  pointerX: number
  pointerY: number
  bounds: AttractionBounds
  maxDisplacement?: number
  radiusScale?: number
}

export type AttractionResult = {
  x: number
  y: number
  proximity: number
}

export type EmotionState = 'neutral' | 'curious' | 'surprised' | 'sad' | 'smile'
export type MouthKind = 'ribbon' | 'oval'

export type MouthShape = {
  left: number
  center: number
  right: number
  width: number
  thickness: number
}

export type EmotionProfile = {
  state: EmotionState
  proximity: number
  faceScale: number
  compaction: number
  browOpacity: number
  surpriseOpacity: number
  tearOpacity: number
  faceTilt: number
  starScale: number
  starRotation: number
  greaterRotation: number
  glow: number
  mouthKind: MouthKind
  mouth: MouthShape
}

export const SURPRISE_MOUTH_PATH = [
  'M105.2 113.72',
  'A6.3 6.3 0 1 1 92.6 113.72',
  'A6.3 6.3 0 1 1 105.2 113.72',
  'Z',
  'M101.55 113.72',
  'A2.65 2.65 0 1 0 96.25 113.72',
  'A2.65 2.65 0 1 0 101.55 113.72',
  'Z',
].join('')

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value))

const smoothstep = (value: number) => value * value * (3 - 2 * value)

const mix = (start: number, end: number, amount: number) =>
  start + (end - start) * amount

const ring = (
  value: number,
  fadeInStart: number,
  fullStart: number,
  fullEnd: number,
  fadeOutEnd: number,
) => {
  if (value <= fadeInStart || value >= fadeOutEnd) return 0
  if (value < fullStart) {
    return smoothstep((value - fadeInStart) / (fullStart - fadeInStart))
  }
  if (value <= fullEnd) return 1
  return 1 - smoothstep((value - fullEnd) / (fadeOutEnd - fullEnd))
}

export function calculatePointerAttraction({
  pointerX,
  pointerY,
  bounds,
  maxDisplacement = 6,
  radiusScale = 0.72,
}: AttractionInput): AttractionResult {
  const centerX = bounds.left + bounds.width / 2
  const centerY = bounds.top + bounds.height / 2
  const deltaX = pointerX - centerX
  const deltaY = pointerY - centerY
  const distance = Math.hypot(deltaX, deltaY)
  const radius = Math.max(bounds.width, bounds.height) * radiusScale
  const linearProximity = clamp(1 - distance / radius, 0, 1)
  const proximity = smoothstep(linearProximity)

  if (distance === 0 || proximity === 0) {
    return { x: 0, y: 0, proximity }
  }

  const displacement = maxDisplacement * proximity
  return {
    x: (deltaX / distance) * displacement,
    y: (deltaY / distance) * displacement,
    proximity,
  }
}

const emotionKeyframes: Array<{
  proximity: number
  mouth: MouthShape
}> = [
  {
    proximity: 0,
    mouth: { left: 0, center: 0, right: 0, width: 1, thickness: 1 },
  },
  {
    proximity: 0.18,
    mouth: { left: 0, center: 0, right: 0, width: 1, thickness: 1 },
  },
  {
    proximity: 0.32,
    mouth: { left: 0.55, center: -0.12, right: -0.85, width: 0.96, thickness: 0.9 },
  },
  {
    proximity: 0.44,
    mouth: { left: 0.55, center: -0.12, right: -0.85, width: 0.96, thickness: 0.9 },
  },
  {
    proximity: 0.54,
    mouth: { left: 0, center: 0, right: 0, width: 0.76, thickness: 0.72 },
  },
  {
    proximity: 0.64,
    mouth: { left: 0, center: 0, right: 0, width: 0.76, thickness: 0.72 },
  },
  {
    proximity: 0.74,
    mouth: { left: 0.35, center: -2.2, right: 0.35, width: 0.9, thickness: 0.88 },
  },
  {
    proximity: 0.84,
    mouth: { left: 0.35, center: -2.2, right: 0.35, width: 0.9, thickness: 0.88 },
  },
  {
    proximity: 1,
    mouth: { left: 0, center: 3.5, right: 0, width: 1, thickness: 1 },
  },
]

const interpolateMouth = (proximity: number): MouthShape => {
  const upperIndex = emotionKeyframes.findIndex((keyframe) => keyframe.proximity >= proximity)
  if (upperIndex <= 0) return emotionKeyframes[0].mouth
  const lower = emotionKeyframes[upperIndex - 1]
  const upper = emotionKeyframes[upperIndex]
  const span = upper.proximity - lower.proximity
  const amount = span === 0 ? 1 : smoothstep((proximity - lower.proximity) / span)

  return {
    left: mix(lower.mouth.left, upper.mouth.left, amount),
    center: mix(lower.mouth.center, upper.mouth.center, amount),
    right: mix(lower.mouth.right, upper.mouth.right, amount),
    width: mix(lower.mouth.width, upper.mouth.width, amount),
    thickness: mix(lower.mouth.thickness, upper.mouth.thickness, amount),
  }
}

export function getEmotionProfile(value: number): EmotionProfile {
  const proximity = clamp(value, 0, 1)
  let state: EmotionState = 'neutral'
  if (proximity >= EMOTION_THRESHOLDS.smile) state = 'smile'
  else if (proximity >= EMOTION_THRESHOLDS.sad) state = 'sad'
  else if (proximity >= EMOTION_THRESHOLDS.surprised) state = 'surprised'
  else if (proximity >= EMOTION_THRESHOLDS.curious) state = 'curious'

  const compaction = smoothstep(proximity)
  const curiousRing = ring(proximity, 0.14, 0.22, 0.36, 0.44)
  const sadRing = ring(proximity, 0.6, 0.68, 0.8, 0.88)
  const surprisedRing = ring(proximity, 0.34, 0.42, 0.6, 0.68)
  const smileAmount = proximity <= 0.84
    ? 0
    : smoothstep((proximity - 0.84) / 0.16)

  return {
    state,
    proximity,
    faceScale: 1 - compaction * 0.08,
    compaction,
    browOpacity: curiousRing,
    surpriseOpacity: surprisedRing,
    tearOpacity: sadRing,
    faceTilt: curiousRing * -0.65 + surprisedRing * 0.2,
    starScale: 1 + surprisedRing * 0.035 - sadRing * 0.015 + smileAmount * 0.012,
    starRotation: curiousRing * -1.2 + sadRing * 1.1 - smileAmount * 0.5,
    greaterRotation: curiousRing * -0.3 + surprisedRing * 0.2,
    glow: 0.16 + proximity * 0.2,
    mouthKind: state === 'surprised' ? 'oval' : 'ribbon',
    mouth: interpolateMouth(proximity),
  }
}

export function createEmotionMouthPath(profile: Pick<EmotionProfile, 'mouthKind' | 'mouth'>): string {
  return profile.mouthKind === 'oval'
    ? SURPRISE_MOUTH_PATH
    : createMouthPath(profile.mouth)
}

export function createMouthPath(shape: MouthShape): string {
  const isCanonical = (
    shape.left === 0
    && shape.center === 0
    && shape.right === 0
    && shape.width === 1
    && shape.thickness === 1
  )
  if (isCanonical) return CANONICAL_UNDERSCORE_PATH

  const canonicalLeft = 87.0537
  const canonicalRight = 110.753
  const centerX = (canonicalLeft + canonicalRight) / 2
  const halfWidth = ((canonicalRight - canonicalLeft) / 2) * shape.width
  const left = centerX - halfWidth
  const right = centerX + halfWidth
  const top = 111.008
  const bottom = top + (116.548 - top) * shape.thickness
  const middle = (left + right) / 2
  const controlInset = (right - left) * 0.24

  return [
    `M${left} ${top + shape.left}`,
    `Q${left + controlInset} ${top + shape.center} ${middle} ${top + shape.center}`,
    `Q${right - controlInset} ${top + shape.center} ${right} ${top + shape.right}`,
    `L${right} ${bottom + shape.right}`,
    `Q${right - controlInset} ${bottom + shape.center} ${middle} ${bottom + shape.center}`,
    `Q${left + controlInset} ${bottom + shape.center} ${left} ${bottom + shape.left}`,
    'Z',
  ].join('')
}

export function createSmilePath(amount: number): string {
  return createEmotionMouthPath(getEmotionProfile(amount))
}
