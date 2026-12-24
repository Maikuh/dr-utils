import type { DrUtilsErrorCode } from '@/errors/dr-utils-error'
import type { ECFQrData } from '@/types/ecf.type'
import { expectErrorCode } from '../../test/expect-error-code'
import { buildECFQrUrl, parseECFQrUrl } from './qr-url'

const invoice: ECFQrData = {
	issuerRNC: '130-72075-4',
	buyerRNC: '40220579912',
	encf: 'E310000000001',
	issueDate: '24-12-2026',
	total: 1180,
	signedAt: new Date('2026-12-24T19:30:00Z'),
	securityCode: 'aB+/9z',
}
const consumer: ECFQrData = {
	issuerRNC: '130720754',
	encf: 'E320000000001',
	total: 249_999.99,
	securityCode: 'abc123',
}

const INVOICE_URL =
	'https://ecf.dgii.gov.do/ecf/ConsultaTimbre?RncEmisor=130720754&RncComprador=40220579912' +
	'&ENCF=E310000000001&FechaEmision=24-12-2026&MontoTotal=1180.00' +
	'&FechaFirma=24-12-2026%2015%3A30%3A00&CodigoSeguridad=aB%2B%2F9z'
const CONSUMER_URL =
	'https://fc.dgii.gov.do/ecf/ConsultaTimbreFC?RncEmisor=130720754&ENCF=E320000000001' +
	'&MontoTotal=249999.99&CodigoSeguridad=abc123'

describe('buildECFQrUrl', () => {
	it('builds the URL with all parameters in DGII order', () => {
		expect(buildECFQrUrl(invoice)).toBe(INVOICE_URL)
	})

	it('builds the short URL for consumer invoices under RD$250,000', () => {
		expect(buildECFQrUrl(consumer)).toBe(CONSUMER_URL)
	})

	it('uses the full URL from RD$250,000, after rounding', () => {
		const dates = { issueDate: '24-12-2026', signedAt: '24-12-2026 15:30:00' }
		for (const total of [250_000, 249_999.995])
			expect(buildECFQrUrl({ ...consumer, ...dates, total })).toStartWith(
				'https://ecf.dgii.gov.do/ecf/ConsultaTimbre?',
			)
	})

	it('leaves out the buyer when there is none', () => {
		expect(buildECFQrUrl({ ...invoice, buyerRNC: undefined })).not.toContain('RncComprador')
	})

	it.each(['E430000000001', 'E470000000001'])('ignores the buyer for %s', (encf) => {
		expect(buildECFQrUrl({ ...invoice, encf })).toBe(
			buildECFQrUrl({ ...invoice, encf, buyerRNC: undefined }),
		)
	})

	it('supports the test and certification environments', () => {
		expect(buildECFQrUrl({ ...invoice, environment: 'test' })).toContain('.do/testecf/')
		expect(buildECFQrUrl({ ...consumer, environment: 'certification' })).toContain('.do/certecf/')
	})

	it.each<[Partial<ECFQrData>, DrUtilsErrorCode]>([
		[{ encf: 'B0100000001' }, 'INVALID_NCF'],
		[{ issuerRNC: '123' }, 'INVALID_RNC'],
		[{ buyerRNC: 'abc' }, 'INVALID_RNC'],
		[{ total: -1 }, 'ECF_INVALID_AMOUNT'],
		[{ total: NaN }, 'ECF_INVALID_AMOUNT'],
		[{ total: 1e16 }, 'ECF_INVALID_AMOUNT'],
		[{ issueDate: undefined }, 'ECF_INVALID_DATE'],
		[{ issueDate: '2026-12-24' }, 'ECF_INVALID_DATE'],
		[{ signedAt: undefined }, 'ECF_INVALID_DATE'],
		[{ signedAt: new Date(NaN) }, 'ECF_INVALID_DATE'],
		[{ securityCode: 'abc' }, 'ECF_INVALID_SECURITY_CODE'],
		[{ environment: 'prod' as never }, 'ECF_INVALID_ENVIRONMENT'],
	])('rejects %p', (change, code) => {
		expectErrorCode(() => buildECFQrUrl({ ...invoice, ...change }), code)
	})
})

describe('parseECFQrUrl', () => {
	it('parses a full URL', () => {
		expect(parseECFQrUrl(INVOICE_URL)).toEqual({
			isConsumerSummary: false,
			environment: 'production',
			issuerRNC: '130720754',
			buyerRNC: '40220579912',
			encf: 'E310000000001',
			issueDate: '24-12-2026',
			total: 1180,
			signedAt: '24-12-2026 15:30:00',
			securityCode: 'aB+/9z',
		})
	})

	it('parses a consumer invoice URL', () => {
		expect(parseECFQrUrl(CONSUMER_URL)).toEqual({
			isConsumerSummary: true,
			environment: 'production',
			issuerRNC: '130720754',
			encf: 'E320000000001',
			total: 249_999.99,
			securityCode: 'abc123',
		})
	})

	it.each([INVOICE_URL, CONSUMER_URL])('round-trips %s', (url) => {
		expect(buildECFQrUrl(parseECFQrUrl(url))).toBe(url)
	})

	it('accepts lowercase parameters, unescaped values and an empty buyer', () => {
		const parsed = parseECFQrUrl(
			'https://ecf.dgii.gov.do/TesteCF/consultatimbre?rncemisor=130720754&rnccomprador=' +
				'&encf=e430000000001&fechaemision=24-12-2026&montototal=50' +
				'&fechafirma=24-12-2026+15:30:00&codigoseguridad=aB+/9z',
		)
		expect(parsed).toMatchObject({
			environment: 'test',
			encf: 'E430000000001',
			signedAt: '24-12-2026 15:30:00',
			securityCode: 'aB+/9z',
		})
		expect(parsed).not.toHaveProperty('buyerRNC')
	})

	it.each([
		'',
		'not a url',
		INVOICE_URL.replace('https', 'http'),
		INVOICE_URL.replace('dgii.gov.do', 'dgii.gov.do.evil.com'),
		INVOICE_URL.replace('ecf.dgii', 'ecf-dgii'),
		INVOICE_URL.replace('https://', 'https://ecf.dgii.gov.do@evil.com/'),
		INVOICE_URL.replace('/ecf/', '/other/'),
		INVOICE_URL.replace('ConsultaTimbre', 'ConsultaTimbreFC'),
		INVOICE_URL.replace('E310000000001', 'B0100000001'),
		INVOICE_URL.replace('40220579912', '123'),
		INVOICE_URL.replace('1180.00', '1180.001'),
		INVOICE_URL.replace('FechaEmision=24-12', 'FechaEmision=31-02'),
		INVOICE_URL.replace('aB%2B%2F9z', '%E0%A4%A'),
		CONSUMER_URL.replace('&CodigoSeguridad=abc123', ''),
	])('rejects %p', (url) => {
		expectErrorCode(() => parseECFQrUrl(url), 'ECF_INVALID_QR_URL')
	})
})
