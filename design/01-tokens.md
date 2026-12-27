# 01 · Tokens

Los valores exactos están en [`tokens.reference.ts`](tokens.reference.ts). Este documento explica **cómo se usan** y deja el contraste comprobado.

## Color

### Reglas de uso
| Rol | Dónde se usa | Dónde NO se usa |
|---|---|---|
| `inverse` (tinta) | Tile "hecho", botón primario, FAB +, check marcado, celda "hecho" del calendario, arco del anillo | Fondos de pantalla |
| `streak` (bermellón) | **Solo** para números de racha, la llama y el borde de "hoy" en el calendario | Botones, enlaces, errores, selección |
| `danger` | Solo el texto "Eliminar" y su confirmación | Validación de formularios (se usa `textPrimary` con un mensaje) |
| color del hábito | Icono del hábito en tile pendiente y punto en Crear/Editar | Fondos, bordes de tarjeta, texto |
| `hairline` | Bordes de 1 px de tarjetas/tiles/inputs y separadores | Nunca como único indicador de estado |

Regla de oro: **en cada pantalla hay como mucho un acento (bermellón)**. Todo lo demás es tinta sobre papel.

### Contraste comprobado (WCAG 2.1)
Calculado con la fórmula de luminancia relativa. Se exige 4,5:1 para texto y 3:1 para iconos y bordes que transmiten estado.

| Pareja | Claro | Oscuro |
|---|---|---|
| textPrimary / bg | 15,71 | 15,34 |
| textPrimary / surface | 16,97 | 13,85 |
| textSecondary / bg | 6,17 | 6,75 |
| textSecondary / surface | 6,66 | 6,10 |
| streak / bg | 5,31 | 5,64 |
| streak / surface | 5,73 | 5,09 |
| onInverse / inverse | 15,71 | 15,34 |
| onInverseSecondary / inverse | 10,66 | 7,93 |
| streakOnInverse / inverse | 5,43 | 4,99 |
| textPrimary / track | 13,60 | 12,22 |
| textSecondary / track | 5,34 | 5,38 |
| skipped (borde) / bg | 3,25 | 3,33 |
| danger / surface | 6,83 | 6,09 |

Colores de hábito (icono sobre `surface`, el peor caso):

| id | claro | sobre surface | oscuro | sobre surface |
|---|---|---|---|---|
| bermellon | #B8321A | 5,73 | #E8664A | 5,09 |
| pino | #2F5D50 | 7,17 | #6FB39F | 6,83 |
| indigo | #34508C | 7,52 | #8FA6E0 | 6,88 |
| ocre | #8A6A1F | 4,83 | #D4AE5A | 7,92 |
| ciruela | #6B3E75 | 7,82 | #C49ACF | 7,02 |
| teal | #1F6A73 | 5,97 | #6CB8C1 | 7,33 |
| rosa | #A3375F | 6,15 | #E38AAB | 6,72 |
| grafito | #4A453C | 9,11 | #BDB5A6 | 8,17 |

En el tile "semana cumplida" el icono va sobre `track`: el peor caso es ocre en claro (3,87) y bermellón en oscuro (4,49), ambos por encima de 3:1. Ahí el número va en `textPrimary` y no en `streak`, que en oscuro se queda en 4,49. El relleno `track` apenas contrasta con `bg` (1,16 / 1,26): el estado lo dan el + y el check.

`hairline` sobre `bg` da 1,27:1. Es decorativo a propósito: ningún estado depende de él.

### Migración de color
- Los hex antiguos guardados en DB se traducen con `LEGACY_HABIT_COLORS` (ver tokens). La DB **no** se reescribe: la traducción se hace al leer.
- El color por defecto pasa de coral a **grafito** (`#4A453C`).

## Tipografía
- **Fraunces** (serif) para títulos, números y citas: le da la voz editorial.
- **Inter** (sans) para todo lo funcional: nombres, botones, etiquetas.
- Cargar las fuentes con `useFonts` antes de ocultar el splash. Si fallan, usar las del sistema (`serif` y `sans-serif`); la app no se bloquea.
- Tabla de estilos: `type` en `tokens.reference.ts`. Nunca se escribe un `fontSize` suelto en las pantallas.
- **Números de racha y estadísticas:** siempre Fraunces. El texto que los acompaña ("días", "veces") va en Inter `caption`.
- **Mayúsculas:** solo `overline`, aplicada en código. En i18n las cadenas van en minúsculas normales.

## Espaciado, radios y elevación
- Margen lateral fijo de **20 px** (`layout.screenX`). Hueco entre tiles de **12 px**.
- Radios: las tarjetas grandes van a 24, los tiles a 22, los tiles de estadística a 18, el icono a 16, los inputs y chips a 12 y las celdas a 6.
- **No hay sombras en tarjetas.** La separación la dan el borde `hairline` y el contraste papel/superficie. Solo la barra de pestañas y las hojas inferiores usan `elevation.floatingLight` (en oscuro, solo borde).
- Se eliminan `shadow.card` y `glow()`.

## Iconos
- lucide-react-native. Trazo 1,75; tamaños de 16, 20 y 24.
- Los iconos que funcionan como botón tienen un área táctil de 44 × 44 aunque el dibujo mida 20.
