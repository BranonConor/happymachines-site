import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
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
  it('renders the core proposition and every public experiment', () => {
    render(<App />)

    expect(
      screen.getByText(/design new ways for humans and intelligent machines/i),
    ).toBeInTheDocument()

    projects.forEach((project) => {
      expect(screen.getByRole('link', { name: `View ${project.name} on GitHub` })).toHaveAttribute(
        'href',
        project.url,
      )
    })
  })

  it('provides a skip link and labeled primary navigation', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /skip to content/i })).toHaveAttribute('href', '#main')
    expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument()
  })
})
