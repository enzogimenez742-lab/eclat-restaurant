import { Minus, Plus, Clock } from 'lucide-react';
import { clsx } from '@/lib/cn';
import type { SlotAvailability } from '@/lib/availability';
import { EmptyState, Skeleton } from '@/components/ui/Feedback';

interface PartyProps {
  value: number;
  max: number;
  onChange: (n: number) => void;
  error?: string;
}

export function PartySizeStepper({ value, max, onChange, error }: PartyProps) {
  const dec = () => onChange(Math.max(1, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  return (
    <div>
      <p id="party-label" className="mb-3 text-xs uppercase tracking-[0.14em] text-carbon-600 dark:text-ivory-300">
        Cantidad de personas
      </p>
      <div className="inline-flex items-center gap-4 rounded-full border border-carbon-900/15 p-1.5 dark:border-ivory-100/15" role="group" aria-labelledby="party-label">
        <button type="button" onClick={dec} disabled={value <= 1} aria-label="Quitar persona" className="rounded-full p-2.5 transition hover:bg-carbon-900/5 disabled:opacity-30 dark:hover:bg-ivory-100/10">
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <span className="min-w-[4rem] text-center font-serif text-3xl" aria-live="polite">
          {value}
        </span>
        <button type="button" onClick={inc} disabled={value >= max} aria-label="Agregar persona" className="rounded-full p-2.5 transition hover:bg-carbon-900/5 disabled:opacity-30 dark:hover:bg-ivory-100/10">
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-red-700 dark:text-red-300">{error}</p>
      ) : (
        <p className="mt-2 text-xs text-carbon-500 dark:text-ivory-300/60">Hasta {max} personas por reserva online.</p>
      )}
    </div>
  );
}

interface SlotProps {
  date: string | null;
  slots: SlotAvailability[] | null; // null = cargando
  selected: string | null;
  onSelect: (time: string) => void;
  error?: string;
}

export function SlotPicker({ date, slots, selected, onSelect, error }: SlotProps) {
  if (!date) {
    return (
      <EmptyState
        icon={<Clock className="h-7 w-7" aria-hidden />}
        title="Elegí una fecha"
        description="Seleccioná un día en el calendario para ver los horarios disponibles."
      />
    );
  }

  if (slots === null) {
    return (
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4" aria-label="Cargando horarios">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <EmptyState
        title="Ese día no hay turnos"
        description="El restaurante permanece cerrado o no hay atención online para esta fecha. Probá con otro día."
      />
    );
  }

  const anyAvailable = slots.some((s) => s.available);

  return (
    <div>
      {!anyAvailable && (
        <p className="mb-4 rounded-2xl bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          No hay lugar para esa cantidad de personas en esta fecha. Probá reducir el grupo o elegir otro día.
        </p>
      )}
      <div role="radiogroup" aria-label="Horarios" className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {slots.map((slot) => (
          <button
            key={slot.time}
            type="button"
            role="radio"
            aria-checked={selected === slot.time}
            disabled={!slot.available}
            onClick={() => onSelect(slot.time)}
            className={clsx(
              'rounded-2xl border px-3 py-3 text-center transition duration-200',
              selected === slot.time
                ? 'border-carbon-900 bg-carbon-900 text-ivory-100 dark:border-gold-400 dark:bg-gold-500 dark:text-carbon-950'
                : 'border-carbon-900/15 hover:border-gold-500 dark:border-ivory-100/15',
              !slot.available && 'cursor-not-allowed opacity-40 line-through',
            )}
          >
            <span className="block font-medium">{slot.time}</span>
            <span className="mt-0.5 block text-[10px] uppercase tracking-wider opacity-70">
              {!slot.available ? 'Completo' : slot.remaining <= 4 ? `${slot.remaining} lugares` : 'Disponible'}
            </span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-xs text-red-700 dark:text-red-300">{error}</p>}
    </div>
  );
}
