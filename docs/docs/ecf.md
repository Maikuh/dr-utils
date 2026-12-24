---
sidebar_position: 6.5
---

# Electronic invoicing (e-CF)

Helpers for the data around an e-CF: its QR code, security code and dates. dr-utils doesn't sign XML or send it to DGII.

## `buildECFQrUrl`

Builds the DGII URL that goes in the QR code of a printed e-CF.

```ts
import { buildECFQrUrl, getSecurityCode } from 'dr-utils/ecf'

buildECFQrUrl({
	issuerRNC: '130720754',
	buyerRNC: '40220579912',
	encf: 'E310000000001',
	issueDate: '24-12-2026',
	total: 1180,
	signedAt: '24-12-2026 15:30:00',
	securityCode: getSecurityCode(signatureValue),
})
// 'https://ecf.dgii.gov.do/ecf/ConsultaTimbre?RncEmisor=130720754&RncComprador=…'
```

Consumer invoices (type 32) under RD$250,000 use a different, shorter URL. It's chosen automatically, and `buyerRNC`, `issueDate` and `signedAt` aren't needed for them.

| Option         | Type                                        | Description                                                                  |
| -------------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| `issuerRNC`    | `string`                                    | RNC or cédula. Only the number of digits is checked                          |
| `buyerRNC`     | `string`                                    | Optional. Leave it out if the e-CF has no buyer. Ignored for types 43 and 47 |
| `encf`         | `string`                                    | The e-NCF                                                                    |
| `issueDate`    | `Date \| string`                            | `dd-MM-yyyy` if it's a string                                                |
| `total`        | `number`                                    | `MontoTotal` in DOP                                                          |
| `signedAt`     | `Date \| string`                            | `dd-MM-yyyy HH:mm:ss` if it's a string                                       |
| `securityCode` | `string`                                    | See [`getSecurityCode`](#getsecuritycode)                                    |
| `environment`  | `'production' \| 'certification' \| 'test'` | Defaults to `'production'`                                                   |

## `parseECFQrUrl`

Parses a scanned QR URL. The result has the same fields, plus `isConsumerSummary`, with dates as strings.

```ts
import { parseECFQrUrl } from 'dr-utils/ecf'

const { encf, total, isConsumerSummary } = parseECFQrUrl(scannedUrl)
```

:::warning
This checks that the URL points to DGII and is well formed, not that the invoice is real. Open the URL to confirm it with DGII.
:::

## `getSecurityCode`

Returns the first 6 characters of the signed XML's `SignatureValue`, which are printed under the QR code.

## Dates

```ts
import { formatECFDate, formatECFDateTime, getENCFExpiration } from 'dr-utils/ecf'

const date = new Date('2026-12-24T19:30:00Z')

formatECFDate(date) // '24-12-2026'
formatECFDateTime(date) // '24-12-2026 15:30:00'
getENCFExpiration('24-12-2026') // '31-12-2027'
```

Dates are always formatted in Dominican time (GMT-4), whatever the server's time zone is. `getENCFExpiration` takes the date DGII authorized the sequence.

:::note
`new Date('2026-12-24')` is midnight UTC, which is still December 23 in the Dominican Republic. For dates without a time, pass a `dd-MM-yyyy` string.
:::

## DGII rules

```ts
import { getCreditNoteIndicator, requiresBuyerRNC } from 'dr-utils/ecf'

requiresBuyerRNC('32', 249_999.99) // false
requiresBuyerRNC('32', 250_000) // true
requiresBuyerRNC('32', 250_000, { isForeignBuyer: true }) // false

getCreditNoteIndicator('01-12-2026', '31-12-2026') // 0 (30 days)
getCreditNoteIndicator('01-12-2026', '01-01-2027') // 1 (31 days)
```

### `requiresBuyerRNC(type, total, options?)`

Checks if DGII requires the buyer's RNC or cédula.

| Type       | Required                                 |
| ---------- | ---------------------------------------- |
| 31, 41, 45 | Always                                   |
| 32         | From RD$250,000, unless `isForeignBuyer` |
| 44         | Unless `isForeignBuyer`                  |
| 46         | Only with `isFreeZoneSaleToResident`     |
| 43, 47     | Never                                    |

For debit and credit notes (33 and 34), pass the type and total of the e-CF they modify.

### `getCreditNoteIndicator(modifiedIssueDate, noteIssueDate)`

Returns the `IndicadorNotaCredito`: `1` if the note is issued more than 30 calendar days after the e-CF it modifies, so it can't deduct the ITBIS, or `0` otherwise.

## Invoice totals

### `calculateInvoiceTotals(items, options?)`

Calculates the totals section of an e-CF with DGII's formulas. ITBIS is calculated on the total of each rate, not per item.

```ts
import { calculateInvoiceTotals } from 'dr-utils/ecf'

calculateInvoiceTotals([
	{ quantity: 2, unitPrice: 500, billingIndicator: 1, hasLegalTip: true },
	{ quantity: 1, unitPrice: 200, billingIndicator: 4 },
])
// {
//   itemAmounts: [1000, 200],
//   taxable: { rate18: 1000, rate16: 0, rate0: 0, total: 1000 },
//   exempt: 200,
//   itbis: { rate18: 180, rate16: 0, total: 180 },
//   legalTip: 100,
//   total: 1480,
//   nonBillable: 0,
// }
```

| Item field              | Description                                                |
| ----------------------- | ---------------------------------------------------------- |
| `quantity`, `unitPrice` | Required                                                   |
| `billingIndicator`      | `0` non-billable, `1` 18%, `2` 16%, `3` 0%, `4` exempt     |
| `discount`, `surcharge` | Optional amounts for the whole line, in DOP                |
| `hasLegalTip`           | Adds the 10% legal tip, which isn't part of the ITBIS base |

Pass `{ pricesIncludeItbis: true }` if the prices already include ITBIS. DGII's rounding can then make `total` differ from the sum of the prices by a cent.

:::note
Global discounts, Norma 10-07, ISC, and the telecom, insurance and first plate taxes aren't covered. Don't use these functions for invoices that have them.
:::

### `checkECFTolerance(items, declared, options?)`

Compares the amounts in an e-CF with the expected ones. DGII tolerates RD$1 per item, and RD$1 times the number of items for the total. Over that, the e-CF is only accepted conditionally ("aceptado condicional").

```ts
import { checkECFTolerance } from 'dr-utils/ecf'

const items = [{ quantity: 2, unitPrice: 333.25, billingIndicator: 4 }] as const

const check = checkECFTolerance(items, { itemAmounts: [667.5], total: 667.5 })

check.isWithinTolerance // true
check.total // { declared: 667.5, expected: 666.5, difference: 1, tolerance: 1, isWithinTolerance: true }
```

## Catalogs

Typed DGII code tables, exported from `dr-utils/constants`. Names are in Spanish, as DGII publishes them.

```ts
import { ECFPaymentMethods, ECFUnits, MunicipioDGIICodes } from 'dr-utils/constants'

ECFPaymentMethods[3] // 'Tarjeta de Débito/Crédito'
ECFUnits[43] // { abbreviation: 'UND', name: 'Unidad' }
MunicipioDGIICodes['Santo Domingo Este'] // '320100'
```

| Constant               | e-CF field             |
| ---------------------- | ---------------------- |
| `ECFIncomeTypes`       | `TipoIngresos`         |
| `ECFPaymentTypes`      | `TipoPago`             |
| `ECFPaymentMethods`    | `FormaPago`            |
| `ECFBillingIndicators` | `IndicadorFacturacion` |
| `ECFModificationCodes` | `CodigoModificacion`   |
| `ECFCurrencies`        | `TipoMoneda`           |
| `ECFUnits`             | `UnidadMedida`         |
| `ProvinciaDGIICodes`   | `Provincia`            |
| `MunicipioDGIICodes`   | `Municipio`            |

:::note
Codes are DGII's, even when they look odd: the yuan is `CHY` (ISO uses `CNY`), Neiba is `030001`, and San Víctor uses its municipal district code, `090103`.
:::
