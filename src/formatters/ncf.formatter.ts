import { DrUtilsError } from '@/errors/dr-utils-error'
import { normalizeNCF } from '@/internal/normalize'
import { validateNCF } from '@/validators/ncf.validator'

/**
 * Formats a physical NCF (11 chars) or electronic NCF/e-CF (13 chars) as `{type}-{sequence}`.
 * @param ncf {string} the invoice's NCF
 * @returns {string} e.g. `"B01-83920391"` or `"E31-9320341237"`
 * @throws {DrUtilsError} if `ncf` fails NCF validation
 */
export function formatNCF(ncf: string): string {
	const normalized = normalizeNCF(ncf)
	if (!validateNCF(normalized))
		throw new DrUtilsError('FORMAT_NCF_FAILED', 'Cannot format: not a valid NCF.')
	return `${normalized.slice(0, 3)}-${normalized.slice(3)}`
}
