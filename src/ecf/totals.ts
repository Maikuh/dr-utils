import { ECFBillingIndicator, ECFBillingIndicators, LEGAL_TIP_RATE } from '@/constants/ecf.constant'
import { DrUtilsError } from '@/errors/dr-utils-error'
import { roundTo } from '@/internal/round'

export interface InvoiceItem {
	/** `CantidadItem` */
	quantity: number
	/** `PrecioUnitarioItem` in DOP */
	unitPrice: number
	/** `IndicadorFacturacion`. See `ECFBillingIndicators`. */
	billingIndicator: ECFBillingIndicator
	/** `DescuentoMonto`: discount on the whole line, in DOP. */
	discount?: number
	/** `RecargoMonto`: surcharge on the whole line, in DOP. */
	surcharge?: number
	/** Adds the 10% legal tip to this item. */
	hasLegalTip?: boolean
}

export interface InvoiceTotalsOptions {
	/** `IndicadorMontoGravado`: item prices already include ITBIS. Defaults to `false`. */
	pricesIncludeItbis?: boolean
}

export interface InvoiceTotals {
	/** `MontoItem` of each item, in order. */
	itemAmounts: number[]
	/** `MontoGravadoI1` (18%), `MontoGravadoI2` (16%), `MontoGravadoI3` (0%) and `MontoGravadoTotal`. */
	taxable: { rate18: number; rate16: number; rate0: number; total: number }
	/** `MontoExento` */
	exempt: number
	/** `TotalITBIS1` (18%), `TotalITBIS2` (16%) and `TotalITBIS`. */
	itbis: { rate18: number; rate16: number; total: number }
	/** The 10% legal tip, part of `MontoImpuestoAdicional`. */
	legalTip: number
	/** `MontoTotal` */
	total: number
	/** `MontoNoFacturable`, which isn't part of `total`. */
	nonBillable: number
}

function assertItemValue(value: number, name: string, index: number): void {
	if (!Number.isFinite(value) || value < 0)
		throw new DrUtilsError(
			'ECF_INVALID_AMOUNT',
			`items[${index}].${name} must be a finite, non-negative number.`,
		)
}

function calculateItemAmount(item: InvoiceItem, index: number): number {
	const { quantity, unitPrice, discount = 0, surcharge = 0 } = item
	assertItemValue(quantity, 'quantity', index)
	assertItemValue(unitPrice, 'unitPrice', index)
	assertItemValue(discount, 'discount', index)
	assertItemValue(surcharge, 'surcharge', index)

	const amount = quantity * unitPrice - discount + surcharge
	assertItemValue(amount, 'amount after its discount', index)

	return roundTo(amount)
}

/**
 * Calculates the totals of an e-CF from its items, with DGII's formulas: ITBIS is calculated on the
 * total of each rate, not per item. Doesn't cover global discounts, ISC or telecom and insurance taxes.
 * With `pricesIncludeItbis`, rounding can make `total` differ from the sum of the prices by a cent.
 * @param items {readonly InvoiceItem[]} the invoice's items
 * @param options {InvoiceTotalsOptions} whether prices include ITBIS
 * @returns {InvoiceTotals} each amount of the e-CF's totals, rounded to cents
 * @throws {DrUtilsError} if an item has a negative or non-finite value, or an unknown billing indicator
 */
export function calculateInvoiceTotals(
	items: readonly InvoiceItem[],
	options: InvoiceTotalsOptions = {},
): InvoiceTotals {
	const { pricesIncludeItbis = false } = options
	const sums: Record<ECFBillingIndicator, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 }
	const itemAmounts: number[] = []
	let tipBase = 0

	const withoutItbis = (amount: number, indicator: ECFBillingIndicator): number =>
		pricesIncludeItbis ? amount / (1 + (ECFBillingIndicators[indicator].itbisRate ?? 0)) : amount

	for (const [index, item] of items.entries()) {
		const { billingIndicator, hasLegalTip = false } = item
		if (!Object.hasOwn(ECFBillingIndicators, billingIndicator))
			throw new DrUtilsError(
				'ECF_INVALID_BILLING_INDICATOR',
				`items[${index}].billingIndicator must be an integer from 0 to 4.`,
			)

		const amount = calculateItemAmount(item, index)
		itemAmounts.push(amount)
		sums[billingIndicator] += amount
		if (hasLegalTip && billingIndicator !== 0) tipBase += withoutItbis(amount, billingIndicator)
	}

	const rate18 = roundTo(withoutItbis(sums[1], 1))
	const rate16 = roundTo(withoutItbis(sums[2], 2))
	const rate0 = roundTo(sums[3])
	const taxable = { rate18, rate16, rate0, total: roundTo(rate18 + rate16 + rate0) }

	const itbis18 = roundTo(rate18 * ECFBillingIndicators[1].itbisRate)
	const itbis16 = roundTo(rate16 * ECFBillingIndicators[2].itbisRate)
	const itbis = { rate18: itbis18, rate16: itbis16, total: roundTo(itbis18 + itbis16) }

	const exempt = roundTo(sums[4])
	const legalTip = roundTo(tipBase * LEGAL_TIP_RATE)

	return {
		itemAmounts,
		taxable,
		exempt,
		itbis,
		legalTip,
		total: roundTo(taxable.total + exempt + itbis.total + legalTip),
		nonBillable: roundTo(sums[0]),
	}
}
