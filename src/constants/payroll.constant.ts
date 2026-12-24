/**
 * Minimum contributory wage (salario mínimo cotizable) the TSS uses to compute contribution caps:
 * RD$23,223.00, effective 2026-02-01 (TSS Resolución 01-2025). Pass `minimumWage` to override when it changes.
 */
export const TSS_MINIMUM_WAGE = 23_223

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

/** Monthly salary caps for each contribution, as multiples of `TSS_MINIMUM_WAGE`. */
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

export type ISRYear = 2021 | 2022 | 2023 | 2024 | 2025 | 2026 | 2027

/** ISR scale of each supported fiscal year. */
export const ISR_SCALES: Readonly<Record<ISRYear, readonly ISRBracket[]>> = {
	2021: ISR_SCALE_2026,
	2022: ISR_SCALE_2026,
	2023: ISR_SCALE_2026,
	2024: ISR_SCALE_2026,
	2025: ISR_SCALE_2026,
	2026: ISR_SCALE_2026,
	2027: ISR_SCALE_2027,
}
