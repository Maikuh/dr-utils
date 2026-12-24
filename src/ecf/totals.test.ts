import { expectErrorCode } from '../../test/expect-error-code'
import { calculateInvoiceTotals, InvoiceItem } from './totals'

const item = (change: Partial<InvoiceItem> = {}): InvoiceItem => ({
	quantity: 1,
	unitPrice: 100,
	billingIndicator: 1,
	...change,
})

describe('calculateInvoiceTotals', () => {
	it('breaks totals down by rate', () => {
		const items = [
			item({ quantity: 2, unitPrice: 500 }),
			item({ billingIndicator: 2 }),
			item({ billingIndicator: 3, unitPrice: 50 }),
			item({ billingIndicator: 4, unitPrice: 25.5 }),
			item({ billingIndicator: 0, unitPrice: 10 }),
		]
		expect(calculateInvoiceTotals(items)).toEqual({
			itemAmounts: [1000, 100, 50, 25.5, 10],
			taxable: { rate18: 1000, rate16: 100, rate0: 50, total: 1150 },
			exempt: 25.5,
			itbis: { rate18: 180, rate16: 16, total: 196 },
			legalTip: 0,
			total: 1371.5,
			nonBillable: 10,
		})
	})

	it('applies item discounts and surcharges', () => {
		const { itemAmounts, total } = calculateInvoiceTotals([item({ discount: 20, surcharge: 5 })])
		expect(itemAmounts).toEqual([85])
		expect(total).toBe(100.3)
	})

	it('takes ITBIS out of prices that include it, but not out of exempt items', () => {
		const items = [
			item({ unitPrice: 118 }),
			item({ unitPrice: 116, billingIndicator: 2 }),
			item({ billingIndicator: 4 }),
		]
		expect(calculateInvoiceTotals(items, { pricesIncludeItbis: true })).toMatchObject({
			itemAmounts: [118, 116, 100],
			taxable: { rate18: 100, rate16: 100, total: 200 },
			exempt: 100,
			itbis: { rate18: 18, rate16: 16 },
			total: 334,
		})
	})

	it('calculates ITBIS on the total of the rate, not per item', () => {
		const items = Array.from({ length: 3 }, () => item({ unitPrice: 0.03 }))
		expect(calculateInvoiceTotals(items).itbis.rate18).toBe(0.02) // 0.0162; per item, 0.03
	})

	it('adds the legal tip only for marked items, before ITBIS', () => {
		const items = [item({ hasLegalTip: true }), item({ unitPrice: 50 })]
		expect(calculateInvoiceTotals(items)).toMatchObject({ legalTip: 10, total: 187 })

		const inclusive = [item({ unitPrice: 118, hasLegalTip: true })]
		expect(calculateInvoiceTotals(inclusive, { pricesIncludeItbis: true })).toMatchObject({
			legalTip: 10,
			total: 128,
		})
	})

	it('leaves non-billable items out of the tip', () => {
		const items = [item({ billingIndicator: 0, hasLegalTip: true })]
		expect(calculateInvoiceTotals(items)).toMatchObject({ legalTip: 0, total: 0, nonBillable: 100 })
	})

	it('rounds exact half-cents up and adds cents without drift', () => {
		expect(calculateInvoiceTotals([item({ unitPrice: 2.75 })]).total).toBe(3.25) // ITBIS 0.495
		const items = [0.1, 0.2].map((unitPrice) => item({ unitPrice, billingIndicator: 4 }))
		expect(calculateInvoiceTotals(items).total).toBe(0.3)
	})

	it('returns zeros without items', () => {
		expect(calculateInvoiceTotals([]).total).toBe(0)
	})

	it.each<Partial<InvoiceItem>>([
		{ quantity: -1 },
		{ unitPrice: NaN },
		{ discount: -5 },
		{ surcharge: Infinity },
		{ discount: 100.01 },
	])('rejects %p', (change) => {
		expectErrorCode(() => calculateInvoiceTotals([item(change)]), 'ECF_INVALID_AMOUNT')
	})

	it('rejects unknown billing indicators', () => {
		expectErrorCode(
			() => calculateInvoiceTotals([item({ billingIndicator: 5 as never })]),
			'ECF_INVALID_BILLING_INDICATOR',
		)
	})
})
