import { DrUtilsError } from '@/errors/dr-utils-error'
import { expectErrorCode } from '../../test/expect-error-code'
import { formatDOP } from './currency.formatter'

describe('formatDOP', () => {
	it.each([
		[1234.5, {}, 'RD$1,234.50'],
		[0, {}, 'RD$0.00'],
		[1000000, {}, 'RD$1,000,000.00'],
		[1234.56, { symbol: '$' }, '$1,234.56'],
		[1234.56, { symbol: 'none' }, '1,234.56'],
		[1234.5, { decimals: 0 }, 'RD$1,235'],
		[1234.5, { decimals: 3 }, 'RD$1,234.500'],
		[0.5, {}, 'RD$0.50'],
		[1.005, {}, 'RD$1.01'],
		[2.675, {}, 'RD$2.68'],
		[-1234.5, {}, '-RD$1,234.50'],
		[-1234.5, { symbol: 'none' }, '-1,234.50'],
		[-0.001, {}, 'RD$0.00'],
		[-0, {}, 'RD$0.00'],
	] as const)('formatDOP(%s, %o) → "%s"', (value, options, expected) => {
		expect(formatDOP(value, options)).toBe(expected)
	})

	it('uses RD$ symbol by default', () => {
		expect(formatDOP(100)).toBe('RD$100.00')
	})

	it('formats large amounts with thousands separators', () => {
		expect(formatDOP(1234567.89)).toBe('RD$1,234,567.89')
	})

	it.each([
		[1e21, {}],
		[1, { decimals: -1 }],
		[1, { decimals: 101 }],
		[1, { decimals: 1.5 }],
	])('throws FORMAT_DOP_FAILED for formatDOP(%p, %p)', (value, options) => {
		expect(() => formatDOP(value, options)).toThrow(
			expect.objectContaining({ code: 'FORMAT_DOP_FAILED' }),
		)
	})

	it.each([NaN, Infinity, -Infinity])('throws FORMAT_DOP_FAILED for %p', (value) => {
		expect(() => formatDOP(value)).toThrow(DrUtilsError)
		expectErrorCode(() => formatDOP(value), 'FORMAT_DOP_FAILED')
	})
})
