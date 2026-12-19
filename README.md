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

## Experiment journal

Open `/happymachines-site/experiments/` with `npm run dev` (or `/experiments/` when using the root deployment base). The journal extends the project catalog with a question, hypothesis, method, status, limitations, source links, and dated longform updates. Existing project-card destinations and home-page anchors are unchanged; separate journal links appear only for available project homes.

Content is typed TypeScript in `src/journal/`, with paragraph, heading, list, and code blocks rather than an added Markdown dependency. The six initial overviews and Myelin case study are **editorial drafts**, not approved publications. Other project hypotheses are proposed framings of existing site copy, not measured findings. The Myelin article describes evidence known on 19 December 2026; its merge/deployment context does not turn historical results into new tests or make the enhanced route public.

### Write and preview

1. Use the stable `slug` in `src/data/projects.ts` as the experiment's `project`. For a new project, add its catalog entry first; preserve existing slugs when renaming titles.
2. Add an `Experiment` to `draftExperiments` in `src/journal/drafts.ts`, with `publication: 'draft'`. Use the existing entries as templates. Put its updates in `updates`; substantial articles can live in their own imported module, like `myelin-outcome.ts`.
3. For a **draft update on an already published experiment**, add `{ project: 'myelin', update: yourDraftUpdate }` to `draftUpdates` instead. Don't copy the published parent or put draft prose in `published.ts`.
4. Use lowercase hyphenated update slugs and unique heading IDs. Dates are valid calendar days in `YYYY-MM-DD` form, displayed in UTC and ordered newest first (slug breaks same-day ties). Use the editorial report date, not an invented launch or outcome date. Source URLs must use HTTPS.
5. Run `npm run dev`. Local drafts have a visible notice and `noindex`; parent homes, timelines, articles, and card links are available. Development draft imports are removed entirely from production builds. `npm run preview` shows **production**, not drafts; no URL parameter enables them.

### Publish deliberately

Move the reviewed experiment from `drafts.ts` into `publishedExperiments` in `src/journal/published.ts` and set `publication: 'published'`. Move only approved updates with it, also marked `published`; keep remaining drafts in `draftUpdates`. To publish a later update, move it from `draftUpdates` into its public parent's `updates` and change its status. Don't import an entire draft collection from published code. Unpublished parents have no public child routes, even if a child is marked published.

The build rejects draft entries in the published collection so their text cannot quietly enter public bundles through an import. The initially empty public journal is intentional: merging this feature does **not** approve its example prose. Drafts are absent from production listings, routes, metadata, and JavaScript. Repository source and PRs may still be publicly readable: **never put private source material, credentials, machine paths, or private provenance in drafts**.

`npm run build` uses the same React components and content for browser rendering and static HTML. It emits the journal index, each published project/update, and a noindexed `404.html`, with per-page canonical/social metadata. Real nested `index.html` files support direct loads and refreshes on GitHub Pages and root hosting without rewrites. Canonical URLs use the existing custom domain. No sitemap/feed exists in this version.

Before publishing, run the quality checks above and inspect the production output with `npm run preview`. Check source links, narrow screens, long code blocks, heading order, and claims as well as dates. Automated checks cover the content contract, visibility, routes, metadata, and shared rendering; they aren't a substitute for editorial review or assistive-technology testing.

## Brand assets

Original supplied vector artwork is preserved in `public/brand/` with semantic filenames for dark, light, square, horizontal, app-icon, and transparent treatments. Transparent variants retain the exact supplied paths and fills while removing only the background rectangles and cropping the viewBox. The browser favicon uses the canonical dark HappyMachines glyph for light browser chrome and its canonical cream counterpart for dark browser chrome, with centered ICO, Apple touch, and 192/512 manifest raster fallbacks. Vite transforms the root-relative source references to the active deployment base in development and production.

Small project signatures use the official Streams converging-currents mark, the official Myelin Black Diamond mark, the canonical white Thesis icon, the official GitHub mark from Primer Octicons for AgentCorp, and a decorative purple-heart emoji for INCLUSION.md. The project name remains the accessible identity for each card.

Streams appears immediately before Myelin in the experiment catalog. Its description is based on the [Streams README](https://github.com/BranonConor/streams/tree/e75690ed3e2b6d0b11992de7a060223d4fbdd71f), and `public/projects/streams-icon.svg` preserves the official [`brand/logos/mark-mist.svg`](https://github.com/BranonConor/streams/blob/e75690ed3e2b6d0b11992de7a060223d4fbdd71f/brand/logos/mark-mist.svg). Its sage accent comes from the same repository's brand palette; the active mark uses the site's shared monochrome treatment. The Streams name, logo, and brand assets belong to HappyMachines and are not covered by the Streams code's MIT license.
