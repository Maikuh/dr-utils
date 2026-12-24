import { matchPhoneNumber } from '@/internal/phone'

/**
 * Validates a DR phone number (809/829/849). Accepts spaces, dots, dashes, parentheses and `+1`.
 * @param phoneNumber {string} the phone number
 * @returns {boolean} `true` if the number is valid, `false` otherwise
 */
export function validatePhoneNumber(phoneNumber: string): boolean {
	return matchPhoneNumber(phoneNumber) !== undefined
}
