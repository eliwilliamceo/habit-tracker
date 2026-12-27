import { create } from "zustand";
import { habitService } from "../services/habitService";
import { notificationService } from "../services/notificationService";
import { localDateStr } from "../utils/date";

export interface Reminder {
  id: number;
  hour: number;
  minute: number;
}

// Estado del día para un hábito. La ausencia de marca en DB = 'pending'.
export type CheckStatus = "done" | "skipped" | "pending";

export interface Habit {
  id: number;
  name: string;
  anchor?: string | null;
  color?: string | null;
  weeklyTarget?: number | null; // null = diario; N = N veces por semana
  createdOn: string | null; // YYYY-MM-DD local; null si la DB no lo tiene
  reminders: Reminder[];
  todayStatus: CheckStatus;
  weekDone: number; // días hechos esta semana (lunes a domingo), incluido hoy
}

// Lo que el form pasa al store antes de tener un id en DB.
export type ReminderInput = { hour: number; minute: number };

interface HabitState {
  habits: Habit[];
  isLoading: boolean;
  // true tras la primera lectura correcta de la DB (Hoy muestra esqueletos antes).
  hasLoaded: boolean;
  // true si la última lectura falló (Hoy muestra el estado de error con "Reintentar").
  loadError: boolean;
  fetchHabits: () => Promise<void>;
  addHabit: (
    name: string,
    options?: {
      reminders?: ReminderInput[];
      anchor?: string | null;
      color?: string | null;
      weeklyTarget?: number | null;
    },
  ) => Promise<{ remindersDenied: boolean }>;
  removeHabit: (id: number) => Promise<void>;
  setTodayStatus: (id: number, status: CheckStatus) => Promise<void>;
  updateHabit: (
    id: number,
    options: {
      name: string;
      anchor: string | null;
      color: string | null;
      weeklyTarget: number | null;
      reminders: ReminderInput[];
    },
  ) => Promise<{ remindersDenied: boolean }>;
}

type PersistResult = { reminders: Reminder[]; permissionDenied: boolean };

// Helper interno: persiste recordatorios para un hábito + agenda notificaciones.
// Devuelve permissionDenied=true si el usuario rechazó los permisos,
// para que la UI pueda notificárselo.
async function persistRemindersFor(
  habitId: number,
  habitName: string,
  inputs: ReminderInput[],
): Promise<PersistResult> {
  if (inputs.length === 0) return { reminders: [], permissionDenied: false };

  // Las filas se guardan aunque no haya permiso: el reschedule de arranque
  // las programa cuando el usuario active las notificaciones.
  const granted = await notificationService.requestPermissions();

  const persisted: Reminder[] = [];
  for (const r of inputs) {
    const reminderId = await habitService.addReminder(habitId, r.hour, r.minute);
    if (granted) {
      await notificationService.scheduleReminder(reminderId, habitName, r.hour, r.minute);
    }
    persisted.push({ id: reminderId, hour: r.hour, minute: r.minute });
  }
  return { reminders: persisted, permissionDenied: !granted };
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  isLoading: false,
  hasLoaded: false,
  loadError: false,

  fetchHabits: async () => {
    set({ isLoading: true });
    try {
      const habits = await habitService.getAllHabits();
      set({ habits, isLoading: false, hasLoaded: true, loadError: false });
    } catch (error) {
      console.error("Error fetching habits:", error);
      set({ isLoading: false, loadError: true });
    }
  },

  addHabit: async (name, options = {}) => {
    const {
      reminders: reminderInputs = [],
      anchor = null,
      color = null,
      weeklyTarget = null,
    } = options;
    try {
      const id = await habitService.createHabit(name, anchor, color, weeklyTarget);
      const { reminders, permissionDenied } = await persistRemindersFor(id, name, reminderInputs);
      set((state) => ({
        habits: [
          {
            id,
            name,
            anchor,
            color,
            weeklyTarget,
            createdOn: localDateStr(),
            reminders,
            todayStatus: "pending",
            weekDone: 0,
          },
          ...state.habits,
        ],
      }));
      return { remindersDenied: permissionDenied };
    } catch (error) {
      console.error("Error adding habit:", error);
      // El insert pudo haber hecho commit: resincroniza desde DB
      await get().fetchHabits();
      throw error;
    }
  },

  removeHabit: async (id) => {
    try {
      // Cancela todas las notificaciones de este hábito
      const habit = get().habits.find((h) => h.id === id);
      for (const r of habit?.reminders ?? []) {
        await notificationService.cancelReminder(r.id);
      }
      await habitService.deleteHabit(id);
      set((state) => ({
        habits: state.habits.filter((h) => h.id !== id),
      }));
    } catch (error) {
      console.error("Error removing habit:", error);
    }
  },

  setTodayStatus: async (id, status) => {
    try {
      await habitService.setTodayStatus(id, status);
      set((state) => ({
        // Estado y semana cambian en el mismo set: si llegaran por separado, al
        // desmarcar se vería un instante "semana cumplida". Si falla la escritura
        // no cambia ninguno.
        habits: state.habits.map((h) => {
          if (h.id !== id) return h;
          const delta = Number(status === "done") - Number(h.todayStatus === "done");
          return { ...h, todayStatus: status, weekDone: Math.max(0, h.weekDone + delta) };
        }),
      }));
    } catch (error) {
      console.error("Error setting today status:", error);
    }
  },

  // Edición: actualiza nombre/ancla + reconcilia la lista completa de
  // recordatorios. DB se actualiza en una transacción atómica; las
  // notificaciones se sincronizan después (el startup reschedule resuelve
  // cualquier discrepancia si la app se cierra entre ambos pasos).
  updateHabit: async (id, { name, anchor, color, weeklyTarget, reminders: reminderInputs }) => {
    try {
      const current = get().habits.find((h) => h.id === id);

      await habitService.updateHabit(id, name, anchor, color, weeklyTarget);

      // Las filas se guardan aunque no haya permiso (ver persistRemindersFor);
      // solo se omite la programación de notificaciones.
      const granted =
        reminderInputs.length === 0 || (await notificationService.requestPermissions());
      const permissionDenied = !granted;

      const newReminders = await habitService.replaceRemindersInTransaction(id, reminderInputs);

      // Cancela notificaciones viejas y programa las nuevas (después del commit)
      for (const r of current?.reminders ?? []) {
        await notificationService.cancelReminder(r.id);
      }
      if (granted) {
        for (const r of newReminders) {
          await notificationService.scheduleReminder(r.id, name, r.hour, r.minute);
        }
      }

      set((state) => ({
        habits: state.habits.map((h) =>
          h.id === id
            ? { ...h, name, anchor, color, weeklyTarget, reminders: newReminders }
            : h,
        ),
      }));
      return { remindersDenied: permissionDenied };
    } catch (error) {
      console.error("Error updating habit:", error);
      // Recarga ids de recordatorios reales para que borrar el hábito cancele los correctos
      await get().fetchHabits();
      throw error;
    }
  },
}));
