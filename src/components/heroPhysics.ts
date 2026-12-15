export const CANONICAL_UNDERSCORE_PATH = 'M87.0537 116.548V111.008H110.753V116.548H87.0537Z'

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

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value))

const smoothstep = (value: number) => value * value * (3 - 2 * value)

export function calculatePointerAttraction({
  pointerX,
  pointerY,
  bounds,
  maxDisplacement = 34,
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

export function createSmilePath(amount: number): string {
  const normalizedAmount = clamp(amount, 0, 1)
  if (normalizedAmount === 0) return CANONICAL_UNDERSCORE_PATH

  const left = 87.0537
  const right = 110.753
  const top = 111.008
  const bottom = 116.548
  const controlInset = 6.1
  const depth = 3.5 * normalizedAmount

  return [
    `M${left} ${top}`,
    `C${left + controlInset} ${top + depth} ${right - controlInset} ${top + depth} ${right} ${top}`,
    `V${bottom}`,
    `C${right - controlInset} ${bottom + depth} ${left + controlInset} ${bottom + depth} ${left} ${bottom}`,
    'Z',
  ].join('')
}
