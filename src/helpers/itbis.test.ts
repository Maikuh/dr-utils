import { ITBIS_RATE } from '@/constants/itbis.constant'
import { DrUtilsError } from '@/errors/dr-utils-error'
import { applyItbis, removeItbis, splitItbis } from './itbis'

describe('ITBIS_RATE', () => {
	it('is 0.18', () => {
		expect(ITBIS_RATE).toBe(0.18)
	})
})

describe('applyItbis', () => {
	it('adds 18% to a subtotal by default', () => {
		expect(applyItbis(100)).toBe(118)
	})

	it('applies a custom rate', () => {
		expect(applyItbis(100, 0.16)).toBe(116)
	})

	it('returns subtotal unchanged for zero rate (exempt goods)', () => {
		expect(applyItbis(100, 0)).toBe(100)
	})

	it('rounds to 2 decimal places', () => {
		expect(applyItbis(33.33)).toBe(39.33)
	})

	it('rounds exact half-cents up for every price up to 1,000', () => {
		for (let cents = 1; cents <= 100_000; cents++) {
			const expected = Math.floor((cents * 118 + 50) / 100) / 100
			expect(applyItbis(cents / 100)).toBe(expected)
		}
	})

	it('throws DrUtilsError for negative subtotal', () => {
		expect(() => applyItbis(-1)).toThrow(DrUtilsError)
		const err = (() => {
			try {
				applyItbis(-1)
			} catch (e) {
				return e
			}
		})()
		expect((err as DrUtilsError).code).toBe('ITBIS_NEGATIVE')
	})
})

describe('removeItbis', () => {
	it('removes 18% ITBIS from a gross total by default', () => {
		expect(removeItbis(118)).toBe(100)
	})

	it('applies a custom rate', () => {
		expect(removeItbis(116, 0.16)).toBe(100)
	})

	it('rounds to 2 decimal places', () => {
		expect(removeItbis(39.33)).toBe(33.33)
	})

	it('throws DrUtilsError for negative total', () => {
		expect(() => removeItbis(-1)).toThrow(DrUtilsError)
	})
})

describe('splitItbis', () => {
	it('splits 118 into net=100, tax=18, total=118', () => {
		expect(splitItbis(118)).toEqual({ net: 100, tax: 18, total: 118 })
	})

	it('applies a custom rate', () => {
		const { net, tax, total } = splitItbis(116, 0.16)
		expect(net).toBe(100)
		expect(tax).toBe(16)
		expect(total).toBe(116)
	})

	it('handles zero rate (no ITBIS)', () => {
		expect(splitItbis(100, 0)).toEqual({ net: 100, tax: 0, total: 100 })
	})

	it('throws DrUtilsError for negative total', () => {
		expect(() => splitItbis(-1)).toThrow(DrUtilsError)
	})
})

describe('ITBIS input validation', () => {
	const fns = [applyItbis, removeItbis, splitItbis] as const

	it.each([NaN, Infinity])('rejects non-finite amount %p with ITBIS_INVALID_AMOUNT', (amount) => {
		for (const fn of fns) {
			expect(() => fn(amount)).toThrow(DrUtilsError)
			try {
				fn(amount)
			} catch (e) {
				expect((e as DrUtilsError).code).toBe('ITBIS_INVALID_AMOUNT')
			}
		}
	})

	it.each([-0.18, -2, NaN, Infinity])('rejects invalid rate %p with ITBIS_INVALID_RATE', (rate) => {
		for (const fn of fns) {
			expect(() => fn(100, rate)).toThrow(DrUtilsError)
			try {
				fn(100, rate)
			} catch (e) {
				expect((e as DrUtilsError).code).toBe('ITBIS_INVALID_RATE')
			}
		}
	})
})
