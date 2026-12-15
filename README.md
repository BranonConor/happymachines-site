# HappyMachines

The public site for **HappyMachines**, an independent AI × Design lab. The experience is an editorial machine playground built with React, TypeScript, and Vite.

The design system uses all-caps Martian Mono for the identity and major editorial display moments, with Inter for body copy. Its monochrome Obsidian hero keeps the live `>_*` mark exactly registered over the canonical outline at rest. An invisible directional emotion wheel maps the original face center to neutral, then uses the surrounding cardinal sectors for surprise (up), curiosity (right), sadness (down), and connection/smile (left). Eye-local ASCII halftone brows, scratch bursts, sparkles, and stepped tear trails share one terminal-native raster language. Fine pointers drive the wheel directly; coarse pointers and layouts at 820px or below use a calm deterministic emotion sequence that pauses offscreen and resolves to static neutral under reduced motion.

The page uses a shared 12-column editorial grid across experiments, mission, principles, and footer. Project cards carry one optically sized mark that settles from the top-right into a restrained floated position on fine-pointer hover or keyboard focus. A lightweight batched ASCII gravity halo splits into front and rear depth layers around that mark on a fixed tilted 3D axis; the glyph material flickers in place rather than revolving. Touch and smaller layouts retain a clean static card. The closing section centers the HappyMachines face and points to [Branon.dev](https://branon.dev) and the public work on GitHub.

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
