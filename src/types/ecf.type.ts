/** DGII environment: `test` is pre-certification and `certification` is the certification process. */
export type ECFEnvironment = 'production' | 'certification' | 'test'

export interface ECFQrData {
	/** The issuer's RNC or cedula. */
	issuerRNC: string
	/** The buyer's RNC or cedula. Leave it out when the e-CF has none. Ignored for types 43 and 47. */
	buyerRNC?: string
	/** The electronic NCF, e.g. `E310000000001`. */
	encf: string
	/** `FechaEmision`: a `Date`, or a `dd-MM-yyyy` string. Not needed for consumer invoices under RD$250,000. */
	issueDate?: Date | string
	/** `MontoTotal` in DOP. */
	total: number
	/** `FechaHoraFirma`: a `Date`, or a `dd-MM-yyyy HH:mm:ss` string. Not needed for consumer invoices under RD$250,000. */
	signedAt?: Date | string
	/** The first 6 characters of the signature. See `getSecurityCode`. */
	securityCode: string
	/** Defaults to `'production'`. */
	environment?: ECFEnvironment
}

export interface ParsedECFQr {
	/** `true` if the URL is for a consumer invoice under RD$250,000, which has no dates or buyer. */
	isConsumerSummary: boolean
	environment: ECFEnvironment
	issuerRNC: string
	buyerRNC?: string
	encf: string
	/** `dd-MM-yyyy` */
	issueDate?: string
	total: number
	/** `dd-MM-yyyy HH:mm:ss` */
	signedAt?: string
	securityCode: string
}
