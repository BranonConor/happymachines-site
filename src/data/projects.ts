export type Project = {
  slug: string
  name: string
  index: string
  category: string
  description: string
  status: string
  url?: string
  destinationLabel?: string
  linkLabel?: string
  identity:
    | { kind: 'image'; src: string; alt: string; treatment?: 'contain' | 'cover' }
    | { kind: 'emoji'; glyph: string }
    | { kind: 'type'; lineOne: string; lineTwo?: string }
  accent: 'lime' | 'coral' | 'blue' | 'violet' | 'yellow' | 'sage'
  size?: 'wide'
}

export const projects: Project[] = [
  {
    slug: 'happymachines',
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
    slug: 'streams',
    name: 'Streams',
    index: '02',
    category: 'Agent orchestration',
    description:
      'Agent orchestration, visualized for you. Your agent identifies and manages your workstreams in real time, so you can follow concurrent work and step in when needed.',
    status: 'Public extension',
    url: 'https://github.com/BranonConor/streams',
    identity: {
      kind: 'image',
      src: 'projects/streams-icon.svg',
      alt: 'Streams converging currents mark',
      treatment: 'contain',
    },
    accent: 'sage',
  },
  {
    slug: 'myelin',
    name: 'Myelin',
    index: '03',
    category: 'Programming language',
    description:
      'An experimental programming language for executable product intent: define what a product must do, then compile it into portable interfaces.',
    status: 'Public experiment',
    url: 'https://branonconor.github.io/myelin/',
    destinationLabel: 'Visit live site',
    linkLabel: 'Visit Myelin live site',
    identity: {
      kind: 'image',
      src: 'projects/myelin-icon.svg',
      alt: 'Myelin Black Diamond mark',
      treatment: 'contain',
    },
    accent: 'coral',
  },
  {
    slug: 'thesis',
    name: 'Thesis',
    index: '04',
    category: 'Research platform',
    description:
      'Research through conversation. Publish with conviction. Models act as research partners while the human retains final editorial authority.',
    status: 'Live experiment',
    url: 'https://thesis.social/',
    destinationLabel: 'Visit live site',
    linkLabel: 'Visit Thesis live site',
    identity: {
      kind: 'image',
      src: 'projects/thesis-icon.svg',
      alt: 'Thesis mark',
      treatment: 'contain',
    },
    accent: 'violet',
  },
  {
    slug: 'inclusion-md',
    name: 'INCLUSION.md',
    index: '05',
    category: 'Agent-context convention',
    description:
      'A repository convention that supplies missing inclusion context to LLMs and agents, countering bias inherited from training data.',
    status: 'Public convention',
    url: 'https://github.com/BranonConor/inclusion.md',
    identity: {
      kind: 'emoji',
      glyph: '💜',
    },
    accent: 'yellow',
  },
  {
    slug: 'agentcorp',
    name: 'AgentCorp',
    index: '06',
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
    },
    accent: 'blue',
  },
]
