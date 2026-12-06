import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useAppStore, BusinessError } from '@/store/useAppStore';
import { reservationsApi } from '@/services/api';
import { getSlotAvailability, findDuplicate, toIsoDate } from '@/lib/availability';
import { hasErrors, validateReservation, type FieldErrors } from '@/lib/validation';
import { formatDate } from '@/lib/format';
import { ReservationCalendar } from './ReservationCalendar';
import { PartySizeStepper, SlotPicker } from './SlotPicker';
import { Button } from '@/components/ui/Button';
import { TextAreaField, TextField } from '@/components/ui/Field';
import type { Reservation, ReservationInput } from '@/types';

interface Props {
  mode: 'create' | 'edit';
  initial?: Reservation;
  onDone: (reservation: Reservation) => void;
  onCancel?: () => void;
}

const todayIso = () => toIsoDate(new Date());

export function BookingFlow({ mode, initial, onDone, onCancel }: Props) {
  const settings = useAppStore((s) => s.settings);
  const reservations = useAppStore((s) => s.reservations);
  const notify = useAppStore((s) => s.notify);

  const [date, setDate] = useState<string | null>(initial?.date ?? null);
  const [time, setTime] = useState<string | null>(initial?.time ?? null);
  const [partySize, setPartySize] = useState(initial?.partySize ?? 2);
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    email: initial?.email ?? '',
    phone: initial?.phone ?? '',
    notes: initial?.notes ?? '',
  });
  const [errors, setErrors] = useState<FieldErrors<ReservationInput>>({});
  const [submitError, setSubmitError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const slots = useMemo(
    () =>
      date
        ? getSlotAvailability(date, partySize, reservations, settings, {
            ignoreReservationId: initial?.id,
          })
        : [],
    [date, partySize, reservations, settings, initial?.id],
  );

  // Detecta en vivo si el mismo correo ya tiene una reserva en ese turno.
  const duplicate = useMemo(() => {
    if (!date || !time || !form.email.includes('@')) return undefined;
    return findDuplicate(reservations, { email: form.email, date, time }, initial?.id);
  }, [reservations, date, time, form.email, initial?.id]);

  const setField = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (errors[key as keyof ReservationInput]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const onSelectDate = (iso: string) => {
    setDate(iso);
    setTime(null);
    setErrors((p) => ({ ...p, date: undefined, time: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(undefined);

    const input: ReservationInput = {
      date: date ?? '',
      time: time ?? '',
      partySize,
      name: form.name,
      email: form.email,
      phone: form.phone,
      notes: form.notes,
    };
    const validation = validateReservation(input, settings, todayIso());
    if (hasErrors(validation)) {
      setErrors(validation);
      notify('error', 'Revisá los datos', 'Hay campos que necesitan atención.');
      return;
    }

    setSubmitting(true);
    try {
      const saved =
        mode === 'create'
          ? await reservationsApi.create(input)
          : await reservationsApi.update(initial!.id, input);
      notify(
        'success',
        mode === 'create' ? 'Reserva confirmada' : 'Reserva actualizada',
        `${formatDate(saved.date)} a las ${saved.time} · ${saved.partySize} ${saved.partySize === 1 ? 'persona' : 'personas'}`,
      );
      onDone(saved);
    } catch (err) {
      const message = err instanceof BusinessError ? err.message : 'No pudimos guardar la reserva. Intentá nuevamente.';
      setSubmitError(message);
      notify('error', 'No se pudo completar la reserva', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col gap-10">
        <section aria-labelledby="step-date">
          <h2 id="step-date" className="mb-5 font-serif text-3xl">
            <span className="mr-2 text-gold-600 dark:text-gold-300">01</span>Fecha
          </h2>
          <ReservationCalendar selected={date} onSelect={onSelectDate} settings={settings} />
          {errors.date && <p role="alert" className="mt-2 text-xs text-red-700 dark:text-red-300">{errors.date}</p>}
        </section>

        <section aria-labelledby="step-party">
          <h2 id="step-party" className="mb-5 font-serif text-3xl">
            <span className="mr-2 text-gold-600 dark:text-gold-300">02</span>Personas
          </h2>
          <PartySizeStepper
            value={partySize}
            max={settings.maxPartySize}
            onChange={(n) => {
              setPartySize(n);
              setTime(null);
            }}
            error={errors.partySize}
          />
        </section>
      </div>

      <div className="flex flex-col gap-10">
        <section aria-labelledby="step-time">
          <h2 id="step-time" className="mb-5 font-serif text-3xl">
            <span className="mr-2 text-gold-600 dark:text-gold-300">03</span>Horario
          </h2>
          <SlotPicker
            date={date}
            slots={date ? slots : null}
            selected={time}
            onSelect={(t) => {
              setTime(t);
              setErrors((p) => ({ ...p, time: undefined }));
            }}
            error={errors.time}
          />
        </section>

        <section aria-labelledby="step-data">
          <h2 id="step-data" className="mb-5 font-serif text-3xl">
            <span className="mr-2 text-gold-600 dark:text-gold-300">04</span>Tus datos
          </h2>
          <div className="flex flex-col gap-5">
            <TextField label="Nombre y apellido" autoComplete="name" value={form.name} onChange={setField('name')} error={errors.name} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Correo electrónico" type="email" autoComplete="email" value={form.email} onChange={setField('email')} error={errors.email} />
              <TextField label="Teléfono" type="tel" autoComplete="tel" value={form.phone} onChange={setField('phone')} error={errors.phone} hint="Con código de área." />
            </div>
            <TextAreaField
              label="Notas (alergias, celebraciones)"
              value={form.notes}
              onChange={setField('notes')}
              error={errors.notes}
              maxLength={300}
              hint={`${form.notes.length}/300`}
            />

            {duplicate && (
              <div role="alert" className="flex gap-3 rounded-2xl bg-red-700/5 p-4 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                Ya existe una reserva confirmada con este correo para ese horario (código {duplicate.code}).
              </div>
            )}
            {submitError && (
              <div role="alert" className="rounded-2xl bg-red-700/5 p-4 text-sm text-red-800 dark:bg-red-400/10 dark:text-red-200">
                {submitError}
              </div>
            )}
          </div>
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
              Volver
            </Button>
          )}
          <Button type="submit" size="lg" loading={submitting} disabled={!!duplicate}>
            {mode === 'create' ? 'Confirmar reserva' : 'Guardar cambios'}
          </Button>
        </div>
      </div>
    </form>
  );
}
