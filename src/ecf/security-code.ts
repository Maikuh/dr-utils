import { DrUtilsError } from '@/errors/dr-utils-error'

const BASE64 = /^[A-Za-z\d+/]{6,}={0,2}$/

/**
 * Gets the security code printed under an e-CF's QR code: the first 6 characters of its signature.
 * @param signatureValue {string} the content of the signed XML's `SignatureValue` (Base64, line breaks allowed)
 * @returns {string} the 6-character code, case-sensitive
 * @throws {DrUtilsError} if `signatureValue` is not Base64
 */
export function getSecurityCode(signatureValue: string): string {
	const signature = signatureValue.replace(/\s/g, '')
	if (!BASE64.test(signature))
		throw new DrUtilsError('ECF_INVALID_SECURITY_CODE', 'signatureValue must be Base64.')

	return signature.slice(0, 6)
}
