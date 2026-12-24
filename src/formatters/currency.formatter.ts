import { DrUtilsError } from '@/errors/dr-utils-error'
import { roundTo } from '@/internal/round'

export interface FormatDOPOptions {
	symbol?: 'RD$' | '$' | 'none'
	decimals?: number
}

function formatNumberDR(value: number, decimals: number): string {
	const fixed = roundTo(value, decimals).toFixed(decimals)
	const [intPart, decPart] = fixed.split('.')
	const grouped = intPart!.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
	return decPart !== undefined ? `${grouped}.${decPart}` : grouped
}

/**
 * Formats a number as Dominican Peso (DOP) currency string.
 * @param value {number} the monetary amount to format
 * @param options {FormatDOPOptions} controls symbol prefix and decimal places. Defaults to `{ symbol: 'RD$', decimals: 2 }`.
 * @returns {string} e.g. `"RD$1,234.50"`, or `"-RD$1,234.50"` for negative amounts
 * @throws {DrUtilsError} if `value` is not finite or reaches 1e21, or `decimals` is not an integer from 0 to 100
 */
export function formatDOP(value: number, options: FormatDOPOptions = {}): string {
	const { symbol = 'RD$', decimals = 2 } = options

	if (!Number.isFinite(value)) {
		throw new DrUtilsError('FORMAT_DOP_FAILED', `Cannot format "${value}": not a finite number.`)
	}

	// Number#toFixed switches to exponential notation from 1e21
	if (Math.abs(value) >= 1e21) {
		throw new DrUtilsError('FORMAT_DOP_FAILED', `Cannot format "${value}": must be below 1e21.`)
	}

	if (!Number.isInteger(decimals) || decimals < 0 || decimals > 100) {
		throw new DrUtilsError('FORMAT_DOP_FAILED', 'decimals must be an integer from 0 to 100.')
	}

	const formatted = formatNumberDR(Math.abs(value), decimals)
	// Only show the sign when the rounded amount is non-zero (avoids "-RD$0.00")
	const sign = value < 0 && /[1-9]/.test(formatted) ? '-' : ''
	return symbol === 'none' ? `${sign}${formatted}` : `${sign}${symbol}${formatted}`
}
