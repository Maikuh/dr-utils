import { PLATE_CATEGORIES } from '@/constants/plate-categories.constant'
import { DrUtilsError } from '@/errors/dr-utils-error'
import { matchPlate } from '@/internal/plate'
import { ParsedPlate } from '@/types/parsed-plate.type'

/**
 * Parses a Dominican Republic license plate into its category and sequence components.
 * @param plate {string} the license plate (case-insensitive)
 * @returns {ParsedPlate} category code, category name, digit sequence, and formatted plate
 * @throws {DrUtilsError} if `plate` is not a valid DR license plate
 */
export function parsePlate(plate: string): ParsedPlate {
	const parts = matchPlate(plate)
	if (!parts) throw new DrUtilsError('INVALID_PLATE', 'Not a valid DR license plate.')

	const { category, sequence } = parts

	return {
		category,
		categoryName: PLATE_CATEGORIES[category],
		sequence,
		formatted: `${category}${sequence}`,
	}
}
