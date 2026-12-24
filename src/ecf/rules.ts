import { ECF_CONSUMER_SUMMARY_LIMIT } from '@/constants/ecf.constant'
import { NCFTypeCode } from '@/constants/ncf-types.constant'
import { DrUtilsError } from '@/errors/dr-utils-error'
import { roundTo } from '@/internal/round'
import { formatECFDate, isECFDate } from './date'

const DAY_MS = 24 * 60 * 60 * 1000
const CREDIT_NOTE_ITBIS_DAYS = 30

/** e-CF types except debit (33) and credit (34) notes, which follow the invoice they modify. */
export type ECFInvoiceTypeCode = Exclude<
	Extract<NCFTypeCode, `3${string}` | `4${string}`>,
	'33' | '34'
>

export interface BuyerRNCOptions {
	/** The buyer is a foreigner without an RNC or cedula, identified with `IdentificadorExtranjero`. */
	isForeignBuyer?: boolean
	/** The e-CF is an export (type 46) from a commercial free zone to a resident. */
	isFreeZoneSaleToResident?: boolean
}

/**
 * Checks if DGII requires `RNCComprador` in an e-CF.
 * For a debit or credit note, pass the type and total of the e-CF it modifies.
 * @param type {ECFInvoiceTypeCode} the e-CF type
 * @param total {number} the `MontoTotal` in DOP. Only consumer invoices (type 32) depend on it
 * @param options {BuyerRNCOptions} whether the buyer is a foreigner or a resident buying from a free zone
 * @returns {boolean} `true` if the buyer's RNC or cedula is required
 * @throws {DrUtilsError} if `type` is not one of the accepted types, or `total` is negative or not finite
 */
export function requiresBuyerRNC(
	type: ECFInvoiceTypeCode,
	total: number,
	options: BuyerRNCOptions = {},
): boolean {
	const { isForeignBuyer = false, isFreeZoneSaleToResident = false } = options
	if (!Number.isFinite(total) || total < 0)
		throw new DrUtilsError('ECF_INVALID_AMOUNT', 'total must be a finite, non-negative number.')

	switch (type) {
		case '31':
		case '41':
		case '45':
			return true
		case '32':
			return !isForeignBuyer && roundTo(total) >= ECF_CONSUMER_SUMMARY_LIMIT
		case '44':
			return !isForeignBuyer
		case '46':
			return isFreeZoneSaleToResident && !isForeignBuyer
		case '43':
		case '47':
			return false
		default:
			throw new DrUtilsError(
				'INVALID_NCF',
				'type must be an e-CF type. For notes, pass the type of the e-CF they modify.',
			)
	}
}

function toCalendarDay(value: Date | string, name: string): number {
	const date = typeof value === 'string' ? value : formatECFDate(value)
	if (!isECFDate(date))
		throw new DrUtilsError('ECF_INVALID_DATE', `${name} must be a valid Date or dd-MM-yyyy string.`)

	const [day, month, year] = date.split('-')
	return Date.parse(`${year}-${month}-${day}T00:00:00Z`) / DAY_MS
}

/**
 * Gets the `IndicadorNotaCredito` of a credit note (type 34): `1` if it's issued more than
 * 30 calendar days after the e-CF it modifies, so it can't deduct the ITBIS, or `0` otherwise.
 * @param modifiedIssueDate {Date | string} issue date of the modified e-CF, as a `Date` or `dd-MM-yyyy`
 * @param noteIssueDate {Date | string} issue date of the credit note, as a `Date` or `dd-MM-yyyy`
 * @returns {0 | 1} the indicator
 * @throws {DrUtilsError} if a date is invalid, or the note is dated before the e-CF it modifies
 */
export function getCreditNoteIndicator(
	modifiedIssueDate: Date | string,
	noteIssueDate: Date | string,
): 0 | 1 {
	const days =
		toCalendarDay(noteIssueDate, 'noteIssueDate') -
		toCalendarDay(modifiedIssueDate, 'modifiedIssueDate')
	if (days < 0)
		throw new DrUtilsError('ECF_INVALID_DATE', "noteIssueDate can't be before modifiedIssueDate.")

	return days > CREDIT_NOTE_ITBIS_DAYS ? 1 : 0
}
