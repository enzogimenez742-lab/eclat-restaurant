import { useState } from 'react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { BookingFlow } from '@/components/reservations/BookingFlow';
import { ConfirmationCard } from '@/components/reservations/ConfirmationCard';
import { ManageReservation } from '@/components/reservations/ManageReservation';
import { useAppStore } from '@/store/useAppStore';
import type { Reservation } from '@/types';

type Tab = 'reservar' | 'gestionar';

export function ReservationsPage() {
  usePageMeta('Reservas', 'Reservá tu mesa en ÉCLAT: elegí fecha, horario y cantidad de personas. Modificá o cancelá tu reserva online.');

  const [tab, setTab] = useState<Tab>('reservar');
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [bookingKey, setBookingKey] = useState(0);
  const settings = useAppStore((s) => s.settings);

  const restart = () => {
    setConfirmed(null);
    setBookingKey((k) => k + 1);
  };

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-40">
      <header className="mb-12 max-w-2xl">
        <p className="eyebrow">Reservas</p>
        <h1 className="mt-4 font-serif text-6xl leading-none md:text-7xl">Tu mesa en ÉCLAT</h1>
        <p className="mt-6 text-carbon-600 dark:text-ivory-300/80">
          Para grupos de más de {settings.maxPartySize} personas, escribinos por WhatsApp.
        </p>
      </header>

      <div role="tablist" aria-label="Opciones de reserva" className="mb-12 inline-flex rounded-full border border-carbon-900/15 p-1 dark:border-ivory-100/15">
        {(
          [
            { id: 'reservar', label: 'Nueva reserva' },
            { id: 'gestionar', label: 'Mi reserva' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={
              tab === t.id
                ? 'rounded-full bg-carbon-900 px-6 py-2.5 text-sm text-ivory-100 dark:bg-gold-500 dark:text-carbon-950'
                : 'rounded-full px-6 py-2.5 text-sm text-carbon-600 hover:text-carbon-900 dark:text-ivory-300 dark:hover:text-ivory-100'
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'reservar' ? (
        confirmed ? (
          <ConfirmationCard reservation={confirmed} onNew={restart} />
        ) : (
          <BookingFlow key={bookingKey} mode="create" onDone={setConfirmed} />
        )
      ) : (
        <ManageReservation />
      )}
    </section>
  );
}
