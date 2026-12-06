import { useMemo, useState } from 'react';
import { Check, X, Search } from 'lucide-react';
import { useAppStore, BusinessError } from '@/store/useAppStore';
import { formatShortDate, formatDateTime } from '@/lib/format';
import { todayIso } from '@/lib/stats';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { clsx } from '@/lib/cn';
import type { Reservation, ReservationStatus } from '@/types';

type StatusFilter = 'todas' | 'hoy' | ReservationStatus;

export function AdminReservations() {
  const reservations = useAppStore((s) => s.reservations);
  const setStatus = useAppStore((s) => s.setReservationStatus);
  const notify = useAppStore((s) => s.notify);
  const [filter, setFilter] = useState<StatusFilter>('todas');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const today = todayIso();
    return reservations
      .filter((r) => {
        if (filter === 'hoy' && r.date !== today) return false;
        if (filter === 'confirmada' || filter === 'cancelada') {
          if (r.status !== filter) return false;
        }
        if (q && !`${r.name} ${r.email} ${r.code}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [reservations, filter, query]);

  const change = (r: Reservation, status: ReservationStatus) => {
    try {
      setStatus(r.id, status);
      notify('success', status === 'cancelada' ? 'Reserva cancelada' : 'Reserva reconfirmada', `${r.name} · ${r.code}`);
    } catch (err) {
      notify('error', 'No se pudo actualizar', err instanceof BusinessError ? err.message : 'Intentá nuevamente.');
    }
  };

  if (reservations.length === 0) {
    return (
      <EmptyState
        title="Sin reservas registradas"
        description="Cuando un cliente reserve desde la web, aparecerá aquí con su código y estado."
      />
    );
  }

  const filters: Array<{ id: StatusFilter; label: string }> = [
    { id: 'todas', label: 'Todas' },
    { id: 'hoy', label: 'Hoy' },
    { id: 'confirmada', label: 'Confirmadas' },
    { id: 'cancelada', label: 'Canceladas' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar reservas">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={clsx(
                'rounded-full border px-4 py-1.5 text-xs transition',
                filter === f.id
                  ? 'border-carbon-900 bg-carbon-900 text-ivory-100 dark:border-gold-400 dark:bg-gold-500 dark:text-carbon-950'
                  : 'border-carbon-900/15 dark:border-ivory-100/15',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-carbon-400" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nombre, correo o código"
            aria-label="Buscar reservas"
            className="w-full rounded-full border border-carbon-900/15 bg-white/70 py-2 pl-9 pr-4 text-sm md:w-72 dark:border-ivory-100/15 dark:bg-carbon-800/60"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="Ninguna reserva coincide" description="Probá con otro filtro o término de búsqueda." />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-carbon-900/10 dark:border-ivory-100/10">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Listado de reservas</caption>
            <thead className="bg-carbon-900/5 text-[11px] uppercase tracking-wider text-carbon-600 dark:bg-ivory-100/5 dark:text-ivory-300">
              <tr>
                <th scope="col" className="px-5 py-4">Fecha y hora</th>
                <th scope="col" className="px-5 py-4">Cliente</th>
                <th scope="col" className="px-5 py-4">Personas</th>
                <th scope="col" className="px-5 py-4">Código</th>
                <th scope="col" className="px-5 py-4">Estado</th>
                <th scope="col" className="px-5 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-carbon-900/10 dark:divide-ivory-100/10">
              {rows.map((r) => (
                <tr key={r.id} className="transition hover:bg-carbon-900/[0.02] dark:hover:bg-ivory-100/[0.03]">
                  <td className="px-5 py-4 capitalize">
                    {formatShortDate(r.date)} <span className="text-carbon-500">· {r.time}</span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium">{r.name}</p>
                    <p className="text-xs text-carbon-500 dark:text-ivory-300/70">{r.email} · {r.phone}</p>
                    {r.notes && <p className="mt-1 text-xs italic text-carbon-500">“{r.notes}”</p>}
                  </td>
                  <td className="px-5 py-4">{r.partySize}</td>
                  <td className="px-5 py-4 font-mono tracking-widest">{r.code}</td>
                  <td className="px-5 py-4">
                    <span
                      className={clsx(
                        'rounded-full px-2.5 py-1 text-[11px] uppercase tracking-wider',
                        r.status === 'confirmada'
                          ? 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                          : 'bg-red-700/10 text-red-700 dark:text-red-300',
                      )}
                    >
                      {r.status}
                    </span>
                    <p className="mt-1 text-[10px] text-carbon-400">Actualizada {formatDateTime(r.updatedAt)}</p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {r.status === 'confirmada' ? (
                      <Button size="sm" variant="danger" onClick={() => change(r, 'cancelada')}>
                        <X className="h-3.5 w-3.5" aria-hidden /> Cancelar
                      </Button>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => change(r, 'confirmada')}>
                        <Check className="h-3.5 w-3.5" aria-hidden /> Reconfirmar
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
