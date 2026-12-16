import { describe, expect, it } from 'vitest'
import { getDeploymentBase } from './vite.base'

describe('Vite deployment base', () => {
  it('uses the GitHub Pages subpath by default', () => {
    expect(getDeploymentBase(undefined)).toBe('/happymachines-site/')
  })

  it('uses the site root when Vercel is building', () => {
    expect(getDeploymentBase('1')).toBe('/')
  })
})
