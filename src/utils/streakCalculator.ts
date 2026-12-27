import { localDateStr } from "./date";
import type { CheckMark } from "./habitStats";

// Racha de los hábitos DIARIOS, en días. Hecho suma 1; saltado se atraviesa sin
// sumar ni romper; un día pasado sin marcar la rompe. (La semanal: frequency.ts.)

// Tramo de días seguidos con marca (hecha o saltada).
type Run = {
  firstDone: string | null; // identifica la racha (null si solo hay saltados)
  end: string;
  count: number; // solo días hechos
};

const daysBetween = (a: string, b: string): number =>
  Math.round(
    (new Date(b + "T00:00:00").getTime() - new Date(a + "T00:00:00").getTime()) / 86400000,
  );

const buildRuns = (marks: CheckMark[], today: string): Run[] => {
  const sorted = marks.filter((m) => m.date <= today).sort((a, b) => a.date.localeCompare(b.date));
  const runs: Run[] = [];
  for (const m of sorted) {
    let run = runs[runs.length - 1];
    if (!run || daysBetween(run.end, m.date) > 1) {
      run = { firstDone: null, end: m.date, count: 0 };
      runs.push(run);
    }
    run.end = m.date;
    if (m.status === "done") {
      run.count++;
      run.firstDone ??= m.date;
    }
  }
  return runs;
};

export type StreakSummary = {
  current: number;
  best: number; // nunca menor que current
  // Primer día hecho de la racha actual; null si es 0.
  startedOn: string | null;
};

export const summarizeStreak = (marks: CheckMark[]): StreakSummary => {
  const today = localDateStr();
  const runs = buildRuns(marks, today);
  const last = runs[runs.length - 1];
  // Hoy aún sin marcar no rompe la racha: vale que el tramo acabe ayer.
  const alive = last && daysBetween(last.end, today) <= 1 ? last : null;
  return {
    current: alive?.count ?? 0,
    best: runs.reduce((max, r) => Math.max(max, r.count), 0),
    startedOn: alive?.firstDone ?? null,
  };
};
