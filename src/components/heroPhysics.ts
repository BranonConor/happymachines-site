export const CANONICAL_UNDERSCORE_PATH = 'M87.0537 116.548V111.008H110.753V116.548H87.0537Z'

export type WheelBounds = {
  left: number
  top: number
  width: number
  height: number
}

type EmotionWheelInput = {
  pointerX: number
  pointerY: number
  bounds: WheelBounds
  previousState?: EmotionState
  deadZoneScale?: number
  outerRadiusScale?: number
  maxPull?: number
}

export type EmotionWheelResult = {
  state: EmotionState
  intensity: number
  distance: number
  angle: number
  pullX: number
  pullY: number
}

export type EmotionState = 'neutral' | 'curious' | 'surprised' | 'sad' | 'smile'
export type MouthKind = 'ribbon' | 'oval'

export const AUTO_EMOTION_SEQUENCE: ReadonlyArray<{
  state: EmotionState
  hold: number
}> = [
  { state: 'surprised', hold: 2600 },
  { state: 'curious', hold: 2800 },
  { state: 'sad', hold: 2800 },
  { state: 'smile', hold: 3000 },
  { state: 'neutral', hold: 2200 },
]

export function shouldAutoCycleEmotions({
  viewportWidth,
  coarsePointer,
  reducedMotion,
}: {
  viewportWidth: number
  coarsePointer: boolean
  reducedMotion: boolean
}) {
  if (reducedMotion || !Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return false
  }

  return coarsePointer || viewportWidth <= 820
}

export function getEmotionInterpolationAmount(
  frameScale: number,
  autonomous: boolean,
) {
  const safeFrameScale = Number.isFinite(frameScale)
    ? clamp(frameScale, 0, 2)
    : 1
  const responseBase = autonomous ? 0.32 : 0.5
  return 1 - responseBase ** safeFrameScale
}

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
  joyOpacity: number
  faceTilt: number
  starScale: number
  starRotation: number
  greaterRotation: number
  glow: number
  mouthKind: MouthKind
  surpriseMouthOpacity: number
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

const neutralMouth: MouthShape = {
  left: 0,
  center: 0,
  right: 0,
  width: 1,
  thickness: 1,
}

const emotionMouths: Record<Exclude<EmotionState, 'neutral' | 'surprised'>, MouthShape> = {
  curious: {
    left: 0.75,
    center: -0.15,
    right: -1.05,
    width: 0.96,
    thickness: 0.86,
  },
  sad: {
    left: 0.35,
    center: -2.2,
    right: 0.35,
    width: 0.9,
    thickness: 0.88,
  },
  smile: {
    left: 0,
    center: 3.5,
    right: 0,
    width: 1,
    thickness: 1,
  },
}

const mixMouth = (target: MouthShape, amount: number): MouthShape => ({
  left: mix(neutralMouth.left, target.left, amount),
  center: mix(neutralMouth.center, target.center, amount),
  right: mix(neutralMouth.right, target.right, amount),
  width: mix(neutralMouth.width, target.width, amount),
  thickness: mix(neutralMouth.thickness, target.thickness, amount),
})

const normalizeAngle = (angle: number) => {
  const fullTurn = Math.PI * 2
  return ((angle % fullTurn) + fullTurn) % fullTurn
}

const angularDistance = (first: number, second: number) => {
  const difference = Math.abs(normalizeAngle(first) - normalizeAngle(second))
  return Math.min(difference, Math.PI * 2 - difference)
}

const sectorAngles: Record<Exclude<EmotionState, 'neutral'>, number> = {
  curious: 0,
  sad: Math.PI / 2,
  smile: Math.PI,
  surprised: Math.PI * 1.5,
}

const sectorHalfWidths: Record<Exclude<EmotionState, 'neutral'>, number> = {
  curious: 40 * Math.PI / 180,
  sad: 50 * Math.PI / 180,
  smile: 40 * Math.PI / 180,
  surprised: 50 * Math.PI / 180,
}

const stateForAngle = (angle: number): Exclude<EmotionState, 'neutral'> => {
  const degrees = normalizeAngle(angle) * 180 / Math.PI
  if (degrees < 40 || degrees >= 320) return 'curious'
  if (degrees < 140) return 'sad'
  if (degrees < 220) return 'smile'
  return 'surprised'
}

export function mapEmotionWheel({
  pointerX,
  pointerY,
  bounds,
  previousState = 'neutral',
  deadZoneScale = 0.065,
  outerRadiusScale = 0.88,
  maxPull = 5,
}: EmotionWheelInput): EmotionWheelResult {
  if (
    !Number.isFinite(bounds.width)
    || !Number.isFinite(bounds.height)
    || bounds.width <= 0
    || bounds.height <= 0
  ) {
    return {
      state: 'neutral',
      intensity: 0,
      distance: 0,
      angle: 0,
      pullX: 0,
      pullY: 0,
    }
  }

  const centerX = bounds.left + bounds.width / 2
  const centerY = bounds.top + bounds.height / 2
  const deltaX = pointerX - centerX
  const deltaY = pointerY - centerY
  const distance = Math.hypot(deltaX, deltaY)
  const normalizedX = deltaX / (bounds.width / 2)
  const normalizedY = deltaY / (bounds.height / 2)
  const angle = normalizeAngle(Math.atan2(normalizedY, normalizedX))
  const size = Math.min(bounds.width, bounds.height)
  const deadZoneRadius = size * clamp(deadZoneScale, 0, 0.45)
  const outerRadius = size * clamp(outerRadiusScale, deadZoneScale, 1)

  if (distance <= deadZoneRadius || distance >= outerRadius) {
    return {
      state: 'neutral',
      intensity: 0,
      distance,
      angle,
      pullX: 0,
      pullY: 0,
    }
  }

  let state = stateForAngle(angle)

  if (
    previousState !== 'neutral'
    && angularDistance(angle, sectorAngles[previousState])
      <= sectorHalfWidths[previousState] + 2 * Math.PI / 180
  ) {
    state = previousState
  }

  const saturationRadius = deadZoneRadius + (outerRadius - deadZoneRadius) * 0.16
  const intensity = smoothstep(clamp(
    (distance - deadZoneRadius) / (saturationRadius - deadZoneRadius),
    0,
    1,
  ))
  const pull = clamp(maxPull, 0, 6) * intensity

  return {
    state,
    intensity,
    distance,
    angle,
    pullX: distance === 0 ? 0 : deltaX / distance * pull,
    pullY: distance === 0 ? 0 : deltaY / distance * pull,
  }
}

export function getWheelEmotionProfile(
  state: EmotionState,
  value: number,
): EmotionProfile {
  const intensity = smoothstep(clamp(value, 0, 1))
  const isCurious = state === 'curious' ? intensity : 0
  const isSurprised = state === 'surprised' ? intensity : 0
  const isSad = state === 'sad' ? intensity : 0
  const isSmile = state === 'smile' ? intensity : 0
  const mouthTarget = state === 'curious'
    ? emotionMouths.curious
    : state === 'sad'
      ? emotionMouths.sad
      : state === 'smile'
        ? emotionMouths.smile
        : neutralMouth

  return {
    state,
    proximity: intensity,
    faceScale: 1 - intensity * 0.05,
    compaction: intensity,
    browOpacity: isCurious,
    surpriseOpacity: isSurprised,
    tearOpacity: isSad,
    joyOpacity: isSmile,
    faceTilt: isCurious * -1.15 + isSurprised * 0.15,
    starScale: 1 + isSurprised * 0.055 - isSad * 0.02 + isSmile * 0.018,
    starRotation: isCurious * -3.2 + isSad * 1.4 - isSmile * 0.6,
    greaterRotation: isCurious * -0.9 + isSurprised * 0.3,
    glow: 0.16 + intensity * (state === 'smile' ? 0.24 : 0.12),
    mouthKind: state === 'surprised' ? 'oval' : 'ribbon',
    surpriseMouthOpacity: isSurprised,
    mouth: mixMouth(mouthTarget, intensity),
  }
}

export function createEmotionMouthPath(profile: Pick<EmotionProfile, 'mouthKind' | 'mouth'>): string {
  return profile.mouthKind === 'oval'
    ? SURPRISE_MOUTH_PATH
    : createMouthPath(profile.mouth)
}

const mouthPoint = (
  shape: MouthShape,
  normalizedX: number,
  edge: 'top' | 'bottom',
) => {
  const canonicalTop = 111.008
  const canonicalHeight = 116.548 - canonicalTop
  const endpoint = mix(shape.left, shape.right, (normalizedX + 1) / 2)
  const middleOffset = shape.center - (shape.left + shape.right) / 2
  const curve = endpoint + middleOffset * (1 - normalizedX ** 2)
  return canonicalTop + curve + (edge === 'bottom' ? canonicalHeight * shape.thickness : 0)
}

export function createMorphingMouthPath(
  shape: MouthShape,
  surpriseAmount: number,
): string {
  const amount = clamp(surpriseAmount, 0, 1)
  const isCanonical = (
    amount === 0
    && shape.left === 0
    && shape.center === 0
    && shape.right === 0
    && shape.width === 1
    && shape.thickness === 1
  )
  if (isCanonical) return CANONICAL_UNDERSCORE_PATH
  if (amount >= 0.999) return SURPRISE_MOUTH_PATH
  if (amount <= 0.001) return createMouthPath(shape)

  const centerX = 98.90335
  const centerY = 113.72
  const canonicalHalfWidth = (110.753 - 87.0537) / 2
  const outerRadiusX = 6.3
  const outerRadiusY = 6.3
  const innerRadiusX = 2.65
  const innerRadiusY = 2.65
  const segments = 16
  const outer: Array<[number, number]> = []
  const inner: Array<[number, number]> = []

  for (let index = 0; index <= segments; index += 1) {
    const progress = index / segments
    const normalizedX = progress * 2 - 1
    const ribbonX = centerX + normalizedX * canonicalHalfWidth * shape.width
    const ribbonY = mouthPoint(shape, normalizedX, 'top')
    const angle = Math.PI - progress * Math.PI
    outer.push([
      mix(ribbonX, centerX + Math.cos(angle) * outerRadiusX, amount),
      mix(ribbonY, centerY - Math.sin(angle) * outerRadiusY, amount),
    ])
  }

  for (let index = 0; index <= segments; index += 1) {
    const progress = index / segments
    const normalizedX = 1 - progress * 2
    const ribbonX = centerX + normalizedX * canonicalHalfWidth * shape.width
    const ribbonY = mouthPoint(shape, normalizedX, 'bottom')
    const angle = -progress * Math.PI
    outer.push([
      mix(ribbonX, centerX + Math.cos(angle) * outerRadiusX, amount),
      mix(ribbonY, centerY - Math.sin(angle) * outerRadiusY, amount),
    ])
  }

  for (let index = 0; index < outer.length; index += 1) {
    const angle = Math.PI - index / (outer.length - 1) * Math.PI * 2
    inner.push([
      mix(centerX, centerX + Math.cos(angle) * innerRadiusX, amount),
      mix(centerY, centerY - Math.sin(angle) * innerRadiusY, amount),
    ])
  }

  const contour = (points: Array<[number, number]>) => [
    `M${points[0][0]} ${points[0][1]}`,
    ...points.slice(1).map(([x, y]) => `L${x} ${y}`),
    'Z',
  ].join('')

  return `${contour(outer)}${contour(inner)}`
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
  const isStraight = Math.abs(
    shape.center - (shape.left + shape.right) / 2,
  ) < 0.0001

  if (isStraight) {
    return [
      `M${left} ${top + shape.left}`,
      `L${right} ${top + shape.right}`,
      `L${right} ${bottom + shape.right}`,
      `L${left} ${bottom + shape.left}`,
      'Z',
    ].join('')
  }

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
  return createMouthPath(getWheelEmotionProfile('smile', amount).mouth)
}
