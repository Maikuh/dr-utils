---
sidebar_position: 6
---

# Helpers

## `getMunicipiosByProvincia`

Returns all municipalities belonging to a given Dominican province.

**Arguments**

| Parameter   | Type        | Description                          |
| ----------- | ----------- | ------------------------------------ |
| `provincia` | `Provincia` | Province name (typed string literal) |

**Returns** `readonly Municipio[]` — list of municipalities in that province.

**Example**

```ts
import { getMunicipiosByProvincia } from 'dr-utils'

getMunicipiosByProvincia('La Altagracia')
// ['Higüey', 'San Rafael del Yuma']
```

## `getProvinciaByMunicipio`

Returns the province a given Dominican municipality belongs to.

**Arguments**

| Parameter   | Type        | Description                              |
| ----------- | ----------- | ---------------------------------------- |
| `municipio` | `Municipio` | Municipality name (typed string literal) |

**Returns** `Provincia` — the province that contains the municipality.

**Example**

```ts
import { getProvinciaByMunicipio } from 'dr-utils'

getProvinciaByMunicipio('Sabana Grande de Boyá') // 'Monte Plata'
```

You can also import the `Provincias` constant for the full province list, and `MunicipiosPorProvincia` for the full municipalities map.

---

## `amountToWords`

Converts a number to its Spanish word representation, suitable for checks and invoices. Throws `DrUtilsError` if the value is out of range.

**Arguments**

| Parameter          | Type                             | Default   | Description                           |
| ------------------ | -------------------------------- | --------- | ------------------------------------- |
| `value`            | `number`                         | —         | Amount to convert (0–999,999,999.99)  |
| `options.currency` | `'pesos' \| 'dolares' \| 'none'` | `'pesos'` | Currency suffix appended to the words |

**Returns** `string` — Spanish word representation of the amount.

**Example**

```ts
import { amountToWords } from 'dr-utils'

amountToWords(1234.56)                      // 'mil doscientos treinta y cuatro pesos con 56 centavos'
amountToWords(1, { currency: 'dolares' })   // 'un dólar'
amountToWords(1234, { currency: 'none' })   // 'mil doscientos treinta y cuatro'
amountToWords(21, { currency: 'none' })     // 'veintiuno'
amountToWords(1_000_000)                    // 'un millón de pesos'
```

---

## `buildNCF`

Builds an NCF from its type and sequence number, using series B for physical types and E for electronic ones.

```ts
import { buildNCF } from 'dr-utils/helpers'

buildNCF({ type: '31', sequence: 1 }) // 'E310000000001'
buildNCF({ type: '01', sequence: 1 }) // 'B0100000001'
```

Throws `DrUtilsError` (`INVALID_NCF`, `NCF_INVALID_SEQUENCE`) if the type is unknown or the sequence doesn't fit.

---

## ITBIS calculations

ITBIS (Dominican VAT) calculations. The default rate is `ITBIS_RATE` (0.18 / 18%).

### `applyItbis`

Adds ITBIS to a net subtotal and returns the gross (ITBIS-inclusive) amount.

**Arguments**

| Parameter  | Type     | Default             | Description             |
| ---------- | -------- | ------------------- | ----------------------- |
| `subtotal` | `number` | —                   | Net amount before ITBIS |
| `rate`     | `number` | `ITBIS_RATE` (0.18) | ITBIS rate to apply     |

**Returns** `number` — gross amount rounded to 2 decimal places.

### `removeItbis`

Removes ITBIS from a gross total and returns the net amount.

**Arguments**

| Parameter | Type     | Default             | Description                  |
| --------- | -------- | ------------------- | ---------------------------- |
| `total`   | `number` | —                   | ITBIS-inclusive gross amount |
| `rate`    | `number` | `ITBIS_RATE` (0.18) | ITBIS rate to remove         |

**Returns** `number` — net amount rounded to 2 decimal places.

### `splitItbis`

Splits a gross total into net, tax, and total components.

**Arguments**

| Parameter | Type     | Default             | Description                  |
| --------- | -------- | ------------------- | ---------------------------- |
| `total`   | `number` | —                   | ITBIS-inclusive gross amount |
| `rate`    | `number` | `ITBIS_RATE` (0.18) | ITBIS rate to split by       |

**Returns** `{ net: number; tax: number; total: number }` — all three components rounded to 2 decimal places.

**Example**

```ts
import { applyItbis, removeItbis, splitItbis, ITBIS_RATE } from 'dr-utils'

applyItbis(100)       // 118   — adds 18% ITBIS to a net subtotal
removeItbis(118)      // 100   — extracts net from a gross total
splitItbis(118)       // { net: 100, tax: 18, total: 118 }
applyItbis(100, 0.16) // 116   — custom rate
```

All three throw `DrUtilsError` for a negative amount (`ITBIS_NEGATIVE`), a non-finite amount (`ITBIS_INVALID_AMOUNT`), or a negative/non-finite rate (`ITBIS_INVALID_RATE`).

---

## Province & municipality lookup

### `findProvincia` / `findMunicipio`

Find a province or municipality from user-typed text, ignoring case, accents and extra whitespace. `findProvincia` also accepts common alternative names: `Baoruco`, `Montecristi`, `El Seybo` and `Salcedo` (now Hermanas Mirabal). `findMunicipio` accepts common full names such as `Santo Domingo de Guzmán` or `San Juan de la Maguana`.

**Returns** the official `Provincia` / `Municipio` name, or `undefined` if nothing matches.

```ts
import { findMunicipio, findProvincia } from 'dr-utils'

findProvincia('dajabon')                 // 'Dajabón'
findProvincia('SAN PEDRO DE MACORIS')    // 'San Pedro de Macorís'
findProvincia('Salcedo')                 // 'Hermanas Mirabal'
findProvincia('Narnia')                  // undefined
findMunicipio('tabara arriba')           // 'Tábara Arriba'
```

For forms, `provinciaSchema()` and `municipioSchema()` wrap these as [schemas](./schemas.md).

### `getProvinciaISOCode` / `getProvinciaByISOCode`

Convert between provinces and their [ISO 3166-2:DO](https://en.wikipedia.org/wiki/ISO_3166-2:DO) codes (`DO-01` Distrito Nacional … `DO-32` Santo Domingo). The number matches the ONE province code. The full map is exported as `ProvinciaISOCodes`.

```ts
import { getProvinciaByISOCode, getProvinciaISOCode } from 'dr-utils'

getProvinciaISOCode('Dajabón')   // 'DO-05'
getProvinciaByISOCode('DO-05')   // 'Dajabón'
getProvinciaByISOCode('5')       // 'Dajabón' (prefix and leading zero optional)
getProvinciaByISOCode('DO-99')   // undefined
```

---

## Payroll (TSS & ISR)

Monthly payroll deductions for salaried employees. All amounts are DOP, rounded to cents.

:::caution Values change over time
The defaults are:

- **TSS:** rates under Ley 87-01, and caps based on the minimum contributory wage of RD$23,223.00 (`TSS_MINIMUM_WAGE`, effective February 1, 2026).
- **ISR:** the scale for fiscal year **2027** (Ley 30-26). Income up to RD$480,000.00 a year is exempt. Pass `year` for 2021 to 2026 (exempt up to RD$416,220.00).

When values change, pass them as options until the library is updated. These helpers are estimates and are not tax advice.
:::

### `calculateTSS`

Employee deductions and employer contributions, with each contribution capped at a multiple of the minimum contributory wage. Each cap is that multiple × RD$23,223.

| Contribution            | Employee | Employer                  | Cap (2026)             |
| ----------------------- | -------- | ------------------------- | ---------------------- |
| AFP (pensions)          | 2.87%    | 7.10%                     | 20 × wage = RD$464,460 |
| SFS (health)            | 3.04%    | 7.09%                     | 10 × wage = RD$232,230 |
| SRL (occupational risk) | —        | 1.10% default (`srlRate`) | 4 × wage = RD$92,892   |

| Parameter             | Type                      | Default | Description                                                        |
| --------------------- | ------------------------- | ------- | ------------------------------------------------------------------ |
| `monthlySalary`       | `number`                  | —       | Gross monthly salary                                               |
| `options.year`        | `PayrollYear` (2021–2027) | `2027`  | Year whose caps apply                                              |
| `options.month`       | `number` (1–12)           | `12`    | Month, for years when the caps changed                             |
| `options.minimumWage` | `number`                  | —       | Custom wage for the caps. Takes precedence over `year` and `month` |
| `options.srlRate`     | `number`                  | `0.011` | Employer SRL rate for the company's risk class                     |

```ts
import { calculateTSS } from 'dr-utils'

calculateTSS(50_000)
// {
//   employee: { afp: 1435, sfs: 1520, total: 2955 },
//   employer: { afp: 3550, sfs: 3545, srl: 550, total: 7645 },
// }
```

The caps change when TSS updates the minimum contributory wage, often mid-year. Without `month`, the caps in effect in December apply. 2027 uses the February 2026 wage until TSS updates it. The same contribution rates are applied to every year.

| Effective from | Wage (RD$) |
| -------------- | ---------- |
| January 2021   | 13,482.00  |
| August 2021    | 15,600.00  |
| January 2022   | 16,262.50  |
| April 2023     | 18,702.00  |
| February 2024  | 19,352.50  |
| April 2025     | 21,674.80  |
| February 2026  | 23,223.00  |

```ts
calculateTSS(300_000, { year: 2025, month: 1 }).employee.sfs  // 5883.16
calculateTSS(300_000, { year: 2025, month: 6 }).employee.sfs  // 6589.14
```

The table is exported as `TSS_MINIMUM_WAGES`. Source: [SIPEN's dataset](https://datos.gob.do/dataset/salario-minimo-cotizable) and the TSS resolutions.

### `calculateISR`

Income tax on a taxable income (income after TSS), monthly by default. A monthly income is multiplied by 12, taxed with the annual scale and divided by 12, like [DGII's withholding calculator](https://dgii.gov.do/app/WebApps/ConsultasWeb2/ConsultasWeb/calculadoras/retenciones.aspx).

| Parameter        | Type                      | Default     | Description                                               |
| ---------------- | ------------------------- | ----------- | --------------------------------------------------------- |
| `taxableIncome`  | `number`                  | —           | Income after TSS, for the given `period`                  |
| `options.period` | `'monthly' \| 'annual'`   | `'monthly'` | Period of both the income and the returned tax            |
| `options.year`   | `PayrollYear` (2021–2027) | `2027`      | Fiscal year of the scale                                  |
| `options.scale`  | `ISRBracket[]`            | —           | Custom annual scale. Takes precedence over `options.year` |

```ts
import { calculateISR } from 'dr-utils'

calculateISR(50_000)                                      // 1500
calculateISR(50_000, { year: 2026 })                      // 2297.25
calculateISR(500_000, { period: 'annual' })               // 3000
calculateISR(500_000, { period: 'annual', year: 2026 })   // 12567
```

With `period: 'annual'` the result is the tax for the whole year. DGII's calculator always shows the monthly withholding, even for an annual income. The scales are exported as `ISR_SCALES`, keyed by year.

### `calculateNetSalary`

Monthly net salary: gross minus AFP, SFS and the ISR withholding. The ISR withholding is the ISR on (gross − TSS) × 12, divided by 12. Accepts the `calculateTSS` options plus `isrScale`. `year` selects both the ISR scale and the TSS caps, and `month` the caps within that year.

```ts
import { calculateNetSalary } from 'dr-utils'

calculateNetSalary(50_000)
// { gross: 50000, afp: 1435, sfs: 1520, isr: 1056.75, totalDeductions: 4011.75, net: 45988.25 }

calculateNetSalary(50_000, { year: 2026 }).isr             // 1854
calculateNetSalary(300_000, { year: 2025, month: 1 }).net  // 225547.19
```
