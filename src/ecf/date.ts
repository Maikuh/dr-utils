import { DrUtilsError } from '@/errors/dr-utils-error'

// DGII dates are GMT-4. The Dominican Republic has no daylight saving time.
const GMT_4_OFFSET_MS = 4 * 60 * 60 * 1000

const ECF_DATE = /^(\d{2})-(\d{2})-(\d{4})$/
const ECF_DATE_TIME = /^(\d{2}-\d{2}-\d{4}) ([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/

function toDominicanISOString(date: Date): string {
	const shifted = new Date(date.getTime() - GMT_4_OFFSET_MS)
	const year = shifted.getUTCFullYear()

	// `Date` accepts years that don't fit in the format's four digits
	if (Number.isNaN(year) || year < 1000 || year > 9999)
		throw new DrUtilsError('ECF_INVALID_DATE', 'Not a valid date.')

	return shifted.toISOString()
}

/**
 * Formats a date as DGII expects it in an e-CF: `dd-MM-yyyy`, in Dominican time (GMT-4).
 * `new Date('2026-12-24')` is midnight UTC, which is still December 23 in the Dominican Republic.
 * @param date {Date} the date to format
 * @returns {string} e.g. `"24-12-2026"`
 * @throws {DrUtilsError} if `date` is not a valid date
 */
export function formatECFDate(date: Date): string {
	const [year, month, day] = toDominicanISOString(date).slice(0, 10).split('-')
	return `${day}-${month}-${year}`
}

/**
 * Formats a date and time as DGII expects it in an e-CF: `dd-MM-yyyy HH:mm:ss`, in Dominican time (GMT-4).
 * @param date {Date} the date to format
 * @returns {string} e.g. `"24-12-2026 15:30:00"`
 * @throws {DrUtilsError} if `date` is not a valid date
 */
export function formatECFDateTime(date: Date): string {
	return `${formatECFDate(date)} ${toDominicanISOString(date).slice(11, 19)}`
}

export function isECFDate(value: string): boolean {
	const match = ECF_DATE.exec(value)
	if (!match) return false

	const [, day, month, year] = match
	const date = new Date(`${year}-${month}-${day}T00:00:00Z`)

	// Engines may roll February 30 over to March instead of rejecting it
	return !Number.isNaN(date.getTime()) && date.getUTCDate() === Number(day)
}

export function isECFDateTime(value: string): boolean {
	const match = ECF_DATE_TIME.exec(value)
	return match !== null && isECFDate(match[1]!)
}

/**
 * Gets the date an e-NCF sequence expires: December 31 of the year after DGII authorized it.
 * @param authorizedAt {Date | string} when DGII authorized the sequence, as a `Date` or `dd-MM-yyyy`
 * @returns {string} the `FechaVencimientoSecuencia`, e.g. `"31-12-2027"`
 * @throws {DrUtilsError} if `authorizedAt` is not a valid date
 */
export function getENCFExpiration(authorizedAt: Date | string): string {
	const date = typeof authorizedAt === 'string' ? authorizedAt : formatECFDate(authorizedAt)
	if (!isECFDate(date))
		throw new DrUtilsError('ECF_INVALID_DATE', 'authorizedAt must be a valid dd-MM-yyyy date.')

	return `31-12-${Number(date.slice(6)) + 1}`
}
