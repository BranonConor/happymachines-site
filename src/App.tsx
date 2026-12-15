import { useEffect } from 'react'
import { Hero } from './components/Hero'
import { ProjectCard } from './components/ProjectCard'
import { projects } from './data/projects'

const principles = [
  {
    title: 'Shared work is still being defined.',
    copy: 'People and agents will work together. The balance, boundaries, and interfaces remain open questions.',
  },
  {
    title: 'Today’s patterns are early.',
    copy: 'Abstraction keeps moving. The interaction models we use now are steps in a much longer journey.',
  },
  {
    title: 'The change can be shaped.',
    copy: 'We explore interfaces, tools, conventions, systems, and products that can help people steward it deliberately.',
  },
]

function App() {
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

    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
      delete document.documentElement.dataset.visibility
    }
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a href="#top" className="brand-link" aria-label="HappyMachines home">
          <img
            src={`${import.meta.env.BASE_URL}brand/brand-wordmark-transparent-light.svg`}
            alt="HappyMachines"
          />
        </a>
        <nav aria-label="Primary navigation">
          <a href="#work">Experiments</a>
          <a href="#about">Why</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="header-link" href="https://github.com/BranonConor" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </header>

      <main id="main">
        <Hero />

        <section className="projects section-shell" id="work">
          <div className="projects-heading" data-reveal>
            <h2>Current experiments.</h2>
            <p>
              Real projects exploring new technology for human x agent collaboration
            </p>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <ProjectCard project={project} key={project.name} />
            ))}
          </div>
        </section>

        <section className="mission section-shell" id="about">
          <div className="mission-heading" data-reveal>
            <p>Why the lab exists</p>
            <h2>Why we’re here.</h2>
            <p className="mission-intro">
              Human × agent design is evolving. Nobody knows where it goes.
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

      </main>

      <footer id="contact">
        <div className="footer-statement">
          <div className="footer-lockup">
            <img
              src={`${import.meta.env.BASE_URL}brand/brand-icon-transparent-dark.svg`}
              alt=""
              aria-hidden="true"
            />
            <h2>Follow the work.</h2>
          </div>
          <p className="footer-intro">
            The lab's public experiments are built and led by{' '}
            <a href="https://branon.dev" target="_blank" rel="noreferrer">
              Branon.dev
            </a>. Follow along on{' '}
            <a href="https://github.com/BranonConor" target="_blank" rel="noreferrer">
              GitHub
            </a>.
          </p>
        </div>
        <a href="https://github.com/BranonConor" target="_blank" rel="noreferrer" className="footer-cta">
          View GitHub <span>↗</span>
        </a>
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
