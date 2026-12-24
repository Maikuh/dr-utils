/**
 * Rounds a non-negative number half-up to `decimals` places.
 * @param value {number} the number to round
 * @param decimals {number} decimal places to keep. Defaults to 2 (cents).
 * @returns {number} the rounded number
 */
export function roundTo(value: number, decimals: number = 2): number {
	const factor = 10 ** decimals
	const scaled = value * factor

	if (scaled >= Number.MAX_SAFE_INTEGER) return value

	// Binary floats store exact halves as e.g. 324.49999999999994; 15 digits restores 324.5.
	// Above 1e13 those digits no longer cover the decimals, so rounding is done as is.
	const corrected = scaled < 1e13 ? Number(scaled.toPrecision(15)) : scaled

	return Math.round(corrected) / factor
}
