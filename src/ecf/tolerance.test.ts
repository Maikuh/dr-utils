import { expectErrorCode } from '../../test/expect-error-code'
import { checkECFTolerance } from './tolerance'
import { calculateInvoiceTotals, InvoiceItem } from './totals'

// The example in section 12 of DGII's e-CF technical report, exempt so that its total has no ITBIS
const items: InvoiceItem[] = [
	{ quantity: 5.5, unitPrice: 100.33, billingIndicator: 4 },
	{ quantity: 10.25, unitPrice: 555.44, billingIndicator: 4 },
	{ quantity: 2, unitPrice: 333.25, billingIndicator: 4 },
]
const itemAmounts = [552.8, 5694, 667.5]

describe('checkECFTolerance', () => {
	it("accepts DGII's example", () => {
		const result = checkECFTolerance(items, { itemAmounts, total: 6914.3 })
		expect(result.isWithinTolerance).toBe(true)
		expect(result.items.map(({ expected }) => expected)).toEqual([551.82, 5693.26, 666.5])
		expect(result.items[2]).toMatchObject({ difference: 1, isWithinTolerance: true })
		expect(result.total).toEqual({
			declared: 6914.3,
			expected: 6911.58,
			difference: 2.72,
			tolerance: 3,
			isWithinTolerance: true,
		})
	})

	it('rejects an item that is over by a cent, in either direction', () => {
		for (const amount of [667.51, 665.49]) {
			const declared = { itemAmounts: [551.82, 5693.26, amount], total: 6911.58 }
			const result = checkECFTolerance(items, declared)
			expect(result.isWithinTolerance).toBe(false)
			expect(result.items.map((line) => line.isWithinTolerance)).toEqual([true, true, false])
			expect(result.total.isWithinTolerance).toBe(true)
		}
	})

	it('rejects a total over the global tolerance', () => {
		expect(checkECFTolerance(items, { itemAmounts, total: 6914.58 }).isWithinTolerance).toBe(true)
		expect(checkECFTolerance(items, { itemAmounts, total: 6914.59 }).isWithinTolerance).toBe(false)
	})

	it('accepts what calculateInvoiceTotals returns', () => {
		const taxed: InvoiceItem[] = [
			{ quantity: 3, unitPrice: 33.33, billingIndicator: 1, hasLegalTip: true },
		]
		const options = { pricesIncludeItbis: true }
		const result = checkECFTolerance(taxed, calculateInvoiceTotals(taxed, options), options)
		expect(result.total.difference).toBe(0)
		expect(result.isWithinTolerance).toBe(true)
	})

	it('rejects missing or invalid amounts', () => {
		expectErrorCode(
			() => checkECFTolerance(items, { itemAmounts: [1], total: 1 }),
			'ECF_INVALID_AMOUNT',
		)
		expectErrorCode(
			() => checkECFTolerance(items, { itemAmounts, total: NaN }),
			'ECF_INVALID_AMOUNT',
		)
	})
})
