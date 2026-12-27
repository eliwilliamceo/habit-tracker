// Cambio de estado de hoy, compartido por Hoy y Detalle: serializa los toques por
// hábito, da la háptica, anuncia el resultado y detecta los hitos.
import React from "react";
import { AccessibilityInfo } from "react-native";
import * as Haptics from "expo-haptics";
import { useTranslation } from "react-i18next";
import { useHabitStore, type CheckStatus } from "../store/useHabitStore";
import { useScheme } from "../theme/useTheme";
import { resolveHabitColor } from "../theme/habitColors";
import { habitService } from "../services/habitService";
import { summarizeStreak } from "../utils/streakCalculator";
import { isWeeklyHabit, isWeekMet } from "../utils/completion";
import { isMilestone } from "../utils/milestones";

export type Celebration = { name: string; streak: number; color: string };

// Fuera del hook a propósito: cada hito se celebra una sola vez por racha, aunque se
// marque en Hoy y luego en Detalle, o se cambie a saltado y se alcance otro día.
const celebrated = new Set<string>();
const busy = new Set<number>();

const playHaptic = (from: CheckStatus, to: CheckStatus) => {
  if (to === "done") {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } else if (from === "done" && to === "pending") {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }
};

export function useCheckIn() {
  const { t } = useTranslation();
  const scheme = useScheme();
  const [celebration, setCelebration] = React.useState<Celebration | null>(null);

  // `next` recibe el estado que hay en el store en el momento del toque.
  const changeStatus = async (id: number, next: (current: CheckStatus) => CheckStatus) => {
    if (busy.has(id)) return;
    const read = () => useHabitStore.getState().habits.find((h) => h.id === id);
    const habit = read();
    if (!habit) return;
    const from = habit.todayStatus;
    const to = next(from);
    if (to === from) return;

    busy.add(id);
    try {
      playHaptic(from, to);
      await useHabitStore.getState().setTodayStatus(id, to);
      // El store no lanza si falla la escritura: sin cambio no hay nada que anunciar.
      const updated = read();
      if (updated?.todayStatus !== to) return;
      const status = to === "pending" && isWeekMet(updated) ? t("home.tile.weekMet") : t(`detail.status.${to}`);
      AccessibilityInfo.announceForAccessibility(`${habit.name}, ${status}`);

      // Hitos solo para hábitos diarios (la racha semanal va en semanas).
      if (to !== "done" || isWeeklyHabit(habit)) return;
      const { current: streak, startedOn } = summarizeStreak(await habitService.getCheckInsForHabit(id));
      if (!isMilestone(streak)) return;
      const key = `${id}:${streak}:${startedOn}`;
      if (celebrated.has(key)) return;
      celebrated.add(key);
      setCelebration({ name: habit.name, streak, color: resolveHabitColor(habit.color, scheme) });
    } catch (error) {
      console.error("Error changing today status:", error);
    } finally {
      busy.delete(id);
    }
  };

  return { changeStatus, celebration, closeCelebration: () => setCelebration(null) };
}
