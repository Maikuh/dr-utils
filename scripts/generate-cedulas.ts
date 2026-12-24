import { cedulaCheckDigit } from './check-digits'

const COUNT = 1000

// Prefixes 900-999 aren't assigned to any municipality, so no fixture is a real person's cedula
function syntheticCedula(index: number): string {
	const municipio = 900 + (index % 100)
	const sequence = String((index * 7_919_317 + 1_234_567) % 10_000_000).padStart(7, '0')
	const digits = `${municipio}${sequence}`
	return `${digits}${cedulaCheckDigit(digits)}`
}

function withDashes(cedula: string): string {
	return `${cedula.slice(0, 3)}-${cedula.slice(3, 10)}-${cedula.slice(10)}`
}

const cedulas = Array.from({ length: COUNT }, (_, i) => {
	const cedula = syntheticCedula(i)
	return i < COUNT / 2 ? cedula : withDashes(cedula)
})

await Bun.write('assets/cedulas.json', JSON.stringify(cedulas))

console.log(`Wrote ${COUNT} synthetic cedulas`)
