// Paleta curada para personalizar el color de cada hábito.
// Todos los tonos llegan a ≥3:1 (WCAG, iconos) con un check/ícono BLANCO encima.
// El primero (coral) es el default: una versión más oscura del accent de la app.
export const HABIT_COLORS = [
  "#E8501F", // coral (default) 3.75:1
  "#2D5BFF", // azul 5.18:1
  "#8B5CF6", // violeta 4.23:1
  "#EC4899", // rosa 3.53:1
  "#EF4444", // rojo 3.76:1
  "#D97706", // ámbar 3.19:1
  "#059669", // esmeralda 3.77:1
  "#0D9488", // teal 3.74:1
] as const;

// Tonos anteriores (bajo contraste) ya guardados en DB → su reemplazo
const LEGACY_COLORS: Record<string, string> = {
  "#FF6B3D": "#E8501F",
  "#F59E0B": "#D97706",
  "#10B981": "#059669",
  "#14B8A6": "#0D9488",
};

export const DEFAULT_HABIT_COLOR = HABIT_COLORS[0];

// Color efectivo de un hábito (cae al default si está vacío/null).
export const resolveHabitColor = (color?: string | null): string =>
  color && color.length > 0 ? (LEGACY_COLORS[color.toUpperCase()] ?? color) : DEFAULT_HABIT_COLOR;

// Mezcla dos colores hex de 6 dígitos (#RRGGBB) por un factor t (0=a, 1=b).
// Sirve para teñir una superficie con el color del hábito SIN perder contraste:
// p.ej. mixHex(surface, habitColor, 0.12) = superficie con un 12% de color.
export const mixHex = (a: string, b: string, t: number): string => {
  const parse = (h: string) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const ca = parse(a);
  const cb = parse(b);
  const mixed = ca.map((c, i) => Math.round(c + (cb[i] - c) * t));
  return "#" + mixed.map((c) => c.toString(16).padStart(2, "0")).join("");
};
