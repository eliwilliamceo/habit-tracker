# Rediseño "Papel × Noche" — Especificación v1

> Estado: **aprobada por el usuario el 2026-11-21** (dirección y propuesta visual).
> Responsable: sesión de diseño. La implementación la lleva la sesión de código.
> Mockups: https://claude.ai/artifact/6ba9b5NC9iBBKC55bUvedV. Están en las filas **"Elegida: estilo Papel + estructura Noche"** (Hoy y Detalle), **"Resto de pantallas y estados"** (Progreso, Hoy vacía, hoja de acciones, Detalle oscuro, letra grande y Crear) y **"Arranque, onboarding y celebración"**. Los mockups son una referencia visual; si alguno contradice la especificación escrita, manda la especificación.

## La idea en una frase
Una app de hábitos con voz **editorial**: papel cálido, tinta y un solo acento bermellón para las rachas. Una tipografía serif con carácter (Fraunces) en títulos y números, y una estructura moderna de tarjetas en cuadrícula con barra de pestañas flotante.

## Por qué
- El diseño anterior ("Blue + Orange") parecía **genérico**: azul, coral y 8 colores de hábito competían entre sí, y todas las tarjetas tenían sombra y barra lateral.
- Además fallaba en contraste: texto blanco sobre colores de hábito, tarjetas tintadas y el onboarding que se cortaba con letra grande.
- Este diseño reduce el color al mínimo, deja que la tipografía mande y diseña cada estado por **forma** además de por color.

## Documentos (leer en orden)
| # | Archivo | Contenido |
|---|---|---|
| 0 | [`tokens.reference.ts`](tokens.reference.ts) | **Valores exactos** (colores claro/oscuro, paleta de hábito, iconos, tipografía, espaciado, radios, elevación, movimiento), listos para copiar a `src/theme/` |
| 1 | [`01-tokens.md`](01-tokens.md) | Reglas de uso de los tokens y tabla de contraste comprobada |
| 2 | [`02-componentes.md`](02-componentes.md) | C1–C13: anatomía, medidas, estados, interacción y accesibilidad |
| 3 | [`03-pantallas.md`](03-pantallas.md) | Navegación y P1–P9: Splash, Onboarding, Hoy, Detalle, Crear/Editar, Progreso, Celebración, Legal |
| 4 | [`04-accesibilidad-movimiento.md`](04-accesibilidad-movimiento.md) | Letra grande (umbrales), TalkBack, áreas táctiles, inventario de animaciones y hápticos |
| 5 | [`05-textos.md`](05-textos.md) | Claves i18n nuevas o cambiadas (es/en) |
| — | [`assets/icon-source.svg`](assets/icon-source.svg) | Logo e icono nuevos |

## Qué cambia respecto a hoy (resumen para la sesión de código)

### Estructura
- **Pestañas:** Hoy · [+] · Progreso, con una barra flotante personalizada. Se usa `@react-navigation/bottom-tabs`, que ya está instalado.
- **Progreso** es una pantalla nueva. El enlace a Legal se mueve allí.
- **Crear/Editar** se abre como modal.
- **Hoy** pasa de lista de tarjetas a **cuadrícula de 2 columnas** de tiles. Con letra grande vuelve a ser una columna.
- Se eliminan el botón ✗ y el deslizar para borrar. "Saltar", "Editar" y "Eliminar" pasan a una hoja de acciones (pulsación larga) y al Detalle, que tiene un control segmentado **Pendiente · Hecho · Saltado**.

### Datos (cambios pequeños pero necesarios)
1. **Columna nueva `habits.icon TEXT`** (nombre del icono de lucide). La migración debe ser idempotente, con el mismo patrón `PRAGMA table_info` que `anchor`. Si es null, se usa `"Sparkles"`.
   - Añadir `icon` al tipo `Habit`, a `getAllHabits`, a create y a update.
2. **Color:** se sigue guardando un hex. Los hex antiguos se traducen **al leer** con `LEGACY_HABIT_COLORS`; la DB no se reescribe. La variante oscura sale de `HABIT_PALETTE`. El color por defecto pasa a grafito.
3. **`CreateHabit` acepta `presetName?: string`** (para las ideas del estado vacío).
4. Progreso usa datos que ya existen (`buildHabitStats`, `getAllCheckInsByHabit`). No hacen falta tablas nuevas.

### Dependencias nuevas (todas funcionan en Expo Go)
```bash
npx expo install react-native-svg expo-font @expo-google-fonts/fraunces @expo-google-fonts/inter
```

### Tema
- `colors.ts` se sustituye por los `ThemeColors` nuevos (los nombres cambian: `primary`/`accent`/`streakBg`… desaparecen).
- `tokens.ts` toma `space`, `layout`, `radius`, `elevation` y `motion`. `shadow.card` y `glow` desaparecen.
- `typography.ts` (nuevo) define `fontFamily` y `type`.
- `habitColors.ts` toma `HABIT_PALETTE`, `LEGACY_HABIT_COLORS` y `resolveHabitColor(stored, scheme)`. `mixHex` deja de usarse en pantallas.
- Se sigue el modo del sistema (claro/oscuro), como ahora.
- **Nombre de la app: HabitApp** (decisión del usuario del 2026-11-21). Hay que cambiar `app.json` → `expo.name` de "Hábitos" a "HabitApp". El `slug` no se toca, para no romper el proyecto de Expo/EAS. `splash.title` en i18n también pasa a "HabitApp", igual en es y en en.
- **Logo e icono nativo:** "la rejilla en H". Los pasos exactos están en [C13](02-componentes.md). Recuerda que el icono no se ve en Expo Go.

## Orden de implementación sugerido
1. Tema: tokens, tipografía y carga de fuentes. Durante la transición, las pantallas existentes pueden usarlos tal cual.
2. Navegación con pestañas + TabBar (C6).
3. Hoy: ScreenHeader, StreakPill, ProgressCard + ProgressRing y HabitTile con sus estados. Después, los estados de pantalla (vacío, carga, error) y la ActionSheet.
4. Detalle (P4).
5. Crear/Editar (P5), con la migración de `icon`.
6. Progreso (P6).
7. Celebración (P7), Onboarding (P2) y Splash (P1).
8. Legal (P8) y el icono nativo.
9. Pasada de accesibilidad con la lista de abajo.

## Lista de aceptación (probar en el Xiaomi con Expo Go)
- [ ] En claro y en oscuro, ninguna pantalla usa un hex fuera de `src/theme/`.
- [ ] Ningún texto queda sobre el color de un hábito; ninguna tarjeta está tintada.
- [ ] Con el tamaño de texto del sistema al **máximo**: Hoy pasa a 1 columna, nada se corta en Onboarding, Crear ni Celebración, y los botones principales siguen visibles.
- [ ] Con TalkBack se puede marcar como hecho, saltar, editar y eliminar sin hacer gestos.
- [ ] Con "Eliminar animaciones" activado (Ajustes de desarrollador), no hay muelles ni desplazamientos.
- [ ] Los estados hecho, saltado, pendiente y semana cumplida se distinguen en escala de grises.
- [ ] Con un semanal en 3/3 sin marcar hoy y todo lo demás hecho, Hoy muestra "Día completo.". Al tocar su + pasa a hecho (4/3), y al desmarcarlo vuelve a "semana cumplida" sin parpadeo.
- [ ] Todo lo pulsable mide ≥ 44 × 44.

## Fuera de alcance de v1
Temas de color extra (IAP), widgets, rediseñar los `Alert` nativos y un selector de semana para ver días pasados en Hoy.

## Dudas durante la implementación
Si algo no está especificado aquí, la sesión de código **no lo inventa**: deja una nota en la carpeta compartida de sesiones o pregunta. La sesión de diseño la responderá y actualizará este documento.
