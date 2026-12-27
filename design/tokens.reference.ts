// ─────────────────────────────────────────────────────────────────────────────
// TOKENS DE REFERENCIA — Rediseño "Papel × Noche" (v1, 2026-11-21)
//
// Este archivo NO se importa desde la app. Es la fuente de verdad de valores
// para que la sesión de código los copie a `src/theme/` (colors.ts, tokens.ts,
// habitColors.ts, typography.ts nuevo). Cualquier valor que no esté aquí ni en
// los .md de esta carpeta, NO existe en el diseño: pregúntalo antes de inventarlo.
// ─────────────────────────────────────────────────────────────────────────────

// ── 1. COLOR ────────────────────────────────────────────────────────────────
// Nombres semánticos. El código NUNCA usa un hex suelto en pantallas.
export type ThemeColors = {
  bg: string;              // fondo de pantalla
  surface: string;         // tarjetas, tiles pendientes, barra de pestañas, inputs
  hairline: string;        // bordes de 1px y separadores (decorativo)
  track: string;           // pista de anillo/barras, celda vacía del calendario, tile "semana cumplida"
  textPrimary: string;     // texto principal, iconos, borde del check pendiente
  textSecondary: string;   // texto secundario, labels, pestaña inactiva
  inverse: string;         // relleno "hecho", botón primario, FAB
  onInverse: string;       // texto/icono sobre `inverse`
  onInverseSecondary: string; // texto secundario sobre `inverse`
  streak: string;          // números y llama de racha sobre bg/surface
  streakOnInverse: string; // números de racha sobre `inverse`
  skipped: string;         // borde discontinuo de "saltado" (UI, ≥3:1)
  danger: string;          // texto de acciones destructivas ("Eliminar")
  scrim: string;           // fondo detrás de hojas inferiores y modales
};

export const lightColors: ThemeColors = {
  bg: "#F4F1EA",
  surface: "#FBFAF6",
  hairline: "#DDD7CA",
  track: "#E6E1D6",
  textPrimary: "#1A1814",
  textSecondary: "#5E594F",
  inverse: "#1A1814",
  onInverse: "#F4F1EA",
  onInverseSecondary: "#CFC8BA",
  streak: "#B8321A",
  streakOnInverse: "#E8664A",
  skipped: "#8C8576",
  danger: "#A8251A",
  scrim: "rgba(26, 24, 20, 0.45)",
};

export const darkColors: ThemeColors = {
  bg: "#16140F",
  surface: "#211E18",
  hairline: "#34302A",
  track: "#2C2821",
  textPrimary: "#EFEADF",
  textSecondary: "#A39C8E",
  inverse: "#EFEADF",
  onInverse: "#16140F",
  onInverseSecondary: "#4A453C",
  streak: "#E8664A",
  streakOnInverse: "#B8321A",
  skipped: "#6E685C",
  danger: "#F07A6A",
  scrim: "rgba(0, 0, 0, 0.6)",
};

// ── 2. COLOR POR HÁBITO ────────────────────────────────────────────────────
// Solo tiñe el ICONO del hábito (tile pendiente, cabecera de Detalle no, ver
// screens.md) y el punto de color en Crear/Editar. Nunca fondos ni texto largo.
// En DB se sigue guardando el hex CLARO; el oscuro se obtiene con la tabla.
export const HABIT_PALETTE = [
  { id: "bermellon", light: "#B8321A", dark: "#E8664A" },
  { id: "pino",      light: "#2F5D50", dark: "#6FB39F" },
  { id: "indigo",    light: "#34508C", dark: "#8FA6E0" },
  { id: "ocre",      light: "#8A6A1F", dark: "#D4AE5A" },
  { id: "ciruela",   light: "#6B3E75", dark: "#C49ACF" },
  { id: "teal",      light: "#1F6A73", dark: "#6CB8C1" },
  { id: "rosa",      light: "#A3375F", dark: "#E38AAB" },
  { id: "grafito",   light: "#4A453C", dark: "#BDB5A6" },
] as const;

export const DEFAULT_HABIT_COLOR = "#4A453C"; // grafito: neutro, no compite con la racha

// Hex ya guardados en DB (paleta antigua y legacy) → hex claro nuevo.
export const LEGACY_HABIT_COLORS: Record<string, string> = {
  "#E8501F": "#B8321A", "#FF6B3D": "#B8321A", "#EF4444": "#B8321A",
  "#2D5BFF": "#34508C",
  "#8B5CF6": "#6B3E75",
  "#EC4899": "#A3375F",
  "#D97706": "#8A6A1F", "#F59E0B": "#8A6A1F",
  "#059669": "#2F5D50", "#10B981": "#2F5D50",
  "#0D9488": "#1F6A73", "#14B8A6": "#1F6A73",
};

// resolveHabitColor(stored, scheme): normaliza mayúsculas, aplica LEGACY,
// cae a DEFAULT si null/vacío/desconocido, y devuelve .light o .dark.

// ── 3. ICONO POR HÁBITO (NUEVO campo `icon` en DB) ─────────────────────────
// Nombres de componentes de lucide-react-native. Guardar el string en DB.
export const HABIT_ICONS = [
  "Sparkles",   // default
  "Droplet", "BookOpen", "Dumbbell", "Footprints", "Bike",
  "Moon", "Sun", "BedDouble", "Brain", "Leaf", "Apple",
  "Pill", "PenLine", "Music", "Heart",
] as const;
export const DEFAULT_HABIT_ICON = "Sparkles";

// ── 4. TIPOGRAFÍA ───────────────────────────────────────────────────────────
// Paquetes: @expo-google-fonts/fraunces + @expo-google-fonts/inter (+ expo-font).
// En Android `fontWeight` NO elige la variante: usar SIEMPRE fontFamily exacta.
export const fontFamily = {
  serif: "Fraunces_400Regular",
  serifMedium: "Fraunces_500Medium",
  serifSemiBold: "Fraunces_600SemiBold",
  serifItalic: "Fraunces_400Regular_Italic",
  serifMediumItalic: "Fraunces_500Medium_Italic", // solo para el nombre "HabitApp"
  sans: "Inter_400Regular",
  sansMedium: "Inter_500Medium",
  sansSemiBold: "Inter_600SemiBold",
  sansBold: "Inter_700Bold",
} as const;

// maxScale = maxFontSizeMultiplier a pasar al <Text>. undefined = sin límite.
export const type = {
  displayXL: { fontFamily: fontFamily.serif,        fontSize: 76, lineHeight: 80, letterSpacing: -3,   maxScale: 1.3 }, // racha en Detalle, número del hito
  displayL:  { fontFamily: fontFamily.serifMedium,  fontSize: 34, lineHeight: 40, letterSpacing: -0.6, maxScale: 1.6 }, // "Hoy", "Progreso", onboarding
  displayM:  { fontFamily: fontFamily.serifMedium,  fontSize: 28, lineHeight: 34, letterSpacing: -0.5, maxScale: 1.6 }, // título de Detalle, Crear
  title:     { fontFamily: fontFamily.serifMedium,  fontSize: 21, lineHeight: 26, letterSpacing: -0.3 },                 // frase de la tarjeta de progreso
  numeralL:  { fontFamily: fontFamily.serifMedium,  fontSize: 28, lineHeight: 32, letterSpacing: -0.5, maxScale: 1.5 }, // "3/5" del anillo
  numeralM:  { fontFamily: fontFamily.serif,        fontSize: 24, lineHeight: 28, letterSpacing: -0.3, maxScale: 1.5 }, // stats
  numeralS:  { fontFamily: fontFamily.serif,        fontSize: 16, lineHeight: 20, letterSpacing: 0 },                    // racha dentro del tile
  bodyStrong:{ fontFamily: fontFamily.sansSemiBold, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },                 // nombre del hábito, botones
  body:      { fontFamily: fontFamily.sans,         fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  bodySmall: { fontFamily: fontFamily.sans,         fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  caption:   { fontFamily: fontFamily.sans,         fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  quote:     { fontFamily: fontFamily.serifItalic,  fontSize: 14, lineHeight: 20, letterSpacing: 0 },                    // "después de cenar"
  overline:  { fontFamily: fontFamily.sansSemiBold, fontSize: 12, lineHeight: 16, letterSpacing: 1.4 },                  // SIEMPRE en mayúsculas (toUpperCase en código, no en i18n)
  micro:     { fontFamily: fontFamily.sansSemiBold, fontSize: 11, lineHeight: 14, letterSpacing: 0.2 },                  // etiquetas de pestaña, iniciales de día
  wordmark:  { fontFamily: fontFamily.serifMediumItalic, fontSize: 32, lineHeight: 38, letterSpacing: -0.6, maxScale: 1.3 }, // nombre "HabitApp" (splash; junto al logo a 28 / −0,5)
} as const;
// Los numerales usan fontVariant: ["tabular-nums"] cuando cambian en vivo.

// ── 5. ESPACIADO (base 4) ───────────────────────────────────────────────────
export const space = {
  0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 14: 56,
} as const;
export const layout = {
  screenX: 20,          // margen lateral de todas las pantallas
  screenTop: 12,        // bajo el safe-area superior
  gridGap: 12,          // hueco entre tiles
  sectionGap: 14,       // entre bloques grandes (tarjeta → cuadrícula)
  tabBarHeight: 68,
  tabBarBottom: 12,     // separación sobre el safe-area inferior
  contentBottomPad: 68 + 12 + 24, // padding inferior de listas para no quedar bajo la barra
  minTouch: 44,
} as const;

// ── 6. RADIOS ───────────────────────────────────────────────────────────────
export const radius = {
  xs: 6,     // celdas del calendario
  sm: 12,    // chips, inputs
  md: 16,    // cuadrado del icono de hábito (48px)
  lg: 18,    // tiles de estadística
  xl: 22,    // tiles de hábito
  xxl: 24,   // tarjetas grandes, hoja inferior (esquinas superiores)
  pill: 999,
} as const;

// ── 7. ELEVACIÓN ────────────────────────────────────────────────────────────
// Editorial = planos con borde. Solo flotan la barra de pestañas y las hojas.
export const elevation = {
  floatingLight: {
    shadowColor: "#1A1814", shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08, shadowRadius: 24, elevation: 8,
  },
  floatingDark: { shadowOpacity: 0, elevation: 0 }, // en oscuro basta el borde hairline
} as const;
// Se ELIMINAN: shadow.card y glow() del diseño anterior.

// ── 8. ICONOGRAFÍA ──────────────────────────────────────────────────────────
export const icon = {
  size: { s: 16, m: 20, l: 24 },
  strokeWidth: 1.75,       // iconos generales (lucide `strokeWidth`)
  strokeWidthCheck: 3,     // check dentro del badge de 28px
} as const;

// ── 9. MOVIMIENTO ───────────────────────────────────────────────────────────
export const motion = {
  fast: 150,     // cambios de color/opacidad
  base: 220,     // transiciones de estado del tile
  slow: 420,     // anillo de progreso, barra de hito
  spring: { damping: 14, stiffness: 180, mass: 1 },   // pulsación del check
  springSoft: { damping: 18, stiffness: 120, mass: 1 }, // entrada de la celebración
  pressScale: 0.97, // escala al presionar un tile/botón
} as const;
