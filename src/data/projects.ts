export type Project = {
  name: string
  index: string
  category: string
  description: string
  status: string
  url?: string
  identity:
    | { kind: 'image'; src: string; alt: string; treatment?: 'contain' | 'cover'; label?: string }
    | { kind: 'type'; lineOne: string; lineTwo?: string }
  accent: 'lime' | 'coral' | 'blue' | 'violet' | 'yellow'
  size?: 'wide'
}

export const projects: Project[] = [
  {
    name: 'HappyMachines',
    index: '01',
    category: 'Agent harness',
    description:
      'A spatial workspace for orchestrating persistent AI agent sessions—giving each agent a place, a conversation, and bounded work.',
    status: 'Public experiment',
    url: 'https://github.com/BranonConor/happymachines',
    identity: {
      kind: 'image',
      src: 'brand/brand-icon-transparent-light.svg',
      alt: 'HappyMachines terminal face',
      treatment: 'contain',
    },
    accent: 'lime',
    size: 'wide',
  },
  {
    name: 'Myelin',
    index: '02',
    category: 'Programming language',
    description:
      'An experimental programming language for executable product intent: define what a product must do, then compile it into portable interfaces.',
    status: 'Public experiment',
    url: 'https://github.com/BranonConor/myelin',
    identity: {
      kind: 'image',
      src: 'projects/myelin-icon.svg',
      alt: 'Myelin Black Diamond mark',
      treatment: 'contain',
    },
    accent: 'coral',
  },
  {
    name: 'Thesis',
    index: '03',
    category: 'Research platform',
    description:
      'Research through conversation. Publish with conviction. Models act as research partners while the human retains final editorial authority.',
    status: 'Private / in development',
    identity: {
      kind: 'image',
      src: 'projects/thesis-icon.svg',
      alt: 'Thesis mark',
      treatment: 'contain',
    },
    accent: 'violet',
  },
  {
    name: 'INCLUSION.md',
    index: '04',
    category: 'Agent-context convention',
    description:
      'A repository convention that supplies missing inclusion context to LLMs and agents, countering bias inherited from training data.',
    status: 'Public convention',
    url: 'https://github.com/BranonConor/inclusion.md',
    identity: {
      kind: 'image',
      src: 'projects/inclusion-heart-concept.svg',
      alt: 'Proposed glass heart mark for INCLUSION.md',
      treatment: 'contain',
    },
    accent: 'yellow',
  },
  {
    name: 'AgentCorp',
    index: '05',
    category: 'Agent collaboration',
    description:
      'An agent-collaboration experiment that makes local Copilot sessions visible as a shared office inside the GitHub Copilot app.',
    status: 'Public extension',
    url: 'https://github.com/BranonConor/agentcorp',
    identity: {
      kind: 'image',
      src: 'projects/github-mark.svg',
      alt: 'GitHub mark',
      treatment: 'contain',
      label: 'Copilot extension',
    },
    accent: 'blue',
  },
]

export const signals = [
  {
    title: 'Persistent agents need legible places to work.',
    source: 'HappyMachines',
    url: 'https://github.com/BranonConor/happymachines',
  },
  {
    title: 'Product intent can be authored before implementation.',
    source: 'Myelin',
    url: 'https://github.com/BranonConor/myelin',
  },
  {
    title: 'Agent context should carry inclusion deliberately.',
    source: 'INCLUSION.md',
    url: 'https://github.com/BranonConor/inclusion.md',
  },
]
