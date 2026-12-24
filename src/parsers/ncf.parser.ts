import { NCFTypeCode, NCFTypes } from '@/constants/ncf-types.constant'
import { DrUtilsError } from '@/errors/dr-utils-error'
import { formatNCF } from '@/formatters/ncf.formatter'
import { normalizeNCF } from '@/internal/normalize'
import { ParsedNCF } from '@/types/parsed-ncf.type'
import { validateNCF } from '@/validators/ncf.validator'

/**
 * Parses a Dominican Republic NCF (fiscal invoice number) into its components.
 * @param ncf {string} the invoice's NCF (11-char physical or 13-char electronic, dashes and spaces optional)
 * @returns {ParsedNCF} series, type code, type name, sequence, kind, and formatted string
 * @throws {DrUtilsError} if `ncf` is not a valid NCF
 */
export function parseNCF(ncf: string): ParsedNCF {
	const normalized = normalizeNCF(ncf)
	if (!validateNCF(normalized)) throw new DrUtilsError('INVALID_NCF', 'Not a valid NCF.')
	const series = normalized.slice(0, 1)
	const typeCode = normalized.slice(1, 3) as NCFTypeCode
	const kind = normalized.length === 11 ? 'physical' : 'electronic'
	return {
		series,
		typeCode,
		typeName: NCFTypes[typeCode],
		sequence: normalized.slice(3),
		kind,
		formatted: formatNCF(normalized),
	}
}
