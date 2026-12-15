# HappyMachines

The public site for **HappyMachines**, an independent AI × Design lab. The experience is an editorial machine playground built with React, TypeScript, and Vite.

The design system uses all-caps Martian Mono for the identity and major editorial display moments, with Inter for body copy. A lightweight Hero Lab compares four production-ready directions built from the exact `>_*` vector geometry: Measured Field, Obsidian Signal, Paper Machine, and Kinetic Glyph. Monochrome Obsidian Signal is the default and keeps the live mark exactly registered over its canonical outline at rest, with a six-pixel maximum magnetic lean while a deterministic radial journey carries the expression from neutral through curious, surprised, and empathetic to a smile at the face’s original center. Eye-local procedural halftone brows, scratch bursts, and stepped dense-to-sparse tear trails share one terminal-native raster language; surprise uses a dedicated vector-ring mouth. The selected direction persists locally and in the `?hero=` URL parameter. Every option uses shared CSS and inline SVG and resolves to an exact static canonical state for reduced motion.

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

Small project signatures in `public/projects/` use the official Myelin Black Diamond mark, the canonical white Thesis icon, and the official GitHub mark from Primer Octicons for AgentCorp because that repository does not publish a dedicated brand asset. The INCLUSION.md glass heart is a site-local visual concept only; it is not presented as a canonical repository identity.
