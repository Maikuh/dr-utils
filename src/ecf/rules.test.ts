import { expectErrorCode } from '../../test/expect-error-code'
import { ECFInvoiceTypeCode, getCreditNoteIndicator, requiresBuyerRNC } from './rules'

describe('requiresBuyerRNC', () => {
	it.each<[ECFInvoiceTypeCode, boolean]>([
		['31', true],
		['41', true],
		['43', false],
		['44', true],
		['45', true],
		['46', false],
		['47', false],
	])('type %s, whatever its total: %p', (type, expected) => {
		expect(requiresBuyerRNC(type, 0)).toBe(expected)
		expect(requiresBuyerRNC(type, 1_000_000)).toBe(expected)
	})

	it.each([
		[249_999.99, false],
		[249_999.995, true],
		[250_000, true],
	])('consumer invoice of RD$%p: %p', (total, expected) => {
		expect(requiresBuyerRNC('32', total)).toBe(expected)
	})

	it('exempts foreign buyers only where DGII accepts a foreign identifier', () => {
		const options = { isForeignBuyer: true }
		expect(requiresBuyerRNC('32', 300_000, options)).toBe(false)
		expect(requiresBuyerRNC('44', 100, options)).toBe(false)
		expect(requiresBuyerRNC('31', 100, options)).toBe(true)
		expect(requiresBuyerRNC('45', 100, options)).toBe(true)
	})

	it('requires it for free zone sales to residents', () => {
		expect(requiresBuyerRNC('46', 100, { isFreeZoneSaleToResident: true })).toBe(true)
	})

	it.each(['33', '34', '01', '99'])('rejects type %s', (type) => {
		expectErrorCode(() => requiresBuyerRNC(type as ECFInvoiceTypeCode, 100), 'INVALID_NCF')
	})

	it.each([-1, NaN, Infinity])('rejects total %p', (total) => {
		expectErrorCode(() => requiresBuyerRNC('32', total), 'ECF_INVALID_AMOUNT')
	})
})

describe('getCreditNoteIndicator', () => {
	it.each<[string, string, 0 | 1]>([
		['01-12-2026', '01-12-2026', 0],
		['01-12-2026', '31-12-2026', 0],
		['01-12-2026', '01-01-2027', 1],
		['15-02-2028', '16-03-2028', 0], // leap year
		['15-02-2027', '18-03-2027', 1],
	])('from %s to %s is %p', (invoice, note, expected) => {
		expect(getCreditNoteIndicator(invoice, note)).toBe(expected)
	})

	it('counts calendar days in Dominican time', () => {
		const invoice = new Date('2026-12-02T03:59:00Z') // December 1
		expect(getCreditNoteIndicator(invoice, new Date('2027-01-01T03:59:00Z'))).toBe(0)
		expect(getCreditNoteIndicator(invoice, new Date('2027-01-01T04:00:00Z'))).toBe(1)
	})

	it('rejects invalid dates and notes dated before the invoice', () => {
		expectErrorCode(() => getCreditNoteIndicator('2026-12-01', '31-12-2026'), 'ECF_INVALID_DATE')
		expectErrorCode(() => getCreditNoteIndicator('01-12-2026', '31-02-2027'), 'ECF_INVALID_DATE')
		expectErrorCode(() => getCreditNoteIndicator('02-12-2026', '01-12-2026'), 'ECF_INVALID_DATE')
	})
})
