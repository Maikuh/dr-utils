import { DrUtilsError } from '@/errors/dr-utils-error'
import { roundTo } from '@/internal/round'
import { calculateInvoiceTotals, InvoiceItem, InvoiceTotalsOptions } from './totals'

const ITEM_TOLERANCE = 1

export interface DeclaredAmounts {
	/** `MontoItem` of each item, in the same order as the items. */
	itemAmounts: readonly number[]
	/** `MontoTotal` */
	total: number
}

export interface ToleranceResult {
	declared: number
	expected: number
	/** Absolute difference between `declared` and `expected`. */
	difference: number
	/** The largest difference DGII accepts. */
	tolerance: number
	isWithinTolerance: boolean
}

export interface ECFToleranceCheck {
	/** `true` if every item and the total are within tolerance. */
	isWithinTolerance: boolean
	items: ToleranceResult[]
	total: ToleranceResult
}

function compare(declared: number, expected: number, tolerance: number): ToleranceResult {
	if (!Number.isFinite(declared) || declared < 0)
		throw new DrUtilsError(
			'ECF_INVALID_AMOUNT',
			'Declared amounts must be finite, non-negative numbers.',
		)

	const difference = roundTo(Math.abs(declared - expected))
	return {
		declared,
		expected,
		difference,
		tolerance,
		isWithinTolerance: difference <= tolerance,
	}
}

/**
 * Checks the amounts of an e-CF against DGII's tolerance: RD$1 per item, and RD$1 times the number
 * of items for the total. DGII accepts e-CFs over the tolerance only conditionally ("aceptado condicional").
 * Has the same limits as `calculateInvoiceTotals`.
 * @param items {readonly InvoiceItem[]} the invoice's items
 * @param declared {DeclaredAmounts} the amounts in the e-CF
 * @param options {InvoiceTotalsOptions} whether prices include ITBIS
 * @returns {ECFToleranceCheck} the result for each item and the total
 * @throws {DrUtilsError} if a value is invalid, or `itemAmounts` doesn't have one amount per item
 */
export function checkECFTolerance(
	items: readonly InvoiceItem[],
	declared: DeclaredAmounts,
	options: InvoiceTotalsOptions = {},
): ECFToleranceCheck {
	if (declared.itemAmounts.length !== items.length)
		throw new DrUtilsError('ECF_INVALID_AMOUNT', 'itemAmounts must have one amount per item.')

	const expected = calculateInvoiceTotals(items, options)
	const itemResults = expected.itemAmounts.map((amount, index) =>
		compare(declared.itemAmounts[index]!, amount, ITEM_TOLERANCE),
	)
	const total = compare(declared.total, expected.total, items.length * ITEM_TOLERANCE)

	return {
		isWithinTolerance:
			total.isWithinTolerance && itemResults.every((result) => result.isWithinTolerance),
		items: itemResults,
		total,
	}
}
