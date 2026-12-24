import { MunicipioDGIICodes, ProvinciaDGIICodes } from './dgii-location-codes.constant'
import { ECFUnits } from './ecf.constant'
import { MunicipiosPorProvincia } from './municipios-por-provincia.constant'
import { ProvinciaISOCodes } from './provincia-iso-codes.constant'

describe('DGII location codes', () => {
	it('has a unique code for every municipality, under its own province', () => {
		const codes = Object.values(MunicipioDGIICodes)
		expect(new Set(codes).size).toBe(codes.length)
		expect(Object.keys(MunicipioDGIICodes).toSorted()).toEqual(
			Object.values(MunicipiosPorProvincia).flat().toSorted(),
		)

		for (const [provincia, municipios] of Object.entries(MunicipiosPorProvincia)) {
			const prefix = ProvinciaDGIICodes[provincia as keyof typeof ProvinciaDGIICodes].slice(0, 2)
			for (const municipio of municipios)
				expect(MunicipioDGIICodes[municipio]).toMatch(new RegExp(`^${prefix}\\d{4}$`))
		}
	})

	it('has a code for every province, matching its ISO number', () => {
		expect(Object.keys(ProvinciaDGIICodes)).toEqual(Object.keys(ProvinciaISOCodes))
		for (const [provincia, code] of Object.entries(ProvinciaDGIICodes))
			expect(`DO-${code.slice(0, 2)}`).toBe(
				ProvinciaISOCodes[provincia as keyof typeof ProvinciaISOCodes],
			)
	})

	it("keeps DGII's codes that don't follow the pattern", () => {
		expect(MunicipioDGIICodes.Neiba).toBe('030001')
		expect(MunicipioDGIICodes['San Víctor']).toBe('090103')
	})
})

describe('ECFUnits', () => {
	it('has codes 1 to 62 with unique abbreviations', () => {
		const abbreviations = Object.values(ECFUnits).map(({ abbreviation }) => abbreviation)
		expect(Object.keys(ECFUnits).map(Number)).toEqual(Array.from({ length: 62 }, (_, i) => i + 1))
		expect(new Set(abbreviations).size).toBe(62)
	})
})
