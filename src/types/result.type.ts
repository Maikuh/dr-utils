import type { DrUtilsErrorCode } from '@/errors/dr-utils-error'

export type Result<T> =
	| { ok: true; value: T }
	| { ok: false; error: string; code: DrUtilsErrorCode }
