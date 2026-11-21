export type ThemeColors = {
  primary: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  textMain: string;
  textSecondary: string;
  accent: string;
  error: string;
  border: string;
  warning: string;

  streakBg: string;
  streakFg: string;
  reminderBg: string;
  reminderFg: string;

  cardPressedBg: string;
};

// Esquema "Blue + Orange" estilo fintech/mobility (ref: app "Ride the city").
//   AZUL ELÉCTRICO (primary) → dominante: botones, FAB, chips, recordatorios, UI.
//   NARANJA CORAL (accent)   → pop puntual: logro/progreso = completado + racha.
// Fondos blancos y aireados; rojo = destructivo/error; ámbar = warnings.
export const lightColors: ThemeColors = {
  primary: "#2D5BFF", // electric royal blue
  background: "#F8FAFC", // slate-50, casi blanco
  surface: "#FFFFFF",
  surfaceAlt: "#EDF2FF", // azul muy claro (aire)
  textMain: "#1B2436", // navy-slate
  textSecondary: "#64748B", // slate-500
  accent: "#FF6B3D", // coral orange (pop)
  error: "#EF4444", // red-500
  border: "#E7ECF3", // borde frío y suave
  warning: "#F59E0B", // amber-500

  streakBg: "#FFEAD9", // coral muy claro
  streakFg: "#F2622E", // coral intenso
  reminderBg: "#EDF2FF", // azul muy claro
  reminderFg: "#2D5BFF", // electric blue

  cardPressedBg: "#F1F5F9", // slate-100
};

export const darkColors: ThemeColors = {
  primary: "#3D67FF", // electric blue (legible con texto blanco en oscuro)
  background: "#0B1220", // deep navy
  surface: "#161F33",
  surfaceAlt: "#1E2A44",
  textMain: "#F1F5F9",
  textSecondary: "#94A3B8",
  accent: "#FF7A4D", // coral, un punto más claro para fondo oscuro
  error: "#F87171", // red-400
  border: "#2A3654",
  warning: "#FBBF24", // amber-400

  streakBg: "rgba(255, 107, 61, 0.18)", // coral overlay
  streakFg: "#FFB088", // coral claro
  reminderBg: "rgba(61, 103, 255, 0.2)", // blue overlay
  reminderFg: "#9DB4FF", // blue claro

  cardPressedBg: "#1E2A44",
};
