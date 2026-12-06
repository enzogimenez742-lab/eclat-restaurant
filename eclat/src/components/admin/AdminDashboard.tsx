import { useMemo } from 'react';
import { CalendarCheck, Users, Ban, UtensilsCrossed, Percent, CalendarDays } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { addDaysIso, computeStats, occupancyReport, todayIso } from '@/lib/stats';
import { formatShortDate } from '@/lib/format';
import { EmptyState } from '@/components/ui/Feedback';

function Stat({ icon: Icon, label, value, hint }: { icon: typeof CalendarCheck; label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-3xl border border-carbon-900/10 bg-white/70 p-6 dark:border-ivory-100/10 dark:bg-carbon-900/70">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.16em] text-carbon-500 dark:text-ivory-300/70">{label}</span>
        <Icon className="h-4 w-4 text-gold-600 dark:text-gold-300" aria-hidden />
      </div>
      <p className="mt-4 font-serif text-5xl">{value}</p>
      {hint && <p className="mt-2 text-xs text-carbon-500 dark:text-ivory-300/60">{hint}</p>}
    </div>
  );
}

export function AdminDashboard() {
  const reservations = useAppStore((s) => s.reservations);
  const settings = useAppStore((s) => s.settings);
  const dishes = useAppStore((s) => s.dishes);

  const stats = useMemo(() => computeStats(reservations), [reservations]);
  const next7 = useMemo(() => {
    const from = todayIso();
    const to = occupancyReport(reservations, settings, from, addDaysIso(from, 6));
    return to;
  }, [reservations, settings]);

  const upcoming = useMemo(
    () =>
      reservations
        .filter((r) => r.status === 'confirmada' && r.date >= todayIso())
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
        .slice(0, 6),
    [reservations],
  );

  if (reservations.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays className="h-8 w-8" aria-hidden />}
        title="Todavía no hay reservas"
        description="Las estadísticas aparecerán cuando se confirme la primera reserva desde la sección de reservas."
      />
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={CalendarCheck} label="Reservas hoy" value={String(stats.todayReservations)} hint={`${stats.todayCovers} cubiertos`} />
        <Stat icon={CalendarDays} label="Próximos 7 días" value={String(stats.weekReservations)} />
        <Stat icon={Users} label="Clientes únicos" value={String(stats.uniqueClients)} />
        <Stat icon={Percent} label="Tasa de cancelación" value={`${Math.round(stats.cancellationRate * 100)}%`} hint={`Promedio ${stats.averagePartySize.toFixed(1)} personas`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-3xl border border-carbon-900/10 p-7 dark:border-ivory-100/10">
          <h3 className="mb-5 font-serif text-2xl">Ocupación de la semana</h3>
          <ul className="flex flex-col gap-4">
            {next7.map((row) => (
              <li key={row.date}>
                <div className="mb-1.5 flex justify-between text-xs text-carbon-600 dark:text-ivory-300/80">
                  <span className="capitalize">{formatShortDate(row.date)}</span>
                  <span>
                    {row.capacity === 0 ? 'Cerrado' : `${row.covers} / ${row.capacity} (${Math.round(row.occupancy * 100)}%)`}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-carbon-900/10 dark:bg-ivory-100/10" role="meter" aria-valuenow={Math.round(row.occupancy * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`Ocupación ${formatShortDate(row.date)}`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-300 transition-all duration-700" style={{ width: `${row.occupancy * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-carbon-900/10 p-7 dark:border-ivory-100/10">
          <h3 className="mb-5 font-serif text-2xl">Próximas reservas</h3>
          {upcoming.length === 0 ? (
            <p className="text-sm text-carbon-500 dark:text-ivory-300/70">No hay reservas próximas.</p>
          ) : (
            <ul className="divide-y divide-carbon-900/10 dark:divide-ivory-100/10">
              {upcoming.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{r.name}</p>
                    <p className="text-xs text-carbon-500 dark:text-ivory-300/70">{formatShortDate(r.date)} · {r.time} hs</p>
                  </div>
                  <span className="rounded-full bg-carbon-900/5 px-3 py-1 text-xs dark:bg-ivory-100/10">{r.partySize} pers.</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="flex items-center gap-2 text-xs text-carbon-500 dark:text-ivory-300/60">
        <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden /> {dishes.filter((d) => d.available).length} platos disponibles en carta ·
        <Ban className="h-3.5 w-3.5" aria-hidden /> {settings.blockedDates.length} fechas bloqueadas
      </p>
    </div>
  );
}
