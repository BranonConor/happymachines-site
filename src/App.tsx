import { useEffect, useRef, useState } from 'react'
import { Hero } from './components/Hero'
import { ProjectCard } from './components/ProjectCard'
import { projects } from './data/projects'
import { Journal } from './journal/Journal'
import { experimentPath, resolveRoute, type Experiment } from './journal/model'

const principles = [
  {
    title: 'Boundaries and trust are up in the air.',
    copy: 'People and agents will work together. The balance, boundaries, and interfaces remain open questions.',
  },
  {
    title: "We're still feeling out abstractions.",
    copy: 'Human in the loop goalposts keep moving. The interaction patterns we use now are transient.',
  },
  {
    title: 'We can blaze the trail.',
    copy: 'We can build the tools, conventions, systems, and products of tomorrow, today. Most of our bets will be wrong, but every attempt moves the frontier forward.',
  },
]

function App({ pathname = import.meta.env.BASE_URL, experiments = [] }: {
  pathname?: string
  experiments?: Experiment[]
}) {
  const base = import.meta.env.BASE_URL
  const route = resolveRoute(pathname, base, experiments)
  const home = route.kind === 'home' ? '' : base
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileMenuPanelRef = useRef<HTMLDivElement>(null)
  const restoreMobileMenuFocusRef = useRef(true)

  useEffect(() => {
    const anchor = window.location.hash.slice(1)
    if (anchor) document.getElementById(anchor)?.scrollIntoView()
  }, [])

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', 'true')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const syncVisibility = () => {
      document.documentElement.dataset.visibility = document.visibilityState
    }
    const footerFace = document.querySelector<SVGElement>('.footer-face')
    const footerObserver = footerFace
      ? new IntersectionObserver(
          ([entry]) => {
            footerFace.dataset.idleActive = String(entry.isIntersecting)
          },
          { threshold: 0.2 },
        )
      : null
    const projectCards = document.querySelectorAll<HTMLElement>('.project-card')
    const projectObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target instanceof HTMLElement) {
            entry.target.dataset.haloActive = String(entry.isIntersecting)
          }
        })
      },
      {
        rootMargin: '160px 0px',
        threshold: 0.01,
      },
    )

    syncVisibility()
    if (footerFace && footerObserver) footerObserver.observe(footerFace)
    projectCards.forEach((card) => projectObserver.observe(card))
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
      footerObserver?.disconnect()
      projectObserver.disconnect()
      delete document.documentElement.dataset.visibility
    }
  }, [])

  useEffect(() => {
    if (!isMobileMenuOpen) return

    const previousOverflow = document.body.style.overflow
    const menuButton = mobileMenuButtonRef.current
    const focusableSelector = 'a[href], button:not([disabled])'
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        restoreMobileMenuFocusRef.current = true
        setIsMobileMenuOpen(false)
        return
      }

      if (event.key !== 'Tab') return
      const focusable = Array.from(
        mobileMenuPanelRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)
    window.requestAnimationFrame(() => {
      mobileMenuPanelRef.current?.querySelector<HTMLElement>('a[href]')?.focus()
    })

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      if (restoreMobileMenuFocusRef.current) menuButton?.focus()
    }
  }, [isMobileMenuOpen])

  const closeMobileMenu = (restoreFocus = true) => {
    restoreMobileMenuFocusRef.current = restoreFocus
    setIsMobileMenuOpen(false)
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header" id={route.kind === 'home' ? undefined : 'top'}>
        <a href={`${home}#top`} className="brand-link" aria-label="HappyMachines home">
          <img
            src={`${import.meta.env.BASE_URL}brand/brand-wordmark-transparent-dark.svg`}
            alt="HappyMachines"
          />
        </a>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <a href={`${home}#work`}>Work</a>
          <a href={`${base}experiments/`} aria-current={route.kind === 'index' ? 'page' : undefined}>Journal</a>
          <a href={`${home}#about`}>Why</a>
          <a href="#contact">Follow</a>
          <a
            className="header-link"
            href="https://github.com/BranonConor"
            target="_blank"
            rel="noreferrer"
          >
            GitHub ↗
          </a>
        </nav>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => {
            restoreMobileMenuFocusRef.current = true
            setIsMobileMenuOpen((isOpen) => !isOpen)
          }}
          ref={mobileMenuButtonRef}
        >
          <span aria-hidden="true" />
          <span className="mobile-menu-toggle-label" aria-hidden="true">
            {isMobileMenuOpen ? 'Close' : 'Menu'}
          </span>
        </button>
        <div
          className="mobile-nav-shell"
          data-open={isMobileMenuOpen}
          aria-hidden={!isMobileMenuOpen}
        >
          <button
            className="mobile-nav-backdrop"
            type="button"
            aria-label="Close navigation menu"
            tabIndex={-1}
            onClick={() => closeMobileMenu()}
          />
          <div
            className="mobile-nav-panel"
            id="mobile-navigation"
            ref={mobileMenuPanelRef}
            inert={!isMobileMenuOpen}
          >
            <img
              className="mobile-nav-mark"
              src={`${import.meta.env.BASE_URL}brand/brand-icon-transparent-dark.svg`}
              alt=""
              aria-hidden="true"
            />
            <nav aria-label="Mobile primary navigation">
              <a href={`${home}#work`} onClick={() => closeMobileMenu(false)}>Work</a>
              <a href={`${base}experiments/`} onClick={() => closeMobileMenu(false)} aria-current={route.kind === 'index' ? 'page' : undefined}>Journal</a>
              <a href={`${home}#about`} onClick={() => closeMobileMenu(false)}>Why</a>
              <a href="#contact" onClick={() => closeMobileMenu(false)}>Follow</a>
              <a
                href="https://github.com/BranonConor"
                target="_blank"
                rel="noreferrer"
                onClick={() => closeMobileMenu(false)}
              >
                GitHub <span aria-hidden="true">↗</span>
              </a>
            </nav>
            <div className="mobile-nav-footer">
              <span>AI × design lab</span>
              <a
                href="https://branon.dev/"
                target="_blank"
                rel="noreferrer"
                aria-label="Visit branon.dev (opens in a new tab)"
              >
                branon.dev <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      <main id="main">
        {route.kind !== 'home' ? <Journal route={route} experiments={experiments} base={base} /> : <>
        <Hero />

        <section className="projects section-shell" id="work">
          <div className="projects-heading" data-reveal>
            <h2>Current experiments.</h2>
            <p>
              Real projects exploring new technology for human x agent collaboration
            </p>
          </div>
          <div className="project-grid">
            {projects.map((project) => {
              const experiment = experiments.find((item) => item.project === project.slug)
              return experiment ? (
                <div className={`project-entry ${project.size === 'wide' ? 'project-entry-wide' : ''}`} key={project.slug}>
                  <ProjectCard project={project} />
                  <a className="project-journal-link" href={`${base}${experimentPath(project.slug)}`} aria-label={`Read the ${project.name} experiment journal`}>
                    <span>Read the experiment {experiment.publication === 'draft' ? '/ Draft' : ''}</span><span aria-hidden="true">↗</span>
                  </a>
                </div>
              ) : <ProjectCard project={project} key={project.slug} />
            })}
          </div>
        </section>
        <section className="mission section-shell" id="about">
          <div className="mission-heading" data-reveal>
            <p>Why the lab exists</p>
            <h2>Why we’re here.</h2>
            <p className="mission-intro">
              Human x agent design is evolving every day. We're fascinated by where it could go.
            </p>
          </div>
          <div className="principle-list">
            {principles.map((principle, index) => (
              <article className="principle" key={principle.title} data-reveal>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{principle.title}</h3>
                <p>{principle.copy}</p>
              </article>
            ))}
          </div>
        </section>
        </>}
      </main>

      <footer id="contact">
        <div className="footer-statement">
          <svg
            className="footer-face"
            viewBox="50 50 100 100"
            fill="none"
            aria-hidden="true"
          >
            <path
              className="footer-eye-greater"
              d="M60 108.238V102.313L76.3893 95.9652V95.2727L60 88.9248V83L80.0827 91.0023V100.236L60 108.238Z"
            />
            <path d="M87.0537 116.548V111.008H110.753V116.548H87.0537Z" />
            <path
              className="footer-eye-star"
              d="M132.036 107.007L127.073 98.5044L127.765 95.8498L130.497 96.0037L137.076 103.352L132.036 107.007ZM123.495 107.007L118.455 103.352L125.034 96.0037L127.765 95.8498L128.458 98.5044L123.495 107.007ZM125.495 97.3503L115.8 95.2343L117.762 89.3095L126.765 93.3106L127.765 95.8498L125.495 97.3503ZM127.765 95.8498L125.649 94.1186L124.649 84.3081H130.881L129.881 94.1186L127.765 95.8498ZM130.035 97.3503L127.765 95.8498L128.765 93.3106L137.768 89.3095L139.73 95.2343L130.035 97.3503Z"
            />
          </svg>
          <h2>Follow the work.</h2>
          <div className="footer-copy">
            <p className="footer-intro">
              My name is Branon, and this lab is my modest, honest participation in
              shaping the future of design in the AI era. Follow along on{' '}
              <a href="https://github.com/BranonConor" target="_blank" rel="noreferrer">
                GitHub
              </a>{' '}
              &amp; @{' '}
              <a href="https://branon.dev/" target="_blank" rel="noreferrer">
                branon.dev
              </a>.
            </p>
            <a
              href="https://github.com/BranonConor"
              target="_blank"
              rel="noreferrer"
              className="footer-cta"
            >
              View GitHub <span>↗</span>
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <img
            src={`${import.meta.env.BASE_URL}brand/brand-wordmark-transparent-dark.svg`}
            alt="HappyMachines"
          />
          <p>Independent AI × Design lab</p>
          <a
            href="https://branon.dev"
            target="_blank"
            rel="noreferrer"
            aria-label="A branon.dev creation (opens in a new tab)"
          >
            A branon.dev creation
          </a>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  )
}

export default App
