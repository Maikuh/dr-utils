import { PLATE_CATEGORIES, PlateCategoryCode } from '@/constants/plate-categories.constant'

export interface PlateParts {
	category: PlateCategoryCode
	sequence: string
}

function hasValidLength(category: PlateCategoryCode, digits: number): boolean {
	// DGII reports over 3.8 million motorcycles, which no longer fit in 6 digits
	if (category === 'K') return digits >= 5 && digits <= 7
	if (category.length === 1) return digits >= 5 && digits <= 6
	return digits >= 4 && digits <= 6
}

/**
 * Splits a license plate into its category code and digit sequence.
 * @param input {string} the license plate (case-insensitive)
 * @returns {PlateParts | undefined} the parts, or `undefined` if it's not a DR license plate
 */
export function matchPlate(input: string): PlateParts | undefined {
	const match = /^([A-Z]{1,2})(\d+)$/.exec(input.trim().toUpperCase())
	if (!match) return undefined

	const [, code, sequence] = match as unknown as [string, string, string]
	if (!(code in PLATE_CATEGORIES)) return undefined

	const category = code as PlateCategoryCode
	return hasValidLength(category, sequence.length) ? { category, sequence } : undefined
}
