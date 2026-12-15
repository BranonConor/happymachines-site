import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { projects } from './data/projects'

vi.mock('./components/MachineScene', () => ({
  MachineScene: () => <div data-testid="machine-scene" />,
}))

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

    expect(projects.map((project) => project.name)).toEqual([
      'HappyMachines',
      'Myelin',
      'Thesis',
      'INCLUSION.md',
      'AgentCorp',
    ])
    expect(
      screen.getByRole('heading', { name: /the interface is changing/i }),
    ).toBeInTheDocument()

    projects.forEach((project) => {
      expect(screen.getByText(project.name, { selector: 'h3' })).toBeInTheDocument()
      if (project.url) {
        expect(
          screen.getByLabelText(`View ${project.name} project`),
        ).toHaveAttribute('href', project.url)
      }
    })

    expect(screen.queryByText(/happenstance/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/a living system of happy machines/i)).not.toBeInTheDocument()
    expect(screen.getByText(/private \/ in development/i)).toBeInTheDocument()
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
    expect(screen.getByRole('link', { name: /skip to content/i })).toHaveAttribute('href', '#main')
    expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument()
  })
})
