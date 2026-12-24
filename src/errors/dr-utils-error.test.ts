import { formatCedula, formatNCF, formatPhoneNumber, formatPlate, formatRNC } from '@/formatters'
import { maskCedula, maskPhoneNumber, maskRNC } from '@/masks'
import { parseCedula, parseNCF, parsePhoneNumber, parsePlate, parseRNC } from '@/parsers'

describe('identifier error messages', () => {
	it.each([
		formatCedula,
		formatNCF,
		formatPhoneNumber,
		formatPlate,
		formatRNC,
		maskCedula,
		maskPhoneNumber,
		maskRNC,
		parseCedula,
		parseNCF,
		parsePhoneNumber,
		parsePlate,
		parseRNC,
	])('%p does not expose the input', (fn) => {
		const input = '4021309421x'
		let message = ''
		try {
			fn(input)
		} catch (e) {
			message = (e as Error).message
		}
		expect(message).not.toBe('')
		expect(message).not.toContain(input)
	})
})
