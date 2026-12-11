# Swapnil S. Karki — Portfolio

Personal portfolio site — design / systems / sound / words.

Built with Vite + React + TypeScript.

## Develop

```bash
npm ci
npm run dev
```

## Deploy

Every push to `main` builds the site and deploys it to GitHub Pages via
`.github/workflows/deploy.yml`.

Live at: https://swappy-ops.github.io/StudioPortfolio/

The archive page is a separate entry point: `archive.html`.

Note: the site is deployed under the `/StudioPortfolio/` subpath, so `base` in
`vite.config.ts` must match the repository name. If the repo is renamed, update
it there (deep links are handled by the `404.html` SPA fallback copied during
deploy).
