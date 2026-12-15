import { lazy, Suspense, useEffect } from 'react'
import { ProjectCard } from './components/ProjectCard'
import { projects, signals } from './data/projects'

const MachineScene = lazy(() =>
  import('./components/MachineScene').then((module) => ({ default: module.MachineScene })),
)

const capabilities = [
  {
    title: 'AI-native products',
    copy: 'Products built around models, agents, and the people directing them.',
  },
  {
    title: 'Interaction systems',
    copy: 'Interfaces that make intelligent systems clear and usable.',
  },
  {
    title: 'Agent workflows',
    copy: 'Ways to assign, supervise, and review machine work.',
  },
  {
    title: 'Languages and protocols',
    copy: 'Shared rules for clear intent and responsible action.',
  },
  {
    title: 'Identity and creative tooling',
    copy: 'Visual systems and prototypes for unfamiliar technology.',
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
            src={`${import.meta.env.BASE_URL}brand/brand-wordmark-transparent-dark.svg`}
            alt="HappyMachines"
          />
        </a>
        <nav aria-label="Primary navigation">
          <a href="#about">About</a>
          <a href="#work">Experiments</a>
          <a href="#practice">Practice</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="header-link" href="https://github.com/BranonConor" target="_blank" rel="noreferrer">
          GitHub ↗
        </a>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-copy">
            <p className="hero-intro">HappyMachines is an independent AI × Design lab.</p>
            <h1>The interface is changing.</h1>
            <p className="hero-proposition">
              People and agents are changing how products work. We build ideas, interfaces, tools, and rules that keep
              that change useful and human-led.
            </p>
            <a className="text-link" href="#work">Explore the work <span>↓</span></a>
          </div>
          <div className="hero-visual">
            <Suspense
              fallback={(
                <div className="machine-scene machine-scene-loading" aria-hidden="true">
                  <div className="machine-scene-fallback">
                    <span>&gt;</span><span>_</span><span>*</span>
                  </div>
                </div>
              )}
            >
              <MachineScene />
            </Suspense>
            <p>A living system of Happy Machines. Each one moves, reacts, and finds its place.</p>
          </div>
        </section>

        <section className="manifesto section-shell" id="about">
          <div className="section-heading" data-reveal>
            <h2>Design the change.</h2>
          </div>
          <div className="manifesto-grid">
            <div className="manifesto-lead" data-reveal>
              <p>
                Product design now includes models, memory, tools, and action—not just screens.
              </p>
            </div>
            <div className="manifesto-body" data-reveal>
              <p>
                We turn new interaction ideas into working experiments. Then we use them, question them, and improve
                them.
              </p>
              <p>
                Human judgment stays in charge. Agents add speed, range, and new ways to work.
              </p>
            </div>
            <div className="manifesto-mark" aria-hidden="true" data-reveal>
              <img
                src={`${import.meta.env.BASE_URL}brand/brand-icon-transparent-dark.svg`}
                alt=""
              />
            </div>
          </div>
        </section>

        <section className="projects section-shell" id="work">
          <div className="projects-heading" data-reveal>
            <h2>What we’re making.</h2>
            <p>
              Working experiments for clearer, more capable human-agent work.
            </p>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <ProjectCard project={project} key={project.name} />
            ))}
          </div>
        </section>

        <section className="practice section-shell" id="practice">
          <div className="section-heading practice-heading" data-reveal>
            <h2>How we work.</h2>
            <p>
              Strategy, interaction, identity, and code—together.
            </p>
          </div>
          <div className="capability-grid">
            {capabilities.map((capability, index) => (
              <article className="capability" key={capability.title} data-reveal>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{capability.title}</h3>
                <p>{capability.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="signals section-shell" aria-labelledby="signals-title">
          <div className="signal-heading" data-reveal>
            <h2 id="signals-title">Signals.</h2>
          </div>
          <div className="signal-list">
            {signals.map((signal, index) => (
              <a href={signal.url} target="_blank" rel="noreferrer" key={signal.source} data-reveal>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{signal.title}</strong>
                <em>{signal.source} ↗</em>
              </a>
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
            <h2>Build it deliberately.</h2>
            <p>The future between people and agents will be designed. We can choose how.</p>
          </div>
        </div>
        <a href="https://github.com/BranonConor" target="_blank" rel="noreferrer" className="footer-cta">
          Collaborate on GitHub <span>↗</span>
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
