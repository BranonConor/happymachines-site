# HappyMachines

The public site for **HappyMachines**, an independent AI × Design lab. The experience is an editorial machine playground built with React, TypeScript, and Vite.

The design system uses all-caps Martian Mono for the identity and major editorial display moments, with Inter for body copy. The full-bleed hero turns the exact `>_*` vector geometry into a responsive typesetting instrument: the three parts sit across a ruled cream, charcoal, lime, and coral field and respond independently to pointer movement. The composition is CSS and inline SVG, remains complete without JavaScript animation, and resolves to a static state for reduced motion.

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
