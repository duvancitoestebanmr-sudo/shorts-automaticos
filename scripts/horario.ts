// Calcula a qué hora se publica cada video: el siguiente horario libre de la lista,
// dejando un margen para que alcances a revisarlo antes.

export type ConfigPublicacion = {
  horas: string[]; // horas locales, ej. ["12:00", "19:00"]
  zonaUTC: number; // diferencia con UTC, ej. -5 para Colombia
  margenHoras: number; // mínimo de horas entre la subida y la publicación
};

export function siguienteHorario(cfg: ConfigPublicacion, ocupados: string[], ahora = new Date()): Date {
  const limite = ahora.getTime() + cfg.margenHoras * 3600_000;
  const tomados = new Set(ocupados.map((s) => new Date(s).getTime()));
  // Fecha local de hoy en la zona del canal
  const local = new Date(ahora.getTime() + cfg.zonaUTC * 3600_000);
  const horas = [...cfg.horas].sort();
  for (let dia = 0; dia < 14; dia++) {
    for (const h of horas) {
      const [hh, mm] = h.split(":").map(Number);
      const instante = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + dia, hh - cfg.zonaUTC, mm);
      if (instante >= limite && !tomados.has(instante)) return new Date(instante);
    }
  }
  throw new Error("No hay horarios libres en los próximos 14 días.");
}

/** Muestra una fecha en la hora local del canal, ej. "mié 3 dic, 12:00" */
export function enHoraLocal(fecha: Date, zonaUTC: number): string {
  const l = new Date(fecha.getTime() + zonaUTC * 3600_000);
  const dias = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const hh = String(l.getUTCHours()).padStart(2, "0");
  const mm = String(l.getUTCMinutes()).padStart(2, "0");
  return `${dias[l.getUTCDay()]} ${l.getUTCDate()} ${meses[l.getUTCMonth()]}, ${hh}:${mm}`;
}
