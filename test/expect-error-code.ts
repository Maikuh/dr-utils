import { DrUtilsError, DrUtilsErrorCode } from '@/errors/dr-utils-error'

/** Fails when `fn` doesn't throw, unlike an assertion inside `catch`. */
export function expectErrorCode(fn: () => unknown, code: DrUtilsErrorCode): void {
	let error: unknown
	try {
		fn()
	} catch (e) {
		error = e
	}
	expect(error).toBeInstanceOf(DrUtilsError)
	expect((error as DrUtilsError).code).toBe(code)
}
