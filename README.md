# HappyMachines

The public site for **HappyMachines**, an independent AI × Design lab. The experience is an editorial machine playground built with React, TypeScript, and Vite.

The design system uses all-caps Martian Mono for the identity and major editorial display moments, with Inter for body copy. Its monochrome Obsidian hero keeps the live `>_*` mark exactly registered over the canonical outline at rest. An invisible directional emotion wheel maps the original face center to neutral, then uses the surrounding cardinal sectors for surprise (up), curiosity (right), sadness (down), and connection/smile (left). Eye-local ASCII halftone brows, scratch bursts, sparkles, and stepped tear trails share one terminal-native raster language. Fine pointers drive the wheel directly; coarse pointers and layouts at 820px or below use a calm deterministic emotion sequence that pauses offscreen and resolves to static neutral under reduced motion.

The critical self-hosted Martian Mono and Inter variable WOFF2 files are preloaded through Vite's HTML asset pipeline. Their generated URLs follow the active deployment base and are shared with the `@font-face` CSS references to avoid duplicate downloads while retaining `font-display: swap`.

The page uses a shared 12-column editorial grid across experiments, mission, principles, and footer. Each project card has one optically sized emblem wrapper: a rear ASCII arc, the canonical mark, and a front ASCII arc share the same center and restrained 1.10–1.12 hover transform. The glyph material flickers in place rather than revolving; touch and smaller layouts keep their active color treatment while visibility-gating the same glyph-only halo motion. The closing section continues the editorial grid with the HappyMachines face in the label column, a left-aligned Follow the Work title, linked creator copy, and a long-resting independent star-turn/chevron-blink idle.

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

By default, the production build uses `/happymachines-site/` for GitHub Pages. Pushing to `main` runs `.github/workflows/pages.yml`, builds the static site, and deploys `dist/`.

When Vercel sets the `VERCEL` environment variable, the production build instead uses `/` so assets are served from the domain root.

The canonical and social preview URLs use the custom `https://happymachines.xyz/` domain, while Vite's deployment base keeps local assets working from both Vercel's root and the GitHub Pages repository subpath. The social image is the approved 1200 × 630 wordmark-and-metadata lockup.

## Brand assets

Original supplied vector artwork is preserved in `public/brand/` with semantic filenames for dark, light, square, horizontal, app-icon, and transparent treatments. Transparent variants retain the exact supplied paths and fills while removing only the background rectangles and cropping the viewBox. The browser favicon uses the canonical dark HappyMachines glyph for light browser chrome and its canonical cream counterpart for dark browser chrome, with centered ICO, Apple touch, and 192/512 manifest raster fallbacks. Vite transforms the root-relative source references to the active deployment base in development and production.

The 180px Apple touch icon and 192/512px manifest PNGs retain the existing `public/favicon.svg` symbol in Obsidian (`#25282A`), composited onto opaque cream (`#F8F3E5`) with Pillow and saved as RGB PNGs. They preserve the artwork's roughly 10% horizontal safe padding. These are full square images; iOS supplies its own rounded corners. Safari's Add to Home Screen uses the explicit Apple touch icon link. Existing Home Screen shortcuts may retain a cached image and need to be removed and added again after deployment.

Small project signatures use the official Streams converging-currents mark, the official Myelin Black Diamond mark, the canonical white Thesis icon, the official GitHub mark from Primer Octicons for AgentCorp, and a decorative purple-heart emoji for INCLUSION.md. The project name remains the accessible identity for each card.

Streams appears immediately before Myelin in the experiment catalog. Its description is based on the [Streams README](https://github.com/BranonConor/streams/tree/e75690ed3e2b6d0b11992de7a060223d4fbdd71f), and `public/projects/streams-icon.svg` preserves the official [`brand/logos/mark-mist.svg`](https://github.com/BranonConor/streams/blob/e75690ed3e2b6d0b11992de7a060223d4fbdd71f/brand/logos/mark-mist.svg). Its sage accent comes from the same repository's brand palette; the active mark uses the site's shared monochrome treatment. The Streams name, logo, and brand assets belong to HappyMachines and are not covered by the Streams code's MIT license.
