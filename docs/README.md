# dr-utils docs

Source of https://maikuh.github.io/dr-utils/, built with [Starlight](https://starlight.astro.build/).

```bash
bun install
bun run start      # both languages, with live reload
bun run build      # fails on broken links
bun run preview    # serve the build, needed to try the search
```

English pages live in `src/content/docs/docs/` and their Spanish versions in `src/content/docs/es/docs/`. Update both together. New pages also go in `sidebar` in `astro.config.ts`.

Links between pages are absolute and include the base path and locale, e.g. `/dr-utils/es/docs/schemas/`.

Pull requests build the site in CI, and pushes to `main` that touch `docs/` deploy it to GitHub Pages.
