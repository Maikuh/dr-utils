---
sidebar_position: 6
---

# Helpers

## `getMunicipiosByProvincia`

Retorna todos los municipios pertenecientes a una provincia dominicana.

**Argumentos**

| Parámetro   | Tipo        | Descripción                                       |
| ----------- | ----------- | ------------------------------------------------- |
| `provincia` | `Provincia` | Nombre de la provincia (literal de cadena tipada) |

**Retorna** `readonly Municipio[]` — lista de municipios en esa provincia.

**Ejemplo**

```ts
import { getMunicipiosByProvincia } from 'dr-utils'

getMunicipiosByProvincia('La Altagracia')
// ['Higüey', 'San Rafael del Yuma']
```

## `getProvinciaByMunicipio`

Retorna la provincia a la que pertenece un municipio dominicano.

**Argumentos**

| Parámetro   | Tipo        | Descripción                                     |
| ----------- | ----------- | ----------------------------------------------- |
| `municipio` | `Municipio` | Nombre del municipio (literal de cadena tipada) |

**Retorna** `Provincia` — la provincia que contiene el municipio.

**Ejemplo**

```ts
import { getProvinciaByMunicipio } from 'dr-utils'

getProvinciaByMunicipio('Sabana Grande de Boyá') // 'Monte Plata'
```

También puedes importar la constante `Provincias` para la lista completa de provincias, y `MunicipiosPorProvincia` para el mapa completo de municipios.

---

## `amountToWords`

Convierte un número a su representación en palabras en español, ideal para cheques y facturas. Lanza `DrUtilsError` si el valor está fuera de rango.

**Argumentos**

| Parámetro          | Tipo                             | Por defecto | Descripción                             |
| ------------------ | -------------------------------- | ----------- | --------------------------------------- |
| `value`            | `number`                         | —           | Monto a convertir (0–999,999,999.99)    |
| `options.currency` | `'pesos' \| 'dolares' \| 'none'` | `'pesos'`   | Sufijo de moneda añadido a las palabras |

**Retorna** `string` — representación en palabras en español del monto.

**Ejemplo**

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

Construye un NCF a partir de su tipo y número de secuencia, con serie B para los tipos físicos y E para los electrónicos.

```ts
import { buildNCF } from 'dr-utils/helpers'

buildNCF({ type: '31', sequence: 1 }) // 'E310000000001'
buildNCF({ type: '01', sequence: 1 }) // 'B0100000001'
```

Lanza `DrUtilsError` (`INVALID_NCF`, `NCF_INVALID_SEQUENCE`) si el tipo no existe o la secuencia no cabe.

---

## Cálculos de ITBIS

Cálculos de ITBIS (IVA dominicano). La tasa por defecto es `ITBIS_RATE` (0.18 / 18%).

### `applyItbis`

Agrega ITBIS a un subtotal neto y retorna el monto bruto (con ITBIS incluido).

**Argumentos**

| Parámetro  | Tipo     | Por defecto         | Descripción                |
| ---------- | -------- | ------------------- | -------------------------- |
| `subtotal` | `number` | —                   | Monto neto antes del ITBIS |
| `rate`     | `number` | `ITBIS_RATE` (0.18) | Tasa de ITBIS a aplicar    |

**Retorna** `number` — monto bruto redondeado a 2 decimales.

### `removeItbis`

Extrae el ITBIS de un total bruto y retorna el monto neto.

**Argumentos**

| Parámetro | Tipo     | Por defecto         | Descripción                    |
| --------- | -------- | ------------------- | ------------------------------ |
| `total`   | `number` | —                   | Monto bruto con ITBIS incluido |
| `rate`    | `number` | `ITBIS_RATE` (0.18) | Tasa de ITBIS a extraer        |

**Retorna** `number` — monto neto redondeado a 2 decimales.

### `splitItbis`

Descompone un total bruto en sus componentes neto, impuesto y total.

**Argumentos**

| Parámetro | Tipo     | Por defecto         | Descripción                    |
| --------- | -------- | ------------------- | ------------------------------ |
| `total`   | `number` | —                   | Monto bruto con ITBIS incluido |
| `rate`    | `number` | `ITBIS_RATE` (0.18) | Tasa de ITBIS a descomponer    |

**Retorna** `{ net: number; tax: number; total: number }` — los tres componentes redondeados a 2 decimales.

**Ejemplo**

```ts
import { applyItbis, removeItbis, splitItbis, ITBIS_RATE } from 'dr-utils'

applyItbis(100)       // 118   — agrega 18% ITBIS a un subtotal neto
removeItbis(118)      // 100   — extrae el neto de un total bruto
splitItbis(118)       // { net: 100, tax: 18, total: 118 }
applyItbis(100, 0.16) // 116   — tasa personalizada
```

Las tres lanzan `DrUtilsError` si el monto es negativo (`ITBIS_NEGATIVE`), no finito (`ITBIS_INVALID_AMOUNT`), o si la tasa es negativa o no finita (`ITBIS_INVALID_RATE`).

---

## Búsqueda de provincias y municipios

### `findProvincia` / `findMunicipio`

Encuentran una provincia o municipio a partir de texto escrito por el usuario, sin importar mayúsculas, tildes ni espacios extra. `findProvincia` también acepta nombres alternativos comunes: `Baoruco`, `Montecristi`, `El Seybo` y `Salcedo` (hoy Hermanas Mirabal). `findMunicipio` acepta nombres completos comunes como `Santo Domingo de Guzmán` o `San Juan de la Maguana`.

**Retorna** el nombre oficial (`Provincia` / `Municipio`), o `undefined` si no hay coincidencia.

```ts
import { findMunicipio, findProvincia } from 'dr-utils'

findProvincia('dajabon')                 // 'Dajabón'
findProvincia('SAN PEDRO DE MACORIS')    // 'San Pedro de Macorís'
findProvincia('Salcedo')                 // 'Hermanas Mirabal'
findProvincia('Narnia')                  // undefined
findMunicipio('tabara arriba')           // 'Tábara Arriba'
```

Para formularios, `provinciaSchema()` y `municipioSchema()` los envuelven como [schemas](./schemas.md).

### `getProvinciaISOCode` / `getProvinciaByISOCode`

Convierten entre provincias y sus códigos [ISO 3166-2:DO](https://en.wikipedia.org/wiki/ISO_3166-2:DO) (`DO-01` Distrito Nacional … `DO-32` Santo Domingo). El número coincide con el código de provincia de la ONE. El mapa completo se exporta como `ProvinciaISOCodes`.

```ts
import { getProvinciaByISOCode, getProvinciaISOCode } from 'dr-utils'

getProvinciaISOCode('Dajabón')   // 'DO-05'
getProvinciaByISOCode('DO-05')   // 'Dajabón'
getProvinciaByISOCode('5')       // 'Dajabón' (prefijo y cero inicial opcionales)
getProvinciaByISOCode('DO-99')   // undefined
```

---

## Nómina (TSS e ISR)

Descuentos mensuales de nómina para empleados asalariados. Todos los montos en DOP, redondeados a centavos.

:::caution Los valores cambian con el tiempo
Los valores por defecto son:

- **TSS:** tasas de la Ley 87-01 y topes basados en el salario mínimo cotizable de RD$23,223.00 (`TSS_MINIMUM_WAGE`, vigente desde el 1 de febrero de 2026).
- **ISR:** la escala del ejercicio fiscal **2027** (Ley 30-26). Los ingresos de hasta RD$480,000.00 al año están exentos. Pasa `year` para 2021 a 2026 (exento hasta RD$416,220.00).

Cuando cambien los valores, pásalos como opciones hasta que la librería se actualice. Estas funciones son estimaciones y no constituyen asesoría fiscal.
:::

### `calculateTSS`

Descuentos del empleado y aportes del empleador, con cada aporte limitado a un múltiplo del salario mínimo cotizable. Cada tope es ese múltiplo × RD$23,223.

| Aporte                  | Empleado | Empleador                     | Tope (2026)               |
| ----------------------- | -------- | ----------------------------- | ------------------------- |
| AFP (pensiones)         | 2.87%    | 7.10%                         | 20 × salario = RD$464,460 |
| SFS (salud)             | 3.04%    | 7.09%                         | 10 × salario = RD$232,230 |
| SRL (riesgos laborales) | —        | 1.10% por defecto (`srlRate`) | 4 × salario = RD$92,892   |

| Parámetro             | Tipo                      | Por defecto | Descripción                                                                  |
| --------------------- | ------------------------- | ----------- | ---------------------------------------------------------------------------- |
| `monthlySalary`       | `number`                  | —           | Salario bruto mensual                                                        |
| `options.year`        | `PayrollYear` (2021–2027) | `2027`      | Año cuyos topes se aplican                                                   |
| `options.month`       | `number` (1–12)           | `12`        | Mes, para los años en que cambiaron los topes                                |
| `options.minimumWage` | `number`                  | —           | Salario personalizado para los topes. Tiene prioridad sobre `year` y `month` |
| `options.srlRate`     | `number`                  | `0.011`     | Tasa SRL del empleador según su categoría de riesgo                          |

```ts
import { calculateTSS } from 'dr-utils'

calculateTSS(50_000)
// {
//   employee: { afp: 1435, sfs: 1520, total: 2955 },
//   employer: { afp: 3550, sfs: 3545, srl: 550, total: 7645 },
// }
```

Los topes cambian cuando la TSS actualiza el salario mínimo cotizable, a menudo a mitad de año. Sin `month`, se aplican los topes vigentes en diciembre. 2027 usa el salario de febrero de 2026 hasta que la TSS lo actualice. Se aplican las mismas tasas de cotización a todos los años.

| Vigente desde | Salario (RD$) |
| ------------- | ------------- |
| Enero 2021    | 13,482.00     |
| Agosto 2021   | 15,600.00     |
| Enero 2022    | 16,262.50     |
| Abril 2023    | 18,702.00     |
| Febrero 2024  | 19,352.50     |
| Abril 2025    | 21,674.80     |
| Febrero 2026  | 23,223.00     |

```ts
calculateTSS(300_000, { year: 2025, month: 1 }).employee.sfs  // 5883.16
calculateTSS(300_000, { year: 2025, month: 6 }).employee.sfs  // 6589.14
```

La tabla se exporta como `TSS_MINIMUM_WAGES`. Fuente: [conjunto de datos de la SIPEN](https://datos.gob.do/dataset/salario-minimo-cotizable) y las resoluciones de la TSS.

### `calculateISR`

Impuesto sobre la renta de un ingreso gravable (después de la TSS), mensual por defecto. Un ingreso mensual se multiplica por 12, se le aplica la escala anual y se divide entre 12, igual que la [calculadora de retenciones de la DGII](https://dgii.gov.do/app/WebApps/ConsultasWeb2/ConsultasWeb/calculadoras/retenciones.aspx).

| Parámetro        | Tipo                      | Por defecto | Descripción                                                      |
| ---------------- | ------------------------- | ----------- | ---------------------------------------------------------------- |
| `taxableIncome`  | `number`                  | —           | Ingreso después de la TSS, para el `period` indicado             |
| `options.period` | `'monthly' \| 'annual'`   | `'monthly'` | Período tanto del ingreso como del impuesto retornado            |
| `options.year`   | `PayrollYear` (2021–2027) | `2027`      | Año fiscal de la escala                                          |
| `options.scale`  | `ISRBracket[]`            | —           | Escala anual personalizada. Tiene prioridad sobre `options.year` |

```ts
import { calculateISR } from 'dr-utils'

calculateISR(50_000)                                      // 1500
calculateISR(50_000, { year: 2026 })                      // 2297.25
calculateISR(500_000, { period: 'annual' })               // 3000
calculateISR(500_000, { period: 'annual', year: 2026 })   // 12567
```

Con `period: 'annual'` el resultado es el impuesto del año completo. La calculadora de la DGII siempre muestra la retención mensual, incluso para un ingreso anual. Las escalas se exportan como `ISR_SCALES`, por año.

### `calculateNetSalary`

Salario neto mensual: bruto menos AFP, SFS y la retención de ISR. La retención es el ISR sobre (bruto − TSS) × 12, dividido entre 12. Acepta las opciones de `calculateTSS` más `isrScale`. `year` selecciona tanto la escala de ISR como los topes de la TSS, y `month` los topes dentro de ese año.

```ts
import { calculateNetSalary } from 'dr-utils'

calculateNetSalary(50_000)
// { gross: 50000, afp: 1435, sfs: 1520, isr: 1056.75, totalDeductions: 4011.75, net: 45988.25 }

calculateNetSalary(50_000, { year: 2026 }).isr             // 1854
calculateNetSalary(300_000, { year: 2025, month: 1 }).net  // 225547.19
```
