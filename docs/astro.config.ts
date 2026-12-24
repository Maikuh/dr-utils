import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightLinksValidator from 'starlight-links-validator'

export default defineConfig({
	site: 'https://maikuh.github.io',
	base: '/dr-utils',
	integrations: [
		starlight({
			title: 'dr-utils',
			description: 'Zero-dependency TypeScript utilities for the Dominican Republic',
			favicon: '/favicon.ico',
			locales: {
				root: { label: 'English', lang: 'en' },
				es: { label: 'Español', lang: 'es' },
			},
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Maikuh/dr-utils' },
				{ icon: 'npm', label: 'npm', href: 'https://www.npmjs.com/package/dr-utils' },
			],
			editLink: { baseUrl: 'https://github.com/Maikuh/dr-utils/edit/main/docs/' },
			customCss: ['./src/styles/custom.css'],
			// The `docs/` prefix keeps the URLs already published in the README and on npm.
			sidebar: [
				'docs/intro',
				'docs/validators',
				'docs/schemas',
				'docs/formatters',
				'docs/parsers',
				'docs/masks',
				'docs/helpers',
				'docs/ecf',
				'docs/error-handling',
				'docs/migration',
			],
			plugins: [starlightLinksValidator()],
		}),
	],
})
