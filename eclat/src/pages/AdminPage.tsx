import { Suspense, useState, type ReactNode } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAppStore } from '@/store/useAppStore';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { AdminReservations } from '@/components/admin/AdminReservations';
import { AdminMenu } from '@/components/admin/AdminMenu';
import { AdminSchedule } from '@/components/admin/AdminSchedule';
import { AdminClients } from '@/components/admin/AdminClients';
import { AdminReports } from '@/components/admin/AdminReports';
import { clsx } from '@/lib/cn';

type Section = 'dashboard' | 'reservas' | 'menu' | 'horarios' | 'clientes' | 'reportes';

const SECTIONS: Array<{ id: Section; label: string; render: () => ReactNode }> = [
  { id: 'dashboard', label: 'Dashboard', render: () => <AdminDashboard /> },
  { id: 'reservas', label: 'Reservas', render: () => <AdminReservations /> },
  { id: 'menu', label: 'Menú y precios', render: () => <AdminMenu /> },
  { id: 'horarios', label: 'Horarios', render: () => <AdminSchedule /> },
  { id: 'clientes', label: 'Clientes', render: () => <AdminClients /> },
  { id: 'reportes', label: 'Reportes', render: () => <AdminReports /> },
];

export function AdminPage() {
  usePageMeta('Administración', 'Panel de gestión de ÉCLAT.');
  const [section, setSection] = useState<Section>('dashboard');
  const [confirmReset, setConfirmReset] = useState(false);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const notify = useAppStore((s) => s.notify);
  const current = SECTIONS.find((s) => s.id === section)!;

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-40">
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Panel administrativo</p>
          <h1 className="mt-4 font-serif text-6xl leading-none md:text-7xl">Gestión</h1>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setConfirmReset(true)}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Restaurar datos de demo
        </Button>
      </div>

      <div className="mb-8 flex gap-3 rounded-2xl border border-gold-500/30 bg-gold-500/5 p-4 text-sm text-carbon-700 dark:text-ivory-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-600 dark:text-gold-300" aria-hidden />
        <p>
          <strong className="font-medium">Modo demostración.</strong> Los datos se guardan en este navegador (localStorage)
          y no hay autenticación. En producción esta sección debe protegerse con inicio de sesión en el servidor.
        </p>
      </div>

      <div className="mb-10 overflow-x-auto">
        <nav aria-label="Secciones del panel">
          <ul className="flex w-max gap-1 rounded-full border border-carbon-900/10 p-1 dark:border-ivory-100/10">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={section === s.id ? 'page' : undefined}
                  onClick={() => setSection(s.id)}
                  className={clsx(
                    'whitespace-nowrap rounded-full px-5 py-2.5 text-sm transition',
                    section === s.id
                      ? 'bg-carbon-900 text-ivory-100 dark:bg-gold-500 dark:text-carbon-950'
                      : 'text-carbon-600 hover:text-carbon-900 dark:text-ivory-300 dark:hover:text-ivory-100',
                  )}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Suspense fallback={<div className="h-64 animate-shimmer rounded-3xl bg-carbon-900/5" />}>
        <div key={section} className="animate-fade-in">
          {current.render()}
        </div>
      </Suspense>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="¿Restaurar los datos de demo?">
        <p className="text-carbon-700 dark:text-ivory-200/90">
          Se borrarán todas las reservas, cambios de menú, horarios y suscripciones guardadas en este navegador.
        </p>
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancelar</Button>
          <Button
            variant="danger"
            onClick={() => {
              resetDemo();
              setConfirmReset(false);
              notify('info', 'Datos de demostración restaurados');
            }}
          >
            Restaurar
          </Button>
        </div>
      </Modal>
    </section>
  );
}
