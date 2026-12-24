import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import { $ } from 'bun'
import { rncCheckDigit } from './check-digits'

// Download link is having issues at the time, but this script doesn't need to be run frequently anyway
const url = 'https://dgii.gov.do/app/WebApps/Consultas/RNC/DGII_RNC.zip'
const zipPath = 'tmp/dgii.zip'
const txtPath = 'tmp/DGII_RNC.TXT'

// How many RNCs to collect; the first half is kept raw, the second half formatted
const RNC_COUNT = 500

// Pass --skip-download to reuse an already extracted tmp/DGII_RNC.TXT
if (process.argv.includes('--skip-download')) {
	console.log(`Skipping download, reusing ${txtPath}`)
} else {
	console.log('Fetching ZIP...')
	const response = await fetch(url)
	if (!response.ok) {
		throw new Error(`Failed to download ${url}: ${response.status} ${response.statusText}`)
	}
	await Bun.write(zipPath, response)

	console.log('Extracting ZIP...')
	// -p streams the one entry we need, so the archive can't choose where files are written
	await $`unzip -p ${zipPath} ${'*DGII_RNC.TXT'} > ${txtPath}`

	await Bun.file(zipPath).delete()
}

console.log('Filtering RNCs...')

const rncs: string[] = []

// The file is ~760k lines (ISO-8859-1, CRLF) but only a few hundred are needed,
// so read it line by line and stop as soon as the list is full.
const input = createReadStream(txtPath, { encoding: 'latin1' })
const lines = createInterface({ input, crlfDelay: Infinity })

for await (const line of lines) {
	const id = line.split('|', 1)[0]

	if (!id || !/^\d{9}$/.test(id) || rncCheckDigit(id.slice(0, 8)) !== id[8]) continue

	rncs.push(rncs.length < RNC_COUNT / 2 ? id : `${id.slice(0, 3)}-${id.slice(3, 8)}-${id.slice(8)}`)

	if (rncs.length >= RNC_COUNT) break
}

lines.close()
input.destroy()

if (rncs.length < RNC_COUNT) {
	throw new Error(`Not enough RNCs in ${txtPath}: found ${rncs.length}/${RNC_COUNT}`)
}

await Bun.write('assets/rncs.json', JSON.stringify(rncs))

console.log('Done!')
