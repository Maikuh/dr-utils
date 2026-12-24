import {
	ISR_SCALES,
	ISRBracket,
	ISRYear,
	TSS_CAP_MULTIPLIERS,
	TSS_MINIMUM_WAGE,
	TSS_RATES,
} from '@/constants/payroll.constant'
import { DrUtilsError } from '@/errors/dr-utils-error'
import { roundTo } from '@/internal/round'

export interface TSSOptions {
	/** Salario mínimo cotizable used for the caps. Defaults to `TSS_MINIMUM_WAGE`. */
	minimumWage?: number
	/** Employer occupational-risk (SRL) rate for the company's risk class. Defaults to 0.011 (1.10%). */
	srlRate?: number
}

export interface TSSBreakdown {
	/** Withheld from the employee's salary. */
	employee: { afp: number; sfs: number; total: number }
	/** Paid by the employer on top of the salary. */
	employer: { afp: number; sfs: number; srl: number; total: number }
}

export interface NetSalaryOptions extends TSSOptions {
	/** Fiscal year of the ISR scale. Defaults to 2027. TSS always uses `minimumWage`. */
	year?: ISRYear
	/** Custom ISR scale. Takes precedence over `year`. */
	isrScale?: readonly ISRBracket[]
}

export interface ISROptions {
	/** Whether the income, and the returned tax, are monthly or annual. Defaults to `'monthly'`. */
	period?: 'monthly' | 'annual'
	/** Fiscal year of the scale to apply. Defaults to 2027. */
	year?: ISRYear
	/** Custom annual scale, sorted by `over`. Takes precedence over `year`. */
	scale?: readonly ISRBracket[]
}

export interface NetSalaryBreakdown {
	gross: number
	afp: number
	sfs: number
	/** Monthly ISR withholding. */
	isr: number
	totalDeductions: number
	net: number
}

function assertAmount(value: number, name: string): void {
	if (!Number.isFinite(value) || value < 0)
		throw new DrUtilsError(
			'PAYROLL_INVALID_AMOUNT',
			`${name} must be a finite, non-negative number.`,
		)
}

function assertOption(value: number, name: string): void {
	if (!Number.isFinite(value) || value < 0)
		throw new DrUtilsError(
			'PAYROLL_INVALID_OPTION',
			`${name} must be a finite, non-negative number.`,
		)
}

const DEFAULT_ISR_YEAR: ISRYear = 2027

function getScale(year: ISRYear): readonly ISRBracket[] {
	if (!Object.hasOwn(ISR_SCALES, year))
		throw new DrUtilsError(
			'PAYROLL_INVALID_OPTION',
			`year must be one of ${Object.keys(ISR_SCALES).join(', ')}.`,
		)

	return ISR_SCALES[year]
}

function assertScale(scale: readonly ISRBracket[]): void {
	let previousOver = -1

	for (const { over, rate, fixed } of scale) {
		assertOption(over, 'isrScale over')
		assertOption(rate, 'isrScale rate')
		assertOption(fixed, 'isrScale fixed')

		if (over <= previousOver)
			throw new DrUtilsError(
				'PAYROLL_INVALID_OPTION',
				'isrScale must be sorted by `over`, ascending.',
			)

		previousOver = over
	}
}

function calculateAnnualISR(annualIncome: number, scale: readonly ISRBracket[]): number {
	const bracket = scale.filter(({ over }) => annualIncome > over).at(-1)
	return bracket ? bracket.fixed + (annualIncome - bracket.over) * bracket.rate : 0
}

/**
 * Calculates the monthly TSS (social security) contributions for a salary, applying the
 * contribution caps (AFP 20×, SFS 10×, SRL 4× the minimum contributory wage).
 * @param monthlySalary {number} gross monthly salary in DOP
 * @param options {TSSOptions} override the minimum wage or the employer SRL rate
 * @returns {TSSBreakdown} employee deductions and employer contributions, rounded to cents
 * @throws {DrUtilsError} if `monthlySalary` or an option is negative or not finite
 */
export function calculateTSS(monthlySalary: number, options: TSSOptions = {}): TSSBreakdown {
	const { minimumWage = TSS_MINIMUM_WAGE, srlRate = TSS_RATES.employer.srl } = options
	assertAmount(monthlySalary, 'monthlySalary')
	assertOption(minimumWage, 'minimumWage')
	assertOption(srlRate, 'srlRate')

	const afpBase = Math.min(monthlySalary, minimumWage * TSS_CAP_MULTIPLIERS.afp)
	const sfsBase = Math.min(monthlySalary, minimumWage * TSS_CAP_MULTIPLIERS.sfs)
	const srlBase = Math.min(monthlySalary, minimumWage * TSS_CAP_MULTIPLIERS.srl)

	const employeeAfp = roundTo(afpBase * TSS_RATES.employee.afp)
	const employeeSfs = roundTo(sfsBase * TSS_RATES.employee.sfs)
	const employerAfp = roundTo(afpBase * TSS_RATES.employer.afp)
	const employerSfs = roundTo(sfsBase * TSS_RATES.employer.sfs)
	const employerSrl = roundTo(srlBase * srlRate)

	return {
		employee: {
			afp: employeeAfp,
			sfs: employeeSfs,
			total: roundTo(employeeAfp + employeeSfs),
		},
		employer: {
			afp: employerAfp,
			sfs: employerSfs,
			srl: employerSrl,
			total: roundTo(employerAfp + employerSfs + employerSrl),
		},
	}
}

/**
 * Calculates the income tax (ISR) on a taxable income, like DGII's withholding calculator:
 * monthly income is annualized, taxed with the annual scale and divided by 12.
 * @param taxableIncome {number} income after TSS deductions, in DOP. Monthly unless `period` says otherwise
 * @param options {ISROptions} the income period, and the fiscal year or a custom scale
 * @returns {number} ISR for the same period as the income, rounded to cents (0 if it is exempt)
 * @throws {DrUtilsError} if `taxableIncome` is negative or not finite, or an option is invalid
 */
export function calculateISR(taxableIncome: number, options: ISROptions = {}): number {
	assertAmount(taxableIncome, 'taxableIncome')

	// v3 took the scale here. Untyped callers would otherwise get the default scale silently.
	if (Array.isArray(options))
		throw new DrUtilsError('PAYROLL_INVALID_OPTION', 'Pass the scale as `{ scale }`.')

	const { period = 'monthly', year = DEFAULT_ISR_YEAR, scale = getScale(year) } = options
	if (period !== 'monthly' && period !== 'annual')
		throw new DrUtilsError('PAYROLL_INVALID_OPTION', "period must be 'monthly' or 'annual'.")

	assertScale(scale)

	const periodsPerYear = period === 'monthly' ? 12 : 1

	return roundTo(calculateAnnualISR(taxableIncome * periodsPerYear, scale) / periodsPerYear)
}

/**
 * Calculates an employee's monthly net salary: gross minus TSS (AFP, SFS) and the ISR withholding.
 * ISR is computed on the annualized salary after TSS, as DGII's withholding method does.
 * @param monthlySalary {number} gross monthly salary in DOP
 * @param options {NetSalaryOptions} override the minimum wage, ISR year or ISR scale
 * @returns {NetSalaryBreakdown} each deduction and the net salary, rounded to cents
 * @throws {DrUtilsError} if `monthlySalary` or an option is negative or not finite
 */
export function calculateNetSalary(
	monthlySalary: number,
	options: NetSalaryOptions = {},
): NetSalaryBreakdown {
	const { employee } = calculateTSS(monthlySalary, options)
	const isr = calculateISR(roundTo(monthlySalary - employee.total), {
		year: options.year,
		scale: options.isrScale,
	})
	const totalDeductions = roundTo(employee.total + isr)

	return {
		gross: monthlySalary,
		afp: employee.afp,
		sfs: employee.sfs,
		isr,
		totalDeductions,
		net: roundTo(monthlySalary - totalDeductions),
	}
}
