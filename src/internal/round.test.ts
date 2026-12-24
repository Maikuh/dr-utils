import { roundTo } from './round'

describe('roundTo', () => {
	it.each([
		[2.75 * 1.18, 2, 3.25],
		[1.005, 2, 1.01],
		[2.675, 2, 2.68],
		[3.244, 2, 3.24],
		[1234.5, 0, 1235],
		[0, 2, 0],
		[99_999_999_999.99, 2, 99_999_999_999.99],
		[9_999_999_999_999.98, 2, 9_999_999_999_999.98],
		[1e20, 2, 1e20],
	])('rounds %p to %p decimals as %p', (value, decimals, expected) => {
		expect(roundTo(value, decimals)).toBe(expected)
	})
})
