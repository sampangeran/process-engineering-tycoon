# Contributing & Local Asset Policy

All runtime assets in this project must remain **100% local and self-contained** inside the Git repository so that pushing to GitHub and deploying to GitHub Pages, Vercel, Netlify, or Cloudflare Pages never results in missing files or external network calls.

## Where Assets Live

- **Fonts**: Committed `.woff2` binaries in `src/assets/fonts/`, loaded via local relative `@font-face` declarations in `src/index.css`.
- **2.5D Sprites**: Procedurally rendered on offscreen `<canvas>` in `src/game/sprites.ts` and `src/game/spritesExtra.ts`.
- **UI Action Icons**: Inline crisp pixel-art SVGs in `src/components/PixelIcons.tsx`.
- **Sound Effects**: Synthesized locally via Web Audio API in `src/game/audio.ts`.

## Adding New Assets in the Future

1. Place any new static asset directly under `src/assets/` (e.g., `src/assets/fonts/`, `src/assets/images/`, `src/assets/audio/`) and commit it to Git.
2. Import it using a relative ES import (`import asset from './assets/...'`) or a relative CSS `url('./assets/...')` so Vite bundles it into `dist/assets/` with portable relative links.
3. **Never** add Google Fonts links, external image/CDN URLs, or root-absolute `/assets/...` paths.
4. Keep `base: './'` in `vite.config.ts` so deployments work on both GitHub Pages subpaths and root domains.

## Pre-Push Checklist

Before pushing changes to GitHub, run:

```bash
npm run lint
npm run build
npm run verify:assets
```

All three commands must exit with status `0` to confirm clean TypeScript types, a valid production bundle, and zero external or broken asset references.
