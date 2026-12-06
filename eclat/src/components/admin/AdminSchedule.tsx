import { useState } from 'react';
import { CalendarOff, Save, X } from 'lucide-react';
import { useAppStore, BusinessError } from '@/store/useAppStore';
import { formatDate } from '@/lib/format';
import { todayIso } from '@/lib/stats';
import { clsx } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import type { OpeningRule } from '@/types';

const WEEKDAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function parseSlots(text: string): { slots: string[]; error?: string } {
  const parts = text.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.some((p) => !TIME_RE.test(p))) return { slots: [], error: 'Usá el formato HH:mm, por ejemplo 20:00.' };
  const unique = [...new Set(parts)].sort();
  return { slots: unique };
}

function RuleRow({ rule }: { rule: OpeningRule }) {
  const setRule = useAppStore((s) => s.setOpeningRule);
  const notify = useAppStore((s) => s.notify);
  const [open, setOpen] = useState(rule.open);
  const [slotsText, setSlotsText] = useState(rule.slots.join(', '));
  const [capacity, setCapacity] = useState(String(rule.capacityPerSlot));
  const [error, setError] = useState<string>();

  const save = () => {
    const parsed = parseSlots(slotsText);
    const cap = Number(capacity);
    if (open && parsed.error) return setError(parsed.error);
    if (open && parsed.slots.length === 0) return setError('Agregá al menos un turno.');
    if (!Number.isInteger(cap) || cap < 1 || cap > 200) return setError('La capacidad debe ser un número entre 1 y 200.');
    setError(undefined);
    try {
      setRule({
        weekday: rule.weekday,
        open,
        slots: open ? parsed.slots : [],
        capacityPerSlot: cap,
      });
      notify('success', `Horario de ${WEEKDAY_NAMES[rule.weekday]} guardado`);
    } catch (err) {
      notify('error', 'No se pudo guardar', err instanceof BusinessError ? err.message : 'Intentá nuevamente.');
    }
  };

  return (
    <div className="grid items-center gap-4 border-b border-carbon-900/10 py-5 last:border-0 md:grid-cols-[160px_110px_1fr_120px_auto] dark:border-ivory-100/10">
      <p className="font-serif text-xl">{WEEKDAY_NAMES[rule.weekday]}</p>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} className="h-4 w-4 accent-gold-500" />
        {open ? 'Abierto' : 'Cerrado'}
      </label>
      <TextField
        label="Turnos (HH:mm)"
        value={slotsText}
        onChange={(e) => setSlotsText(e.target.value)}
        disabled={!open}
        error={error}
        className="py-2"
        aria-label={`Turnos de ${WEEKDAY_NAMES[rule.weekday]}`}
      />
      <TextField
        label="Cubiertos/turno"
        type="number"
        min={1}
        value={capacity}
        onChange={(e) => setCapacity(e.target.value)}
        className="py-2"
        aria-label={`Capacidad de ${WEEKDAY_NAMES[rule.weekday]}`}
      />
      <Button size="sm" variant="secondary" onClick={save}>
        <Save className="h-3.5 w-3.5" aria-hidden /> Guardar
      </Button>
    </div>
  );
}

export function AdminSchedule() {
  const rules = useAppStore((s) => s.settings.rules);
  const blocked = useAppStore((s) => s.settings.blockedDates);
  const toggleBlocked = useAppStore((s) => s.toggleBlockedDate);
  const notify = useAppStore((s) => s.notify);
  const [newDate, setNewDate] = useState('');
  const [dateError, setDateError] = useState<string>();

  const addBlocked = () => {
    if (!newDate) return setDateError('Elegí una fecha.');
    if (newDate < todayIso()) return setDateError('No podés bloquear una fecha pasada.');
    if (blocked.includes(newDate)) return setDateError('Esa fecha ya está bloqueada.');
    setDateError(undefined);
    toggleBlocked(newDate);
    notify('info', 'Fecha bloqueada', formatDate(newDate));
    setNewDate('');
  };

  return (
    <div className="grid gap-10 xl:grid-cols-[1.6fr_1fr]">
      <section aria-labelledby="sched-title">
        <h3 id="sched-title" className="mb-2 font-serif text-2xl">Horarios semanales</h3>
        <p className="mb-4 text-sm text-carbon-600 dark:text-ivory-300/80">
          Cada turno se ofrece como horario de reserva. La capacidad indica cuántos cubiertos admite cada turno.
        </p>
        <div className="rounded-3xl border border-carbon-900/10 px-6 dark:border-ivory-100/10">
          {rules.map((rule) => (
            <RuleRow key={rule.weekday} rule={rule} />
          ))}
        </div>
      </section>

      <section aria-labelledby="blocked-title">
        <h3 id="blocked-title" className="mb-2 font-serif text-2xl">Fechas bloqueadas</h3>
        <p className="mb-4 text-sm text-carbon-600 dark:text-ivory-300/80">
          Feriados, eventos privados o mantenimiento. Los clientes no podrán reservar esos días.
        </p>
        <div className="flex items-end gap-3">
          <TextField
            label="Fecha"
            type="date"
            min={todayIso()}
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            error={dateError}
          />
          <Button variant="secondary" onClick={addBlocked}>Bloquear</Button>
        </div>

        {blocked.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-carbon-900/15 py-10 text-center text-sm text-carbon-500 dark:border-ivory-100/15 dark:text-ivory-300/70">
            <CalendarOff className="h-6 w-6" aria-hidden />
            No hay fechas bloqueadas.
          </div>
        ) : (
          <ul className="mt-6 flex flex-col gap-2">
            {[...blocked].sort().map((d) => (
              <li key={d} className={clsx('flex items-center justify-between rounded-2xl border border-carbon-900/10 px-4 py-3 text-sm capitalize dark:border-ivory-100/10')}>
                {formatDate(d)}
                <button
                  type="button"
                  aria-label={`Desbloquear ${formatDate(d)}`}
                  onClick={() => toggleBlocked(d)}
                  className="rounded-full p-1.5 text-carbon-500 hover:bg-carbon-900/5 hover:text-carbon-900 dark:hover:bg-ivory-100/10 dark:hover:text-ivory-100"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
