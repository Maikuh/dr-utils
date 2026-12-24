---
sidebar_position: 6.5
---

# Facturación electrónica (e-CF)

Utilidades para los datos que rodean un e-CF: su código QR, código de seguridad y fechas. dr-utils no firma el XML ni lo envía a la DGII.

## `buildECFQrUrl`

Construye la URL de la DGII que va en el código QR de la representación impresa de un e-CF.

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

Las facturas de consumo (tipo 32) menores a RD$250,000 usan una URL distinta y más corta. Se elige automáticamente, y para ellas no hacen falta `buyerRNC`, `issueDate` ni `signedAt`.

| Opción         | Tipo                                        | Descripción                                                          |
| -------------- | ------------------------------------------- | -------------------------------------------------------------------- |
| `issuerRNC`    | `string`                                    | RNC o cédula del emisor. Solo se valida la cantidad de dígitos       |
| `buyerRNC`     | `string`                                    | RNC o cédula del comprador. Opcional: omítelo si el e-CF no lo tiene |
| `encf`         | `string`                                    | El e-NCF                                                             |
| `issueDate`    | `Date \| string`                            | Fecha de emisión, `dd-MM-yyyy` si es string                          |
| `total`        | `number`                                    | `MontoTotal` en DOP                                                  |
| `signedAt`     | `Date \| string`                            | Fecha de firma, `dd-MM-yyyy HH:mm:ss` si es string                   |
| `securityCode` | `string`                                    | Ver [`getSecurityCode`](#getsecuritycode)                            |
| `environment`  | `'production' \| 'certification' \| 'test'` | Por defecto `'production'`                                           |

## `parseECFQrUrl`

Parsea la URL de un QR escaneado. El resultado tiene los mismos campos, más `isConsumerSummary`, con las fechas como string.

```ts
import { parseECFQrUrl } from 'dr-utils/ecf'

const { encf, total, isConsumerSummary } = parseECFQrUrl(scannedUrl)
```

:::warning
Esto valida que la URL apunte a la DGII y esté bien formada, no que la factura sea real. Abre la URL para confirmarla con la DGII.
:::

## `getSecurityCode`

Retorna los primeros 6 caracteres del `SignatureValue` del XML firmado, que se imprimen debajo del código QR.

## Fechas

```ts
import { formatECFDate, formatECFDateTime, getENCFExpiration } from 'dr-utils/ecf'

const date = new Date('2026-12-24T19:30:00Z')

formatECFDate(date) // '24-12-2026'
formatECFDateTime(date) // '24-12-2026 15:30:00'
getENCFExpiration('24-12-2026') // '31-12-2027'
```

Las fechas siempre se formatean en hora dominicana (GMT-4), sin importar la zona horaria del servidor. `getENCFExpiration` recibe la fecha en que la DGII autorizó la secuencia.

:::note
`new Date('2026-12-24')` es medianoche UTC, cuando todavía es 23 de diciembre en República Dominicana. Para fechas sin hora, pasa un string `dd-MM-yyyy`.
:::

## Reglas de la DGII

```ts
import { getCreditNoteIndicator, requiresBuyerRNC } from 'dr-utils/ecf'

requiresBuyerRNC('32', 249_999.99) // false
requiresBuyerRNC('32', 250_000) // true
requiresBuyerRNC('32', 250_000, { isForeignBuyer: true }) // false

getCreditNoteIndicator('01-12-2026', '31-12-2026') // 0 (30 días)
getCreditNoteIndicator('01-12-2026', '01-01-2027') // 1 (31 días)
```

### `requiresBuyerRNC(type, total, options?)`

Indica si la DGII exige el RNC o cédula del comprador.

| Tipo       | Obligatorio                                  |
| ---------- | -------------------------------------------- |
| 31, 41, 45 | Siempre                                      |
| 32         | Desde RD$250,000, salvo con `isForeignBuyer` |
| 44         | Salvo con `isForeignBuyer`                   |
| 46         | Solo con `isFreeZoneSaleToResident`          |
| 43, 47     | Nunca                                        |

Para notas de débito y crédito (33 y 34), pasa el tipo y el total del e-CF que modifican.

### `getCreditNoteIndicator(modifiedIssueDate, noteIssueDate)`

Retorna el `IndicadorNotaCredito`: `1` si la nota se emite más de 30 días calendario después del e-CF que modifica, por lo que no puede rebajar el ITBIS, o `0` en caso contrario.

## Catálogos

Tablas de códigos de la DGII con tipos, exportadas desde `dr-utils/constants`.

```ts
import { ECFPaymentMethods, ECFUnits, MunicipioDGIICodes } from 'dr-utils/constants'

ECFPaymentMethods[3] // 'Tarjeta de Débito/Crédito'
ECFUnits[43] // { abbreviation: 'UND', name: 'Unidad' }
MunicipioDGIICodes['Santo Domingo Este'] // '320100'
```

| Constante              | Campo del e-CF         |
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
Los códigos son los de la DGII, aunque parezcan extraños: el yuan es `CHY` (ISO usa `CNY`), Neiba es `030001` y San Víctor usa su código de distrito municipal, `090103`.
:::
