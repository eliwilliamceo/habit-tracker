# 03 · Pantallas y flujos

Medidas y colores remiten a [01-tokens](01-tokens.md) y los componentes (C1…C13) a [02-componentes](02-componentes.md). Las cadenas nuevas están en [05-textos](05-textos.md).

## Mapa de navegación

```
Splash (overlay) ─► Onboarding (overlay, solo la 1.ª vez)
                         │
                         ▼
┌──────────── Tabs (TabBar C6) ────────────┐
│  Hoy            [ + ]           Progreso │
└───┬──────────────┬──────────────────┬────┘
    │ toque tile   │ FAB              │ toque fila / enlace legal
    ▼              ▼                  ▼
 Detalle ──► Crear/Editar (modal)   Detalle · Legal
    │
    └─ hoja de acciones (C9) ─► Editar · Eliminar
Celebración de hito (overlay, desde Hoy o Detalle al marcar)
```

- **Navegación:** `RootStack` → `Tabs` (Hoy, Progreso) + `HabitDetail` + `CreateHabit` (`presentation: 'modal'`) + `Legal`. `RootStackParamList` pasa a tener `Tabs` en lugar de `Home`.
- **Cabeceras:** se ocultan las nativas (`headerShown: false`) en todas las pantallas. Cada pantalla dibuja la suya.
- **Barra de estado:** iconos oscuros en claro y claros en oscuro (`expo-status-bar` en `auto`). Fondo transparente sobre `bg`.

---

## P1 · Splash
- Fondo `bg`. El `Logo` (C13, versión clara con borde `hairline`) de 88 px va centrado y debajo, a 20 px, "HabitApp" en `wordmark` (Fraunces Medium Italic de 32). La frase `splash.tagline` va en `quote` `textSecondary`, a 6 px.
- **Animación** (resuelto el 2026-11-21: el logo es la rejilla en H y no tiene arco):
  1. Aparece el cuadrado de fondo del logo: opacidad de 0 a 1 y escala de 0,92 a 1 en 220 ms (`springSoft`).
  2. Las **7 celdas que no están vacías** aparecen una a una en orden de lectura, de izquierda a derecha y de arriba abajo. Cada una pasa de opacidad 0 y escala 0,6 a opacidad 1 y escala 1 en 160 ms, con 50 ms de separación entre una y otra.
     - Las 2 celdas vacías (`#DDD7CA`) aparecen junto con el fondo, en el paso 1.
     - La celda de "hoy" (bermellón) es la última y entra con un muelle (`motion.spring`).
  3. El nombre "HabitApp" y la frase entran por opacidad 100 ms después de la última celda.
  4. La superposición entera se desvanece en 220 ms.
- La duración total no pasa de 1,2 s. Con "reducir movimiento", solo hay fundidos.
- El splash nativo (`app.json`) usa fondo `#F4F1EA` (y `#16140F` en oscuro si se configura `dark`) con el logo.

## P2 · Onboarding (3 pantallas)
**Problema actual:** con letra grande el texto se corta. **Regla nueva:** cada diapositiva es un `ScrollView` vertical, y los controles inferiores quedan **fijos fuera** del scroll.

- **Estructura de cada diapositiva**, de arriba abajo:
  - Barra superior de 56 px: "Saltar", botón de texto a la derecha.
  - Ilustración en una zona cuadrada de ancho `min(pantalla − 40, 320)`, centrada.
  - `overline` "1 DE 3" (`textSecondary`), a 32 px de la ilustración.
  - Título `displayL`, a 8 px.
  - Texto `body` `textSecondary`, a 12 px, con ancho máximo de 34 caracteres por línea (`maxWidth: 340`).
- **Barra inferior fija:** puntos de paginación a la izquierda (6 × 6, `track`; el activo mide 20 × 6 en `inverse`, radio pill) y botón primario a la derecha ("Siguiente" / "Empezar", ancho automático con padding de 28). Padding inferior = safe-area + 16.
- **Ilustraciones** (dibujadas con componentes reales, sin imágenes). Cada pieza va ligeramente girada, entre −4° y +4° (`transform: [{ rotate }]`), para que la composición resulte menos rígida. El icono "Café" de la diapositiva 2 es `Coffee` de lucide; solo se usa aquí, no entra en `HABIT_ICONS`.
  1. **"Construye hábitos consistentes":** un `ProgressCard` a escala 0,9 con el anillo al 60 % y la frase "Vas por buen camino."
  2. **"Engancha cada hábito a una rutina":** dos `HabitTile`, "Café" (hecho) y "Leer 20 páginas" (pendiente), unidos por una línea discontinua `skipped` con la cita `quote` "después del café".
  3. **"Una racha a la vez":** un `Heatmap` de 5 semanas con 30 celdas hechas y la de hoy marcada, más el número "34" en `displayXL` `streak` superpuesto abajo a la derecha.
- **Letra grande** (`fontScale ≥ 1.3`): la ilustración baja a 60 % de su tamaño y el texto se desplaza con el scroll. Si el contenido no cabe, aparece un degradado de 24 px de `bg` sobre la barra inferior como pista de scroll.
- **Gestos:** deslizar en horizontal cambia de diapositiva (como ahora). El botón de atrás de Android vuelve a la diapositiva anterior; en la primera, cierra la app.

## P3 · Hoy (pestaña 1)

### Estructura (de arriba abajo; el conjunto se desplaza en un `FlatList` con `numColumns`)
1. `ScreenHeader` (C1), con título "Hoy" y `StreakPill` (C2).
2. `ProgressCard` (C3), a 22 px de la cabecera.
3. Cuadrícula de `HabitTile` (C5), a 14 px, con 2 columnas y 12 de hueco.
4. Padding inferior de `layout.contentBottomPad`.
5. `TabBar` (C6) flotando encima.

- **Orden de los tiles:** primero los pendientes, luego los saltados y al final los **completados** según C3: los hechos y los semanales con la meta cumplida, estos últimos aunque hoy estén sin marcar o saltados. Dentro de cada grupo se mantiene el orden. *En el mockup aparecen los hechos primero solo para enseñar los estados.*
- **Al marcar como hecho:** el tile cambia de estado en su sitio y se recoloca **800 ms después** con `LinearTransition` de Reanimated (220 ms), para que el usuario vea el cambio antes de que se mueva. Con "reducir movimiento" se recoloca sin animación.

### Estados de la pantalla
| Estado | Qué se ve |
|---|---|
| **Cargando** (primera lectura de la DB) | Cabecera real. Una tarjeta de 144 de alto y 4 tiles esqueleto (`surface`, borde `hairline`, sin contenido) con un pulso de opacidad de 1 a 0,6 en 900 ms en bucle. Sin pulso con "reducir movimiento". |
| **Vacío** (0 hábitos) | Ver abajo. |
| **Con hábitos** | Lo descrito arriba. |
| **Todo completado** | La `ProgressCard` en estado "Día completo." Los tiles, en estado hecho; los semanales con la meta cumplida pueden verse como "semana cumplida" o "saltado". |
| **Error de carga** | En lugar de la tarjeta y la cuadrícula, una tarjeta `surface` (radio 24, padding de 20) con el icono `CloudOff` de 24 (`textSecondary`), "No se pudieron cargar tus hábitos" en `title`, "Tus datos siguen en el teléfono. Inténtalo otra vez." en `bodySmall` y un botón secundario "Reintentar". |

### Vacío (0 hábitos)
- Cabecera sin `StreakPill`.
- Bloque editorial, a 40 px de la cabecera:
  - `overline` "TU PRIMER HÁBITO".
  - Título `displayL` "Empieza por uno pequeño.", a 8 px.
  - `body` `textSecondary` "Algo que puedas hacer en dos minutos. Lo demás vendrá solo.", a 10 px.
- A 24 px, la etiqueta `caption` "Ideas para empezar" y tres chips sugeridos, en dos filas si hace falta: "Beber un vaso de agua", "Leer una página", "Caminar 10 minutos". Cada chip abre **Crear hábito** con el nombre ya rellenado (`CreateHabit: { habitId?: number; presetName?: string }`).
- Botón primario a ancho completo "Crear mi primer hábito", a 24 px de los chips.
- La TabBar se ve igual.

## P4 · Detalle del hábito

### Estructura (`ScrollView`, padding lateral de 20 y superior = safe-area + 8)
1. **Barra superior:** a la izquierda, botón icono redondo "Volver" (`ArrowLeft`); a la derecha, botón icono redondo "Más" (`Ellipsis`), que abre la hoja de acciones (Editar, Eliminar).
2. **Identidad** (a 18 px):
   - Un cuadrado de 48, radio `md`, fondo `inverse`, con el icono del hábito de 24 en `onInverse`.
   - A 12 px, el nombre en `displayM` (hasta 3 líneas) y debajo, a 3 px, la frecuencia en `bodySmall` `textSecondary` ("Diario" / "3 veces por semana"). Si hay rutina, se añade " · " y la cita `quote` "después de cenar".
3. **Control "Hoy"** (a 18 px): `overline` "HOY" y debajo un control segmentado de 3 opciones a ancho completo: **Pendiente · Hecho · Saltado**.
   - 44 de alto, contenedor `surface` con borde `hairline`, radio pill y 4 px de padding interno.
   - El segmento activo es una píldora `inverse` con el texto `onInverse`; los inactivos, `textSecondary`. Texto en `bodySmall` `sansSemiBold`.
   - Cambiar a "Hecho" aplica la misma lógica de hito que en Hoy.
   - Accesibilidad: `accessibilityRole="radiogroup"`, y cada segmento como `radio`.
4. **Tarjeta de racha** (a 14 px): `surface`, borde `hairline`, radio 24, padding de 20.
   - `overline` "RACHA ACTUAL".
   - El número en `displayXL` `streak` y, al lado, alineado a la línea base con 10 px de hueco, "días seguidos" en `title`. En los semanales: "semanas seguidas".
   - **Barra de hito** (solo diarios con un próximo hito): pista de 6 px de alto en `track` con radio 3, y relleno `inverse` = racha / próximo hito. Debajo, a 8 px, una fila con "Próximo hito: {{target}} días" a la izquierda y "faltan {{n}}" a la derecha, ambos en `caption` `textSecondary`.
   - Si se superó el último hito (365): en lugar de la barra, la cita `quote` "Has superado todos los hitos."
   - Racha 0: el número "0" en `textSecondary` (sin acento) y la frase "Marca hoy para empezar una racha." en `caption`.
5. **Estadísticas** (a 10 px): tres `StatTile` (C7): "Mejor racha" (N), "Total" (N) y "Últimos 30 d" (N %).
6. **Calendario** (a 10 px): `Heatmap` (C8).
7. **Ajustes del hábito** (a 24 px): `overline` "AJUSTES" y una lista de filas de 52 de alto separadas por `hairline`, con la etiqueta `body` `textSecondary` a la izquierda y el valor `bodyStrong` a la derecha:
   - Frecuencia
   - Rutina ("Después de cenar" o "—")
   - Recordatorios ("21:30 · 22:30" o "Ninguno")

   Al tocar una fila se abre **Editar**.
8. **Eliminar** (a 24 px): botón de texto destructivo centrado "Eliminar hábito", con confirmación.
9. Padding inferior = safe-area + 32.

- **Estado "no encontrado"** (hábito borrado): se mantiene el `Alert` actual (`create.editNotFound`) y se vuelve atrás.

## P5 · Crear / Editar hábito (modal)
Se presenta como modal de pantalla completa (`presentation: 'modal'`, se cierra deslizando hacia abajo en iOS y con el botón atrás en Android).

### Estructura
- **Barra superior de 56:** a la izquierda, el botón de texto "Cancelar"; en el centro, nada. El título va en el contenido, no en la barra.
- **Contenido** (`ScrollView` con `keyboardShouldPersistTaps="handled"` y `KeyboardAvoidingView`):
  1. Título `displayM`: "Nuevo hábito" / "Editar hábito".
  2. **Vista previa en vivo** (a 16 px): un `HabitTile` en estado pendiente, con 50 % del ancho y centrado, que refleja nombre, icono y color mientras se edita. Si el nombre está vacío, muestra el texto de ejemplo en `textSecondary`.
  3. **Nombre** (a 24 px): `TextField` (C11). Placeholder "Ej. Leer 20 páginas", máximo 40 caracteres y contador `caption` a la derecha a partir de 30.
  4. **Icono** (a 24 px): `overline` "ICONO" y el `IconPicker` (C11) con los 16 iconos de `HABIT_ICONS`.
  5. **Color** (a 24 px): `overline` "COLOR" y una fila de 8 `ColorDot`. El color se aplica al icono de la vista previa.
  6. **Frecuencia** (a 24 px): `overline` "FRECUENCIA" y dos chips: "Diario" / "Veces por semana".
     - Si es semanal, a 12 px aparece el `Stepper` de 1 a 6 con la ayuda `caption` actual (`create.frequency.perWeekHelp`).
  7. **Rutina** (a 24 px): `overline` "VINCULAR A UNA RUTINA" y la ayuda en `caption`. Debajo, un `TextField` con el prefijo fijo "Después de" en `quote` `textSecondary` dentro del campo, a la izquierda.
  8. **Recordatorios** (a 24 px): `overline` "RECORDATORIOS".
     - Los 4 chips de presets (selección múltiple).
     - Una fila "Hora personalizada" con dos `TextField` de 64 de ancho (HH : MM) y un botón secundario "Añadir".
     - Las horas añadidas aparecen como chips seleccionados con una × (área táctil de 44) para quitarlas.
     - Error en línea en `caption` `textPrimary` con el icono `CircleAlert` de 14 (no se usa rojo).
- **Pie fijo:** botón primario "Guardar hábito" / "Guardar cambios", a ancho completo con margen de 20 y a safe-area + 12 del borde inferior, sobre un fondo `bg` con un borde superior `hairline`. Se deshabilita mientras el nombre esté vacío.

### Comportamiento
- Al guardar con éxito: háptica `Success`, se cierra el modal y, en Hoy, el tile nuevo entra con `FadeIn` + escala de 0,96 a 1 (220 ms).
- Permiso de notificaciones: se mantienen el flujo y los textos actuales (`notif.priming`, `create.remindersDenied`).
- **Descartar cambios:** si hay cambios y se pulsa Cancelar o atrás, aparece un `Alert` con "¿Descartar cambios?" y las opciones Seguir editando / Descartar.

## P6 · Progreso (pestaña 2, NUEVA)

### Estructura (`ScrollView`)
1. `ScreenHeader` (C1): `overline` "ÚLTIMOS 30 DÍAS" y título "Progreso". Sin hueco a la derecha.
2. **Tarjeta resumen** (a 22 px; `surface`, borde `hairline`, radio 24, padding de 20):
   - `overline` "CUMPLIMIENTO".
   - El porcentaje en `displayXL` (`textPrimary`; en `streak` si es ≥ 80 %), con "%" en `title` a su lado.
   - Una frase en `bodySmall` `textSecondary` según el valor: menos del 40 % → "Cada día cuenta. Empieza por el más fácil."; del 40 al 79 % → "Buen ritmo. Mantén lo que funciona."; 80 % o más → "Constancia de verdad."
   - **Cálculo:** la media de `last30DaysRate` de todos los hábitos (ya existe en `buildHabitStats`).
3. **Esta semana** (a 10 px; misma tarjeta):
   - `overline` "ESTA SEMANA".
   - 7 columnas de lunes a domingo. Cada una es una barra vertical de 88 de alto máximo y 20 de ancho, con radio 6, pista `track` y relleno `inverse` = hechos de ese día / hábitos activos ese día.
   - **Qué cuenta como "activo" un día** (resuelto el 2026-11-21):
     - **Hábito diario:** cuenta en el denominador todos los días desde su fecha de creación, incluida. Si ese día está "hecho" suma también al numerador. Si está "saltado" o sin marcar, cuenta como no hecho, igual que en la tarjeta de progreso de Hoy.
     - **Hábito semanal:** solo cuenta (en numerador y denominador) los días en que está marcado como hecho. Así no penaliza los días que, por diseño, no tocaba.
     - Si un día no tiene ningún hábito activo, la barra se queda vacía (solo pista) y su etiqueta accesible es "{{día}}: sin hábitos".
   - La inicial del día va debajo en `micro`. La de hoy, en `textPrimary` `sansBold` con un punto `streak` de 4 px encima de la barra.
   - Los días futuros muestran solo la pista, con borde `hairline`.
   - Accesibilidad: cada barra es un elemento con etiqueta "lunes: 4 de 5".
4. **Tiles de resumen** (a 10 px): tres `StatTile`:
   - "Hábitos activos": el número de hábitos.
   - **"Mejor racha"**: la mejor racha **histórica** (`bestStreak`) entre los hábitos **diarios**, en días. No es la racha actual, que ya aparece en la píldora de Hoy (resuelto el 2026-11-21).
   - "Hechos en total": la suma de `totalCheckins`.
5. **Tus hábitos** (a 24 px): `overline` "TUS HÁBITOS" y una lista de filas.
   - Cada fila mide 60 como mínimo, con separador `hairline`: icono de 20 en el color del hábito, a 12 px el nombre `bodyStrong` (hasta 2 líneas) y debajo la frecuencia `caption`. A la derecha, la racha `numeralM` en `streak` (en `textSecondary` si es 0) y debajo el % de 30 días en `caption`.
   - Ordenadas por racha actual, de mayor a menor. Al tocar una fila se abre Detalle.
6. **Pie** (a 32 px): enlace de texto centrado "Privacidad · Términos" (`caption` `textSecondary`, subrayado) que abre Legal, y la versión de la app en `caption`.
7. Padding inferior de `layout.contentBottomPad`.

- **Vacío:** cabecera y una tarjeta con "Aquí verás tu progreso" en `title`, "Crea tu primer hábito y vuelve en unos días." en `bodySmall` y el botón primario "Crear hábito".

## P7 · Celebración de hito (overlay)
Se dispara igual que ahora (hitos 3, 7, 14, 30, 60, 100, 180 y 365; solo hábitos diarios; una vez por hábito y día).

- **Fondo:** a pantalla completa en `inverse` (en claro, tinta; en oscuro, papel). Es el único momento en que la pantalla se invierte, y por eso se siente especial.
- **Contenido** centrado verticalmente, con 32 de padding lateral:
  - `overline` con el nombre del hábito en mayúsculas (`onInverseSecondary`).
  - El número en `displayXL` a **120 px** (`fontSize` 120, `lineHeight` 120, `maxScale` 1.2), en color `streakOnInverse`, a 12 px.
  - "días seguidos" en `displayM` `onInverse`.
  - A 16 px, el texto `body` `onInverseSecondary`: `milestone.subtitle`, sin emoji.
  - Abajo del todo, fijo a safe-area + 24, el botón primario **invertido** (fondo `onInverse`, texto `inverse`) "¡Seguir así!"
- **Animación:**
  - Fondo: fundido de 0 a 1 en 220 ms.
  - Número: cuenta desde el hito anterior hasta el actual en 600 ms (ease-out) con escala de 0,9 a 1 (`springSoft`).
  - Textos: entran con un retraso de 120 ms (opacidad + 8 px hacia arriba).
  - Háptica `Success` al aparecer.
  - Sin confeti.
  - Con "reducir movimiento": el número aparece ya fijo y todo es fundido.
- **Accesibilidad:** al abrirse se anuncia "¡Racha de {{n}} días en {{hábito}}!" (`AccessibilityInfo.announceForAccessibility`) y el foco va al botón.

## P8 · Legal
- Barra superior con el botón icono redondo "Volver". Título `displayM` "Información legal".
- Secciones con `overline` en los títulos y texto `body` con interlineado de 24. La fecha va en `caption` `textSecondary`. El aviso (`legal.disclaimer`) va en una tarjeta `surface` con borde.
- No cambia el contenido, solo el estilo.

## P9 · Diálogos del sistema
Los `Alert` nativos se mantienen (eliminar, errores, descartar, permiso de notificaciones). No se rediseñan en v1.
