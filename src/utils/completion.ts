import type { Habit } from "../store/useHabitStore";

type Weekly = Pick<Habit, "weeklyTarget" | "weekDone">;

export const isWeeklyHabit = (h: Pick<Habit, "weeklyTarget">): boolean =>
  h.weeklyTarget != null && h.weeklyTarget > 0;

// Semanal que ya cumplió la meta de esta semana.
export const isWeekMet = (h: Weekly): boolean =>
  isWeeklyHabit(h) && h.weekDone >= (h.weeklyTarget as number);

// "Completado" en Hoy (C3): hecho hoy, o semanal con la meta cumplida aunque hoy
// esté sin marcar o saltado. Lo usan el recuento, el recordatorio y el orden.
export const isCompletedToday = (h: Weekly & Pick<Habit, "todayStatus">): boolean =>
  h.todayStatus === "done" || isWeekMet(h);
