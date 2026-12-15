import { useEffect } from 'react'
import { HeroMachine } from './components/HeroMachine'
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
        <section className="hero" id="top">
          <HeroMachine />
          <div className="hero-copy">
            <p className="hero-intro">Independent AI × Design lab</p>
            <h1>The interface is changing.</h1>
            <p className="hero-proposition">
              HappyMachines explores how people and agents might work, make, and think together.
            </p>
            <p className="hero-support">No one knows where this goes. That is the work.</p>
            <a className="text-link" href="#work">Explore the work <span>↓</span></a>
          </div>
        </section>

        <section className="projects section-shell" id="work">
          <div className="projects-heading" data-reveal>
            <h2>Current experiments.</h2>
            <p>
              Real projects testing different parts of the human-agent relationship.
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
          <img
            src={`${import.meta.env.BASE_URL}brand/brand-icon-transparent-dark.svg`}
            alt=""
            aria-hidden="true"
          />
          <div>
            <h2>Follow the work.</h2>
            <p>The public experiments, source, and ongoing questions are on GitHub.</p>
          </div>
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
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  )
}

export default App
