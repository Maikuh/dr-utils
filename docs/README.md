# dr-utils docs

Source of https://maikuh.github.io/dr-utils/, built with [Docusaurus](https://docusaurus.io/).

```bash
bun install
bun run start                # English, with live reload
bun run start --locale es    # Spanish
bun run build                # both languages, fails on broken links
```

English pages live in `docs/` and their Spanish versions in `i18n/es/docusaurus-plugin-content-docs/current/`. Update both together.

Pull requests build the site in CI, and pushes to `main` that touch `docs/` deploy it to GitHub Pages.
