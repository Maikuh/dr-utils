import { expectErrorCode } from '../../test/expect-error-code'
import {
	formatECFDate,
	formatECFDateTime,
	getENCFExpiration,
	isECFDate,
	isECFDateTime,
} from './date'

describe('e-CF dates', () => {
	it('formats in Dominican time regardless of the system time zone', () => {
		expect(formatECFDate(new Date('2026-12-24T03:59:59Z'))).toBe('23-12-2026')
		expect(formatECFDate(new Date('2026-12-24T04:00:00Z'))).toBe('24-12-2026')
		expect(formatECFDateTime(new Date('2027-01-01T03:05:09Z'))).toBe('31-12-2026 23:05:09')
	})

	it.each([new Date(NaN), new Date(8.64e15), new Date(-8.64e15)])('rejects %p', (date) => {
		expectErrorCode(() => formatECFDate(date), 'ECF_INVALID_DATE')
		expectErrorCode(() => formatECFDateTime(date), 'ECF_INVALID_DATE')
	})

	it.each([
		['29-02-2028', true],
		['29-02-2026', false],
		['31-04-2026', false],
		['00-01-2026', false],
		['01-13-2026', false],
		['2026-12-24', false],
	])('isECFDate(%p) is %p', (value, expected) => {
		expect(isECFDate(value)).toBe(expected)
	})

	it.each([
		['24-12-2026 23:59:59', true],
		['24-12-2026 24:00:00', false],
		['24-12-2026 12:60:00', false],
		['30-02-2026 12:00:00', false],
		['24-12-2026', false],
	])('isECFDateTime(%p) is %p', (value, expected) => {
		expect(isECFDateTime(value)).toBe(expected)
	})
})

describe('getENCFExpiration', () => {
	it('is December 31 of the following year', () => {
		expect(getENCFExpiration('01-01-2026')).toBe('31-12-2027')
		expect(getENCFExpiration('31-12-2026')).toBe('31-12-2027')
	})

	it('uses the Dominican year at the end of the year', () => {
		expect(getENCFExpiration(new Date('2027-01-01T03:59:59Z'))).toBe('31-12-2027')
		expect(getENCFExpiration(new Date('2027-01-01T04:00:00Z'))).toBe('31-12-2028')
	})

	it('rejects invalid dates', () => {
		expectErrorCode(() => getENCFExpiration('2026-01-01'), 'ECF_INVALID_DATE')
		expectErrorCode(() => getENCFExpiration(new Date(NaN)), 'ECF_INVALID_DATE')
	})
})
