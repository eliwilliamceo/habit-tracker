// Tokens de diseño "Papel × Noche" (design/tokens.reference.ts).
// No hay sombras en tarjetas: solo flotan la barra de pestañas y las hojas.

// Espaciado (base 4)
export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  14: 56,
} as const;

export const layout = {
  screenX: 20, // margen lateral de todas las pantallas
  screenTop: 12, // bajo el safe-area superior
  gridGap: 12, // hueco entre tiles
  sectionGap: 14, // entre bloques grandes (tarjeta → cuadrícula)
  tabBarHeight: 68,
  tabBarBottom: 12, // separación sobre el safe-area inferior
  contentBottomPad: 68 + 12 + 24, // padding inferior de listas bajo la barra
  minTouch: 44,
} as const;

export const radius = {
  xs: 6, // celdas del calendario
  sm: 12, // chips, inputs
  md: 16, // cuadrado del icono de hábito (48px)
  lg: 18, // tiles de estadística
  xl: 22, // tiles de hábito
  xxl: 24, // tarjetas grandes, hoja inferior (esquinas superiores)
  pill: 999,
} as const;

export const elevation = {
  floatingLight: {
    shadowColor: "#1A1814",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  floatingDark: { shadowOpacity: 0, elevation: 0 }, // en oscuro basta el borde
} as const;

export const icon = {
  size: { s: 16, m: 20, l: 24 },
  strokeWidth: 1.75, // iconos generales (lucide `strokeWidth`)
  strokeWidthCheck: 3, // check dentro del badge de 28px
} as const;

export const motion = {
  fast: 150, // cambios de color/opacidad
  base: 220, // transiciones de estado del tile
  slow: 420, // anillo de progreso, barra de hito
  spring: { damping: 14, stiffness: 180, mass: 1 }, // pulsación del check
  springSoft: { damping: 18, stiffness: 120, mass: 1 }, // entrada de la celebración
  pressScale: 0.97, // escala al presionar un tile/botón
} as const;
