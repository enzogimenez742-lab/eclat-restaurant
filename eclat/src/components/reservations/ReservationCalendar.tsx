import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toIsoDate } from '@/lib/availability';
import { clsx } from '@/lib/cn';
import type { RestaurantSettings } from '@/types';

interface Props {
  selected: string | null;
  onSelect: (iso: string) => void;
  settings: RestaurantSettings;
  /** Días a partir de hoy en los que se puede reservar. */
  horizonDays?: number;
}

const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function ReservationCalendar({ selected, onSelect, settings, horizonDays = 90 }: Props) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const lastBookable = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + horizonDays);
    return d;
  }, [today, horizonDays]);

  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = first.getDay();
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cells: Array<Date | null> = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    return cells;
  }, [cursor]);

  const isOpenDay = (date: Date) => {
    const iso = toIsoDate(date);
    const rule = settings.rules.find((r) => r.weekday === date.getDay());
    return !!rule?.open && !settings.blockedDates.includes(iso);
  };

  const canGoPrev = cursor > new Date(today.getFullYear(), today.getMonth(), 1);
  const canGoNext = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1) <= lastBookable;
  const monthLabel = cursor.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });

  return (
    <div className="rounded-3xl border border-carbon-900/10 bg-white/60 p-6 dark:border-ivory-100/10 dark:bg-carbon-900/60">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          disabled={!canGoPrev}
          aria-label="Mes anterior"
          className="rounded-full p-2 transition hover:bg-carbon-900/5 disabled:opacity-30 dark:hover:bg-ivory-100/10"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <p className="font-serif text-2xl capitalize" aria-live="polite">{monthLabel}</p>
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          disabled={!canGoNext}
          aria-label="Mes siguiente"
          className="rounded-full p-2 transition hover:bg-carbon-900/5 disabled:opacity-30 dark:hover:bg-ivory-100/10"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div role="grid" aria-label={`Calendario de ${monthLabel}`} className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w) => (
          <div key={w} role="columnheader" className="pb-3 text-[11px] uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">
            {w}
          </div>
        ))}
        {days.map((date, idx) => {
          if (!date) return <div key={`empty-${idx}`} />;
          const iso = toIsoDate(date);
          const isPast = date < today;
          const beyondHorizon = date > lastBookable;
          const open = isOpenDay(date);
          const disabled = isPast || beyondHorizon || !open;
          const isSelected = selected === iso;
          const isToday = toIsoDate(today) === iso;
          return (
            <button
              key={iso}
              type="button"
              role="gridcell"
              disabled={disabled}
              aria-pressed={isSelected}
              aria-label={`${date.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}${!open ? ' (cerrado)' : ''}`}
              onClick={() => onSelect(iso)}
              className={clsx(
                'relative aspect-square rounded-full text-sm transition duration-200',
                isSelected
                  ? 'bg-carbon-900 text-ivory-100 shadow-depth dark:bg-gold-500 dark:text-carbon-950'
                  : 'hover:bg-gold-500/15',
                disabled && 'cursor-not-allowed text-carbon-300 hover:bg-transparent line-through decoration-carbon-300/60 dark:text-ivory-300/25',
              )}
            >
              {date.getDate()}
              {isToday && !isSelected && (
                <span className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold-500" aria-hidden />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-[11px] text-carbon-500 dark:text-ivory-300/60">
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-carbon-900 dark:bg-gold-500" /> Seleccionado</span>
        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border border-carbon-300" /> Cerrado o no disponible</span>
      </div>
    </div>
  );
}
