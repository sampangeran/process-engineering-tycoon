# Repository Development & Local Asset Guidelines

This repository is a **100% self-contained, static client-side game**. Every font, graphic, icon, and sound effect must live inside this Git repository so deployments to GitHub Pages, Vercel, Netlify, or Cloudflare Pages remain completely intact with zero external requests.

## Mandatory Asset Rules for Future Development

1. **Zero External Asset URLs or CDNs**
   - Never link Google Fonts, CDN scripts, remote images, external audio files, or third-party icon hosts in `index.html`, CSS, or TypeScript.
   - Never add runtime `fetch()` calls for static game assets.

2. **Commit All Static Assets Directly Into Git**
   - Store static binary assets inside `src/assets/` (for example, `src/assets/fonts/` for `.woff2` fonts, `src/assets/images/` for sprites/images, `src/assets/audio/` for audio clips) and commit them directly to the repository.
   - Prefer procedural `<canvas>` sprites (`src/game/sprites.ts`, `src/game/spritesExtra.ts`), inline pixel SVG icons (`src/components/PixelIcons.tsx`), and Web Audio API synthesis (`src/game/audio.ts`) whenever possible to keep bundle sizes small.
   - Ensure `.gitignore` never ignores `src/assets/` or binary asset extensions (`.woff2`, `.png`, `.webp`, `.svg`, `.ogg`, `.mp3`).

3. **Always Use Portable Relative Paths**
   - Keep `base: './'` in `vite.config.ts`. Never change it to `'/'` or hardcode a repository name.
   - Reference local assets via standard ES module imports (`import spriteUrl from './assets/...'`) or relative CSS `url('./assets/...')` paths so Vite hashes and emits relative URLs automatically.
   - Never hardcode root-absolute `/assets/...` or `/images/...` paths—they break when deployed to GitHub Pages project subpaths (`https://<user>.github.io/<repo>/`).

4. **Keep Dependencies Lean & Strictly Client-Side**
   - Do not install font CDN wrappers (`@fontsource/*`), unused backend frameworks (`express`), or unused icon/animation packages when local committed assets or procedural code suffice.

5. **Verify Before Every Push to GitHub**
   Run all three checks before committing or pushing:
   ```bash
   npm run lint
   npm run build
   npm run verify:assets
   ```
   `npm run verify:assets` audits both source files and the compiled `dist/` bundle to guarantee zero external URLs, zero root-absolute paths, and 100% intact local font binaries.
