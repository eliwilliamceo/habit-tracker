import { Habit, Reminder, CheckStatus } from "../store/useHabitStore";
import { localDateStr, localDateFromUtc } from "../utils/date";
import { currentWeekMondayKey } from "../utils/frequency";
import { CheckMark } from "../utils/habitStats";
import { initDB } from "./db";

type HabitRow = {
  id: number;
  name: string;
  anchor: string | null;
  color: string | null;
  weeklyTarget: number | null;
  createdAt: string | null;
  weekDone: number;
  todayStatus: string | null;
};

type ReminderRow = {
  id: number;
  habitId: number;
  hour: number;
  minute: number;
};

type CheckInWithHabitRow = CheckMark & { habitId: number };

export const habitService = {
  // 1. Obtener todos los hábitos con todos sus recordatorios + si completó hoy.
  //
  // Estrategia: 2 queries para evitar la explosión cartesiana del LEFT JOIN
  // cuando un hábito tiene N recordatorios y M check-ins.
  async getAllHabits(): Promise<Habit[]> {
    const db = await initDB();
    const today = localDateStr();
    const habitRows = await db.getAllAsync<HabitRow>(
      `
      SELECT h.id, h.name, h.anchor, h.color, h.weeklyTarget, h.createdAt, c.status AS todayStatus,
        (SELECT COUNT(*) FROM checkins w
         WHERE w.habitId = h.id AND w.status = 'done' AND w.date BETWEEN ? AND ?) AS weekDone
      FROM habits h
      LEFT JOIN checkins c ON c.habitId = h.id AND c.date = ?
      ORDER BY h.id DESC
      `,
      [currentWeekMondayKey(), today, today],
    );

    const reminderRows = await db.getAllAsync<ReminderRow>(
      `SELECT id, habitId, hour, minute FROM reminders ORDER BY hour, minute`,
    );

    const remindersByHabit = new Map<number, Reminder[]>();
    for (const r of reminderRows) {
      const arr = remindersByHabit.get(r.habitId) ?? [];
      arr.push({ id: r.id, hour: r.hour, minute: r.minute });
      remindersByHabit.set(r.habitId, arr);
    }

    return habitRows.map((r) => ({
      id: r.id,
      name: r.name,
      anchor: r.anchor,
      color: r.color,
      weeklyTarget: r.weeklyTarget,
      createdOn: localDateFromUtc(r.createdAt),
      todayStatus: (r.todayStatus as CheckStatus) ?? "pending",
      weekDone: r.weekDone,
      reminders: remindersByHabit.get(r.id) ?? [],
    }));
  },

  // 2. Marcas de un hábito con su estado (para heatmap done/skipped).
  async getCheckInsForHabit(habitId: number): Promise<CheckMark[]> {
    const db = await initDB();
    const rows = await db.getAllAsync<{ date: string; status: "done" | "skipped" }>(
      "SELECT date, status FROM checkins WHERE habitId = ?",
      [habitId],
    );
    return rows.map((row) => ({ date: row.date, status: row.status }));
  },

  // 2b. Todas las marcas (hechas y saltadas) agrupadas por hábito (batch — evita N queries)
  async getAllCheckInsByHabit(): Promise<Map<number, CheckMark[]>> {
    const db = await initDB();
    const rows = await db.getAllAsync<CheckInWithHabitRow>(
      "SELECT habitId, date, status FROM checkins ORDER BY habitId, date",
    );
    const map = new Map<number, CheckMark[]>();
    for (const row of rows) {
      const arr = map.get(row.habitId) ?? [];
      arr.push({ date: row.date, status: row.status });
      map.set(row.habitId, arr);
    }
    return map;
  },

  // 3. Guardar nuevo hábito.
  // 'frequency' se mantiene en DB por compat pero siempre escribimos 'daily'.
  async createHabit(
    name: string,
    anchor: string | null = null,
    color: string | null = null,
    weeklyTarget: number | null = null,
  ) {
    const db = await initDB();
    const result = await db.runAsync(
      "INSERT INTO habits (name, frequency, anchor, color, weeklyTarget) VALUES (?, 'daily', ?, ?, ?)",
      [name, anchor, color, weeklyTarget],
    );
    return result.lastInsertRowId;
  },

  // 4. Estado de HOY: 'done' | 'skipped' | 'pending'.
  // 'pending' borra la fila; el resto hace upsert (1 marca por día vía UNIQUE).
  async setTodayStatus(habitId: number, status: CheckStatus) {
    const db = await initDB();
    const date = localDateStr();
    if (status === "pending") {
      await db.runAsync(
        "DELETE FROM checkins WHERE habitId = ? AND date = ?",
        [habitId, date],
      );
    } else {
      await db.runAsync(
        `INSERT INTO checkins (habitId, date, status) VALUES (?, ?, ?)
         ON CONFLICT(habitId, date) DO UPDATE SET status = excluded.status`,
        [habitId, date, status],
      );
    }
  },

  // 4b. Editar hábito (nombre + ancla)
  async updateHabit(
    id: number,
    name: string,
    anchor: string | null = null,
    color: string | null = null,
    weeklyTarget: number | null = null,
  ) {
    const db = await initDB();
    await db.runAsync(
      "UPDATE habits SET name = ?, anchor = ?, color = ?, weeklyTarget = ? WHERE id = ?",
      [name, anchor, color, weeklyTarget, id],
    );
  },

  // 5. Eliminar hábito + sus check-ins + todos sus recordatorios (cascada)
  async deleteHabit(id: number) {
    const db = await initDB();
    await db.runAsync("DELETE FROM habits WHERE id = ?", [id]);
    await db.runAsync("DELETE FROM checkins WHERE habitId = ?", [id]);
    await db.runAsync("DELETE FROM reminders WHERE habitId = ?", [id]);
  },

  // 6. Recordatorios (1:N)
  async addReminder(
    habitId: number,
    hour: number,
    minute: number,
  ): Promise<number> {
    const db = await initDB();
    const result = await db.runAsync(
      "INSERT INTO reminders (habitId, hour, minute) VALUES (?, ?, ?)",
      [habitId, hour, minute],
    );
    return result.lastInsertRowId;
  },

  async removeReminder(reminderId: number) {
    const db = await initDB();
    await db.runAsync("DELETE FROM reminders WHERE id = ?", [reminderId]);
  },

  async getRemindersForHabit(habitId: number): Promise<Reminder[]> {
    const db = await initDB();
    const rows = await db.getAllAsync<ReminderRow>(
      "SELECT id, hour, minute FROM reminders WHERE habitId = ? ORDER BY hour, minute",
      [habitId],
    );
    return rows.map((r) => ({ id: r.id, hour: r.hour, minute: r.minute }));
  },

  // Reemplaza TODOS los recordatorios de un hábito en una sola transacción.
  // Garantiza consistencia: si el insert falla a mitad, el DELETE se revierte.
  async replaceRemindersInTransaction(
    habitId: number,
    inputs: { hour: number; minute: number }[],
  ): Promise<Reminder[]> {
    const db = await initDB();
    const results: Reminder[] = [];
    await db.withTransactionAsync(async () => {
      await db.runAsync("DELETE FROM reminders WHERE habitId = ?", [habitId]);
      for (const r of inputs) {
        const res = await db.runAsync(
          "INSERT INTO reminders (habitId, hour, minute) VALUES (?, ?, ?)",
          [habitId, r.hour, r.minute],
        );
        results.push({ id: res.lastInsertRowId, hour: r.hour, minute: r.minute });
      }
    });
    return results;
  },

  // Borra TODOS los recordatorios de un hábito. Usado en edición.
  async removeAllRemindersForHabit(habitId: number) {
    const db = await initDB();
    await db.runAsync("DELETE FROM reminders WHERE habitId = ?", [habitId]);
  },

  // Todos los recordatorios con el nombre del hábito.
  // Usado al iniciar para reprogramar todas las notificaciones.
  async getAllReminders(): Promise<
    { id: number; habitId: number; hour: number; minute: number; name: string }[]
  > {
    const db = await initDB();
    const rows = await db.getAllAsync<{
      id: number;
      habitId: number;
      hour: number;
      minute: number;
      name: string;
    }>(`
      SELECT r.id, r.habitId, r.hour, r.minute, h.name
      FROM reminders r
      JOIN habits h ON h.id = r.habitId
    `);
    return rows;
  },
};
