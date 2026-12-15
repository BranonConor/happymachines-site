import { fireEvent, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import {
  calculatePointerAttraction,
  CANONICAL_UNDERSCORE_PATH,
  createSmilePath,
  EMOTION_THRESHOLDS,
  getEmotionProfile,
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
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState({}, '', '/')
  })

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

  it('switches hero experiments and persists the selection', () => {
    const { unmount } = render(<App />)
    const hero = document.querySelector('.hero')
    const obsidianButton = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Show hero 02: Obsidian Signal"]',
    )!
    const precisionButton = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Show hero 01: Measured Field"]',
    )!

    expect(hero).toHaveAttribute('data-hero', 'obsidian')
    expect(obsidianButton).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(precisionButton)

    expect(hero).toHaveAttribute('data-hero', 'precision')
    expect(precisionButton).toHaveAttribute('aria-pressed', 'true')
    expect(window.localStorage.getItem('happymachines-hero')).toBe('precision')
    expect(new URLSearchParams(window.location.search).get('hero')).toBe('precision')

    unmount()
    window.history.replaceState({}, '', '/')
    render(<App />)
    expect(document.querySelector('.hero')).toHaveAttribute('data-hero', 'precision')
  })

  it('uses a shared URL hero selection before stored preference', () => {
    window.localStorage.setItem('happymachines-hero', 'precision')
    window.history.replaceState({}, '', '/?hero=paper')

    render(<App />)

    expect(document.querySelector('.hero')).toHaveAttribute('data-hero', 'paper')
    expect(document.querySelector('button[aria-label="Show hero 03: Paper Machine"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('Obsidian hero physics', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState({}, '', '/?hero=obsidian')
  })

  const bounds = {
    left: 600,
    top: 180,
    width: 720,
    height: 620,
  }

  it('maps pointer proximity to smooth bounded attraction', () => {
    const far = calculatePointerAttraction({
      pointerX: 0,
      pointerY: 0,
      bounds,
    })
    const near = calculatePointerAttraction({
      pointerX: 1180,
      pointerY: 440,
      bounds,
    })

    expect(far).toEqual({ x: 0, y: 0, proximity: 0 })
    expect(near.proximity).toBeGreaterThan(0)
    expect(Math.hypot(near.x, near.y)).toBeLessThanOrEqual(6)
  })

  it('returns the exact canonical mouth at rest and a curved smile nearby', () => {
    expect(createSmilePath(0)).toBe(CANONICAL_UNDERSCORE_PATH)
    expect(createSmilePath(-1)).toBe(CANONICAL_UNDERSCORE_PATH)

    const smile = createSmilePath(1)
    expect(smile).not.toBe(CANONICAL_UNDERSCORE_PATH)
    expect(smile).toContain('Q')
    expect(createSmilePath(2)).toBe(smile)
  })

  it('maps radial thresholds to the authored emotion order', () => {
    expect(getEmotionProfile(0).state).toBe('neutral')
    expect(getEmotionProfile(EMOTION_THRESHOLDS.curious - 0.001).state).toBe('neutral')
    expect(getEmotionProfile(EMOTION_THRESHOLDS.curious).state).toBe('curious')
    expect(getEmotionProfile(EMOTION_THRESHOLDS.surprised).state).toBe('surprised')
    expect(getEmotionProfile(EMOTION_THRESHOLDS.sad).state).toBe('sad')
    expect(getEmotionProfile(EMOTION_THRESHOLDS.smile).state).toBe('smile')
    expect(getEmotionProfile(1).state).toBe('smile')
  })

  it('keeps emotion and compaction deterministic at each distance', () => {
    const first = getEmotionProfile(0.74)
    const second = getEmotionProfile(0.74)
    const center = getEmotionProfile(1)

    expect(first).toEqual(second)
    expect(first.state).toBe('sad')
    expect(first.tearOpacity).toBeGreaterThan(0)
    expect(center.faceScale).toBeCloseTo(0.92)
    expect(center.mouth.center).toBeGreaterThan(0)
    expect(center.tearOpacity).toBe(0)
  })

  it('uses a diagonal curious mouth and eye-local pixel annotations', () => {
    const curious = getEmotionProfile(0.32)
    expect(curious.state).toBe('curious')
    expect(curious.mouth.left).toBeGreaterThan(curious.mouth.right)
    expect(Math.abs(curious.mouth.center)).toBeLessThan(0.2)

    render(<App />)
    const greaterBrow = Array.from(
      document.querySelectorAll<SVGRectElement>('.obsidian-eye-greater .obsidian-brow rect'),
    )
    const starBrow = Array.from(
      document.querySelectorAll<SVGRectElement>('.obsidian-eye-star .obsidian-brow rect'),
    )
    const greaterTear = document.querySelector<SVGRectElement>(
      '.obsidian-eye-greater .obsidian-tear-trail rect',
    )
    const starTear = document.querySelector<SVGRectElement>(
      '.obsidian-eye-star .obsidian-tear-trail rect',
    )

    expect(greaterBrow).toHaveLength(3)
    expect(starBrow).toHaveLength(3)
    expect(Math.min(...greaterBrow.map((pixel) => Number(pixel.getAttribute('x'))))).toBeGreaterThanOrEqual(60)
    expect(Math.max(...greaterBrow.map((pixel) => Number(pixel.getAttribute('x'))))).toBeLessThan(80)
    expect(Math.min(...starBrow.map((pixel) => Number(pixel.getAttribute('x'))))).toBeGreaterThan(115)
    expect(Math.max(...starBrow.map((pixel) => Number(pixel.getAttribute('x'))))).toBeLessThan(140)
    expect(Number(greaterTear?.getAttribute('x'))).toBeGreaterThanOrEqual(66)
    expect(Number(starTear?.getAttribute('x'))).toBeGreaterThan(128)
  })
})
