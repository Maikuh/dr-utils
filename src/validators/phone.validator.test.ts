import { validatePhoneNumber } from './phone.validator'

describe('Phone Number Validator', () => {
	let phoneNumbers: string[]
	let invalidPhoneNumbers: string[]

	beforeAll(async () => {
		phoneNumbers = await Bun.file('assets/phone-numbers.json').json()
		invalidPhoneNumbers = await Bun.file('assets/invalid-phone-numbers.json').json()
	})

	it('All phone numbers should be valid', () => {
		const allValid = phoneNumbers.every((phoneNumber) => {
			const isValid = validatePhoneNumber(phoneNumber)

			if (!isValid) console.log('Failed Phone Number:', phoneNumber)

			return isValid
		})

		expect(allValid).toBeTruthy()
	})

	it('All invalid phone numbers should fail validation', () => {
		const noneValid = invalidPhoneNumbers.every((n) => !validatePhoneNumber(n))
		expect(noneValid).toBe(true)
	})

	it.each(['809-555-1234', '809.555.1234', '809 555 1234', ' +1 (809) 555-1234 ', '18095551234'])(
		'accepts common formatting %p',
		(phoneNumber) => {
			expect(validatePhoneNumber(phoneNumber)).toBe(true)
		},
	)

	it.each([
		['call 809-555-1234 now', 'surrounding text'],
		['809abc5551234', 'letters between digits'],
		['809-055-1234', 'exchange starting with 0'],
		['809-155-1234', 'exchange starting with 1'],
		['', 'empty string'],
	])('rejects %p (%s)', (phoneNumber) => {
		expect(validatePhoneNumber(phoneNumber)).toBe(false)
	})
})
