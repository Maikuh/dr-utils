/** Consumer invoices (type 32) under this total, in DOP, are sent to DGII as a summary and use a shorter QR code. */
export const ECF_CONSUMER_SUMMARY_LIMIT = 250_000

/** Legal tip (`Propina Legal`, additional tax 001). It isn't part of the ITBIS base. */
export const LEGAL_TIP_RATE = 0.1

/** `TipoIngresos` codes. */
export const ECFIncomeTypes = {
	'01': 'Ingresos por operaciones (No financieros)',
	'02': 'Ingresos Financieros',
	'03': 'Ingresos Extraordinarios',
	'04': 'Ingresos por Arrendamientos',
	'05': 'Ingresos por Venta de Activo Depreciable',
	'06': 'Otros Ingresos',
} as const

/** `TipoPago` codes. */
export const ECFPaymentTypes = {
	1: 'Contado',
	2: 'Crédito',
	3: 'Gratuito',
} as const

/** `FormaPago` codes. */
export const ECFPaymentMethods = {
	1: 'Efectivo',
	2: 'Cheque/Transferencia/Depósito',
	3: 'Tarjeta de Débito/Crédito',
	4: 'Venta a Crédito',
	5: 'Bonos o Certificados de regalo',
	6: 'Permuta',
	7: 'Nota de crédito',
	8: 'Otras Formas de pago',
} as const

/** `IndicadorFacturacion` codes. `itbisRate` is `null` for items that ITBIS doesn't apply to. */
export const ECFBillingIndicators = {
	0: { name: 'No Facturable', itbisRate: null },
	1: { name: 'ITBIS 1 (18%)', itbisRate: 0.18 },
	2: { name: 'ITBIS 2 (16%)', itbisRate: 0.16 },
	3: { name: 'ITBIS 3 (0%)', itbisRate: 0 },
	4: { name: 'Exento', itbisRate: null },
} as const

/** `CodigoModificacion` codes, for e-CFs that reference another NCF. */
export const ECFModificationCodes = {
	1: 'Anula el NCF modificado',
	2: 'Corrige Texto del Comprobante Fiscal modificado',
	3: 'Corrige montos del NCF modificado',
	4: 'Reemplazo NCF emitido en contingencia',
	5: 'Referencia Factura Consumo Electrónica',
} as const

/** `TipoMoneda` codes. DGII uses `CHY` for the Chinese yuan, not the ISO code `CNY`. */
export const ECFCurrencies = {
	BRL: 'Real brasileño',
	CAD: 'Dólar canadiense',
	CHF: 'Franco suizo',
	CHY: 'Yuan chino',
	XDR: 'Derecho especial de giro',
	DKK: 'Corona danesa',
	EUR: 'Euro',
	GBP: 'Libra esterlina',
	JPY: 'Yen japonés',
	NOK: 'Corona noruega',
	SCP: 'Libra escocesa',
	SEK: 'Corona sueca',
	USD: 'Dólar estadounidense',
	VEF: 'Bolívar fuerte venezolano',
	HTG: 'Gourde haitiano',
	MXN: 'Peso mexicano',
	COP: 'Peso colombiano',
} as const

/** `UnidadMedida` codes. */
export const ECFUnits = {
	1: { abbreviation: 'BARR', name: 'Barril' },
	2: { abbreviation: 'BOL', name: 'Bolsa' },
	3: { abbreviation: 'BOT', name: 'Bote' },
	4: { abbreviation: 'BULTO', name: 'Bultos' },
	5: { abbreviation: 'BOTELLA', name: 'Botella' },
	6: { abbreviation: 'CAJ', name: 'Caja/Cajón' },
	7: { abbreviation: 'CAJETILLA', name: 'Cajetilla' },
	8: { abbreviation: 'CM', name: 'Centímetro' },
	9: { abbreviation: 'CIL', name: 'Cilindro' },
	10: { abbreviation: 'CONJ', name: 'Conjunto' },
	11: { abbreviation: 'CONT', name: 'Contenedor' },
	12: { abbreviation: 'DÍA', name: 'Día' },
	13: { abbreviation: 'DOC', name: 'Docena' },
	14: { abbreviation: 'FARD', name: 'Fardo' },
	15: { abbreviation: 'GL', name: 'Galones' },
	16: { abbreviation: 'GRAD', name: 'Grado' },
	17: { abbreviation: 'GR', name: 'Gramo' },
	18: { abbreviation: 'GRAN', name: 'Granel' },
	19: { abbreviation: 'HOR', name: 'Hora' },
	20: { abbreviation: 'HUAC', name: 'Huacal' },
	21: { abbreviation: 'KG', name: 'Kilogramo' },
	22: { abbreviation: 'kWh', name: 'Kilovatio Hora' },
	23: { abbreviation: 'LB', name: 'Libra' },
	24: { abbreviation: 'LITRO', name: 'Litro' },
	25: { abbreviation: 'LOT', name: 'Lote' },
	26: { abbreviation: 'M', name: 'Metro' },
	27: { abbreviation: 'M2', name: 'Metro Cuadrado' },
	28: { abbreviation: 'M3', name: 'Metro Cúbico' },
	29: { abbreviation: 'MMBTU', name: 'Millones de Unidades Térmicas' },
	30: { abbreviation: 'MIN', name: 'Minuto' },
	31: { abbreviation: 'PAQ', name: 'Paquete' },
	32: { abbreviation: 'PAR', name: 'Par' },
	33: { abbreviation: 'PIE', name: 'Pie' },
	34: { abbreviation: 'PZA', name: 'Pieza' },
	35: { abbreviation: 'ROL', name: 'Rollo' },
	36: { abbreviation: 'SOBR', name: 'Sobre' },
	37: { abbreviation: 'SEG', name: 'Segundo' },
	38: { abbreviation: 'TANQUE', name: 'Tanque' },
	39: { abbreviation: 'TONE', name: 'Tonelada' },
	40: { abbreviation: 'TUB', name: 'Tubo' },
	41: { abbreviation: 'YD', name: 'Yarda' },
	42: { abbreviation: 'YD2', name: 'Yarda cuadrada' },
	43: { abbreviation: 'UND', name: 'Unidad' },
	44: { abbreviation: 'EA', name: 'Elemento' },
	45: { abbreviation: 'MILLAR', name: 'Millar' },
	46: { abbreviation: 'SAC', name: 'Saco' },
	47: { abbreviation: 'LAT', name: 'Lata' },
	48: { abbreviation: 'DIS', name: 'Display' },
	49: { abbreviation: 'BID', name: 'Bidón' },
	50: { abbreviation: 'RAC', name: 'Ración' },
	51: { abbreviation: 'Q', name: 'Quintal' },
	52: { abbreviation: 'GRT', name: 'Gross Register Tonnage (Toneladas de registro bruto)' },
	53: { abbreviation: 'P2', name: 'Pie cuadrado' },
	54: { abbreviation: 'PAX', name: 'Pasajero' },
	55: { abbreviation: 'PULG', name: 'Pulgadas' },
	56: { abbreviation: 'STAY', name: 'Parqueo barcos en muelle' },
	57: { abbreviation: 'BDJ', name: 'Bandeja' },
	58: { abbreviation: 'HA', name: 'Hectárea' },
	59: { abbreviation: 'ML', name: 'Mililitro' },
	60: { abbreviation: 'MG', name: 'Miligramo' },
	61: { abbreviation: 'OZ', name: 'Onzas' },
	62: { abbreviation: 'OZT', name: 'Onzas Troy' },
} as const

export type ECFIncomeType = keyof typeof ECFIncomeTypes
export type ECFPaymentType = keyof typeof ECFPaymentTypes
export type ECFPaymentMethod = keyof typeof ECFPaymentMethods
export type ECFBillingIndicator = keyof typeof ECFBillingIndicators
export type ECFModificationCode = keyof typeof ECFModificationCodes
export type ECFCurrency = keyof typeof ECFCurrencies
export type ECFUnit = keyof typeof ECFUnits
