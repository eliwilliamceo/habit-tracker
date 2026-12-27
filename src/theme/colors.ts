// Colores semánticos del rediseño "Papel × Noche" (design/tokens.reference.ts).
// Las pantallas NUNCA usan un hex suelto: siempre un nombre de aquí.
export type ThemeColors = {
  bg: string; // fondo de pantalla
  surface: string; // tarjetas, tiles pendientes, barra de pestañas, inputs
  hairline: string; // bordes de 1px y separadores (decorativo)
  track: string; // pista de anillo/barras, celda vacía del calendario
  textPrimary: string; // texto principal, iconos, borde del check pendiente
  textSecondary: string; // texto secundario, labels, pestaña inactiva
  inverse: string; // relleno "hecho", botón primario, FAB
  onInverse: string; // texto/icono sobre `inverse`
  onInverseSecondary: string; // texto secundario sobre `inverse`
  streak: string; // números y llama de racha sobre bg/surface
  streakOnInverse: string; // números de racha sobre `inverse`
  skipped: string; // borde discontinuo de "saltado" (UI, ≥3:1)
  danger: string; // texto de acciones destructivas ("Eliminar")
  scrim: string; // fondo detrás de hojas inferiores y modales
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
