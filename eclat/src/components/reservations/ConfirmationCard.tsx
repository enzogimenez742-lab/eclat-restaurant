import { CalendarPlus, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/format';
import type { Reservation } from '@/types';

export function ConfirmationCard({ reservation, onNew }: { reservation: Reservation; onNew: () => void }) {
  const addToCalendar = () => {
    // Genera un archivo .ics estándar para agregar la reserva a cualquier calendario.
    const [y, m, d] = reservation.date.split('-').map(Number);
    const [hh, mm] = reservation.time.split(':').map(Number);
    const fmt = (dt: Date) =>
      `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}` +
      `T${String(dt.getHours()).padStart(2, '0')}${String(dt.getMinutes()).padStart(2, '0')}00`;
    const startDate = new Date(y, m - 1, d, hh, mm);
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
    const start = fmt(startDate);
    const end = fmt(endDate);
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ÉCLAT//Reservas//ES',
      'BEGIN:VEVENT',
      `UID:${reservation.id}@eclat.demo`,
      `DTSTART;TZID=America/Argentina/Buenos_Aires:${start}`,
      `DTEND;TZID=America/Argentina/Buenos_Aires:${end}`,
      `SUMMARY:Reserva en ÉCLAT (${reservation.partySize} personas)`,
      `DESCRIPTION:Código de reserva: ${reservation.code}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `eclat-reserva-${reservation.code}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-2xl animate-fade-up rounded-[2rem] bg-carbon-950 p-10 text-center text-ivory-100 shadow-depth md:p-14">
      <CheckCircle2 className="mx-auto h-12 w-12 text-gold-400" aria-hidden />
      <h2 className="mt-6 font-serif text-5xl">Reserva confirmada</h2>
      <p className="mt-3 text-ivory-100/70">Te esperamos, {reservation.name.split(' ')[0]}.</p>

      <dl className="mx-auto mt-10 grid max-w-md gap-5 border-y border-ivory-100/10 py-8 text-left sm:grid-cols-2">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.2em] text-gold-300">Fecha</dt>
          <dd className="mt-1 capitalize">{formatDate(reservation.date)}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.2em] text-gold-300">Horario</dt>
          <dd className="mt-1">{reservation.time} hs</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.2em] text-gold-300">Personas</dt>
          <dd className="mt-1">{reservation.partySize}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.2em] text-gold-300">Código</dt>
          <dd className="mt-1 font-mono text-lg tracking-[0.2em]" aria-label={`Código de reserva ${reservation.code.split('').join(' ')}`}>
            {reservation.code}
          </dd>
        </div>
      </dl>

      <p className="mt-8 text-sm text-ivory-100/60">
        Guardá tu código. Lo vas a necesitar para modificar o cancelar la reserva desde la sección “Mi reserva”.
      </p>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button variant="secondary" onClick={addToCalendar} className="border-ivory-100/30 text-ivory-100 hover:border-gold-400 hover:text-gold-300">
          <CalendarPlus className="h-4 w-4" aria-hidden /> Agregar al calendario
        </Button>
        <Link to="/menu">
          <Button variant="ghost" className="text-ivory-100 hover:bg-ivory-100/10">Ver el menú</Button>
        </Link>
        <Button variant="ghost" onClick={onNew} className="text-ivory-100 hover:bg-ivory-100/10">Nueva reserva</Button>
      </div>
    </div>
  );
}
