import type { Reservation, RestaurantSettings } from '@/types';

export interface SlotAvailability {
  time: string;
  /** Cubiertos ya reservados en ese turno (solo confirmadas). */
  booked: number;
  capacity: number;
  remaining: number;
  available: boolean;
}

/** Fecha local en formato YYYY-MM-DD, sin desfase por zona horaria. */
export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isPastSlot(date: string, time: string, now: Date = new Date()): boolean {
  const [h, min] = time.split(':').map(Number);
  const slot = parseIsoDate(date);
  slot.setHours(h, min, 0, 0);
  return slot.getTime() <= now.getTime();
}

/**
 * Calcula la disponibilidad de cada turno de una fecha para un número de personas.
 * Un turno está disponible si el restaurante abre ese día, la fecha no está bloqueada
 * y la suma de cubiertos confirmados más la nueva reserva no supera la capacidad.
 */
export function getSlotAvailability(
  date: string,
  partySize: number,
  reservations: Reservation[],
  settings: RestaurantSettings,
  options: { ignoreReservationId?: string; now?: Date } = {},
): SlotAvailability[] {
  const weekday = parseIsoDate(date).getDay();
  const rule = settings.rules.find((r) => r.weekday === weekday);
  if (!rule || !rule.open || settings.blockedDates.includes(date)) return [];

  const confirmed = reservations.filter(
    (r) =>
      r.date === date &&
      r.status === 'confirmada' &&
      r.id !== options.ignoreReservationId,
  );

  return rule.slots.map((time) => {
    const booked = confirmed
      .filter((r) => r.time === time)
      .reduce((sum, r) => sum + r.partySize, 0);
    const remaining = Math.max(0, rule.capacityPerSlot - booked);
    const past = isPastSlot(date, time, options.now);
    return {
      time,
      booked,
      capacity: rule.capacityPerSlot,
      remaining,
      available: !past && remaining >= partySize,
    };
  });
}

/** Busca una reserva confirmada del mismo correo en la misma fecha y hora. */
export function findDuplicate(
  reservations: Reservation[],
  candidate: { email: string; date: string; time: string },
  ignoreId?: string,
): Reservation | undefined {
  const email = candidate.email.trim().toLowerCase();
  return reservations.find(
    (r) =>
      r.id !== ignoreId &&
      r.status === 'confirmada' &&
      r.email.trim().toLowerCase() === email &&
      r.date === candidate.date &&
      r.time === candidate.time,
  );
}
