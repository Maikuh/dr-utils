import { normalizeNCF } from '@/internal/normalize'

const PHYSICAL_NCF = /^B(0[1-4]|1[1-7])\d{8}$/
// DGII issues series E today, and its e-CF specification reserves E–Z (except P)
const ELECTRONIC_NCF = /^[E-OQ-Z](3[1-4]|4[13-7])\d{10}$/

/**
 * Validates both physical (NCF) and electronic (e-CF) NCFs
 * @param ncf {string} the invoices' NCF (case-insensitive, dashes and spaces allowed)
 * @returns {boolean} `true` if the NCF is valid, `false` otherwise
 */
export function validateNCF(ncf: string): boolean {
	const normalized = normalizeNCF(ncf)

	return PHYSICAL_NCF.test(normalized) || ELECTRONIC_NCF.test(normalized)
}
