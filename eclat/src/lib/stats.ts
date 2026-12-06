import type { ClientSummary, DashboardStats, Reservation, RestaurantSettings } from '@/types';
import { parseIsoDate, toIsoDate } from './availability';

export function addDaysIso(iso: string, days: number): string {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

const addDays = addDaysIso;

export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now);
}

export function computeStats(reservations: Reservation[], now: Date = new Date()): DashboardStats {
  const today = todayIso(now);
  const weekEnd = addDays(today, 6);
  const active = reservations.filter((r) => r.status === 'confirmada');
  const todays = active.filter((r) => r.date === today);
  const week = active.filter((r) => r.date >= today && r.date <= weekEnd);
  const cancelled = reservations.filter((r) => r.status === 'cancelada').length;
  const totalCovers = active.reduce((sum, r) => sum + r.partySize, 0);

  return {
    todayCovers: todays.reduce((sum, r) => sum + r.partySize, 0),
    todayReservations: todays.length,
    weekReservations: week.length,
    cancellationRate: reservations.length ? cancelled / reservations.length : 0,
    averagePartySize: active.length ? totalCovers / active.length : 0,
    uniqueClients: new Set(active.map((r) => r.email.toLowerCase())).size,
  };
}

export function deriveClients(reservations: Reservation[]): ClientSummary[] {
  const map = new Map<string, ClientSummary>();
  // Ordenamos por fecha para que lastVisit sea la más reciente.
  const sorted = [...reservations].sort((a, b) => a.date.localeCompare(b.date));
  for (const r of sorted) {
    const key = r.email.trim().toLowerCase();
    const current = map.get(key) ?? {
      email: key,
      name: r.name,
      phone: r.phone,
      visits: 0,
      lastVisit: r.date,
      cancellations: 0,
    };
    if (r.status === 'cancelada') current.cancellations += 1;
    else current.visits += 1;
    current.name = r.name;
    current.phone = r.phone;
    if (r.status === 'confirmada') current.lastVisit = r.date;
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => b.visits - a.visits || a.name.localeCompare(b.name));
}

export interface OccupancyRow {
  date: string;
  covers: number;
  capacity: number;
  occupancy: number; // 0..1
  reservations: number;
}

/** Ocupación por día para un rango de fechas (inclusive). */
export function occupancyReport(
  reservations: Reservation[],
  settings: RestaurantSettings,
  from: string,
  to: string,
): OccupancyRow[] {
  const rows: OccupancyRow[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const weekday = parseIsoDate(date).getDay();
    const rule = settings.rules.find((r) => r.weekday === weekday);
    const closed = !rule?.open || settings.blockedDates.includes(date);
    const active = reservations.filter((r) => r.date === date && r.status === 'confirmada');
    const covers = active.reduce((sum, r) => sum + r.partySize, 0);
    const capacity = closed ? 0 : (rule?.capacityPerSlot ?? 0) * (rule?.slots.length ?? 0);
    rows.push({
      date,
      covers,
      capacity,
      occupancy: capacity ? Math.min(1, covers / capacity) : 0,
      reservations: active.length,
    });
  }
  return rows;
}

export function toCsv(rows: Array<Record<string, string | number>>): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v: string | number) => {
    const s = String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(';'), ...rows.map((r) => headers.map((h) => escape(r[h])).join(';'))].join('\r\n');
}

export function downloadFile(filename: string, content: string, mime = 'text/csv;charset=utf-8'): void {
  // BOM para que Excel reconozca los acentos en CSV.
  const blob = new Blob(['﻿' + content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
