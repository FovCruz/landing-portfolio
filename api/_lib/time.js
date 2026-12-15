// Fechas en hora de Chile (America/Santiago), compartidas por las funciones de /api.
export const TIME_ZONE = "America/Santiago";

const partsOf = (date) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
      timeZoneName: "longOffset",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );

/** ISO 8601 con el desfase real de Chile (-03:00 / -04:00) + texto legible en español. */
export const chileTimestamp = (date = new Date()) => {
  const parts = partsOf(date);
  const offset = (parts.timeZoneName || "GMT-03:00").replace("GMT", "") || "+00:00";
  const iso = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;
  const display = new Intl.DateTimeFormat("es-CL", { timeZone: TIME_ZONE, dateStyle: "long", timeStyle: "short" }).format(date);
  return { iso, display };
};

/** Fecha de Chile `YYYY-MM-DD`. */
export const chileDay = (date = new Date()) => {
  const p = partsOf(date);
  return `${p.year}-${p.month}-${p.day}`;
};

/** Los últimos `n` días de Chile, del más antiguo al de hoy. */
export const lastChileDays = (n, now = new Date()) => {
  const days = [];
  for (let i = n - 1; i >= 0; i -= 1) days.push(chileDay(new Date(now.getTime() - i * 86400000)));
  // Con cambio de horario dos instantes pueden caer el mismo día: se eliminan duplicados.
  return [...new Set(days)];
};
