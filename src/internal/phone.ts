// The three DR area codes. The exchange can't start with 0 or 1 (North American Numbering Plan).
const DR_PHONE_NUMBER = /^1?(8[024]9)([2-9]\d{2})(\d{4})$/
const ALLOWED_CHARACTERS = /^\s*\+?[\d\s().-]+$/

export interface PhoneNumberParts {
	areaCode: string
	prefix: string
	line: string
}

/**
 * Splits a DR phone number into its parts, ignoring common formatting characters.
 * @param input {string} the phone number, `+1` optional
 * @returns {PhoneNumberParts | undefined} the parts, or `undefined` if it's not a DR phone number
 */
export function matchPhoneNumber(input: string): PhoneNumberParts | undefined {
	if (!ALLOWED_CHARACTERS.test(input)) return undefined

	const match = DR_PHONE_NUMBER.exec(input.replace(/\D/g, ''))
	if (!match) return undefined

	const [, areaCode, prefix, line] = match as unknown as [string, string, string, string]
	return { areaCode, prefix, line }
}
