import { DrUtilsError } from '@/errors/dr-utils-error'
import { matchPhoneNumber } from '@/internal/phone'

/**
 * @param phoneNumber {string} the phone number
 * @param international {boolean} if the output should be the international format (E.164) or not (domestic)
 * @returns {string} the formatted phone number
 * @throws {DrUtilsError} if `phoneNumber` is not a valid DR phone number
 */
export function formatPhoneNumber(phoneNumber: string, international: boolean = false): string {
	const parts = matchPhoneNumber(phoneNumber)

	if (!parts)
		throw new DrUtilsError('FORMAT_PHONE_FAILED', 'Cannot format: not a valid DR phone number.')

	const { areaCode, prefix, line } = parts

	if (!international) {
		return `(${areaCode}) ${prefix}-${line}`
	}

	return `+1${areaCode}${prefix}${line}`
}
