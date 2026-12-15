export type Project = {
  name: string
  index: string
  type: string
  description: string
  signal: string
  language: string
  updated: string
  url: string
  accent: 'lime' | 'coral' | 'blue' | 'ivory'
}

export const projects: Project[] = [
  {
    name: 'HappyMachines',
    index: '01',
    type: 'Spatial agent interface',
    description:
      'A little 3D office for local AI helpers—giving agents desks, conversations, assignments, and human-supervised work.',
    signal: 'Experimental interface',
    language: 'TypeScript',
    updated: 'Oct 2026',
    url: 'https://github.com/BranonConor/happymachines',
    accent: 'lime',
  },
  {
    name: 'Myelin',
    index: '02',
    type: 'Programming language',
    description:
      'An experimental language for executable product intent: people define what a product must do, then compile it into portable interfaces.',
    signal: 'Active experiment',
    language: 'TypeScript',
    updated: 'Dec 2026',
    url: 'https://github.com/BranonConor/myelin',
    accent: 'coral',
  },
  {
    name: 'AgentCorp',
    index: '03',
    type: 'Live session canvas',
    description:
      'A cozy office that turns local Copilot session agents into a visible, spatial fleet inside the GitHub Copilot app.',
    signal: 'Public extension',
    language: 'TypeScript',
    updated: 'Oct 2026',
    url: 'https://github.com/BranonConor/agentcorp',
    accent: 'blue',
  },
  {
    name: 'Happenstance',
    index: '04',
    type: 'Publishing protocol',
    description:
      'A standard and TypeScript toolkit for versioning published pieces as facts evolve—semver for journalism.',
    signal: 'Open standard',
    language: 'TypeScript',
    updated: 'Jul 2026',
    url: 'https://github.com/BranonConor/happenstance',
    accent: 'ivory',
  },
]

export const signals = [
  {
    date: '12.14.26',
    title: 'Myelin',
    note: 'Executable product intent language updated',
    code: 'LANG / ACTIVE',
  },
  {
    date: '10.29.26',
    title: 'HappyMachines',
    note: 'Spatial interface for local AI helpers',
    code: 'SPACE / EXP',
  },
  {
    date: '10.05.26',
    title: 'AgentCorp',
    note: 'Live-session office canvas published',
    code: 'AGENT / TOOL',
  },
  {
    date: '07.29.26',
    title: 'Happenstance',
    note: 'Versioning standard for evolving facts',
    code: 'PROTO / OPEN',
  },
]
