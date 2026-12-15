import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import {
  calculatePointerAttraction,
  CANONICAL_UNDERSCORE_PATH,
  createSmilePath,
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
    const obsidianButton = screen.getByRole('button', { name: /hero 02: obsidian signal/i })
    const precisionButton = screen.getByRole('button', { name: /hero 01: measured field/i })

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
    expect(screen.getByRole('button', { name: /hero 03: paper machine/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('Obsidian hero physics', () => {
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
    expect(Math.hypot(near.x, near.y)).toBeLessThanOrEqual(34)
  })

  it('returns the exact canonical mouth at rest and a curved smile nearby', () => {
    expect(createSmilePath(0)).toBe(CANONICAL_UNDERSCORE_PATH)
    expect(createSmilePath(-1)).toBe(CANONICAL_UNDERSCORE_PATH)

    const smile = createSmilePath(1)
    expect(smile).not.toBe(CANONICAL_UNDERSCORE_PATH)
    expect(smile).toContain('C')
    expect(createSmilePath(2)).toBe(smile)
  })
})
