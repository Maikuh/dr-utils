import { ISR_SCALE_2026, ISR_SCALES, TSS_MINIMUM_WAGE } from '@/constants/payroll.constant'
import { DrUtilsError } from '@/errors/dr-utils-error'
import { expectErrorCode } from '../../test/expect-error-code'
import { calculateISR, calculateNetSalary, calculateTSS, ISROptions, TSSOptions } from './payroll'

describe('calculateTSS', () => {
	it('applies employee and employer rates below the caps', () => {
		expect(calculateTSS(50_000)).toEqual({
			employee: { afp: 1435, sfs: 1520, total: 2955 },
			employer: { afp: 3550, sfs: 3545, srl: 550, total: 7645 },
		})
	})

	it('caps each contribution at its multiple of the minimum wage', () => {
		const { employee, employer } = calculateTSS(1_000_000)
		expect(employee.afp).toBe(13_330) // 464,460 × 2.87%
		expect(employee.sfs).toBe(7059.79) // 232,230 × 3.04%
		expect(employer.srl).toBe(1021.81) // 92,892 × 1.10%
	})

	it('accepts a custom minimum wage and SRL rate', () => {
		expect(calculateTSS(1_000_000, { minimumWage: 10_000 }).employee.afp).toBe(5740)
		expect(calculateTSS(50_000, { srlRate: 0.013 }).employer.srl).toBe(650)
	})

	it('rounds exact half-cents up', () => {
		expect(calculateTSS(1350).employee.afp).toBe(38.75) // 38.745
	})

	it('returns zeros for a zero salary', () => {
		expect(calculateTSS(0).employee.total).toBe(0)
	})

	it('throws PAYROLL_INVALID_AMOUNT for negative or non-finite salaries', () => {
		for (const bad of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
			try {
				calculateTSS(bad)
				throw new Error('expected throw')
			} catch (e) {
				expect(e).toBeInstanceOf(DrUtilsError)
				expect((e as DrUtilsError).code).toBe('PAYROLL_INVALID_AMOUNT')
			}
		}
	})

	it('throws PAYROLL_INVALID_OPTION for invalid options', () => {
		expect(() => calculateTSS(1000, { minimumWage: Number.NaN })).toThrow(DrUtilsError)
		expect(() => calculateTSS(1000, { srlRate: -0.01 })).toThrow(DrUtilsError)
	})

	// Pension caps published by TSS and SIPEN: 20 times the minimum contributory wage
	it.each([
		[2021, 1, 269_640],
		[2021, 7, 269_640],
		[2021, 8, 312_000],
		[2022, 1, 325_250],
		[2023, 3, 325_250],
		[2023, 4, 374_040],
		[2024, 1, 374_040],
		[2024, 2, 387_050],
		[2025, 3, 387_050],
		[2025, 4, 433_496],
		[2026, 1, 433_496],
		[2026, 2, 464_460],
		[2027, 1, 464_460],
	] as const)('caps pensions of %d-%d at %d', (year, month, cap) => {
		const { afp } = calculateTSS(1_000_000, { year, month }).employee
		expect(afp).toBe(calculateTSS(cap, { minimumWage: 1_000_000 }).employee.afp)
	})

	it('uses the caps at year end without a month, and the latest ones without a year', () => {
		expect(calculateTSS(1_000_000, { year: 2025 })).toEqual(
			calculateTSS(1_000_000, { year: 2025, month: 12 }),
		)
		expect(calculateTSS(1_000_000)).toEqual(
			calculateTSS(1_000_000, { minimumWage: TSS_MINIMUM_WAGE }),
		)
	})

	it('prefers a custom minimum wage over the year', () => {
		expect(calculateTSS(1_000_000, { year: 2021, minimumWage: 10_000 }).employee.afp).toBe(5740)
	})

	it.each([{ year: 2020 }, { year: 2028 }, { month: 0 }, { month: 13 }, { month: 1.5 }])(
		'rejects %p',
		(options) => {
			expectErrorCode(() => calculateTSS(1000, options as TSSOptions), 'PAYROLL_INVALID_OPTION')
		},
	)
})

describe('calculateISR', () => {
	const annual2026 = { period: 'annual', year: 2026 } as const
	const annual2027 = { period: 'annual', year: 2027 } as const

	it('is zero up to the exempt threshold', () => {
		expect(calculateISR(0)).toBe(0)
		expect(calculateISR(480_000, annual2027)).toBe(0)
		expect(calculateISR(416_220, annual2026)).toBe(0)
	})

	it('applies each bracket of the 2026 scale', () => {
		expect(calculateISR(500_000, annual2026)).toBe(12_567) // 15% of the excess over 416,220.01
		expect(calculateISR(700_000, annual2026)).toBe(46_350.2) // 31,216 + 20% over 624,329.01
		expect(calculateISR(1_000_000, annual2026)).toBe(112_995.25) // 79,776 + 25% over 867,123.01
	})

	it('applies each bracket of the 2027 scale', () => {
		expect(calculateISR(500_000, annual2027)).toBe(3000) // 15% of the excess over 480,000.01
		expect(calculateISR(700_000, annual2027)).toBe(33_750) // 30,750 + 20% over 685,000.01
		expect(calculateISR(1_000_000, annual2027)).toBe(98_250) // 75,750 + 25% over 910,000.01
		expect(calculateISR(5_000_000, annual2027)).toBe(1_102_250) // 1,048,250 + 27% over 4,800,000.01
	})

	// Expected values were read from DGII's withholding calculator on 2026-12-24
	describe.each([2021, 2022, 2023, 2024, 2025, 2026] as const)("DGII's calculator, %d", (year) => {
		it.each([
			[30_000, 0],
			[34_685, 0],
			[34_700.55, 2.33],
			[50_000, 2297.25],
			[52_027.42, 2601.33],
			[60_000, 4195.85],
			[90_000, 11_082.94],
		])('withholds the expected ISR from a monthly %d', (income, expected) => {
			expect(calculateISR(income, { year })).toBe(expected)
		})
	})

	it('defaults to a monthly income and the 2027 scale', () => {
		expect(calculateISR(50_000)).toBe(1500)
		expect(calculateISR(50_000)).toBe(calculateISR(50_000, { period: 'monthly', year: 2027 }))
	})

	it.each(Object.entries(ISR_SCALES))(
		'has fixed amounts matching the brackets below in %s',
		(_year, scale) => {
			for (let i = 1; i < scale.length; i++) {
				const below = scale[i - 1]!
				const owed = below.fixed + (scale[i]!.over - below.over) * below.rate
				// DGII publishes whole pesos, up to RD$1.20 off until 2026
				expect(Math.abs(scale[i]!.fixed - owed)).toBeLessThan(2)
			}
		},
	)

	it('prefers a custom scale over the year', () => {
		const scale = [{ over: 100, rate: 0.1, fixed: 5 }]
		expect(calculateISR(200, { period: 'annual', year: 2026, scale })).toBe(15)
	})

	it.each([
		['unsorted scale', { scale: [...ISR_SCALE_2026].toReversed() }],
		['NaN rate', { scale: [{ over: 0, rate: Number.NaN, fixed: 0 }] }],
		['negative fixed amount', { scale: [{ over: 0, rate: 0.1, fixed: -1 }] }],
		['unsupported year', { year: 2020 }],
		['unknown period', { period: 'weekly' }],
		['scale as second argument, like v3', ISR_SCALE_2026],
	])('rejects invalid options (%s)', (_reason, options) => {
		expectErrorCode(() => calculateISR(1_000_000, options as ISROptions), 'PAYROLL_INVALID_OPTION')
	})

	it('throws for negative income', () => {
		expect(() => calculateISR(-1)).toThrow(DrUtilsError)
	})
})

describe('calculateNetSalary', () => {
	it('deducts AFP, SFS and the monthly ISR withholding', () => {
		expect(calculateNetSalary(50_000, { year: 2026 })).toEqual({
			gross: 50_000,
			afp: 1435,
			sfs: 1520,
			isr: 1854,
			totalDeductions: 4809,
			net: 45_191,
		})
	})

	it('uses the 2027 ISR scale by default', () => {
		expect(calculateNetSalary(50_000)).toMatchObject({ isr: 1056.75, net: 45_988.25 })
	})

	it('applies the TSS caps and the ISR scale of the given year and month', () => {
		expect(calculateNetSalary(300_000, { year: 2025, month: 1 })).toEqual(
			calculateNetSalary(300_000, { minimumWage: 19_352.5, isrScale: ISR_SCALE_2026 }),
		)
		expect(calculateNetSalary(300_000, { year: 2022 }).net).toBe(226_251.71)
	})

	it('withholds no ISR for exempt salaries', () => {
		expect(calculateNetSalary(30_000).isr).toBe(0)
	})

	it('accepts a custom ISR scale', () => {
		expect(calculateNetSalary(50_000, { isrScale: [] }).isr).toBe(0)
	})
})
