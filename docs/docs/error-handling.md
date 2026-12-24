---
sidebar_position: 7
---

# Error Handling

All throwing functions in v3 raise a `DrUtilsError` instead of a plain `Error`. You can import it from `dr-utils/errors` and match on its `.code` field for structured handling.

```ts
import { parseCedula } from 'dr-utils'
import { DrUtilsError } from 'dr-utils/errors'

try {
  parseCedula('invalid')
} catch (e) {
  if (e instanceof DrUtilsError) {
    console.error(e.code)    // 'INVALID_CEDULA'
    console.error(e.message) // 'Not a valid cedula.'
  }
}
```

`DrUtilsError` extends `Error`, so existing `instanceof Error` checks still work. Messages for invalid identifiers never include the input, so they are safe to log.

## Error codes

| Code                            | Thrown by                                                                                                                                                  |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `INVALID_CEDULA`                | `parseCedula`, `safeParseCedula`, `maskCedula`                                                                                                             |
| `INVALID_RNC`                   | `parseRNC`, `safeParseRNC`, `maskRNC`, `buildECFQrUrl`                                                                                                     |
| `INVALID_NCF`                   | `parseNCF`, `safeParseNCF`, `buildNCF`, `buildECFQrUrl`, `requiresBuyerRNC`                                                                                |
| `INVALID_PHONE`                 | `parsePhoneNumber`, `safeParsePhoneNumber`, `maskPhoneNumber`                                                                                              |
| `INVALID_PLATE`                 | `parsePlate`, `safeParsePlate`                                                                                                                             |
| `FORMAT_CEDULA_FAILED`          | `formatCedula`                                                                                                                                             |
| `FORMAT_RNC_FAILED`             | `formatRNC`                                                                                                                                                |
| `FORMAT_NCF_FAILED`             | `formatNCF`                                                                                                                                                |
| `FORMAT_PHONE_FAILED`           | `formatPhoneNumber`                                                                                                                                        |
| `FORMAT_PLATE_FAILED`           | `formatPlate`                                                                                                                                              |
| `FORMAT_DOP_FAILED`             | `formatDOP` (value not finite or from 1e21, or invalid `decimals`)                                                                                         |
| `ITBIS_NEGATIVE`                | `applyItbis`, `removeItbis`, `splitItbis`                                                                                                                  |
| `ITBIS_INVALID_AMOUNT`          | `applyItbis`, `removeItbis`, `splitItbis` (non-finite amount)                                                                                              |
| `ITBIS_INVALID_RATE`            | `applyItbis`, `removeItbis`, `splitItbis` (negative or non-finite rate)                                                                                    |
| `AMOUNT_TO_WORDS_OUT_OF_RANGE`  | `amountToWords` (negative, non-finite, or over 999,999,999.99)                                                                                             |
| `PAYROLL_INVALID_AMOUNT`        | `calculateTSS`, `calculateISR`, `calculateNetSalary` (negative or non-finite amount)                                                                       |
| `PAYROLL_INVALID_OPTION`        | `calculateTSS`, `calculateISR`, `calculateNetSalary` (negative or non-finite `minimumWage` / `srlRate`, or invalid `year`, `month`, `period` or ISR scale) |
| `NCF_INVALID_SEQUENCE`          | `buildNCF` (not a positive integer, or too many digits)                                                                                                    |
| `ECF_INVALID_AMOUNT`            | `buildECFQrUrl`, `requiresBuyerRNC`, `calculateInvoiceTotals`, `checkECFTolerance` (negative, non-finite or too large)                                     |
| `ECF_INVALID_BILLING_INDICATOR` | `calculateInvoiceTotals`, `checkECFTolerance`                                                                                                              |
| `ECF_INVALID_DATE`              | `buildECFQrUrl`, `formatECFDate`, `formatECFDateTime`, `getENCFExpiration`, `getCreditNoteIndicator`                                                       |
| `ECF_INVALID_ENVIRONMENT`       | `buildECFQrUrl`                                                                                                                                            |
| `ECF_INVALID_QR_URL`            | `parseECFQrUrl`                                                                                                                                            |
| `ECF_INVALID_SECURITY_CODE`     | `getSecurityCode`, `buildECFQrUrl`                                                                                                                         |

## Using safe parsers to avoid throws

If you prefer not to use try/catch, use the [safe parser](./parsers.md#safe-parsers) variants which return `{ ok: true, value } | { ok: false, error, code }`.
