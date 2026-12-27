// Color por hábito (design/tokens.reference.ts §2).
// Solo tiñe el ICONO del hábito y el punto de color en Crear/Editar:
// nunca fondos, bordes de tarjeta ni texto.
// En DB se guarda el hex CLARO; la variante oscura sale de la paleta.
export const HABIT_PALETTE = [
  { id: "bermellon", light: "#B8321A", dark: "#E8664A" },
  { id: "pino", light: "#2F5D50", dark: "#6FB39F" },
  { id: "indigo", light: "#34508C", dark: "#8FA6E0" },
  { id: "ocre", light: "#8A6A1F", dark: "#D4AE5A" },
  { id: "ciruela", light: "#6B3E75", dark: "#C49ACF" },
  { id: "teal", light: "#1F6A73", dark: "#6CB8C1" },
  { id: "rosa", light: "#A3375F", dark: "#E38AAB" },
  { id: "grafito", light: "#4A453C", dark: "#BDB5A6" },
] as const;

export type HabitPaletteEntry = (typeof HABIT_PALETTE)[number];

// Grafito: neutro, no compite con la racha.
export const DEFAULT_HABIT_COLOR = "#4A453C";

// Hex ya guardados en DB (paletas anteriores) → hex claro nuevo.
// La DB no se reescribe: la traducción se hace al leer.
export const LEGACY_HABIT_COLORS: Record<string, string> = {
  "#E8501F": "#B8321A",
  "#FF6B3D": "#B8321A",
  "#EF4444": "#B8321A",
  "#2D5BFF": "#34508C",
  "#8B5CF6": "#6B3E75",
  "#EC4899": "#A3375F",
  "#D97706": "#8A6A1F",
  "#F59E0B": "#8A6A1F",
  "#059669": "#2F5D50",
  "#10B981": "#2F5D50",
  "#0D9488": "#1F6A73",
  "#14B8A6": "#1F6A73",
};

const byLight = new Map<string, HabitPaletteEntry>(
  HABIT_PALETTE.map((p) => [p.light, p]),
);

const DEFAULT_ENTRY = byLight.get(DEFAULT_HABIT_COLOR)!;

// Entrada de paleta de un color guardado: normaliza mayúsculas, aplica LEGACY
// y cae al default si es null, vacío o desconocido.
export const habitPaletteEntry = (stored?: string | null): HabitPaletteEntry => {
  if (!stored) return DEFAULT_ENTRY;
  const upper = stored.toUpperCase();
  const mapped = LEGACY_HABIT_COLORS[upper] ?? upper;
  return byLight.get(mapped) ?? DEFAULT_ENTRY;
};

// Hex claro canónico de un color guardado (lo que se escribe en DB al editar).
export const normalizeHabitColor = (stored?: string | null): string =>
  habitPaletteEntry(stored).light;

// Color efectivo para pintar el icono del hábito en el esquema activo.
export const resolveHabitColor = (
  stored: string | null | undefined,
  scheme: "light" | "dark",
): string => habitPaletteEntry(stored)[scheme];
