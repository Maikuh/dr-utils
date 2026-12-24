/**
 * Minimum contributory wage (salario mínimo cotizable) the TSS uses to compute contribution caps:
 * RD$23,223.00, effective 2026-02-01 until its next change (TSS Resolución 01-2025).
 */
export const TSS_MINIMUM_WAGE = 23_223

export interface TSSMinimumWagePeriod {
	readonly year: number
	/** First month the wage applies to, from 1 (January) to 12. */
	readonly month: number
	readonly wage: number
}

/**
 * Minimum contributory wages since January 2021, oldest first. Each applies until the next one.
 * Source: SIPEN's "Salario mínimo cotizable" dataset (datos.gob.do) and the TSS resolutions.
 */
export const TSS_MINIMUM_WAGES: readonly TSSMinimumWagePeriod[] = [
	{ year: 2021, month: 1, wage: 13_482 },
	{ year: 2021, month: 8, wage: 15_600 },
	{ year: 2022, month: 1, wage: 16_262.5 },
	{ year: 2023, month: 4, wage: 18_702 },
	{ year: 2024, month: 2, wage: 19_352.5 },
	{ year: 2025, month: 4, wage: 21_674.8 },
	{ year: 2026, month: 2, wage: TSS_MINIMUM_WAGE },
]

export interface TSSRates {
	readonly employee: { readonly afp: number; readonly sfs: number }
	readonly employer: { readonly afp: number; readonly sfs: number; readonly srl: number }
}

/**
 * TSS contribution rates under Ley 87-01. AFP = pensions (SVDS), SFS = health, SRL = occupational risk.
 * The employer SRL rate depends on the company's risk class (1.10%–1.30%); 1.10% is the default.
 */
export const TSS_RATES: TSSRates = {
	employee: { afp: 0.0287, sfs: 0.0304 },
	employer: { afp: 0.071, sfs: 0.0709, srl: 0.011 },
}

/** Monthly salary caps for each contribution, as multiples of the minimum contributory wage. */
export const TSS_CAP_MULTIPLIERS: {
	readonly afp: number
	readonly sfs: number
	readonly srl: number
} = {
	afp: 20,
	sfs: 10,
	srl: 4,
}

export interface ISRBracket {
	/** Annual taxable income above which this bracket applies. */
	readonly over: number
	/** Marginal rate applied to the income above `over`. */
	readonly rate: number
	/** Fixed amount owed for the brackets below this one. */
	readonly fixed: number
}

/**
 * DGII annual income tax (ISR) scale for salaried individuals, unchanged from fiscal year 2021 to 2026.
 * Income up to RD$416,220.00 is exempt.
 */
export const ISR_SCALE_2026: readonly ISRBracket[] = [
	{ over: 416_220.01, rate: 0.15, fixed: 0 },
	{ over: 624_329.01, rate: 0.2, fixed: 31_216 },
	{ over: 867_123.01, rate: 0.25, fixed: 79_776 },
]

/**
 * Annual income tax (ISR) scale for individuals from fiscal year 2027 (Ley 30-26, art. 10).
 * Income up to RD$480,000.00 is exempt. The law adjusts it yearly for inflation.
 */
export const ISR_SCALE_2027: readonly ISRBracket[] = [
	{ over: 480_000.01, rate: 0.15, fixed: 0 },
	{ over: 685_000.01, rate: 0.2, fixed: 30_750 },
	{ over: 910_000.01, rate: 0.25, fixed: 75_750 },
	{ over: 4_800_000.01, rate: 0.27, fixed: 1_048_250 },
]

/** Years the payroll helpers have official values for. */
export type PayrollYear = 2021 | 2022 | 2023 | 2024 | 2025 | 2026 | 2027

/** ISR scale of each supported fiscal year. */
export const ISR_SCALES: Readonly<Record<PayrollYear, readonly ISRBracket[]>> = {
	2021: ISR_SCALE_2026,
	2022: ISR_SCALE_2026,
	2023: ISR_SCALE_2026,
	2024: ISR_SCALE_2026,
	2025: ISR_SCALE_2026,
	2026: ISR_SCALE_2026,
	2027: ISR_SCALE_2027,
}
