# 02 · Componentes

Cada componente lista **anatomía → medidas → estados → interacción → accesibilidad**. Los nombres de token vienen de [`tokens.reference.ts`](tokens.reference.ts) (`colors.x`, `type.x`, `space[n]`, `radius.x`). Los mockups están en el lienzo: https://claude.ai/artifact/6ba9b5NC9iBBKC55bUvedV (fila "Papel × Noche").

---

## C1 · ScreenHeader
Cabecera de las pestañas Hoy y Progreso.

- **Anatomía:** a la izquierda, `overline` con la fecha ("SÁBADO · 21 NOV", `textSecondary`) y debajo el título `displayL` ("Hoy", `textPrimary`, 4 px de separación). A la derecha, un hueco opcional (en Hoy, el `StreakPill`).
- **Medidas:** padding superior = safe-area + 12. Margen lateral de 20. El título y el hueco derecho se alinean al centro vertical del bloque.
- **Fecha:** `Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'short' })`, con " · " entre el día de la semana y la fecha, en mayúsculas.
- **Accesibilidad:** el título lleva `accessibilityRole="header"`. La fecha se anuncia completa, sin abreviar ("sábado 21 de noviembre").
- **Letra grande:** si `fontScale ≥ 1.3`, el hueco derecho baja debajo del título (pasa de fila a columna).

## C2 · StreakPill
Muestra la **racha actual más larga entre los hábitos DIARIOS**, siempre en días. Los hábitos semanales no cuentan, porque su racha va en semanas y mezclar unidades confundiría (resuelto el 2026-11-21).

- **Anatomía:** la llama de lucide (`Flame`, 16, color `streak`), 6 px de hueco y el número en `numeralS` con `serifSemiBold` y 18 px.
- **Medidas:** 38 de alto y 14 de padding horizontal. Radio `pill`, fondo `surface` y borde de 1 px `hairline`.
- **Estados:** no se muestra si la racha es 0 o si no hay ningún hábito diario. No es pulsable en v1.
- **Accesibilidad:** `accessibilityLabel="Racha más larga activa: {{n}} días"` (añadir la clave a i18n).

## C3 · ProgressCard
- **Anatomía:** a la izquierda el `ProgressRing` y a la derecha un bloque de texto: frase en `title` y apoyo en `bodySmall` (`textSecondary`, 6 px por encima).
- **Medidas:** padding de 20, radio `xxl` (24), fondo `surface` y borde `hairline`. Hueco de 20 entre el anillo y el texto.
- **Progreso:** completados / total de hábitos (decisión del usuario, 2026-12-27). El total son siempre todos los hábitos. Un hábito está **completado** si:
  - **diario:** está marcado como hecho hoy. Un "saltado" cuenta como no hecho.
  - **semanal:** está marcado como hecho hoy **o** ya cumplió la meta de la semana (`weekDone >= weeklyTarget`), aunque hoy esté sin marcar o saltado. Cuenta 1 como máximo: un día extra no suma más.
  - "Te quedan {{left}}" es total − completados, y el próximo recordatorio solo mira los hábitos pendientes **no completados**.
- **Textos según el estado** (claves nuevas `home.progressCard.*`):

| Estado | Frase (`title`) | Apoyo (`bodySmall`) |
|---|---|---|
| 0 completados | "Empieza por uno." | "Tienes {{total}} hábitos para hoy." |
| parcial, menos de la mitad | "Ya has empezado." | "Te quedan {{left}}." + " El próximo recordatorio es a las {{time}}." si hay uno pendiente después de ahora |
| parcial, la mitad o más | "Vas por buen camino." | igual que el anterior |
| todo completado | "Día completo." | "Mañana, más." |

  En "todo completado", el arco del anillo se dibuja en `streak` en lugar de `inverse`. Es el único momento en que el acento toca el anillo.
- **Accesibilidad:** la tarjeta es un solo elemento, con `accessibilityLabel` = "{{done}} de {{total}} hábitos completados hoy. {{frase}}".

## C4 · ProgressRing
- **Medidas:** 104 × 104, trazo de 8 y radio de 45 (circunferencia 282,7). El trazo tiene los extremos redondeados y empieza a las 12 (rotación de −90°).
- **Colores:** pista `track` y arco `inverse` (o `streak` si está todo completado).
- **Centro:** "3/5" en `numeralL` con `tabular-nums`.
- **Animación:** al cambiar el valor, `strokeDashoffset` se anima en `motion.slow` (420 ms, ease-out). Con "reducir movimiento" el cambio es instantáneo.
- **Implementación:** `react-native-svg` (ya viene con Expo) con `Animated` de Reanimated en `strokeDashoffset`.

## C5 · HabitTile ★ (el componente principal)

### Anatomía
```
┌──────────────────────────┐
│ [icono 24]      [check]  │  ← fila superior: icono a la izquierda, CheckBadge a la derecha
│                          │
│                          │  (espacio flexible)
│ Nombre del hábito        │  ← bodyStrong, hasta 2 líneas
│ 12 días                  │  ← línea meta: numeralS (racha) + caption
└──────────────────────────┘
```
- **Medidas:** `minHeight` de 140 (**nunca `height` fijo**), padding de 16, radio `xl` (22) y dos columnas con 12 de hueco. La fila superior y el bloque de texto quedan separados con `justifyContent: 'space-between'`, y hay un mínimo de 12 px entre ambos.
- **Nombre:** `numberOfLines={2}`. Con `fontScale ≥ 1.3`, sin límite (ver la regla de letra grande).

### Estados visuales
| Estado | Fondo | Borde | Icono | Check | Línea meta |
|---|---|---|---|---|---|
| **Pendiente** | `surface` | 1 px `hairline` | color del hábito | círculo vacío de 28, borde 1,5 `textPrimary` | `caption` `textSecondary`: "{{hora}} · " si hay recordatorio, y la racha (`numeralS`, `streak`) + " días" |
| **Hecho** | `inverse` | ninguno | `onInverse` | círculo relleno de 28 en `onInverse` con un check de 16 en `inverse` (trazo 3) | número `streakOnInverse` + " días" en `onInverseSecondary` |
| **Semana cumplida** (solo semanales: meta cumplida y hoy sin marcar) | `track` | 1 px `track` (no se ve; evita saltos de tamaño) | color del hábito | círculo de 28 con borde 1,5 `textPrimary` y un `Plus` de 14 en `textPrimary` (trazo 2,25) | "3/3 esta semana" + `Check` de 12, sin hora: número en `numeralS` `textPrimary`, texto en `caption` `textSecondary` e icono en `textPrimary` |
| **Saltado** | transparente | 1,5 discontinuo `skipped` | `textSecondary` | sin círculo: etiqueta `micro` "SALTADO" (`textSecondary`, espaciado 1) | `quote` `textSecondary`: "la racha de {{n}} se mantiene" (si n es 0: "saltado hoy") |
| **Presionado** | el de su estado | — | — | — | escala `motion.pressScale` (0,97) durante 120 ms |

**Hábito semanal** (`weeklyTarget > 0`): la línea meta muestra "{{done}}/{{target}} esta semana" en lugar de "N días". El número `{{done}}/{{target}}` va en `numeralS` y color de racha. La racha en semanas solo se muestra en Detalle.

**Semanal con la meta cumplida** (`weekDone >= weeklyTarget`). Cuenta como completado en la ProgressCard (C3) en los tres casos:

| Hoy | Aspecto | Línea meta |
|---|---|---|
| Sin marcar | **Semana cumplida**: el + invita a sumar un día extra, sin pedirlo | "3/3 esta semana" + `Check` |
| Hecho | **Hecho**, como cualquier otro | "3/3 esta semana" (o "4/3" si es un día extra) + `Check` de 12 en `onInverseSecondary` |
| Saltado | **Saltado** (borde discontinuo y "SALTADO") | "3/3 esta semana" + `Check` de 12, todo en `textSecondary`, en lugar de la frase de la racha |

- Si al desmarcar hoy la semana baja de la meta (3/3 → 2/3), el tile vuelve a **pendiente** y deja de contar. Si sigue cumplida (4/3 → 3/3), vuelve a **semana cumplida**.
- El estado de hoy y `weekDone` tienen que cambiar en el mismo render. Si `weekDone` llega después, al desmarcar se vería un instante "semana cumplida" y el anillo contaría de más.

### Interacción
| Gesto | Zona | Acción |
|---|---|---|
| Toque | **CheckBadge** (área táctil de 44 × 44 en la esquina superior derecha) | Alterna pendiente ↔ hecho. Desde saltado pasa a hecho. En "semana cumplida", el + marca hoy como hecho (día extra). Al pasar a hecho: háptica `Success`. Al volver a pendiente: háptica `Light`. |
| Toque | Resto del tile | Abre **Detalle** |
| Pulsación larga (400 ms) | Todo el tile | Abre la **hoja de acciones** (C9) con: Marcar como saltado / Quitar "saltado", Editar, Eliminar |

- Se elimina el botón ✗ actual y también el **deslizar para borrar** (Swipeable): no funciona bien en cuadrícula. "Saltar" y "Eliminar" pasan a la hoja de acciones y al Detalle.
- Se mantiene la serialización de toques (`busyRef`) y la lógica de hitos tal como están hoy.

### Transición entre estados
El fondo y el borde cruzan en `motion.base` (220 ms) con `interpolateColor`. El CheckBadge hace un muelle (`motion.spring`): escala 0,82 → 1. Con "reducir movimiento": sin muelle y con el cruce en 150 ms.

### Accesibilidad
- El tile es un `Pressable` con `accessibilityRole="button"`. Su etiqueta es "{{nombre}}, {{estado}}, racha de {{n}} días" en los diarios y "{{nombre}}, {{estado}}, {{done}} de {{target}} esta semana" en los semanales (`a11y.tileWeek`; su racha va en semanas, no en días). En "semana cumplida", el estado es "semana cumplida" (`home.tile.weekMet`). Su `accessibilityHint` es "Abre el detalle. Mantén pulsado para más opciones".
- El CheckBadge es **otro** elemento accesible, con `accessibilityRole="checkbox"`, `accessibilityState={{ checked: isDone }}` y la etiqueta "Marcar {{nombre}} como hecho". En "semana cumplida": `checked: false` y la etiqueta "Marcar {{nombre}} como hecho hoy, día extra" (`a11y.markExtra`).
- `accessibilityActions` en el tile: `[{name:'activate'}, {name:'longpress', label:'Más opciones'}]`, para que TalkBack pueda abrir la hoja sin el gesto.

## C6 · TabBar (flotante)
- **Anatomía:** de izquierda a derecha, la pestaña **Hoy**, el **FAB +** y la pestaña **Progreso**. Repartidas con `space-around`.
- **Medidas:** 68 de alto, a 20 de cada lado y a safe-area + 12 del borde inferior. Radio `pill`, fondo `surface`, borde `hairline` y elevación `floatingLight` (en oscuro, sin sombra).
- **Pestaña:** icono de 22 (Hoy: `CircleCheck`; Progreso: `ChartColumn`) y etiqueta `micro` debajo, con 3 px de hueco. Ancho mínimo de 64 y área táctil de 64 × 56. La activa va en `textPrimary` con `sansBold`; la inactiva en `textSecondary` con `sansSemiBold`.
- **FAB +:** círculo de 52, fondo `inverse` e icono `Plus` de 24 en `onInverse` con trazo 2,25. Abre **Crear hábito** como modal. No es una pestaña.
- **Accesibilidad:** `accessibilityRole="tab"` con `selected` en las pestañas y `accessibilityLabel="Nuevo hábito"` en el FAB.
- **Teclado abierto:** la barra se oculta (`tabBarHideOnKeyboard`).
- **Implementación:** `@react-navigation/bottom-tabs` con la prop `tabBar` personalizada. Las listas de las pestañas añaden un padding inferior de `layout.contentBottomPad`.

## C7 · StatTile
- **Anatomía:** etiqueta en `caption` (`textSecondary`) y debajo el valor en `numeralM`, a 2 px.
- **Medidas:** padding de 12 vertical y 14 horizontal, radio `lg` (18), fondo `surface` y borde `hairline`. Se colocan en filas de 3 con 10 de hueco.
- **Letra grande:** con `fontScale ≥ 1.3`, la fila pasa a una columna y cada tile se muestra horizontal (etiqueta a la izquierda, valor a la derecha).

## C8 · Heatmap (calendario de 5 semanas)
Va dentro de una tarjeta (`surface`, radio 24, padding de 16).

- **Cabecera:** `overline` "ÚLTIMAS 5 SEMANAS", con 10 de margen inferior.
- **Rejilla:** 7 columnas iguales con 6 de hueco. La primera fila son las iniciales L M X J V S D (`micro`, `textSecondary`, centradas). La semana empieza en lunes. Debajo van 5 filas de celdas de 30 de alto y radio `xs` (6).
- **Estados de celda:**

| Estado | Fondo | Borde | Contenido |
|---|---|---|---|
| Hecho | `inverse` | — | — |
| Saltado | transparente | 1,5 discontinuo `skipped` | — |
| Sin marcar (pasado) | `track` | — | — |
| Hoy | el de su estado | 2 px `streak` | número del día en `micro`; color `onInverse` si está hecho, `textPrimary` si no |
| Futuro | transparente | 1 px `hairline` | — |
| Antes de crear el hábito | transparente | ninguno | — |

- **Leyenda:** debajo, a 10 px, tres muestras de 12 × 12 con radio 3 y `caption` `textSecondary`: Hecho / Saltado / Sin marcar.
- **Accesibilidad:** la rejilla es un solo elemento, con un resumen como etiqueta: "Últimas 5 semanas: {{hechos}} hechos, {{saltados}} saltados, de {{dias}} días".
- **Letra grande:** las celdas pasan de 30 a `30 × min(fontScale, 1.4)` de alto. Las iniciales se escalan con normalidad.

## C9 · ActionSheet (hoja inferior)
- **Anatomía:** asa (36 × 4, radio 2, `hairline`, a 8 px del borde superior), título `bodyStrong` con el nombre del hábito y filas de acción.
- **Medidas:** fondo `surface`, esquinas superiores de radio 24, padding de 20 lateral y de safe-area + 16 abajo. Cada fila mide 52 de alto: icono de 20 + 12 de hueco + `body`. Las filas se separan con `hairline`.
- **Acciones:**
  - `SkipForward` "Marcar como saltado" (o `Undo2` "Quitar 'saltado'")
  - `Pencil` "Editar"
  - `Trash2` "Eliminar", en color `danger`
- **Eliminar** pide confirmación con un `Alert` nativo. Se mantienen los textos actuales de `home.deleteConfirm`.
- **Fondo:** `scrim`; un toque fuera la cierra. Entra deslizándose desde abajo en 220 ms (con "reducir movimiento", aparece por opacidad).
- **Implementación:** `Modal` transparente con `animationType="slide"` es suficiente. No hace falta otra dependencia.

## C10 · Botones
| Variante | Fondo | Texto | Alto | Radio | Uso |
|---|---|---|---|---|---|
| Primario | `inverse` | `onInverse`, `bodyStrong` | 56 | pill | Guardar, Empezar, CTA del estado vacío |
| Secundario | `surface` + borde `hairline` | `textPrimary`, `bodyStrong` | 56 | pill | Alternativas |
| Texto | transparente | `textPrimary`, `bodyStrong` | 44 | — | "Editar", "Saltar" |
| Icono redondo | `surface` + borde `hairline` | icono de 20 | 44 × 44 | pill | Volver y "más" en Detalle |
| Destructivo | transparente | `danger`, `bodyStrong` | 52 | — | Solo en la hoja de acciones |

- **Deshabilitado:** opacidad 0,4 y sin háptica. **Presionado:** escala 0,97.
- Se eliminan el glow y las sombras de los botones.

## C11 · Inputs y chips (Crear/Editar)
- **TextField:** 52 de alto, padding horizontal de 16, radio `sm` (12), fondo `surface` y borde 1 px `hairline`. Con foco, el borde pasa a 1,5 px `textPrimary`. Texto en `body`, placeholder en `textSecondary`. La etiqueta va encima en `overline`, a 8 px.
- **Chip** (presets de hora, frecuencia): 40 de alto, padding de 14, radio `pill` y `bodySmall` con `sansSemiBold`.
  - Sin seleccionar: `surface` con borde `hairline`.
  - Seleccionado: fondo `inverse` y texto `onInverse`.
- **ColorDot:** círculo de 32 con 12 de hueco. El seleccionado lleva un anillo exterior de 2 px `textPrimary` separado 3 px (con `surface` en medio). El área táctil es de 44.
- **IconPicker:** cuadrícula de 8 columnas con celdas de 44 × 44 y radio `md`. La celda seleccionada tiene fondo `inverse` e icono `onInverse`; las demás, transparente con el icono en `textPrimary`.
- **Stepper** (veces por semana, de 1 a 6): botones redondos de 44 (− / +) y el valor en `numeralM` en medio. En los límites, el botón se deshabilita.

## C12 · EmptyState
Ver en screens.md (Hoy sin hábitos).

## C13 · Logo
**"La rejilla en H"** (aprobado el 2026-11-21). Es un calendario de 3 × 3 cuyas celdas hechas forman la **H** de HabitApp. El SVG fuente, con las medidas exactas, está en [`assets/icon-source.svg`](assets/icon-source.svg).

- **Geometría** (retícula de 100):
  - cuadrado exterior de radio 22;
  - celdas de 18 × 18 con radio 4,5, en las posiciones 18,5, 41 y 63,5 de cada eje.
- **Celdas, leídas por filas** (H = hecha, · = vacía, ● = hoy):
  ```
  H · H
  H H H
  H · ●
  ```
- **Versiones de color:**

| Versión | Fondo | Celdas hechas | Vacías | Hoy |
|---|---|---|---|---|
| Clara (**icono de la app** y splash) | `#F4F1EA` | `#1A1814` | `#DDD7CA` | `#B8321A` |
| Oscura (dentro de la app en modo oscuro, junto al nombre) | `#1A1814` | `#F4F1EA` | `#3A352D` | `#E8664A` |
| Monocroma (icono temático de Android, notificación) | transparente | un solo color | **no se dibujan** | mismo color que las hechas |

- **Componente `Logo`:** recibe `size` y `mode` (`'light' | 'dark' | 'mono'`) y se dibuja con `react-native-svg` usando estas medidas. Si se muestra sobre `bg` claro, lleva un borde de 1 px `hairline` (si no, el papel se confunde con el fondo).
- **Logotipo (nombre):** "HabitApp" **en cursiva**, con el estilo `type.wordmark` (Fraunces Medium Italic). La palabra va siempre escrita igual: H y A mayúsculas, sin espacio. Aprobado el 2026-11-21 (variante A).
- **Junto al nombre:** el logo de 40 px, 12 px de hueco y "HabitApp" en `wordmark` a 28 px con `letterSpacing` −0,5. Sobre fondo oscuro: logo en versión oscura y texto `onInverse`.
- **Iconos nativos:**
  1. Copiar el SVG a `assets/icon-source.svg` del proyecto.
  2. Adaptar `scripts/generate-icons.js`:
     - el `foreground` adaptativo lleva solo la rejilla, escalada al **56 %** y centrada, para que quepa en la zona segura circular de Android;
     - el `background` es `#F4F1EA`;
     - el `monochrome` lleva solo las 7 celdas no vacías, en blanco.
  3. Ejecutar `npm run generate-icons`.
  4. En `app.json`, `adaptiveIcon.backgroundColor` y el color de la notificación pasan a `#F4F1EA` y `#1A1814` respectivamente.
  5. El icono de notificación (`notification-icon.png`, solo blanco) usa la versión monocroma.
