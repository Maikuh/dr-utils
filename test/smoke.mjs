// Runs the built package on plain Node: `bun run build && node test/smoke.mjs`
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { exports } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

for (const subpath of Object.keys(exports).filter((key) => key !== './package.json')) {
	const specifier = `dr-utils${subpath.slice(1)}`
	const esm = await import(specifier)
	const cjs = require(specifier)
	const esmNames = Object.keys(esm).filter((key) => key !== 'default' && key !== 'module.exports')
	assert.deepEqual(new Set(esmNames), new Set(Object.keys(cjs)), specifier)
}

const { calculateNetSalary, findProvincia, validateCedula } = await import('dr-utils')
assert.equal(validateCedula('402-2057991-2'), true)
assert.equal(findProvincia('dajabon'), 'Dajabón')
assert.equal(calculateNetSalary(50_000).gross, 50_000)

console.log(`Smoke test passed on Node ${process.version}`)
