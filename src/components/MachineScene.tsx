import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'

const GRAPHITE = 0x25282a
const IVORY = 0xf8f3e5
const LIME = 0xc7ff38
const CORAL = 0xff5b45
const BLUE = 0x4a75ff
const MODE_COUNT = 5

const MODE_LABELS = [
  'Obsidian',
  'Pixel',
  'Print',
  'Graphic',
  'Weather',
] as const

type Part = {
  group: THREE.Group
  meshes: THREE.Mesh[]
  outlines: THREE.Mesh[]
}

type LogoMaterials = {
  obsidian: THREE.MeshPhysicalMaterial
  pixel: THREE.MeshBasicMaterial[]
  print: THREE.ShaderMaterial
  graphic: THREE.MeshBasicMaterial[]
  weather: THREE.MeshToonMaterial[]
  outline: THREE.MeshBasicMaterial
}

const backgroundVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const backgroundFragmentShader = `
  precision highp float;

  uniform float uTime;
  uniform float uMode;
  uniform float uNextMode;
  uniform float uTransition;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float gridLine(float value, float width) {
    return 1.0 - smoothstep(0.0, width, abs(fract(value) - 0.5));
  }

  vec3 obsidian(vec2 uv) {
    vec2 p = uv - 0.5;
    p.x *= uResolution.x / max(uResolution.y, 1.0);
    float glow = 0.16 / max(length(p - vec2(0.08, 0.03)), 0.08);
    float horizon = exp(-abs(p.y + 0.18) * 13.0);
    float grain = hash(floor(uv * uResolution * 0.45));
    vec3 color = vec3(0.018, 0.022, 0.025);
    color += vec3(0.07, 0.09, 0.13) * glow;
    color += vec3(0.31, 0.42, 0.72) * horizon * 0.24;
    color += (grain - 0.5) * 0.025;
    return color;
  }

  vec3 pixel(vec2 uv) {
    vec2 cells = vec2(18.0, 24.0);
    vec2 id = floor(uv * cells);
    float value = hash(id);
    vec3 dark = vec3(0.035, 0.05, 0.055);
    vec3 lime = vec3(0.78, 1.0, 0.22);
    vec3 coral = vec3(1.0, 0.36, 0.27);
    vec3 color = dark;
    color = mix(color, lime, step(0.84, value));
    color = mix(color, coral, step(0.94, value));
    float scan = step(0.84, fract(uv.y * cells.y * 2.0));
    color *= 0.78 + scan * 0.22;
    float frame = step(0.025, uv.x) * step(uv.x, 0.975) * step(0.025, uv.y) * step(uv.y, 0.975);
    return mix(vec3(0.78, 1.0, 0.22), color, frame);
  }

  vec3 printWorld(vec2 uv) {
    vec2 paper = uv * uResolution / 5.0;
    float grain = hash(floor(paper));
    vec2 dots = fract(uv * vec2(46.0, 64.0)) - 0.5;
    float halftone = step(length(dots), 0.12 + 0.14 * sin(uv.y * 9.0));
    float rule = step(0.985, fract((uv.x + uv.y * 0.3) * 9.0));
    vec3 ivory = vec3(0.973, 0.953, 0.898);
    vec3 ink = vec3(0.145, 0.157, 0.165);
    vec3 color = mix(ivory, ink, halftone * 0.22 + rule * 0.35);
    color += (grain - 0.5) * 0.035;
    return color;
  }

  vec3 graphic(vec2 uv) {
    vec3 ivory = vec3(0.973, 0.953, 0.898);
    vec3 coral = vec3(1.0, 0.36, 0.27);
    vec3 blue = vec3(0.29, 0.46, 1.0);
    vec3 lime = vec3(0.78, 1.0, 0.22);
    vec3 color = ivory;
    color = mix(color, blue, step(uv.x + uv.y * 0.28, 0.58));
    color = mix(color, coral, step(0.72, uv.x - uv.y * 0.16));
    float circle = step(length((uv - vec2(0.72, 0.72)) * vec2(1.0, 1.35)), 0.19);
    color = mix(color, lime, circle);
    float rule = step(0.988, fract(uv.y * 8.0 + uTime * 0.025));
    return mix(color, vec3(0.145, 0.157, 0.165), rule * 0.45);
  }

  vec3 weather(vec2 uv) {
    vec2 p = uv - 0.5;
    float cloud = 0.5 + 0.5 * sin(p.x * 5.0 + sin(p.y * 7.0 + uTime * 0.08));
    float rain = hash(vec2(floor(uv.x * 70.0), floor((uv.y + uTime * 0.34) * 30.0)));
    rain = step(0.91, rain) * step(0.38, fract((uv.y + uTime * 0.34) * 30.0));
    float sweep = exp(-abs(uv.x - fract(uTime * 0.055)) * 34.0);
    vec3 color = mix(vec3(0.015, 0.025, 0.055), vec3(0.08, 0.16, 0.3), cloud * 0.72);
    color += vec3(0.47, 0.58, 1.0) * rain * 0.68;
    color += vec3(0.78, 1.0, 0.22) * sweep * 0.22;
    return color;
  }

  vec3 renderWorld(float mode, vec2 uv) {
    if (mode < 0.5) return obsidian(uv);
    if (mode < 1.5) return pixel(uv);
    if (mode < 2.5) return printWorld(uv);
    if (mode < 3.5) return graphic(uv);
    return weather(uv);
  }

  void main() {
    vec3 current = renderWorld(uMode, vUv);
    vec3 next = renderWorld(uNextMode, vUv);
    float noise = hash(floor(vUv * vec2(42.0, 58.0)));
    float threshold = mix(-0.22, 1.22, uTransition);
    float coordinate = vUv.x * 0.72 + vUv.y * 0.28 + (noise - 0.5) * 0.2;
    float wipe = smoothstep(threshold - 0.12, threshold + 0.12, coordinate);
    gl_FragColor = vec4(mix(next, current, wipe), 1.0);
  }
`

const printVertexShader = `
  varying vec3 vNormalView;

  void main() {
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const printFragmentShader = `
  precision highp float;
  varying vec3 vNormalView;

  float bayer(vec2 p) {
    vec2 cell = mod(floor(p), 4.0);
    float index = cell.x + cell.y * 4.0;
    if (index < 0.5) return 0.0 / 16.0;
    if (index < 1.5) return 8.0 / 16.0;
    if (index < 2.5) return 2.0 / 16.0;
    if (index < 3.5) return 10.0 / 16.0;
    if (index < 4.5) return 12.0 / 16.0;
    if (index < 5.5) return 4.0 / 16.0;
    if (index < 6.5) return 14.0 / 16.0;
    if (index < 7.5) return 6.0 / 16.0;
    if (index < 8.5) return 3.0 / 16.0;
    if (index < 9.5) return 11.0 / 16.0;
    if (index < 10.5) return 1.0 / 16.0;
    if (index < 11.5) return 9.0 / 16.0;
    if (index < 12.5) return 15.0 / 16.0;
    if (index < 13.5) return 7.0 / 16.0;
    if (index < 14.5) return 13.0 / 16.0;
    return 5.0 / 16.0;
  }

  void main() {
    float light = dot(normalize(vNormalView), normalize(vec3(-0.3, 0.6, 1.0))) * 0.5 + 0.5;
    float threshold = bayer(gl_FragCoord.xy);
    vec3 ink = vec3(0.145, 0.157, 0.165);
    vec3 paper = vec3(0.973, 0.953, 0.898);
    gl_FragColor = vec4(mix(ink, paper, step(threshold, light)), 1.0);
  }
`

function createMaterials(): LogoMaterials {
  return {
    obsidian: new THREE.MeshPhysicalMaterial({
      color: 0x56636b,
      emissive: 0x101820,
      emissiveIntensity: 0.58,
      metalness: 0.82,
      roughness: 0.2,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    }),
    pixel: [LIME, IVORY, CORAL].map((color) => new THREE.MeshBasicMaterial({ color })),
    print: new THREE.ShaderMaterial({
      vertexShader: printVertexShader,
      fragmentShader: printFragmentShader,
    }),
    graphic: [CORAL, LIME, IVORY].map((color) => new THREE.MeshBasicMaterial({ color })),
    weather: [IVORY, BLUE, LIME].map((color) => new THREE.MeshToonMaterial({ color })),
    outline: new THREE.MeshBasicMaterial({
      color: GRAPHITE,
      side: THREE.BackSide,
    }),
  }
}

function createPart(
  path: ReturnType<SVGLoader['parse']>['paths'][number],
  materials: LogoMaterials,
) {
  const group = new THREE.Group()
  const meshes: THREE.Mesh[] = []
  const outlines: THREE.Mesh[] = []

  SVGLoader.createShapes(path).forEach((shape) => {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 7,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 1.6,
      bevelThickness: 1.2,
      curveSegments: 16,
    })
    geometry.translate(-100, -100, -3.5)
    geometry.computeVertexNormals()

    const mesh = new THREE.Mesh(geometry, materials.obsidian)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
    meshes.push(mesh)

    const outline = new THREE.Mesh(geometry, materials.outline)
    outline.scale.setScalar(1.035)
    outline.visible = false
    group.add(outline)
    outlines.push(outline)
  })

  return { group, meshes, outlines }
}

export function MachineScene() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const requestModeRef = useRef<(mode: number) => void>(() => undefined)
  const [activeMode, setActiveMode] = useState(0)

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
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      container.dataset.webgl = 'failed'
      return
    }

    container.dataset.webgl = 'ready'
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 50)
    camera.position.set(0, 0, 12)
    const requestedWorld = new URLSearchParams(window.location.search).get('world')
    const initialMode = reducedMotion
      ? 0
      : Math.max(0, MODE_LABELS.findIndex((label) => label.toLowerCase() === requestedWorld))

    const worldMaterial = new THREE.ShaderMaterial({
      vertexShader: backgroundVertexShader,
      fragmentShader: backgroundFragmentShader,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uMode: { value: initialMode },
        uNextMode: { value: initialMode },
        uTransition: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
      },
    })
    const world = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), worldMaterial)
    world.position.z = -7
    scene.add(world)

    const logo = new THREE.Group()
    logo.scale.set(0.04, -0.04, 0.04)
    scene.add(logo)

    const materials = createMaterials()
    const parts: Part[] = []
    const clock = new THREE.Clock()
    const pointer = new THREE.Vector2()
    const pointerTarget = new THREE.Vector2()
    let halfWidth = 5
    let halfHeight = 5
    let frame = 0
    let renderPixelRatio = 0
    let currentMode = initialMode
    let nextMode = initialMode
    let transitionStarted = 0
    let transitioning = false
    let materialSwapped = false
    let lastCycle = 0
    let isVisible = true
    let isDocumentVisible = !document.hidden
    let disposed = false
    let hasStarted = false

    const ambient = new THREE.AmbientLight(0x7794ff, 0.42)
    const key = new THREE.DirectionalLight(IVORY, 4.8)
    key.position.set(-5, 7, 9)
    key.castShadow = true
    const rim = new THREE.PointLight(LIME, 28, 22, 2)
    rim.position.set(5, -3, 6)
    scene.add(ambient, key, rim)

    const atmosphereGeometry = new THREE.BufferGeometry()
    const atmospherePositions = new Float32Array(210 * 3)
    for (let index = 0; index < atmospherePositions.length; index += 3) {
      atmospherePositions[index] = (Math.random() - 0.5) * 14
      atmospherePositions[index + 1] = (Math.random() - 0.5) * 14
      atmospherePositions[index + 2] = -2 + Math.random() * 5
    }
    atmosphereGeometry.setAttribute('position', new THREE.BufferAttribute(atmospherePositions, 3))
    const atmosphereMaterial = new THREE.PointsMaterial({
      color: IVORY,
      size: 0.035,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    })
    const atmosphere = new THREE.Points(atmosphereGeometry, atmosphereMaterial)
    scene.add(atmosphere)

    const applyMode = (mode: number) => {
      container.dataset.mode = MODE_LABELS[mode].toLowerCase()
      parts.forEach((part, partIndex) => {
        const material = mode === 0
          ? materials.obsidian
          : mode === 1
            ? materials.pixel[partIndex]
            : mode === 2
              ? materials.print
              : mode === 3
                ? materials.graphic[partIndex]
                : materials.weather[partIndex]

        part.meshes.forEach((mesh) => {
          mesh.material = material
        })
        part.outlines.forEach((outline) => {
          outline.visible = mode === 4
        })
      })

      ambient.intensity = mode === 0 ? 0.42 : mode === 4 ? 1.4 : 0.85
      key.intensity = mode === 0 ? 4.8 : mode === 4 ? 2.8 : 1.6
      rim.intensity = mode === 0 ? 28 : mode === 4 ? 18 : 4
      atmosphere.visible = mode === 0 || mode === 4
      atmosphereMaterial.color.setHex(mode === 4 ? BLUE : IVORY)
      atmosphereMaterial.opacity = mode === 4 ? 0.62 : 0.38
    }

    const setRenderScale = (mode: number, transitionProgress = 0) => {
      const base = Math.min(window.devicePixelRatio, 1.5)
      const transitionPixelation = transitioning
        ? THREE.MathUtils.lerp(base, 0.32, Math.sin(Math.PI * transitionProgress))
        : base
      const targetPixelRatio = mode === 1 ? Math.min(0.48, base) : transitionPixelation
      if (Math.abs(targetPixelRatio - renderPixelRatio) < 0.08) return
      renderPixelRatio = targetPixelRatio
      renderer.setPixelRatio(targetPixelRatio)
      const bounds = container.getBoundingClientRect()
      renderer.setSize(bounds.width, bounds.height, false)
    }

    const requestMode = (mode: number) => {
      if (reducedMotion || transitioning || mode === currentMode) return
      nextMode = ((mode % MODE_COUNT) + MODE_COUNT) % MODE_COUNT
      transitionStarted = clock.elapsedTime
      transitioning = true
      materialSwapped = false
      worldMaterial.uniforms.uMode.value = currentMode
      worldMaterial.uniforms.uNextMode.value = nextMode
      worldMaterial.uniforms.uTransition.value = 0
      lastCycle = clock.elapsedTime
    }
    requestModeRef.current = requestMode

    const loader = new SVGLoader()
    loader.load(
      `${import.meta.env.BASE_URL}brand/brand-icon-transparent-light.svg`,
      (data) => {
        if (disposed || data.paths.length < 3) return
        data.paths.slice(0, 3).forEach((path) => {
          const part = createPart(path, materials)
          parts.push(part)
          logo.add(part.group)
        })
        applyMode(initialMode)
        setActiveMode(initialMode)
        hasStarted = true
        renderFrame()
      },
      undefined,
      () => {
        container.dataset.webgl = 'failed'
      },
    )

    const updateTransition = (now: number) => {
      if (!transitioning) return
      const progress = THREE.MathUtils.clamp((now - transitionStarted) / 1.45, 0, 1)
      const eased = progress * progress * (3 - 2 * progress)
      const disassembly = Math.sin(Math.PI * eased)
      const scatter = [
        new THREE.Vector3(-62, -18, 30),
        new THREE.Vector3(2, 48, -22),
        new THREE.Vector3(64, -26, 26),
      ]

      parts.forEach((part, index) => {
        part.group.position.copy(scatter[index]).multiplyScalar(disassembly)
        part.group.rotation.z = (index - 1) * disassembly * 0.9
        part.group.rotation.y = (index - 1) * disassembly * 0.72
        const scale = 1 - disassembly * 0.34
        part.group.scale.setScalar(scale)
      })

      worldMaterial.uniforms.uTransition.value = eased
      setRenderScale(progress < 0.5 ? currentMode : nextMode, progress)

      if (!materialSwapped && progress >= 0.5) {
        applyMode(nextMode)
        materialSwapped = true
      }

      if (progress >= 1) {
        currentMode = nextMode
        transitioning = false
        materialSwapped = false
        parts.forEach((part) => {
          part.group.position.set(0, 0, 0)
          part.group.rotation.set(0, 0, 0)
          part.group.scale.setScalar(1)
        })
        worldMaterial.uniforms.uMode.value = currentMode
        worldMaterial.uniforms.uNextMode.value = currentMode
        worldMaterial.uniforms.uTransition.value = 0
        setRenderScale(currentMode)
        setActiveMode(currentMode)
      }
    }

    const updateLogo = (now: number) => {
      pointer.lerp(pointerTarget, 0.055)
      const breathe = reducedMotion ? 1 : 1 + Math.sin(now * 0.82) * 0.018
      const baseScale = halfWidth < 4 ? 0.038 : 0.047
      logo.scale.set(baseScale * breathe, -baseScale * breathe, baseScale * breathe)

      if (!transitioning) {
        const quantize = currentMode === 1 ? 8 : 1000
        const targetX = Math.round((-pointer.y * 0.12) * quantize) / quantize
        const targetY = Math.round((pointer.x * 0.18) * quantize) / quantize
        logo.rotation.x += (targetX - logo.rotation.x) * 0.045
        logo.rotation.y += (targetY - logo.rotation.y) * 0.045
        logo.rotation.z += ((currentMode === 3 ? -0.07 : 0) - logo.rotation.z) * 0.04
      }

      if (!reducedMotion && parts.length === 3 && !transitioning) {
        parts[0].group.scale.y = 1 - Math.max(0, Math.sin(now * 0.63 - 1.2)) ** 24 * 0.42
        parts[1].group.position.x = Math.sin(now * 0.46) * 1.4
        const starPulse = 1 + Math.max(0, Math.sin(now * 0.74)) ** 18 * 0.12
        parts[2].group.scale.setScalar(starPulse)
        parts[2].group.rotation.z = Math.sin(now * 0.31) * 0.035
      }
    }

    const updateAtmosphere = (delta: number, now: number) => {
      if (!atmosphere.visible) return
      if (currentMode === 4 && !transitioning) {
        const positions = atmosphereGeometry.attributes.position.array as Float32Array
        for (let index = 1; index < positions.length; index += 3) {
          positions[index] -= delta * 2.4
          if (positions[index] < -7) positions[index] = 7
        }
        atmosphereGeometry.attributes.position.needsUpdate = true
      } else {
        atmosphere.rotation.z = now * 0.012
        atmosphere.rotation.y = now * 0.018
      }
    }

    function renderFrame() {
      if (!hasStarted || disposed) return
      const delta = Math.min(clock.getDelta(), 1 / 30)
      const now = clock.elapsedTime
      worldMaterial.uniforms.uTime.value = reducedMotion ? 1.8 : now

      if (!reducedMotion) {
        if (!transitioning && now - lastCycle > 9.5) requestMode((currentMode + 1) % MODE_COUNT)
        updateTransition(now)
        updateLogo(now)
        updateAtmosphere(delta, now)
      } else {
        updateLogo(1.8)
      }

      renderer.render(scene, camera)
      if (!reducedMotion && isVisible && isDocumentVisible) {
        frame = window.requestAnimationFrame(renderFrame)
      }
    }

    const resize = () => {
      const { width, height } = container.getBoundingClientRect()
      if (!width || !height) return
      renderPixelRatio = currentMode === 1 ? 0.48 : Math.min(window.devicePixelRatio, 1.5)
      renderer.setPixelRatio(renderPixelRatio)
      renderer.setSize(width, height, false)
      halfHeight = 5
      halfWidth = halfHeight * (width / height)
      camera.left = -halfWidth
      camera.right = halfWidth
      camera.top = halfHeight
      camera.bottom = -halfHeight
      camera.updateProjectionMatrix()
      world.scale.set(halfWidth, halfHeight, 1)
      worldMaterial.uniforms.uResolution.value.set(width, height)
      if (hasStarted) renderer.render(scene, camera)
    }

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = container.getBoundingClientRect()
      pointerTarget.set(
        ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
        ((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
      )
    }

    const handlePointerLeave = () => {
      pointerTarget.set(0, 0)
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault()
      window.cancelAnimationFrame(frame)
      container.dataset.webgl = 'failed'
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
    canvas.addEventListener('webglcontextlost', handleContextLost)
    document.addEventListener('visibilitychange', handleVisibility)
    resize()

    return () => {
      disposed = true
      requestModeRef.current = () => undefined
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      document.removeEventListener('visibilitychange', handleVisibility)
      parts.forEach((part) => {
        part.meshes.forEach((mesh) => mesh.geometry.dispose())
      })
      materials.obsidian.dispose()
      materials.pixel.forEach((material) => material.dispose())
      materials.print.dispose()
      materials.graphic.forEach((material) => material.dispose())
      materials.weather.forEach((material) => material.dispose())
      materials.outline.dispose()
      world.geometry.dispose()
      worldMaterial.dispose()
      atmosphereGeometry.dispose()
      atmosphereMaterial.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div className="machine-scene" ref={containerRef}>
      <div className="machine-scene-fallback" aria-hidden="true">
        <img
          src={`${import.meta.env.BASE_URL}brand/brand-icon-transparent-light.svg`}
          alt=""
        />
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="machine-scene-controls" aria-label="Choose a visual world">
        {MODE_LABELS.map((label, index) => (
          <button
            type="button"
            className={index === activeMode ? 'is-active' : ''}
            aria-label={`Show ${label} world`}
            aria-pressed={index === activeMode}
            onClick={() => requestModeRef.current(index)}
            key={label}
          >
            {String(index + 1).padStart(2, '0')}
          </button>
        ))}
      </div>
    </div>
  )
}
