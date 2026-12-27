// Devuelve YYYY-MM-DD en la zona horaria LOCAL del dispositivo.
// Crítico: usar getFullYear/getMonth/getDate (locales) en vez de toISOString
// (UTC), porque toISOString cambia el día cuando la hora local cruza UTC.
export const localDateStr = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

// SQLite guarda CURRENT_TIMESTAMP en UTC ("YYYY-MM-DD HH:MM:SS"): lo pasa al día local.
export const localDateFromUtc = (timestamp: string | null): string | null => {
  if (!timestamp) return null;
  const d = new Date(timestamp.replace(" ", "T") + "Z");
  return Number.isNaN(d.getTime()) ? null : localDateStr(d);
};
