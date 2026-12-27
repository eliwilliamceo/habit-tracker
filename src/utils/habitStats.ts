import { localDateStr } from "./date";
import { summarizeStreak } from "./streakCalculator";
import { calculateWeeklyStreak, bestWeeklyStreak } from "./frequency";

const todayDate = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// Una marca almacenada en checkins. La AUSENCIA de fila para un día = 'pending'
// (no aparece en este array).
export type CheckMark = { date: string; status: "done" | "skipped" };

export interface HeatmapCell {
  date: string;
  // "before" = día anterior a la creación del hábito y sin marca.
  state: "done" | "skipped" | "empty" | "future" | "before";
  isToday: boolean;
}

export interface HabitStats {
  currentStreak: number;
  bestStreak: number;
  totalCheckins: number;
  last30DaysRate: number; // 0-1
  last30DaysCount: number;
  // 5 filas × 7 columnas, alineado a Lunes-Domingo.
  heatmap: HeatmapCell[][];
}

const buildHeatmap = (
  doneSet: Set<string>,
  skippedSet: Set<string>,
  createdOn: string | null,
  weeks = 5,
): HeatmapCell[][] => {
  const today = todayDate();
  const todayStr = localDateStr(today);

  // dayOfWeek: 0=Dom ... 6=Sáb. Semana ES empieza Lunes.
  const dayOfWeek = today.getDay();
  const daysToSunday = (7 - dayOfWeek) % 7;
  const lastDayOfGrid = new Date(today);
  lastDayOfGrid.setDate(today.getDate() + daysToSunday);

  const totalCells = weeks * 7;
  const grid: HeatmapCell[] = [];
  for (let i = totalCells - 1; i >= 0; i--) {
    const d = new Date(lastDayOfGrid);
    d.setDate(lastDayOfGrid.getDate() - i);
    const dateStr = localDateStr(d);
    const state: HeatmapCell["state"] =
      d > today
        ? "future"
        : doneSet.has(dateStr)
          ? "done"
          : skippedSet.has(dateStr)
            ? "skipped"
            : createdOn != null && dateStr < createdOn && dateStr !== todayStr
              ? "before"
              : "empty";
    grid.push({ date: dateStr, state, isToday: dateStr === todayStr });
  }

  const rows: HeatmapCell[][] = [];
  for (let i = 0; i < weeks; i++) {
    rows.push(grid.slice(i * 7, (i + 1) * 7));
  }
  return rows;
};

export const buildHabitStats = (
  marks: CheckMark[],
  weeklyTarget?: number | null,
  createdOn?: string | null,
): HabitStats => {
  const doneDates = marks.filter((m) => m.status === "done").map((m) => m.date);
  const skippedDates = marks
    .filter((m) => m.status === "skipped")
    .map((m) => m.date);
  const doneSet = new Set(doneDates);
  const skippedSet = new Set(skippedDates);

  // Días "done" en los últimos 30 (no en el futuro)
  const today = todayDate();
  let last30Count = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    if (doneSet.has(localDateStr(d))) last30Count++;
  }

  // Hábito semanal → racha en SEMANAS; diario → racha en DÍAS.
  const isWeekly = weeklyTarget != null && weeklyTarget > 0;
  const { current: currentStreak, best: bestStreak } = isWeekly
    ? {
        current: calculateWeeklyStreak(doneDates, weeklyTarget as number),
        best: bestWeeklyStreak(doneDates, weeklyTarget as number),
      }
    : summarizeStreak(marks);

  return {
    currentStreak,
    bestStreak,
    totalCheckins: doneDates.length,
    last30DaysCount: last30Count,
    // Semanal: contra lo esperado en 30 días (target × 30/7), no contra 30
    last30DaysRate: isWeekly
      ? Math.min(1, last30Count / (((weeklyTarget as number) * 30) / 7))
      : last30Count / 30,
    heatmap: buildHeatmap(doneSet, skippedSet, createdOn ?? null),
  };
};
