import { NCFTypeCode, NCFTypes } from '@/constants/ncf-types.constant'
import { DrUtilsError } from '@/errors/dr-utils-error'

export interface BuildNCFOptions {
	/** The NCF type, e.g. `'01'` or `'31'`. */
	type: NCFTypeCode
	/** The sequence number authorized by DGII, without padding. */
	sequence: number
}

/**
 * Builds an NCF from its type and sequence number: series B for physical types, E for electronic ones.
 * @param options {BuildNCFOptions} the type and sequence
 * @returns {string} e.g. `"E310000000001"` or `"B0100000001"`
 * @throws {DrUtilsError} if `type` is unknown, or `sequence` is not a positive integer that fits
 */
export function buildNCF({ type, sequence }: BuildNCFOptions): string {
	if (!Object.hasOwn(NCFTypes, type)) throw new DrUtilsError('INVALID_NCF', 'Unknown NCF type.')

	const isElectronic = Number(type) >= 31
	const digits = isElectronic ? 10 : 8

	if (!Number.isInteger(sequence) || sequence < 1 || sequence >= 10 ** digits)
		throw new DrUtilsError(
			'NCF_INVALID_SEQUENCE',
			`sequence must be a positive integer of up to ${digits} digits.`,
		)

	return `${isElectronic ? 'E' : 'B'}${type}${String(sequence).padStart(digits, '0')}`
}
