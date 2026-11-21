import { localDateStr } from "./date";

// Fecha (local, medianoche) del LUNES de la semana que contiene `d`.
const mondayOf = (d: Date): Date => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  const day = x.getDay(); // 0=Dom..6=Sáb
  const diff = day === 0 ? 6 : day - 1; // días transcurridos desde el lunes
  x.setDate(x.getDate() - diff);
  return x;
};

const mondayKeyOf = (dateStr: string): string =>
  localDateStr(mondayOf(new Date(dateStr + "T00:00:00")));

export const currentWeekMondayKey = (): string =>
  localDateStr(mondayOf(new Date()));

// Cuenta de 'done' agrupada por semana (clave = lunes de esa semana).
const weeklyCounts = (doneDates: string[]): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const d of doneDates) {
    const k = mondayKeyOf(d);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return counts;
};

// Cuántos 'done' llevas en la semana actual.
export const doneThisWeek = (doneDates: string[]): number =>
  weeklyCounts(doneDates).get(currentWeekMondayKey()) ?? 0;

// Racha en SEMANAS: semanas consecutivas que cumplieron el target.
// La semana actual NO rompe la racha si aún no llega al target (en progreso).
export const calculateWeeklyStreak = (
  doneDates: string[],
  target: number,
): number => {
  if (target <= 0) return 0;
  const counts = weeklyCounts(doneDates);
  const cursor = mondayOf(new Date());
  if ((counts.get(localDateStr(cursor)) ?? 0) < target) {
    cursor.setDate(cursor.getDate() - 7); // semana en progreso → cuenta desde la anterior
  }
  let streak = 0;
  while ((counts.get(localDateStr(cursor)) ?? 0) >= target) {
    streak++;
    cursor.setDate(cursor.getDate() - 7);
  }
  return streak;
};

// Mejor racha histórica de semanas consecutivas que cumplieron el target.
export const bestWeeklyStreak = (
  doneDates: string[],
  target: number,
): number => {
  if (target <= 0 || doneDates.length === 0) return 0;
  const passing = [...weeklyCounts(doneDates).entries()]
    .filter(([, c]) => c >= target)
    .map(([k]) => k)
    .sort();
  if (passing.length === 0) return 0;
  let best = 1;
  let cur = 1;
  for (let i = 1; i < passing.length; i++) {
    const prev = new Date(passing[i - 1] + "T00:00:00");
    const next = new Date(passing[i] + "T00:00:00");
    const diffWeeks = Math.round(
      (next.getTime() - prev.getTime()) / (7 * 86400000),
    );
    cur = diffWeeks === 1 ? cur + 1 : 1;
    if (cur > best) best = cur;
  }
  return best;
};
