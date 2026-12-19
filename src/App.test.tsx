import { fireEvent, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import {
  CANONICAL_UNDERSCORE_PATH,
  AUTO_EMOTION_SEQUENCE,
  createEmotionMouthPath,
  createMorphingMouthPath,
  createMouthPath,
  createSmilePath,
  getEmotionInterpolationAmount,
  getWheelEmotionProfile,
  mapEmotionWheel,
  shouldAutoCycleEmotions,
  SURPRISE_MOUTH_PATH,
} from './components/heroPhysics'
import { HERO_CREAM } from './components/Hero'
import { projects } from './data/projects'
import { draftExperiments } from './journal/drafts'
import { experimentPath } from './journal/model'

const intersectionCallbacks: IntersectionObserverCallback[] = []

vi.stubGlobal(
  'IntersectionObserver',
  class {
    constructor(callback: IntersectionObserverCallback) {
      intersectionCallbacks.push(callback)
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)

vi.stubGlobal('matchMedia', vi.fn().mockImplementation((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  addListener: vi.fn(),
  removeListener: vi.fn(),
  dispatchEvent: vi.fn(),
})))

describe('HappyMachines site', () => {
  it('keeps card destinations and adds separate journal links only for visible experiments', () => {
    const { rerender } = render(<App />)
    expect(document.querySelector('.project-journal-link')).toBeNull()
    rerender(<App experiments={draftExperiments} />)
    expect(document.querySelectorAll('.project-journal-link')).toHaveLength(6)
    expect(document.querySelectorAll('a a')).toHaveLength(0)
    projects.forEach((project) => {
      expect(document.querySelector(`a[aria-label="${project.linkLabel ?? `View ${project.name} project`}"]`)).toHaveAttribute('href', project.url)
      expect(document.querySelector(`a[aria-label="Read the ${project.name} experiment journal"]`)).toHaveAttribute('href', `${import.meta.env.BASE_URL}${experimentPath(project.slug)}`)
    })
  })

  it('uses the shared shell without the home mission on nested journal routes', () => {
    render(<App pathname={`${import.meta.env.BASE_URL}experiments/myelin/`} experiments={draftExperiments} />)
    expect(document.querySelector('main > article > header h1')).toHaveTextContent('How much of a product')
    expect(document.querySelector('.hero')).toBeNull()
    expect(document.querySelector('.mission')).toBeNull()
    expect(document.querySelector('.brand-link')).toHaveAttribute('href', `${import.meta.env.BASE_URL}#top`)
    expect(document.querySelector('.desktop-nav a')).toHaveAttribute('href', `${import.meta.env.BASE_URL}#work`)
    expect(document.querySelector('footer')).toBeInTheDocument()
  })

  it('renders the core proposition and exact project catalog', () => {
    render(<App />)

    const expectedProjectNames = [
      'HappyMachines',
      'Streams',
      'Myelin',
      'Thesis',
      'INCLUSION.md',
      'AgentCorp',
    ]
    expect(projects.map((project) => project.name)).toEqual(expectedProjectNames)
    expect(
      Array.from(document.querySelectorAll('.project-copy h3'), (heading) => heading.textContent),
    ).toEqual(expectedProjectNames)
    expect(projects.map((project) => project.index)).toEqual([
      '01', '02', '03', '04', '05', '06',
    ])
    expect(
      Array.from(document.querySelectorAll('.project-topline > span:first-child'), (index) => index.textContent),
    ).toEqual(['01', '02', '03', '04', '05', '06'])
    expect(document.querySelector('.hero h1')).toHaveTextContent('INTERFACES ARE CHANGING.')
    expect(document.querySelector('.hero-intro')).toHaveTextContent('AI x design lab')
    expect(document.querySelector('.hero-proposition')).toHaveTextContent(
      'We build technology to explore new paradigms in human x agent interaction/product design.',
    )
    expect(document.body).not.toHaveTextContent('SIGNAL / 01')
    expect(document.querySelector('.obsidian-index')).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('NO ONE KNOWS WHERE THIS GOES. THAT IS THE WORK.')
    expect(document.body).not.toHaveTextContent(
      'Exploring the frontier of human x agent interaction and product design',
    )
    expect(document.body).not.toHaveTextContent(
      "We're exploring this frontier of human x agent interaction in product design.",
    )
    const experimentsHeading = document.querySelector('.projects-heading h2')
    const missionHeading = document.querySelector('.mission-heading h2')
    expect(experimentsHeading).toHaveTextContent(/current experiments/i)
    expect(missionHeading).toHaveTextContent(/why we’re here/i)
    expect(document.querySelector('.projects-heading p')).toHaveTextContent(
      'Real projects exploring new technology for human x agent collaboration',
    )
    expect(document.querySelector('.mission-intro')).toHaveTextContent(
      "Human x agent design is evolving every day. We're fascinated by where it could go.",
    )
    expect(
      Array.from(document.querySelectorAll('.principle h3'), (heading) => heading.textContent),
    ).toEqual([
      'Boundaries and trust are up in the air.',
      "We're still feeling out abstractions.",
      'We can blaze the trail.',
    ])
    expect(
      Array.from(document.querySelectorAll('.principle > p'), (copy) => copy.textContent),
    ).toEqual([
      'People and agents will work together. The balance, boundaries, and interfaces remain open questions.',
      'Human in the loop goalposts keep moving. The interaction patterns we use now are transient.',
      'We can build the tools, conventions, systems, and products of tomorrow, today. Most of our bets will be wrong, but every attempt moves the frontier forward.',
    ])
    expect(
      experimentsHeading!.compareDocumentPosition(missionHeading!)
      & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(document.body).not.toHaveTextContent(/the balance is unresolved/i)

    projects.forEach((project) => {
      if (project.url) {
        const link = document.querySelector(
          `a[aria-label="${project.linkLabel ?? `View ${project.name} project`}"]`,
        )
        expect(link).toHaveAttribute('href', project.url)
      }
    })

    const myelin = projects.find((project) => project.name === 'Myelin')
    expect(myelin).toMatchObject({
      url: 'https://branonconor.github.io/myelin/',
      destinationLabel: 'Visit live site',
      linkLabel: 'Visit Myelin live site',
    })
    expect(document.querySelector('a[aria-label="Visit Myelin live site"]')).toHaveTextContent(
      'Visit live site',
    )
    expect(document.body).not.toHaveTextContent(/happenstance/i)
    expect(document.body).not.toHaveTextContent(/a living system of happy machines/i)
    expect(document.body).not.toHaveTextContent(/private \/ in development/i)
    const thesis = projects.find((project) => project.name === 'Thesis')
    const inclusion = projects.find((project) => project.name === 'INCLUSION.md')
    const agentCorp = projects.find((project) => project.name === 'AgentCorp')
    expect(thesis).toMatchObject({
      url: 'https://thesis.social/',
      status: 'Live experiment',
      destinationLabel: 'Visit live site',
      linkLabel: 'Visit Thesis live site',
      accent: 'violet',
    })
    expect(document.querySelector('a[aria-label="Visit Thesis live site"]')).toHaveTextContent(
      'Visit live site',
    )
    expect(inclusion?.identity).toEqual({ kind: 'emoji', glyph: '💜' })
    expect(agentCorp?.identity).toMatchObject({
      src: 'projects/github-mark.svg',
    })
    expect(document.body).not.toHaveTextContent('Copilot extension')
  })

  it('links Streams to its source repository with the official mark and existing card treatment', () => {
    render(<App />)

    const streams = document.querySelector('a[aria-label="View Streams project"]')!
    expect(streams).toHaveAttribute('href', 'https://github.com/BranonConor/streams')
    expect(streams).toHaveAttribute('target', '_blank')
    expect(streams).toHaveAttribute('rel', 'noreferrer')
    expect(streams).toHaveClass('project-linked', 'accent-sage')
    expect(streams).toHaveTextContent('Agent orchestration')
    expect(streams).toHaveTextContent('Public extension')
    expect(streams).toHaveTextContent('Open repository')
    expect(streams.querySelector('.project-copy p')).toHaveTextContent(
      'Agent orchestration, visualized for you. Your agent identifies and manages your workstreams in real time, so you can follow concurrent work and step in when needed.',
    )
    expect(streams.querySelector('.project-moving-mark img')).toHaveAttribute(
      'src',
      `${import.meta.env.BASE_URL}projects/streams-icon.svg`,
    )
    expect(streams.querySelector('.project-moving-mark img')).toHaveAttribute('alt', '')
    expect(streams.querySelector('.project-emblem')).toHaveAttribute('aria-hidden', 'true')

    const clipIds = Array.from(document.querySelectorAll('.project-card clipPath'), (clip) => clip.id)
    expect(new Set(clipIds).size).toBe(12)
  })

  it('provides a skip link and labeled primary navigation', () => {
    render(<App />)
    expect(document.querySelector('.skip-link')).toHaveAttribute('href', '#main')
    const navigation = document.querySelector('nav[aria-label="Primary navigation"]')
    expect(navigation).toBeInTheDocument()
    expect(navigation?.querySelectorAll('a')).toHaveLength(5)
    expect(navigation).toHaveTextContent('Journal')
    expect(navigation).toHaveTextContent('Work')
    expect(navigation).toHaveTextContent('Why')
    expect(navigation).toHaveTextContent('Follow')
    expect(navigation).toHaveTextContent('GitHub ↗')
    expect(document.querySelector('.brand-link img')).toHaveAttribute(
      'src',
      expect.stringContaining('brand-wordmark-transparent-dark.svg'),
    )
  })

  it('opens and closes the accessible mobile menu without leaving the page locked', () => {
    render(<App />)
    const menuButton = document.querySelector<HTMLButtonElement>('.mobile-menu-toggle')!
    const mobileNavigation = document.querySelector<HTMLElement>(
      'nav[aria-label="Mobile primary navigation"]',
    )!

    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    const mobilePanel = document.querySelector<HTMLElement>('.mobile-nav-panel')!
    expect(document.querySelector('.mobile-nav-shell')).toHaveAttribute('data-open', 'true')
    expect(document.body.style.overflow).toBe('hidden')
    expect(mobilePanel.textContent?.toLowerCase()).not.toMatch(/h[nm]-?01/)
    const mobileMark = document.querySelector<HTMLImageElement>('.mobile-nav-mark')
    expect(mobileMark).toHaveAttribute(
      'src',
      expect.stringContaining('brand-icon-transparent-dark.svg'),
    )
    expect(mobileMark).toHaveAttribute('alt', '')
    const drawerLinks = document.querySelectorAll<HTMLAnchorElement>(
      '.mobile-nav-panel a',
    )
    const branonLink = document.querySelector<HTMLAnchorElement>(
      '.mobile-nav-footer a[href="https://branon.dev/"]',
    )
    expect(branonLink).toHaveAttribute('target', '_blank')
    expect(branonLink).toHaveAttribute('rel', 'noreferrer')
    expect(branonLink).toHaveAttribute(
      'aria-label',
      'Visit branon.dev (opens in a new tab)',
    )
    drawerLinks[0].focus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(drawerLinks[drawerLinks.length - 1])

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.body.style.overflow).toBe('')

    fireEvent.click(menuButton)
    fireEvent.click(document.querySelector<HTMLButtonElement>('.mobile-nav-backdrop')!)
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.body.style.overflow).toBe('')

    fireEvent.click(menuButton)
    fireEvent.click(mobileNavigation.querySelector<HTMLAnchorElement>('a[href="#work"]')!)
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(document.body.style.overflow).toBe('')
  })

  it('keeps principle content in number, title, description DOM order', () => {
    render(<App />)
    document.querySelectorAll('.principle').forEach((principle) => {
      expect(Array.from(principle.children, (element) => element.tagName)).toEqual([
        'SPAN',
        'H3',
        'P',
      ])
    })
  })

  it('renders one production hero without experiment controls', () => {
    render(<App />)

    expect(document.querySelectorAll('.hero')).toHaveLength(1)
    expect(document.querySelector('.hero button[aria-pressed]')).not.toBeInTheDocument()
    expect(document.querySelector('.obsidian-mark-primary')).toBeInTheDocument()
    expect(document.querySelector('.obsidian-mark-echo')).toBeInTheDocument()
    expect(document.querySelector('.obsidian-mark-primary')).toHaveAttribute(
      'viewBox',
      document.querySelector('.obsidian-mark-echo')?.getAttribute('viewBox'),
    )
    expect(document.querySelector<HTMLElement>('.hero')?.style.getPropertyValue('--hero-cream')).toBe(
      HERO_CREAM,
    )
  })

  it('uses one traveling mark and a split batched halo per experiment card', () => {
    render(<App />)

    const cards = document.querySelectorAll('.project-card')
    expect(document.querySelectorAll('.project-emblem')).toHaveLength(cards.length)
    expect(document.querySelectorAll('.project-moving-mark')).toHaveLength(cards.length)
    expect(document.querySelectorAll('.project-orbit-back')).toHaveLength(cards.length)
    expect(document.querySelectorAll('.project-orbit-front')).toHaveLength(cards.length)
    cards.forEach((card) => {
      const emblem = card.querySelector('.project-emblem')
      expect(emblem).toBeInTheDocument()
      expect(emblem?.children).toHaveLength(3)
      expect(emblem?.children[0]).toHaveClass('project-orbit-back')
      expect(emblem?.children[1]).toHaveClass('project-moving-mark')
      expect(emblem?.children[2]).toHaveClass('project-orbit-front')
      expect(emblem?.querySelectorAll('.project-orbit-batch')).toHaveLength(6)
    })
    expect(
      Array.from(
        cards[0].querySelectorAll<SVGTextElement>(
          '.project-orbit-back .project-orbit-batch',
        ),
        (batch) => batch.textContent?.length,
      ),
    ).toEqual([18, 14, 12])
  })

  it('activates project halo motion only while a card is in or near view', () => {
    intersectionCallbacks.length = 0
    render(<App />)
    const card = document.querySelector<HTMLElement>('.project-card')!
    const visibleEntry = {
      target: card,
      isIntersecting: true,
    } as unknown as IntersectionObserverEntry

    intersectionCallbacks.forEach((callback) => {
      callback([visibleEntry], {} as IntersectionObserver)
    })
    expect(card).toHaveAttribute('data-halo-active', 'true')

    const hiddenEntry = {
      ...visibleEntry,
      isIntersecting: false,
    } as IntersectionObserverEntry
    intersectionCallbacks.forEach((callback) => {
      callback([hiddenEntry], {} as IntersectionObserver)
    })
    expect(card).toHaveAttribute('data-halo-active', 'false')
  })

  it('attributes the lab to branon.dev', () => {
    render(<App />)
    const footerIntro = document.querySelector('.footer-intro')!
    expect(footerIntro).toHaveTextContent(
      'My name is Branon, and this lab is my modest, honest participation in shaping the future of design in the AI era. Follow along on GitHub & @ branon.dev.',
    )
    expect(footerIntro.querySelector('a[href="https://github.com/BranonConor"]')).toHaveTextContent(
      'GitHub',
    )
    const branonLink = footerIntro.querySelector('a[href="https://branon.dev/"]')
    expect(branonLink).toHaveTextContent('branon.dev')
    expect(branonLink).toHaveAttribute('target', '_blank')
    expect(branonLink).toHaveAttribute('rel', 'noreferrer')
    expect(document.querySelector('.footer-statement h2')).toHaveTextContent('Follow the work.')
    expect(document.querySelector('.footer-face')).toBeInTheDocument()
    expect(document.querySelector('.footer-eye-greater')).toBeInTheDocument()
    expect(document.querySelector('.footer-eye-star')).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent('HappyMachines is an independent lab created by Branon.')
    expect(document.body).toHaveTextContent('A branon.dev creation')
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

  it('selects the calm auto loop only for mobile layouts or coarse pointers', () => {
    expect(AUTO_EMOTION_SEQUENCE.map(({ state }) => state)).toEqual([
      'surprised',
      'curious',
      'sad',
      'smile',
      'neutral',
    ])
    expect(shouldAutoCycleEmotions({
      viewportWidth: 390,
      coarsePointer: true,
      reducedMotion: false,
    })).toBe(true)
    expect(shouldAutoCycleEmotions({
      viewportWidth: 768,
      coarsePointer: false,
      reducedMotion: false,
    })).toBe(true)
    expect(shouldAutoCycleEmotions({
      viewportWidth: 1440,
      coarsePointer: true,
      reducedMotion: false,
    })).toBe(true)
    expect(shouldAutoCycleEmotions({
      viewportWidth: 390,
      coarsePointer: true,
      reducedMotion: true,
    })).toBe(false)
    expect(shouldAutoCycleEmotions({
      viewportWidth: 1440,
      coarsePointer: false,
      reducedMotion: false,
    })).toBe(false)
  })

  it('morphs autonomous emotions faster while keeping interpolation continuous', () => {
    const desktopAmount = getEmotionInterpolationAmount(1, false)
    const autonomousAmount = getEmotionInterpolationAmount(1, true)

    expect(desktopAmount).toBeCloseTo(0.5)
    expect(autonomousAmount).toBeCloseTo(0.68)
    expect(autonomousAmount).toBeGreaterThan(desktopAmount)
    expect(autonomousAmount).toBeLessThan(1)
  })

  it('stabilizes diagonal boundaries with sector hysteresis', () => {
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2
    const radius = 288
    const angle = -40 * Math.PI / 180
    const pointerX = centerX + Math.cos(angle) * radius
    const pointerY = centerY + Math.sin(angle) * radius

    expect(mapEmotionWheel({ pointerX, pointerY, bounds }).state).toBe('surprised')
    expect(mapEmotionWheel({
      pointerX,
      pointerY,
      bounds,
      previousState: 'surprised',
    }).state).toBe('surprised')
  })

  it('balances cardinal intensity and corrects sector angles for rectangular bounds', () => {
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2
    const radius = 150
    const directions = [
      mapEmotionWheel({ pointerX: centerX, pointerY: centerY - radius, bounds }),
      mapEmotionWheel({ pointerX: centerX + radius, pointerY: centerY, bounds }),
      mapEmotionWheel({ pointerX: centerX, pointerY: centerY + radius, bounds }),
      mapEmotionWheel({ pointerX: centerX - radius, pointerY: centerY, bounds }),
    ]

    expect(directions.map(({ state }) => state)).toEqual([
      'surprised',
      'curious',
      'sad',
      'smile',
    ])
    directions.forEach(({ intensity }) => {
      expect(intensity).toBe(directions[0].intensity)
      expect(intensity).toBeGreaterThan(0.9)
    })

    const diagonal = mapEmotionWheel({
      pointerX: centerX + radius,
      pointerY: centerY - radius,
      bounds,
    })
    expect(diagonal.state).toBe('surprised')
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
    expect(active.faceScale).toBeCloseTo(0.95)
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
