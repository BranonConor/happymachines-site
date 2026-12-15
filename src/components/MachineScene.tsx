import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'

const GRAPHITE = 0x25282a
const IVORY = 0xf8f3e5
const LIME = 0xc7ff38
const CORAL = 0xff5b45
const BLUE = 0x7894ff
const COLORS = [LIME, IVORY, CORAL, BLUE]

type FaceParts = {
  root: THREE.Group
  greater: THREE.Group
  underscore: THREE.Group
  star: THREE.Group
  material: THREE.MeshBasicMaterial
}

type Machine = FaceParts & {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  baseScale: number
  rotation: number
  angularVelocity: number
  personality: number
  reactionUntil: number
  reaction: 'none' | 'squash' | 'invert' | 'spin'
  expressionUntil: number
  expression: 'none' | 'squint' | 'shift' | 'pulse'
  nextExpression: number
  colorIndex: number
}

function makePart(
  path: ReturnType<SVGLoader['parse']>['paths'][number],
  material: THREE.MeshBasicMaterial,
) {
  const group = new THREE.Group()
  SVGLoader.createShapes(path).forEach((shape) => {
    group.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), material))
  })
  return group
}

export function MachineScene() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer: THREE.WebGLRenderer

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      container.dataset.webgl = 'failed'
      return
    }

    container.dataset.webgl = 'ready'
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(GRAPHITE, 0)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-5, 5, 4.5, -4.5, -10, 10)
    camera.position.z = 5

    const habitat = new THREE.Group()
    scene.add(habitat)

    const machines: Machine[] = []
    const clock = new THREE.Clock()
    const pointer = new THREE.Vector2(100, 100)
    let pointerActive = false
    let halfWidth = 5
    let halfHeight = 4.5
    let frame = 0
    let isVisible = true
    let isDocumentVisible = !document.hidden
    let disposed = false
    let hasStarted = false

    const loader = new SVGLoader()
    const assetUrl = `${import.meta.env.BASE_URL}brand/brand-icon-transparent-light.svg`

    const populate = (paths: ReturnType<SVGLoader['parse']>['paths']) => {
      if (disposed || paths.length < 3) return

      const mobile = container.clientWidth < 600
      const count = reducedMotion ? (mobile ? 4 : 7) : (mobile ? 8 : 15)

      for (let index = 0; index < count; index += 1) {
        const colorIndex = index % COLORS.length
        const material = new THREE.MeshBasicMaterial({
          color: COLORS[colorIndex],
          side: THREE.DoubleSide,
        })
        const root = new THREE.Group()
        const vector = new THREE.Group()
        const greater = makePart(paths[0], material)
        const underscore = makePart(paths[1], material)
        const star = makePart(paths[2], material)

        vector.add(greater, underscore, star)
        vector.position.set(-100, -100, 0)
        root.add(vector)

        const depth = 0.78 + Math.random() * 0.5
        const baseScale = (mobile ? 0.012 : 0.0135) * depth
        const radius = 48 * baseScale
        const angle = Math.random() * Math.PI * 2
        const speed = reducedMotion ? 0 : 0.28 + Math.random() * 0.38
        const x = reducedMotion
          ? ((index % 3) - 1) * halfWidth * 0.45
          : (Math.random() * 2 - 1) * Math.max(0.1, halfWidth - radius - 0.25)
        const y = reducedMotion
          ? (Math.floor(index / 3) - 0.5) * halfHeight * 0.55
          : (Math.random() * 2 - 1) * Math.max(0.1, halfHeight - radius - 0.25)

        root.scale.set(baseScale, -baseScale, baseScale)
        root.position.set(x, y, (depth - 1) * 0.6)
        habitat.add(root)

        machines.push({
          root,
          greater,
          underscore,
          star,
          material,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius,
          baseScale,
          rotation: (Math.random() - 0.5) * 0.24,
          angularVelocity: (Math.random() - 0.5) * 0.16,
          personality: Math.random() < 0.5 ? -1 : 1,
          reactionUntil: 0,
          reaction: 'none',
          expressionUntil: 0,
          expression: 'none',
          nextExpression: 1 + Math.random() * 4,
          colorIndex,
        })
      }

      hasStarted = true
      renderFrame()
    }

    loader.load(
      assetUrl,
      (data) => populate(data.paths),
      undefined,
      () => {
        container.dataset.webgl = 'failed'
      },
    )

    const react = (first: Machine, second: Machine, now: number) => {
      const reaction = Math.floor(Math.random() * 6)
      first.reactionUntil = now + 0.28
      second.reactionUntil = now + 0.28

      if (reaction === 1) {
        first.reaction = 'squash'
        second.reaction = 'squash'
      } else if (reaction === 2) {
        const spin = (0.6 + Math.random() * 0.8) * (Math.random() < 0.5 ? -1 : 1)
        first.angularVelocity = spin
        second.angularVelocity = -spin
        first.reaction = 'spin'
        second.reaction = 'spin'
      } else if (reaction === 3) {
        first.vx *= 1.35
        first.vy *= 1.35
        second.vx *= 1.35
        second.vy *= 1.35
      } else if (reaction === 4) {
        const sharedSpin = (Math.random() - 0.5) * 1.4
        first.angularVelocity = sharedSpin
        second.angularVelocity = sharedSpin
        first.reaction = 'spin'
        second.reaction = 'spin'
      } else if (reaction === 5) {
        first.reaction = 'invert'
        second.reaction = 'invert'
        first.material.color.setHex(COLORS[(first.colorIndex + 2) % COLORS.length])
        second.material.color.setHex(COLORS[(second.colorIndex + 2) % COLORS.length])
      }

      first.expression = Math.random() < 0.5 ? 'pulse' : 'shift'
      second.expression = Math.random() < 0.5 ? 'squint' : 'pulse'
      first.expressionUntil = now + 0.22
      second.expressionUntil = now + 0.22
    }

    const resolveCollisions = (now: number) => {
      for (let firstIndex = 0; firstIndex < machines.length; firstIndex += 1) {
        const first = machines[firstIndex]
        for (let secondIndex = firstIndex + 1; secondIndex < machines.length; secondIndex += 1) {
          const second = machines[secondIndex]
          const dx = second.x - first.x
          const dy = second.y - first.y
          const minDistance = first.radius + second.radius
          const distanceSquared = dx * dx + dy * dy
          if (distanceSquared >= minDistance * minDistance) continue

          const distance = Math.max(Math.sqrt(distanceSquared), 0.0001)
          const normalX = dx / distance
          const normalY = dy / distance
          const overlap = minDistance - distance
          const separation = overlap * 0.52
          first.x -= normalX * separation
          first.y -= normalY * separation
          second.x += normalX * separation
          second.y += normalY * separation

          const relativeX = second.vx - first.vx
          const relativeY = second.vy - first.vy
          const velocityAlongNormal = relativeX * normalX + relativeY * normalY
          if (velocityAlongNormal < 0) {
            const impulse = (-(1 + 0.88) * velocityAlongNormal) / 2
            first.vx -= impulse * normalX
            first.vy -= impulse * normalY
            second.vx += impulse * normalX
            second.vy += impulse * normalY
            react(first, second, now)
          }
        }
      }
    }

    const updateExpression = (machine: Machine, now: number) => {
      if (now > machine.nextExpression) {
        const expressions: Machine['expression'][] = ['squint', 'shift', 'pulse']
        machine.expression = expressions[Math.floor(Math.random() * expressions.length)]
        machine.expressionUntil = now + 0.18 + Math.random() * 0.16
        machine.nextExpression = now + 1.8 + Math.random() * 4.5
      }

      const expressionActive = now < machine.expressionUntil
      machine.greater.scale.y = expressionActive && machine.expression === 'squint' ? 0.58 : 1
      machine.underscore.position.x = expressionActive && machine.expression === 'shift' ? 7 : 0
      const starPulse = expressionActive && machine.expression === 'pulse' ? 1.26 : 1
      machine.star.scale.setScalar(starPulse)
      machine.star.rotation.z = expressionActive && machine.expression === 'pulse' ? -0.18 : 0
    }

    const updateReaction = (machine: Machine, now: number) => {
      if (now >= machine.reactionUntil) {
        if (machine.reaction === 'invert') {
          machine.material.color.setHex(COLORS[machine.colorIndex])
        }
        machine.reaction = 'none'
      }

      if (machine.reaction === 'squash') {
        machine.root.scale.set(
          machine.baseScale * 1.18,
          -machine.baseScale * 0.82,
          machine.baseScale,
        )
      } else {
        machine.root.scale.set(machine.baseScale, -machine.baseScale, machine.baseScale)
      }
    }

    const step = (delta: number, now: number) => {
      const substeps = 2
      const stepDelta = delta / substeps

      for (let substep = 0; substep < substeps; substep += 1) {
        machines.forEach((machine) => {
          if (pointerActive) {
            const dx = machine.x - pointer.x
            const dy = machine.y - pointer.y
            const distanceSquared = dx * dx + dy * dy
            if (distanceSquared < 4.2 && distanceSquared > 0.01) {
              const distance = Math.sqrt(distanceSquared)
              const force = machine.personality * 0.13 * (1 - distance / 2.05)
              machine.vx += (dx / distance) * force * stepDelta
              machine.vy += (dy / distance) * force * stepDelta
            }
          }

          machine.x += machine.vx * stepDelta
          machine.y += machine.vy * stepDelta
          machine.rotation += machine.angularVelocity * stepDelta
          machine.angularVelocity *= 0.999

          const xLimit = halfWidth - machine.radius - 0.08
          const yLimit = halfHeight - machine.radius - 0.08

          if (machine.x < -xLimit || machine.x > xLimit) {
            machine.x = THREE.MathUtils.clamp(machine.x, -xLimit, xLimit)
            machine.vx *= -0.92
            machine.angularVelocity += (Math.random() - 0.5) * 0.18
          }
          if (machine.y < -yLimit || machine.y > yLimit) {
            machine.y = THREE.MathUtils.clamp(machine.y, -yLimit, yLimit)
            machine.vy *= -0.92
            machine.angularVelocity += (Math.random() - 0.5) * 0.18
          }

          const speed = Math.hypot(machine.vx, machine.vy)
          if (speed > 0.9) {
            machine.vx = (machine.vx / speed) * 0.9
            machine.vy = (machine.vy / speed) * 0.9
          }
        })
        resolveCollisions(now)
      }

      machines.forEach((machine) => {
        updateExpression(machine, now)
        updateReaction(machine, now)
        machine.root.position.x = machine.x
        machine.root.position.y = machine.y
        machine.root.rotation.z = machine.rotation
      })
    }

    function renderFrame() {
      if (!hasStarted || disposed) return
      const delta = Math.min(clock.getDelta(), 1 / 30)
      const now = clock.elapsedTime
      if (!reducedMotion) step(delta, now)
      renderer.render(scene, camera)

      if (!reducedMotion && isVisible && isDocumentVisible) {
        frame = window.requestAnimationFrame(renderFrame)
      }
    }

    const resize = () => {
      const { width, height } = container.getBoundingClientRect()
      if (width === 0 || height === 0) return
      renderer.setSize(width, height, false)
      halfHeight = 4.5
      halfWidth = halfHeight * (width / height)
      camera.left = -halfWidth
      camera.right = halfWidth
      camera.top = halfHeight
      camera.bottom = -halfHeight
      camera.updateProjectionMatrix()
      machines.forEach((machine) => {
        machine.x = THREE.MathUtils.clamp(
          machine.x,
          -halfWidth + machine.radius,
          halfWidth - machine.radius,
        )
        machine.y = THREE.MathUtils.clamp(
          machine.y,
          -halfHeight + machine.radius,
          halfHeight - machine.radius,
        )
      })
      renderer.render(scene, camera)
    }

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = container.getBoundingClientRect()
      pointer.set(
        ((event.clientX - bounds.left) / bounds.width - 0.5) * halfWidth * 2,
        -((event.clientY - bounds.top) / bounds.height - 0.5) * halfHeight * 2,
      )
      pointerActive = true
    }

    const handlePointerLeave = () => {
      pointerActive = false
    }

    const handleVisibility = () => {
      isDocumentVisible = !document.hidden
      if (isDocumentVisible && isVisible && !reducedMotion && hasStarted) {
        window.cancelAnimationFrame(frame)
        clock.getDelta()
        frame = window.requestAnimationFrame(renderFrame)
      }
    }

    const resizeObserver = new ResizeObserver(resize)
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      if (isVisible && isDocumentVisible && !reducedMotion && hasStarted) {
        window.cancelAnimationFrame(frame)
        clock.getDelta()
        frame = window.requestAnimationFrame(renderFrame)
      } else {
        window.cancelAnimationFrame(frame)
      }
    })

    resizeObserver.observe(container)
    intersectionObserver.observe(container)
    container.addEventListener('pointermove', handlePointerMove, { passive: true })
    container.addEventListener('pointerleave', handlePointerLeave)
    document.addEventListener('visibilitychange', handleVisibility)
    resize()

    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
      document.removeEventListener('visibilitychange', handleVisibility)
      machines.forEach((machine) => {
        machine.root.traverse((object) => {
          if (object instanceof THREE.Mesh) object.geometry.dispose()
        })
        machine.material.dispose()
      })
      renderer.dispose()
    }
  }, [])

  return (
    <div className="machine-scene" ref={containerRef}>
      <div className="machine-scene-fallback" aria-hidden="true">
        <span>&gt;</span><span>_</span><span>*</span>
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  )
}
