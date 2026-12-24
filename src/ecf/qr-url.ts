import { ECF_CONSUMER_SUMMARY_LIMIT } from '@/constants/ecf.constant'
import { DrUtilsError, DrUtilsErrorCode } from '@/errors/dr-utils-error'
import { normalizeNCF, stripSeparators } from '@/internal/normalize'
import { roundTo } from '@/internal/round'
import { ECFEnvironment, ECFQrData, ParsedECFQr } from '@/types/ecf.type'
import { validateNCF } from '@/validators/ncf.validator'
import { formatECFDate, formatECFDateTime, isECFDate, isECFDateTime } from './date'

const ENVIRONMENT_PATHS: Record<ECFEnvironment, string> = {
	production: 'ecf',
	certification: 'certecf',
	test: 'testecf',
}

const QR_URL =
	/^https:\/\/(?:(ecf)\.dgii\.gov\.do\/(\w+)\/ConsultaTimbre|fc\.dgii\.gov\.do\/(\w+)\/ConsultaTimbreFC)\?([^#]+)$/i
const SECURITY_CODE = /^[A-Za-z\d+/]{6}$/
const TOTAL = /^\d{1,16}(\.\d{1,2})?$/
const MAX_TOTAL = 1e16
// Minor expenses and payments abroad have no RNCComprador in DGII's schema
const TYPES_WITHOUT_BUYER_RNC = ['43', '47']

function normalizeENCF(encf: string): string | undefined {
	const normalized = normalizeNCF(encf)
	return normalized.length === 13 && validateNCF(normalized) ? normalized : undefined
}

// Only the structure is checked, as DGII does: some real cedulas fail the check digit
function normalizeTaxId(rnc: string): string | undefined {
	const digits = stripSeparators(rnc)
	return /^(\d{9}|\d{11})$/.test(digits) ? digits : undefined
}

function required<T>(value: T | undefined, code: DrUtilsErrorCode, message: string): T {
	if (value === undefined) throw new DrUtilsError(code, message)
	return value
}

function toDateParam(
	value: Date | string | undefined,
	format: (date: Date) => string,
	isValid: (value: string) => boolean,
	message: string,
): string {
	const formatted = value instanceof Date ? format(value) : value
	if (formatted === undefined || !isValid(formatted))
		throw new DrUtilsError('ECF_INVALID_DATE', message)
	return formatted
}

/**
 * Builds the DGII verification URL that goes in the QR code of a printed e-CF.
 * Consumer invoices (type 32) under RD$250,000 get DGII's shorter URL, without the buyer and dates.
 * `buyerRNC` is also ignored for types 43 and 47, which don't have one.
 * @param data {ECFQrData} the e-CF's data, as it appears in the signed XML
 * @returns {string} the URL to encode in the QR code
 * @throws {DrUtilsError} if a value is invalid, or a date is missing when the e-CF needs it
 */
export function buildECFQrUrl(data: ECFQrData): string {
	const { environment = 'production', securityCode } = data
	const encf = required(normalizeENCF(data.encf), 'INVALID_NCF', 'Not a valid e-NCF.')
	const issuerRNC = required(
		normalizeTaxId(data.issuerRNC),
		'INVALID_RNC',
		'Not a valid issuerRNC.',
	)
	const path = required(
		Object.hasOwn(ENVIRONMENT_PATHS, environment) ? ENVIRONMENT_PATHS[environment] : undefined,
		'ECF_INVALID_ENVIRONMENT',
		"environment must be 'production', 'certification' or 'test'.",
	)

	if (!Number.isFinite(data.total) || data.total < 0 || data.total >= MAX_TOTAL)
		throw new DrUtilsError(
			'ECF_INVALID_AMOUNT',
			'total must be a non-negative number of up to 16 integer digits.',
		)
	if (!SECURITY_CODE.test(securityCode))
		throw new DrUtilsError(
			'ECF_INVALID_SECURITY_CODE',
			'securityCode must be the first 6 characters of the signature.',
		)

	const total = roundTo(data.total)
	const type = encf.slice(1, 3)
	const isConsumerSummary = type === '32' && total < ECF_CONSUMER_SUMMARY_LIMIT
	const params: [name: string, value: string][] = [['RncEmisor', issuerRNC]]

	if (isConsumerSummary) {
		params.push(['ENCF', encf], ['MontoTotal', total.toFixed(2)])
	} else {
		if (data.buyerRNC && !TYPES_WITHOUT_BUYER_RNC.includes(type))
			params.push([
				'RncComprador',
				required(normalizeTaxId(data.buyerRNC), 'INVALID_RNC', 'Not a valid buyerRNC.'),
			])

		params.push(
			['ENCF', encf],
			[
				'FechaEmision',
				toDateParam(
					data.issueDate,
					formatECFDate,
					isECFDate,
					'issueDate must be a valid Date or dd-MM-yyyy string.',
				),
			],
			['MontoTotal', total.toFixed(2)],
			[
				'FechaFirma',
				toDateParam(
					data.signedAt,
					formatECFDateTime,
					isECFDateTime,
					'signedAt must be a valid Date or dd-MM-yyyy HH:mm:ss string.',
				),
			],
		)
	}
	params.push(['CodigoSeguridad', securityCode])

	const base = isConsumerSummary
		? `https://fc.dgii.gov.do/${path}/ConsultaTimbreFC`
		: `https://ecf.dgii.gov.do/${path}/ConsultaTimbre`
	const query = params.map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join('&')

	return `${base}?${query}`
}

function parseQuery(query: string): Map<string, string> {
	const params = new Map<string, string>()

	for (const pair of query.split('&')) {
		const separator = pair.indexOf('=')
		if (separator === -1) continue

		const name = pair.slice(0, separator).toLowerCase()
		const value = pair.slice(separator + 1)
		// `+` is a space in dates, but a literal character in an unescaped security code
		const spaced = name === 'fechafirma' ? value.replaceAll('+', ' ') : value

		try {
			params.set(name, decodeURIComponent(spaced))
		} catch {
			throw invalidQrUrl()
		}
	}

	return params
}

function invalidQrUrl(): DrUtilsError {
	return new DrUtilsError('ECF_INVALID_QR_URL', 'Not a valid e-CF QR URL.')
}

/**
 * Parses the URL of an e-CF's QR code. Only checks its format and that it points to DGII:
 * open the URL to confirm that DGII has the e-CF.
 * @param url {string} the scanned URL
 * @returns {ParsedECFQr} the e-CF's data, which `buildECFQrUrl` also accepts
 * @throws {DrUtilsError} if `url` is not a DGII e-CF URL or a value is missing or invalid
 */
export function parseECFQrUrl(url: string): ParsedECFQr {
	const match = QR_URL.exec(url.trim())
	if (!match) throw invalidQrUrl()

	const isConsumerSummary = match[1] === undefined
	const path = (match[2] ?? match[3])!.toLowerCase()
	const environment = (Object.keys(ENVIRONMENT_PATHS) as ECFEnvironment[]).find(
		(key) => ENVIRONMENT_PATHS[key] === path,
	)
	const params = parseQuery(match[4]!)
	const issuerRNC = normalizeTaxId(params.get('rncemisor') ?? '')
	const encf = normalizeENCF(params.get('encf') ?? '')
	const total = params.get('montototal') ?? ''
	const securityCode = params.get('codigoseguridad') ?? ''

	if (
		!environment ||
		!issuerRNC ||
		!encf ||
		!TOTAL.test(total) ||
		!SECURITY_CODE.test(securityCode)
	)
		throw invalidQrUrl()

	const common = {
		isConsumerSummary,
		environment,
		issuerRNC,
		encf,
		total: Number(total),
		securityCode,
	}
	if (isConsumerSummary) return common

	const rawBuyerRNC = params.get('rnccomprador')
	const buyerRNC = rawBuyerRNC ? normalizeTaxId(rawBuyerRNC) : undefined
	const issueDate = params.get('fechaemision') ?? ''
	const signedAt = params.get('fechafirma') ?? ''

	if ((rawBuyerRNC && !buyerRNC) || !isECFDate(issueDate) || !isECFDateTime(signedAt))
		throw invalidQrUrl()

	return { ...common, ...(buyerRNC && { buyerRNC }), issueDate, signedAt }
}
