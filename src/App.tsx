import { useEffect } from 'react'
import { MachineFace } from './components/MachineFace'
import { ProjectCard } from './components/ProjectCard'
import { projects, signals } from './data/projects'

const capabilities = [
  ['01', 'AI-native products', 'Products conceived around model behavior—not AI bolted onto old interaction patterns.'],
  ['02', 'Spatial interaction', 'Interfaces that make complex systems tangible, navigable, and a little more alive.'],
  ['03', 'Identity systems', 'Distinctive visual languages that can hold across products, tools, and emerging media.'],
  ['04', 'Agent workflows', 'Human-readable systems for assigning, supervising, and reviewing machine work.'],
  ['05', 'Creative tooling', 'Fast, expressive prototypes that turn speculative ideas into something people can use.'],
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
      { threshold: 0.12 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a href="#top" className="brand-link" aria-label="HappyMachines home">
          <img src={`${import.meta.env.BASE_URL}brand/brand-wordmark-light.svg`} alt="HappyMachines" />
        </a>
        <nav aria-label="Primary navigation">
          <a href="#about">About</a>
          <a href="#work">Experiments</a>
          <a href="#practice">Practice</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="header-signal" href="https://github.com/BranonConor" target="_blank" rel="noreferrer">
          <span />
          GitHub
        </a>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-kicker">
            <span>Independent AI × design lab</span>
            <span>Portland / Internet</span>
            <span>Est. 2026</span>
          </div>
          <div className="hero-title-wrap">
            <h1>
              <span>HAPPY</span>
              <span>MACHINES</span>
            </h1>
            <p className="hero-proposition">
              We design new ways for humans and intelligent machines to imagine, make, and work together.
            </p>
          </div>
          <div className="hero-machine">
            <MachineFace />
          </div>
          <div className="hero-footer">
            <span>Interfaces</span>
            <span>Agents</span>
            <span>Tools</span>
            <span>Languages</span>
            <a href="#about">Enter the lab ↓</a>
          </div>
        </section>

        <section className="manifesto section-shell" id="about">
          <div className="section-index" data-reveal>
            <span>01</span>
            <span>Point of view</span>
          </div>
          <div className="manifesto-copy">
            <p className="statement" data-reveal>
              Machines can generate almost anything. The interesting question is{' '}
              <em>what deserves to exist.</em>
            </p>
            <div className="manifesto-detail" data-reveal>
              <p>
                HappyMachines is an independent lab exploring the space between human taste and machine capability.
                We build experiments—not inevitabilities.
              </p>
              <p>
                Our material is interaction: interfaces, agents, tools, languages, and creative workflows that give
                people more agency, not less.
              </p>
            </div>
          </div>
          <div className="manifesto-machine" data-reveal aria-hidden="true">
            <span className="machine-label">HUMAN / MACHINE COORDINATES</span>
            <div className="coordinate-field">
              <span className="coordinate x" />
              <span className="coordinate y" />
              <span className="coordinate-node node-human">taste</span>
              <span className="coordinate-node node-machine">scale</span>
              <span className="coordinate-node node-center">&gt;_*</span>
            </div>
          </div>
        </section>

        <section className="projects section-shell" id="work">
          <div className="section-index inverse" data-reveal>
            <span>02</span>
            <span>Selected experiments</span>
          </div>
          <div className="projects-heading" data-reveal>
            <h2>Things made to<br />find out.</h2>
            <p>
              Public experiments across spatial software, programming languages, agent interfaces, and protocols for
              a machine-readable world.
            </p>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <ProjectCard project={project} key={project.name} />
            ))}
          </div>
        </section>

        <section className="practice section-shell" id="practice">
          <div className="section-index" data-reveal>
            <span>03</span>
            <span>Practice areas</span>
          </div>
          <div className="practice-layout">
            <div className="practice-intro" data-reveal>
              <h2>We work where the map is still being drawn.</h2>
              <div className="practice-face" aria-hidden="true">&gt;_*</div>
            </div>
            <div className="capability-list">
              {capabilities.map(([index, title, copy]) => (
                <article className="capability" key={index} data-reveal>
                  <span>{index}</span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                  <i aria-hidden="true">+</i>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="signals section-shell" aria-labelledby="signals-title">
          <div className="section-index inverse" data-reveal>
            <span>04</span>
            <span>Lab log / public signals</span>
          </div>
          <div className="signal-heading" data-reveal>
            <h2 id="signals-title">Currently<br />transmitting.</h2>
            <p>
              A static pulse from public repository activity. Dates reflect the latest visible updates at the time of
              this release.
            </p>
          </div>
          <div className="signal-board" data-reveal>
            <div className="signal-board-head">
              <span>Date</span>
              <span>System</span>
              <span>Signal</span>
              <span>Channel</span>
            </div>
            {signals.map((signal) => (
              <div className="signal-row" key={signal.title}>
                <span>{signal.date}</span>
                <strong>{signal.title}</strong>
                <span>{signal.note}</span>
                <code>{signal.code}</code>
              </div>
            ))}
          </div>
          <div className="marquee" aria-hidden="true">
            <div>
              <span>MAKE STRANGE THINGS USEFUL</span><i>&gt;_*</i>
              <span>KEEP HUMANS IN THE LOOP</span><i>&gt;_*</i>
              <span>PROTOTYPE THE POSSIBLE</span><i>&gt;_*</i>
              <span>MAKE STRANGE THINGS USEFUL</span><i>&gt;_*</i>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact">
        <div className="footer-top">
          <span className="footer-label">05 / Open channel</span>
          <h2>Let’s make a<br /><em>happy machine.</em></h2>
          <a href="https://github.com/BranonConor" target="_blank" rel="noreferrer" className="footer-cta">
            Start a conversation on GitHub <span>↗</span>
          </a>
        </div>
        <div className="footer-bottom">
          <img src={`${import.meta.env.BASE_URL}brand/brand-wordmark-dark.svg`} alt="HappyMachines" />
          <p>Independent AI × design lab</p>
          <p>Built with taste, code, and curiosity.</p>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  )
}

export default App
