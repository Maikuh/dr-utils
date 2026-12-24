import { DrUtilsError } from '@/errors/dr-utils-error'
import { matchPlate } from '@/internal/plate'

/**
 * Normalizes a Dominican Republic license plate to uppercase.
 * @param plate {string} the license plate to format (case-insensitive)
 * @returns {string} the plate in canonical uppercase form, e.g. `"A123456"`
 * @throws {DrUtilsError} if `plate` is not a valid DR license plate
 */
export function formatPlate(plate: string): string {
	const parts = matchPlate(plate)
	if (!parts) {
		throw new DrUtilsError('FORMAT_PLATE_FAILED', 'Cannot format: not a valid DR license plate.')
	}
	return `${parts.category}${parts.sequence}`
}
