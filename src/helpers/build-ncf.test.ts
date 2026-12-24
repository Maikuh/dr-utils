import { NCFTypeCode, NCFTypes } from '@/constants/ncf-types.constant'
import { validateNCF } from '@/validators/ncf.validator'
import { expectErrorCode } from '../../test/expect-error-code'
import { buildNCF } from './build-ncf'

describe('buildNCF', () => {
	it('pads the sequence for electronic and physical NCFs', () => {
		expect(buildNCF({ type: '31', sequence: 1 })).toBe('E310000000001')
		expect(buildNCF({ type: '01', sequence: 83920391 })).toBe('B0183920391')
	})

	it.each(Object.keys(NCFTypes) as NCFTypeCode[])('builds a valid NCF for type %s', (type) => {
		expect(validateNCF(buildNCF({ type, sequence: 42 }))).toBe(true)
	})

	it('accepts the last sequence and rejects the next one', () => {
		expect(buildNCF({ type: '32', sequence: 9_999_999_999 })).toBe('E329999999999')
		expectErrorCode(() => buildNCF({ type: '32', sequence: 1e10 }), 'NCF_INVALID_SEQUENCE')
		expectErrorCode(() => buildNCF({ type: '02', sequence: 1e8 }), 'NCF_INVALID_SEQUENCE')
	})

	it.each([0, -1, 1.5, NaN, Infinity])('rejects sequence %p', (sequence) => {
		expectErrorCode(() => buildNCF({ type: '31', sequence }), 'NCF_INVALID_SEQUENCE')
	})

	it.each(['35', 'toString'])('rejects type %s', (type) => {
		expectErrorCode(() => buildNCF({ type: type as NCFTypeCode, sequence: 1 }), 'INVALID_NCF')
	})
})
