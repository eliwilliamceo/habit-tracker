import { localDateStr } from "./date";

export const calculateStreak = (checkinDates: string[]): number => {
  if (checkinDates.length === 0) return 0;

  const set = new Set(checkinDates);

  // Hoy en hora LOCAL (no UTC)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  // Hoy aún pendiente no rompe la racha: se cuenta desde ayer
  const start = set.has(localDateStr(today)) ? today : yesterday;

  let streak = 0;
  const cur = new Date(start);
  while (set.has(localDateStr(cur))) {
    streak++;
    cur.setDate(cur.getDate() - 1);
  }
  return streak;
};
