// Hitos de racha. Mezcla de wins tempranos frecuentes (motivación inicial)
// y metas grandes (compromiso a largo plazo). Refuerzo positivo = ADN del producto.
export const MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365] as const;

// ¿La racha actual coincide EXACTAMENTE con un hito? (para disparar la celebración)
export const isMilestone = (streak: number): boolean =>
  (MILESTONES as readonly number[]).includes(streak);

// Próximo hito estrictamente mayor que la racha (null si ya superó el último).
export const getNextMilestone = (streak: number): number | null => {
  for (const m of MILESTONES) if (m > streak) return m;
  return null;
};

// Hito alcanzado más alto que sea <= racha (0 si aún no llegó a ninguno).
export const getReachedMilestone = (streak: number): number => {
  let reached = 0;
  for (const m of MILESTONES) if (m <= streak) reached = m;
  return reached;
};
