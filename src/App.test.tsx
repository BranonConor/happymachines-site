import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import {
  CANONICAL_UNDERSCORE_PATH,
  createEmotionMouthPath,
  createMorphingMouthPath,
  createMouthPath,
  createSmilePath,
  getWheelEmotionProfile,
  mapEmotionWheel,
  SURPRISE_MOUTH_PATH,
} from './components/heroPhysics'
import { projects } from './data/projects'

vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)

describe('HappyMachines site', () => {
  it('renders the core proposition and exact project catalog', () => {
    render(<App />)

    const expectedProjectNames = [
      'HappyMachines',
      'Myelin',
      'Thesis',
      'INCLUSION.md',
      'AgentCorp',
    ]
    expect(projects.map((project) => project.name)).toEqual(expectedProjectNames)
    expect(
      Array.from(document.querySelectorAll('.project-copy h3'), (heading) => heading.textContent),
    ).toEqual(expectedProjectNames)
    expect(document.querySelector('.hero h1')).toHaveTextContent(/the interface is changing/i)
    const experimentsHeading = document.querySelector('.projects-heading h2')
    const missionHeading = document.querySelector('.mission-heading h2')
    expect(experimentsHeading).toHaveTextContent(/current experiments/i)
    expect(missionHeading).toHaveTextContent(/why we’re here/i)
    expect(
      experimentsHeading!.compareDocumentPosition(missionHeading!)
      & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(document.body).not.toHaveTextContent(/the balance is unresolved/i)

    projects.forEach((project) => {
      if (project.url) {
        const link = document.querySelector(
          `a[aria-label="View ${project.name} project"]`,
        )
        expect(link).toHaveAttribute('href', project.url)
      }
    })

    expect(document.body).not.toHaveTextContent(/happenstance/i)
    expect(document.body).not.toHaveTextContent(/a living system of happy machines/i)
    expect(document.body).toHaveTextContent(/private \/ in development/i)
    const thesis = projects.find((project) => project.name === 'Thesis')
    const agentCorp = projects.find((project) => project.name === 'AgentCorp')
    expect(thesis?.url).toBeUndefined()
    expect(thesis?.accent).toBe('violet')
    expect(agentCorp?.identity).toMatchObject({
      src: 'projects/github-mark.svg',
      label: 'Copilot extension',
    })
  })

  it('provides a skip link and labeled primary navigation', () => {
    render(<App />)
    expect(document.querySelector('.skip-link')).toHaveAttribute('href', '#main')
    expect(document.querySelector('nav[aria-label="Primary navigation"]')).toBeInTheDocument()
  })

  it('renders one production hero without experiment controls', () => {
    render(<App />)

    expect(document.querySelectorAll('.hero')).toHaveLength(1)
    expect(document.querySelector('.hero button[aria-pressed]')).not.toBeInTheDocument()
    expect(document.querySelector('.obsidian-mark-primary')).toBeInTheDocument()
    expect(document.querySelector('.obsidian-mark-echo')).toBeInTheDocument()
  })
})

describe('Obsidian hero physics', () => {
  const bounds = {
    left: 600,
    top: 180,
    width: 720,
    height: 620,
  }

  it('returns the exact canonical mouth at rest and a curved smile nearby', () => {
    expect(createSmilePath(0)).toBe(CANONICAL_UNDERSCORE_PATH)
    expect(createSmilePath(-1)).toBe(CANONICAL_UNDERSCORE_PATH)

    const smile = createSmilePath(1)
    expect(smile).not.toBe(CANONICAL_UNDERSCORE_PATH)
    expect(smile).toContain('Q')
    expect(createSmilePath(2)).toBe(smile)
  })

  it('maps the center, outside, and cardinal wheel sectors', () => {
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2
    const radius = 288
    const map = (pointerX: number, pointerY: number) => mapEmotionWheel({
      pointerX,
      pointerY,
      bounds,
    })

    expect(map(centerX, centerY).state).toBe('neutral')
    expect(map(centerX + 700, centerY).state).toBe('neutral')
    expect(map(centerX, centerY - radius).state).toBe('surprised')
    expect(map(centerX + radius, centerY).state).toBe('curious')
    expect(map(centerX, centerY + radius).state).toBe('sad')
    expect(map(centerX - radius, centerY).state).toBe('smile')
  })

  it('stabilizes diagonal boundaries with sector hysteresis', () => {
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2
    const radius = 288
    const angle = -44 * Math.PI / 180
    const pointerX = centerX + Math.cos(angle) * radius
    const pointerY = centerY + Math.sin(angle) * radius

    expect(mapEmotionWheel({ pointerX, pointerY, bounds }).state).toBe('curious')
    expect(mapEmotionWheel({
      pointerX,
      pointerY,
      bounds,
      previousState: 'surprised',
    }).state).toBe('surprised')
  })

  it('handles invalid wheel geometry as neutral', () => {
    expect(mapEmotionWheel({
      pointerX: 10,
      pointerY: 10,
      bounds: { left: 0, top: 0, width: 0, height: 100 },
    })).toEqual({
      state: 'neutral',
      intensity: 0,
      distance: 0,
      angle: 0,
      pullX: 0,
      pullY: 0,
    })
  })

  it('uses a true oval mouth for surprise', () => {
    const surprise = getWheelEmotionProfile('surprised', 1)

    expect(surprise.mouthKind).toBe('oval')
    expect(surprise.surpriseMouthOpacity).toBe(1)
    expect(createEmotionMouthPath(surprise)).toBe(SURPRISE_MOUTH_PATH)
    expect(SURPRISE_MOUTH_PATH).toContain('A6.3 6.3')
    expect(SURPRISE_MOUTH_PATH).toContain('A2.65 2.65')
    expect(createMorphingMouthPath(getWheelEmotionProfile('neutral', 0).mouth, 0)).toBe(
      CANONICAL_UNDERSCORE_PATH,
    )
    expect(createMorphingMouthPath(surprise.mouth, 1)).toBe(SURPRISE_MOUTH_PATH)
  })

  it('keeps wheel profiles deterministic and anchored', () => {
    const first = getWheelEmotionProfile('sad', 0.8)
    const second = getWheelEmotionProfile('sad', 0.8)
    const neutral = getWheelEmotionProfile('neutral', 0)
    const active = getWheelEmotionProfile('curious', 1)

    expect(first).toEqual(second)
    expect(first.state).toBe('sad')
    expect(first.tearOpacity).toBeGreaterThan(0)
    expect(neutral).toMatchObject({
      faceScale: 1,
      compaction: 0,
      faceTilt: 0,
      starScale: 1,
      starRotation: 0,
      greaterRotation: 0,
      mouthKind: 'ribbon',
      joyOpacity: 0,
    })
    expect(active.faceScale).toBeCloseTo(0.87)
    expect(active.mouth.left).toBeGreaterThan(active.mouth.right)
    expect(active.tearOpacity).toBe(0)
  })

  it('saturates wheel intensity early and bounds gravitational pull', () => {
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2
    const moderate = mapEmotionWheel({
      pointerX: centerX + bounds.width * 0.3,
      pointerY: centerY,
      bounds,
    })

    expect(moderate.state).toBe('curious')
    expect(moderate.intensity).toBe(1)
    expect(Math.hypot(moderate.pullX, moderate.pullY)).toBeLessThanOrEqual(5)
  })

  it('uses a diagonal curious mouth and eye-local dither annotations', () => {
    const curious = getWheelEmotionProfile('curious', 1)
    const curiousPath = createMouthPath(curious.mouth)
    expect(curious.state).toBe('curious')
    expect(curious.mouth.left).toBeGreaterThan(curious.mouth.right)
    expect(Math.abs(curious.mouth.center)).toBeLessThanOrEqual(0.2)
    expect(curious.mouth.center).toBeCloseTo(
      (curious.mouth.left + curious.mouth.right) / 2,
    )
    expect(curiousPath).toContain('L')
    expect(curiousPath).not.toContain('Q')

    render(<App />)
    const greaterBrow = Array.from(
      document.querySelectorAll<SVGTextElement>('.obsidian-eye-greater .obsidian-brow-curious text'),
    )
    const starBrow = Array.from(
      document.querySelectorAll<SVGTextElement>('.obsidian-eye-star .obsidian-brow-curious text'),
    )
    const greaterTear = document.querySelector<SVGTextElement>(
      '.obsidian-eye-greater .obsidian-tear-trail text',
    )
    const starTear = document.querySelector<SVGTextElement>(
      '.obsidian-eye-star .obsidian-tear-trail text',
    )
    const getPositions = (cells: SVGTextElement[]) => cells.flatMap(
      (cell) => (cell.getAttribute('x') ?? '').split(/\s+/).map(Number),
    )
    const greaterBrowX = getPositions(greaterBrow)
    const starBrowX = getPositions(starBrow)

    expect(greaterBrow.reduce((total, cell) => total + (cell.textContent?.length ?? 0), 0)).toBeGreaterThan(45)
    expect(starBrow.reduce((total, cell) => total + (cell.textContent?.length ?? 0), 0)).toBeGreaterThan(45)
    expect(Math.min(...greaterBrowX)).toBeGreaterThanOrEqual(60)
    expect(Math.max(...greaterBrowX)).toBeLessThan(80)
    expect(Math.min(...starBrowX)).toBeGreaterThan(115)
    expect(Math.max(...starBrowX)).toBeLessThan(140)
    expect(Number(greaterTear?.getAttribute('x')?.split(' ')[0])).toBeGreaterThan(65)
    expect(Number(starTear?.getAttribute('x')?.split(' ')[0])).toBeGreaterThan(127)
    const allowedGlyphs = new Set('.:+*/\\><_=#01')
    expect(
      greaterBrow.every(
        (cell) => [...(cell.textContent ?? '')].every((glyph) => allowedGlyphs.has(glyph)),
      ),
    ).toBe(true)
  })

  it('renders primary and echo marks from identical neutral geometry', () => {
    render(<App />)
    const primary = document.querySelector<SVGSVGElement>('.obsidian-mark-primary')!
    const echo = document.querySelector<SVGSVGElement>('.obsidian-mark-echo')!

    expect(primary.getAttribute('viewBox')).toBe(echo.getAttribute('viewBox'))
    expect(primary.querySelector('.machine-greater')?.getAttribute('d')).toBe(
      echo.querySelector('.machine-greater')?.getAttribute('d'),
    )
    expect(primary.querySelector('.machine-underscore')?.getAttribute('d')).toBe(
      echo.querySelector('.machine-underscore')?.getAttribute('d'),
    )
    expect(primary.querySelector('.machine-star')?.getAttribute('d')).toBe(
      echo.querySelector('.machine-star')?.getAttribute('d'),
    )
  })
})
