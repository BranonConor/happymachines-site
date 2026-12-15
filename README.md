# HappyMachines

The public site for **HappyMachines**, an independent AI × Design lab. The experience is an editorial machine playground built with React, TypeScript, Vite, and Three.js.

The design system uses Martian Mono for the identity, headings, navigation, and compact technical identifiers, with Inter for body copy. The hero renders a bounded WebGL ecosystem of exact `>_*` vector characters with collisions, varied reactions, pointer response, mobile population limits, a static fallback, and reduced-motion behavior.

## Local development

Requires Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Deployment

The production build is configured for GitHub Pages at `/happymachines-site/`. Pushing to `main` runs `.github/workflows/pages.yml`, builds the static site, and deploys `dist/`.

If the repository name or hosting path changes, update `base` in `vite.config.ts` and the canonical/Open Graph URLs in `index.html`.

## Brand assets

Original supplied vector artwork is preserved in `public/brand/` with semantic filenames for dark, light, square, horizontal, app-icon, and transparent treatments. Transparent variants retain the exact supplied paths and fills while removing only the background rectangles and cropping the viewBox.

Small project signatures in `public/projects/` use the official Myelin Black Diamond mark and the current Thesis favicon/logo. The INCLUSION.md glass heart and AgentCorp extension glyph are site-local visual concepts only; they are not presented as canonical identities for those repositories.
