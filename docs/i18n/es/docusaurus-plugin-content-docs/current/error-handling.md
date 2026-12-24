---
sidebar_position: 7
---

# Manejo de errores

Todas las funciones que lanzan excepciones en v3 generan un `DrUtilsError` en lugar de un `Error` genérico. Puedes importarlo desde `dr-utils/errors` y distinguir por su campo `.code`.

```ts
import { parseCedula } from 'dr-utils'
import { DrUtilsError } from 'dr-utils/errors'

try {
  parseCedula('invalido')
} catch (e) {
  if (e instanceof DrUtilsError) {
    console.error(e.code)    // 'INVALID_CEDULA'
    console.error(e.message) // 'Not a valid cedula.'
  }
}
```

`DrUtilsError` extiende `Error`, por lo que los checks `instanceof Error` existentes siguen funcionando. Los mensajes de identificadores inválidos nunca incluyen la entrada, así que es seguro registrarlos en logs.

## Códigos de error

| Código                          | Lanzado por                                                                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `INVALID_CEDULA`                | `parseCedula`, `safeParseCedula`, `maskCedula`                                                                                                               |
| `INVALID_RNC`                   | `parseRNC`, `safeParseRNC`, `maskRNC`, `buildECFQrUrl`                                                                                                       |
| `INVALID_NCF`                   | `parseNCF`, `safeParseNCF`, `buildNCF`, `buildECFQrUrl`, `requiresBuyerRNC`                                                                                  |
| `INVALID_PHONE`                 | `parsePhoneNumber`, `safeParsePhoneNumber`, `maskPhoneNumber`                                                                                                |
| `INVALID_PLATE`                 | `parsePlate`, `safeParsePlate`                                                                                                                               |
| `FORMAT_CEDULA_FAILED`          | `formatCedula`                                                                                                                                               |
| `FORMAT_RNC_FAILED`             | `formatRNC`                                                                                                                                                  |
| `FORMAT_NCF_FAILED`             | `formatNCF`                                                                                                                                                  |
| `FORMAT_PHONE_FAILED`           | `formatPhoneNumber`                                                                                                                                          |
| `FORMAT_PLATE_FAILED`           | `formatPlate`                                                                                                                                                |
| `FORMAT_DOP_FAILED`             | `formatDOP` (valor no finito o desde 1e21, o `decimals` inválido)                                                                                            |
| `ITBIS_NEGATIVE`                | `applyItbis`, `removeItbis`, `splitItbis`                                                                                                                    |
| `ITBIS_INVALID_AMOUNT`          | `applyItbis`, `removeItbis`, `splitItbis` (monto no finito)                                                                                                  |
| `ITBIS_INVALID_RATE`            | `applyItbis`, `removeItbis`, `splitItbis` (tasa negativa o no finita)                                                                                        |
| `AMOUNT_TO_WORDS_OUT_OF_RANGE`  | `amountToWords` (negativo, no finito o mayor a 999,999,999.99)                                                                                               |
| `PAYROLL_INVALID_AMOUNT`        | `calculateTSS`, `calculateISR`, `calculateNetSalary` (monto negativo o no finito)                                                                            |
| `PAYROLL_INVALID_OPTION`        | `calculateTSS`, `calculateISR`, `calculateNetSalary` (`minimumWage` / `srlRate` negativo o no finito, o `year`, `month`, `period` o escala de ISR inválidos) |
| `NCF_INVALID_SEQUENCE`          | `buildNCF` (no es un entero positivo, o tiene demasiados dígitos)                                                                                            |
| `ECF_INVALID_AMOUNT`            | `buildECFQrUrl`, `requiresBuyerRNC`, `calculateInvoiceTotals`, `checkECFTolerance` (negativo, no finito o demasiado grande)                                  |
| `ECF_INVALID_BILLING_INDICATOR` | `calculateInvoiceTotals`, `checkECFTolerance`                                                                                                                |
| `ECF_INVALID_DATE`              | `buildECFQrUrl`, `formatECFDate`, `formatECFDateTime`, `getENCFExpiration`, `getCreditNoteIndicator`                                                         |
| `ECF_INVALID_ENVIRONMENT`       | `buildECFQrUrl`                                                                                                                                              |
| `ECF_INVALID_QR_URL`            | `parseECFQrUrl`                                                                                                                                              |
| `ECF_INVALID_SECURITY_CODE`     | `getSecurityCode`, `buildECFQrUrl`                                                                                                                           |

## Usar safe parsers para evitar excepciones

Si prefieres no usar try/catch, usa las variantes [safe parser](./parsers.md#safe-parsers) que retornan `{ ok: true, value } | { ok: false, error, code }`.
