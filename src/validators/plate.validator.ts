import { matchPlate } from '@/internal/plate'

/**
 * Validates a Dominican Republic vehicle license plate against the categories in `PLATE_CATEGORIES`.
 * @param plate {string} the license plate to validate (case-insensitive)
 * @returns {boolean} `true` if `plate` matches a known INTRANT/DGII category and digit sequence
 */
export function validatePlate(plate: string): boolean {
	return matchPlate(plate) !== undefined
}
