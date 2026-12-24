import { expectErrorCode } from '../../test/expect-error-code'
import { getSecurityCode } from './security-code'

describe('getSecurityCode', () => {
	it('returns the first 6 characters, keeping case and symbols', () => {
		expect(getSecurityCode('aB+/9zQwErTy==')).toBe('aB+/9z')
	})

	it('ignores line breaks from the XML', () => {
		expect(getSecurityCode('\n  aB+\r\n/9zQwErTy==\n')).toBe('aB+/9z')
	})

	it.each(['', 'abc', 'ab==', '<SignatureValue>abcdef', 'abc$efgh'])('rejects %p', (value) => {
		expectErrorCode(() => getSecurityCode(value), 'ECF_INVALID_SECURITY_CODE')
	})
})
