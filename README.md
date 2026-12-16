# Portfolio

Three React pages with the original content, image assets and HTML URLs. Vite builds them as a multi-page static site; no client-side routing or redirect rules are needed.

```sh
npm ci
npm run dev
npm run build
npx playwright install chromium
npm test
```

Tests run against the production build. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an installed Chromium, or `PORTFOLIO_SCREENSHOTS` to save browser screenshots.

Netlify reads `netlify.toml` from the branch it builds. Keep `master` as production and enable a branch deploy for `dev` if you want a separate preview URL.
