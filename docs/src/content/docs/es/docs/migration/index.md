---
title: Guías de migración
sidebar:
  label: Resumen
---

Cada guía cubre una versión mayor. Si estás varias versiones atrás, síguelas en orden, empezando por la versión que usas ahora.

| Desde | Hacia | Guía                                           | Cambios principales                                                                       |
| ----- | ----- | ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| v3    | v4    | [Migrar a v4](/dr-utils/es/docs/migration/v4/) | Firma de `calculateISR`, escala de ISR de 2027, NCF y teléfonos más estrictos             |
| v2    | v3    | [Migrar a v3](/dr-utils/es/docs/migration/v3/) | Se elimina `dr-utils/utils`, objeto de opciones en formateadores, `DrUtilsError`          |
| v1    | v2    | [Migrar a v2](/dr-utils/es/docs/migration/v2/) | Los formateadores agregan guiones por defecto, solo ESM, formato telefónico internacional |

Para ver qué versión tienes instalada, ejecuta `npm ls dr-utils`. Todas las versiones están en [GitHub](https://github.com/Maikuh/dr-utils/releases).
