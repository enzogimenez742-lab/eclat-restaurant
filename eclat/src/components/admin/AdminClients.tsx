import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { deriveClients } from '@/lib/stats';
import { formatShortDate } from '@/lib/format';
import { EmptyState } from '@/components/ui/Feedback';

export function AdminClients() {
  const reservations = useAppStore((s) => s.reservations);
  const [query, setQuery] = useState('');
  const clients = useMemo(() => deriveClients(reservations), [reservations]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? clients.filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(q)) : clients;
  }, [clients, query]);

  if (clients.length === 0) {
    return (
      <EmptyState
        title="Todavía no hay clientes"
        description="Los clientes se registran automáticamente con su primera reserva."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-carbon-600 dark:text-ivory-300/80">
          {clients.length} {clients.length === 1 ? 'cliente' : 'clientes'} · ordenados por visitas
        </p>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-carbon-400" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cliente"
            aria-label="Buscar cliente"
            className="w-full rounded-full border border-carbon-900/15 bg-white/70 py-2 pl-9 pr-4 text-sm md:w-72 dark:border-ivory-100/15 dark:bg-carbon-800/60"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="Ningún cliente coincide" description="Revisá el nombre o correo buscado." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => (
            <article key={c.email} className="rounded-3xl border border-carbon-900/10 p-6 dark:border-ivory-100/10">
              <h3 className="font-serif text-2xl">{c.name}</h3>
              <p className="mt-1 break-all text-xs text-carbon-500 dark:text-ivory-300/70">{c.email}</p>
              <p className="text-xs text-carbon-500 dark:text-ivory-300/70">{c.phone}</p>
              <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-carbon-900/5 p-3 dark:bg-ivory-100/5">
                  <dt className="text-[10px] uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">Visitas</dt>
                  <dd className="mt-1 font-serif text-2xl">{c.visits}</dd>
                </div>
                <div className="rounded-2xl bg-carbon-900/5 p-3 dark:bg-ivory-100/5">
                  <dt className="text-[10px] uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">Cancel.</dt>
                  <dd className="mt-1 font-serif text-2xl">{c.cancellations}</dd>
                </div>
                <div className="rounded-2xl bg-carbon-900/5 p-3 dark:bg-ivory-100/5">
                  <dt className="text-[10px] uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">Última</dt>
                  <dd className="mt-2 text-xs">{formatShortDate(c.lastVisit)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
