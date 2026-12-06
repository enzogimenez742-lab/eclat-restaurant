import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { addDaysIso, downloadFile, occupancyReport, toCsv, todayIso } from '@/lib/stats';
import { formatShortDate } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/Feedback';
import { clsx } from '@/lib/cn';

const RANGES = [
  { days: 7, label: '7 días' },
  { days: 30, label: '30 días' },
  { days: 90, label: '90 días' },
] as const;

export function AdminReports() {
  const reservations = useAppStore((s) => s.reservations);
  const settings = useAppStore((s) => s.settings);
  const notify = useAppStore((s) => s.notify);

  const [range, setRange] = useState<number>(30);
  const [from, setFrom] = useState(todayIso());
  const [error, setError] = useState<string>();

  const to = addDaysIso(from, range - 1);

  const rows = useMemo(() => {
    if (!from || range < 1) return [];
    return occupancyReport(reservations, settings, from, to);
  }, [reservations, settings, from, to, range]);

  const summary = useMemo(() => {
    const open = rows.filter((r) => r.capacity > 0);
    const covers = rows.reduce((s, r) => s + r.covers, 0);
    const capacity = rows.reduce((s, r) => s + r.capacity, 0);
    const peak = open.reduce<(typeof rows)[number] | null>((best, r) => (!best || r.occupancy > best.occupancy ? r : best), null);
    return {
      covers,
      capacity,
      average: capacity ? covers / capacity : 0,
      peak,
      openDays: open.length,
    };
  }, [rows]);

  const exportCsv = () => {
    if (rows.length === 0) return;
    const csv = toCsv(
      rows.map((r) => ({
        fecha: r.date,
        reservas: r.reservations,
        cubiertos: r.covers,
        capacidad: r.capacity,
        ocupacion_pct: Math.round(r.occupancy * 100),
      })),
    );
    downloadFile(`eclat-ocupacion-${from}-a-${to}.csv`, csv);
    notify('success', 'Reporte exportado', 'El archivo CSV se descargó en tu equipo.');
  };

  if (reservations.length === 0) {
    return (
      <EmptyState
        title="Sin datos para reportar"
        description="El reporte de ocupación se calcula con las reservas registradas. Creá una reserva para ver el detalle."
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <TextField
            label="Desde"
            type="date"
            value={from}
            onChange={(e) => {
              setError(e.target.value ? undefined : 'Elegí una fecha de inicio.');
              setFrom(e.target.value);
            }}
            error={error}
          />
          <div className="flex gap-2" role="group" aria-label="Rango de días">
            {RANGES.map((r) => (
              <button
                key={r.days}
                type="button"
                aria-pressed={range === r.days}
                onClick={() => setRange(r.days)}
                className={clsx(
                  'rounded-full border px-4 py-2.5 text-xs transition',
                  range === r.days
                    ? 'border-carbon-900 bg-carbon-900 text-ivory-100 dark:border-gold-400 dark:bg-gold-500 dark:text-carbon-950'
                    : 'border-carbon-900/15 dark:border-ivory-100/15',
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <Button variant="secondary" onClick={exportCsv} disabled={rows.length === 0}>
          <Download className="h-4 w-4" aria-hidden /> Exportar CSV
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-carbon-900/10 p-6 dark:border-ivory-100/10">
          <p className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/70">Cubiertos reservados</p>
          <p className="mt-3 font-serif text-4xl">{summary.covers}</p>
        </div>
        <div className="rounded-3xl border border-carbon-900/10 p-6 dark:border-ivory-100/10">
          <p className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/70">Ocupación promedio</p>
          <p className="mt-3 font-serif text-4xl">{Math.round(summary.average * 100)}%</p>
        </div>
        <div className="rounded-3xl border border-carbon-900/10 p-6 dark:border-ivory-100/10">
          <p className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/70">Día pico</p>
          <p className="mt-3 font-serif text-2xl capitalize">
            {summary.peak && summary.peak.covers > 0 ? `${formatShortDate(summary.peak.date)} (${Math.round(summary.peak.occupancy * 100)}%)` : '—'}
          </p>
        </div>
        <div className="rounded-3xl border border-carbon-900/10 p-6 dark:border-ivory-100/10">
          <p className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/70">Días abiertos</p>
          <p className="mt-3 font-serif text-4xl">{summary.openDays}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-carbon-900/10 dark:border-ivory-100/10">
        <table className="w-full min-w-[560px] text-sm">
          <caption className="sr-only">Ocupación diaria</caption>
          <thead className="bg-carbon-900/5 text-left text-[11px] uppercase tracking-wider text-carbon-600 dark:bg-ivory-100/5 dark:text-ivory-300">
            <tr>
              <th scope="col" className="px-5 py-4">Fecha</th>
              <th scope="col" className="px-5 py-4">Reservas</th>
              <th scope="col" className="px-5 py-4">Cubiertos</th>
              <th scope="col" className="px-5 py-4">Capacidad</th>
              <th scope="col" className="px-5 py-4 w-1/3">Ocupación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-carbon-900/10 dark:divide-ivory-100/10">
            {rows.map((r) => (
              <tr key={r.date}>
                <td className="px-5 py-3 capitalize">{formatShortDate(r.date)}</td>
                <td className="px-5 py-3">{r.reservations}</td>
                <td className="px-5 py-3">{r.covers}</td>
                <td className="px-5 py-3">{r.capacity === 0 ? <span className="text-carbon-400">Cerrado</span> : r.capacity}</td>
                <td className="px-5 py-3">
                  {r.capacity === 0 ? (
                    <span className="text-xs text-carbon-400">—</span>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-carbon-900/10 dark:bg-ivory-100/10">
                        <div className="h-full rounded-full bg-gold-500" style={{ width: `${r.occupancy * 100}%` }} />
                      </div>
                      <span className="w-10 text-right text-xs">{Math.round(r.occupancy * 100)}%</span>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
