---
sidebar_position: 2
---

# Validadores

Todos los validadores retornan `boolean`. Los de cédula, RNC y NCF aceptan guiones y espacios como separadores. Las placas se aceptan en mayúsculas o minúsculas, sin separadores.

## `validateCedula`

Valida una cédula dominicana usando el algoritmo de Luhn (mod-10).

**Argumentos**

| Parámetro | Tipo     | Descripción                                                                |
| --------- | -------- | -------------------------------------------------------------------------- |
| `cedula`  | `string` | Cédula sin formato o con guiones (ej. `'40220579912'` o `'402-2057991-2'`) |

**Retorna** `boolean` — `true` si es válida, `false` en caso contrario.

**Ejemplo**

```ts
import { validateCedula } from 'dr-utils'

validateCedula('40220579912')    // true
validateCedula('402-2057991-2') // true (acepta guiones)
validateCedula('402 2057991 2') // true (acepta espacios)
validateCedula('12345678901')   // false
```

## `validateRNC`

Valida un RNC (Registro Nacional del Contribuyente) dominicano con el dígito verificador módulo 11 de la DGII. Las entradas de 11 dígitos se validan como cédulas (Luhn). Se aceptan guiones y espacios como separadores; cualquier otro carácter que no sea dígito hace que el RNC sea inválido.

**Argumentos**

| Parámetro | Tipo     | Descripción                                                         |
| --------- | -------- | ------------------------------------------------------------------- |
| `rnc`     | `string` | RNC sin formato o con guiones (ej. `'130500292'` o `'130-50029-2'`) |

**Retorna** `boolean` — `true` si es válido, `false` en caso contrario.

**Ejemplo**

```ts
import { validateRNC } from 'dr-utils'

validateRNC('130500292')    // true
validateRNC('130-50029-2') // true (acepta guiones)
validateRNC('130 50029 2') // true (acepta espacios)
validateRNC('130500292x')  // false (rechaza otros caracteres)
```

## `validateNCF`

Valida un NCF (Número de Comprobante Fiscal) dominicano. Soporta tanto el formato físico (serie B, 11 caracteres, tipos 01–04 y 11–17) como el electrónico e-CF (serie E, 13 caracteres, tipos 31–34, 41 y 43–47). Las series reservadas por la DGII para futuros e-CF (F–Z excepto P) también son válidas. Se ignoran mayúsculas, guiones y espacios.

**Argumentos**

| Parámetro | Tipo     | Descripción          |
| --------- | -------- | -------------------- |
| `ncf`     | `string` | Cadena NCF a validar |

**Retorna** `boolean` — `true` si es válido, `false` en caso contrario.

**Ejemplo**

```ts
import { validateNCF } from 'dr-utils'

validateNCF('B0183920391')   // true (físico, 11 caracteres)
validateNCF('b01-83920391')  // true (acepta minúsculas y separadores)
validateNCF('E319123402392') // true (electrónico e-CF, 13 caracteres)
```

## `validatePhoneNumber`

Valida un número de teléfono dominicano. Acepta varios formatos incluyendo local, formateado y con código de país. Rechaza números no dominicanos, letras y centrales que empiecen con 0 o 1.

**Argumentos**

| Parámetro     | Tipo     | Descripción                                              |
| ------------- | -------- | -------------------------------------------------------- |
| `phoneNumber` | `string` | Número de teléfono en cualquier formato dominicano común |

**Retorna** `boolean` — `true` si es válido, `false` en caso contrario.

**Ejemplo**

```ts
import { validatePhoneNumber } from 'dr-utils'

validatePhoneNumber('8092201111')        // true
validatePhoneNumber('(829) 555-3000')    // true
validatePhoneNumber('18492001234')       // true (con código de país)
validatePhoneNumber('+1 (781) 575 4238') // false (no es número dominicano)
```

## `validatePlate`

Valida una placa de vehículo dominicana contra la lista oficial de categorías de la DGII.

**Argumentos**

| Parámetro | Tipo     | Descripción                                                    |
| --------- | -------- | -------------------------------------------------------------- |
| `plate`   | `string` | Cadena de placa (sin distinción entre mayúsculas y minúsculas) |

**Retorna** `boolean` — `true` si es válida, `false` en caso contrario.

**Ejemplo**

```ts
import { validatePlate } from 'dr-utils'

validatePlate('A123456') // true (privado)
validatePlate('EL12345') // true (exonerada estatal de carga)
validatePlate('ZZ12345') // false (categoría desconocida)
```

### Categorías de placas

**Una letra:** `A` (Automóvil), `B` (Interurbano público), `C` (Turístico), `D` (Autobús público urbano), `F` (Remolque), `G` (Jeep), `H` (Ambulancia), `I` (Autobús privado), `J` (Montacargas), `K` (Motocicleta), `L` (Carga), `M` (Carro fúnebre), `P` (Autobús turístico), `R` (Interurbano público), `S` (Volteo), `T` (Automóvil público urbano), `U` (Máquinas pesadas), `X` (Exhibición), `Z` (Exonerada)

**Dos letras:** `AA/AB` (Automóvil), `OE` (Ejército Nacional), `OF` (Fuerza Aérea), `OM` (Marina de Guerra), `OP` (Policía Nacional), `EA/EG/EI/EL` (Exonerada estatal: automóvil, jeep, autobús, carga), `ED/EM` (Exonerada estatal: Ayuntamiento del Distrito Nacional, ayuntamientos municipales), `VC` (Consular), `WD` (Diplomática), `OI` (Organismo internacional), `EX/YX/NZ` (Exonerada), `DD` (Traslado), `PP` (Provisional)

Las placas de una letra tienen 5–6 dígitos (5–7 para `K`) y las de dos letras 4–6. La DGII no publica las longitudes exactas, por lo que estos rangos son deliberadamente permisivos.
