# 04 · Accesibilidad, letra grande y movimiento

## Contraste
- Todo el texto cumple ≥ 4,5:1 y los iconos o bordes que indican estado ≥ 3:1, en claro y en oscuro. La tabla está en [01-tokens](01-tokens.md).
- **Prohibido:** texto blanco sobre el color de un hábito, tiñir tarjetas con el color del hábito (`mixHex` deja de usarse en pantallas) y comunicar un estado **solo** con color.
- **Cada estado se distingue por forma además de por color:**
  - hecho = relleno sólido + check
  - saltado = borde discontinuo + la palabra "SALTADO"
  - pendiente = círculo vacío
  - semana cumplida (semanales) = círculo con un + y un check junto a "3/3 esta semana"

## Letra grande (Xiaomi: Ajustes → Pantalla → Tamaño del texto)
Se lee `const { fontScale } = useWindowDimensions()`. Se definen dos umbrales:

| `fontScale` | Cambios |
|---|---|
| < 1,3 | Diseño base |
| ≥ 1,3 | **Hoy:** la cuadrícula pasa a **1 columna**. Los tiles se ven en horizontal: icono a la izquierda, nombre y meta en el centro, check a la derecha, `minHeight` de 76. **Cabecera:** el `StreakPill` baja bajo el título. **StatTile:** se apilan. **Onboarding:** la ilustración se reduce al 60 %. **Detalle:** el control "Hoy" pasa a 3 filas (radio). |
| ≥ 1,6 | Además: el `ProgressRing` baja a 80 px y la frase pasa debajo del anillo. Las etiquetas de la TabBar se ocultan y se quedan solo los iconos (la etiqueta accesible se mantiene). |

**Reglas generales:**
- Ningún contenedor con texto tiene `height` fijo: solo `minHeight`.
- Ningún `Text` lleva `numberOfLines` sin una alternativa por encima de 1,3. Por debajo, el nombre de los tiles se limita a 2 líneas.
- Los números grandes usan `maxFontSizeMultiplier` (campo `maxScale` en `type`) para no desbordar: la racha del Detalle está limitada a 1,3 y la de la celebración a 1,2. El texto normal no se limita.
- Todo lo que pueda crecer va dentro de un `ScrollView`, y los botones principales quedan fijos fuera (Onboarding, Crear, Celebración).
- Hay que probar en el Xiaomi con el tamaño de texto al máximo, en las pantallas Hoy, Onboarding, Crear y Celebración.

## Lectores de pantalla (TalkBack)
- Todo control tiene `accessibilityRole` y una etiqueta en el idioma activo (las claves `a11y.*` están en [05-textos](05-textos.md)).
- Los iconos decorativos llevan `accessibilityElementsHidden` / `importantForAccessibility="no"`.
- **Orden de lectura en Hoy:** cabecera → tarjeta de progreso → tiles en orden de lectura → TabBar.
- Los gestos tienen alternativa: la pulsación larga equivale a `accessibilityActions`, y deslizar en el onboarding se puede sustituir por el botón "Siguiente".
- Al cambiar un estado se anuncia el resultado ("Leer 20 páginas, hecho"). Si al desmarcar o quitar "saltado" un semanal sigue con la meta cumplida, se anuncia "Gimnasio, semana cumplida", no "pendiente".

## Áreas táctiles
- El mínimo es 44 × 44 en todo lo pulsable, incluidos el CheckBadge (dibujado a 28), los ColorDot (32) y la × de los chips (usar `hitSlop`).
- Entre dos controles pulsables vecinos hay al menos 8 px.

## Movimiento
- Se respeta **"reducir movimiento"**: `useReducedMotion()` de Reanimated. Con él activo:
  - no hay muelles ni desplazamientos;
  - los cambios son fundidos de 150 ms o instantáneos;
  - la celebración muestra el número ya fijo.
- **Duraciones:** `fast` 150, `base` 220 y `slow` 420. Las curvas son ease-out (`Easing.out(Easing.cubic)`), y los muelles salen de `motion.spring`.
- **Inventario completo de animaciones** (no añadir otras sin pasar por diseño):

| Dónde | Qué | Duración |
|---|---|---|
| HabitTile | Cruce de color de fondo y borde | 220 |
| CheckBadge | Escala 0,82 → 1 con muelle | `spring` |
| Tile presionado | Escala 0,97 | 120 |
| Recolocar tiles | `LinearTransition` con 800 ms de retraso | 220 |
| ProgressRing | `strokeDashoffset` | 420 |
| Barra de hito | Ancho | 420 |
| ActionSheet | Deslizar desde abajo + fundido del scrim | 220 |
| Esqueletos | Pulso de opacidad 1 ↔ 0,6 | 900, en bucle |
| Splash | Fondo del logo, celdas una a una (7 × 50 ms de separación), texto | 220 / 160 por celda / 220 |
| Celebración | Fondo, número y textos | 220 / 600 / +120 |
| Tile nuevo | FadeIn + escala 0,96 → 1 | 220 |

## Hápticos (`expo-haptics`)
| Acción | Háptico |
|---|---|
| Marcar como hecho | `notificationAsync(Success)` |
| Desmarcar | `impactAsync(Light)` |
| Saltar o quitar "saltado" | `impactAsync(Medium)` |
| Abrir la hoja con pulsación larga | `impactAsync(Medium)` |
| Guardar hábito | `notificationAsync(Success)` |
| Celebración | `notificationAsync(Success)` |
