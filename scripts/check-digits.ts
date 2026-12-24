// Written independently from src/validators on purpose, so fixtures can expose validator bugs.

export function cedulaCheckDigit(firstTenDigits: string): string {
	const doubled = Array.from(firstTenDigits).map((digit, i) =>
		String(Number(digit) * ((i % 2) + 1)),
	)
	const sum = Array.from(doubled.join('')).reduce((total, digit) => total + Number(digit), 0)
	return String((10 - (sum % 10)) % 10)
}

export function rncCheckDigit(firstEightDigits: string): string {
	const weights = '79865432'
	const sum = Array.from(firstEightDigits).reduce(
		(total, digit, i) => total + Number(digit) * Number(weights[i]),
		0,
	)
	const remainder = sum % 11
	if (remainder === 0) return '2'
	if (remainder === 1) return '1'
	return String(11 - remainder)
}
