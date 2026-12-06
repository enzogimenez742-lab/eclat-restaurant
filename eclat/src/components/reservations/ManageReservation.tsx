import { useState, type FormEvent } from 'react';
import { Search, CalendarX2, Pencil } from 'lucide-react';
import { useAppStore, BusinessError } from '@/store/useAppStore';
import { reservationsApi } from '@/services/api';
import { formatDate } from '@/lib/format';
import { validateEmailOnly } from '@/lib/validation';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TextField } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/Feedback';
import { BookingFlow } from './BookingFlow';
import type { Reservation } from '@/types';

type View = { kind: 'lookup' } | { kind: 'detail'; reservation: Reservation } | { kind: 'edit'; reservation: Reservation };

export function ManageReservation() {
  const notify = useAppStore((s) => s.notify);
  const [view, setView] = useState<View>({ kind: 'lookup' });
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ code?: string; email?: string }>({});
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const onLookup = async (e: FormEvent) => {
    e.preventDefault();
    const emailError = validateEmailOnly(email);
    const codeError = code.trim().length < 4 ? 'Ingresá el código de tu reserva.' : undefined;
    setErrors({ email: emailError, code: codeError });
    setNotFound(false);
    if (emailError || codeError) return;

    setLoading(true);
    try {
      const found = await reservationsApi.findByCode(code, email);
      if (!found) setNotFound(true);
      else setView({ kind: 'detail', reservation: found });
    } catch {
      notify('error', 'No pudimos buscar tu reserva', 'Intentá nuevamente en unos segundos.');
    } finally {
      setLoading(false);
    }
  };

  const onCancel = async () => {
    if (view.kind !== 'detail') return;
    setCancelling(true);
    try {
      await reservationsApi.cancel(view.reservation.id);
      notify('success', 'Reserva cancelada', `Código ${view.reservation.code}`);
      setConfirmCancel(false);
      setView({ kind: 'lookup' });
      setCode('');
      setEmail('');
    } catch (err) {
      const message = err instanceof BusinessError ? err.message : 'No se pudo cancelar la reserva.';
      notify('error', 'No se pudo cancelar', message);
    } finally {
      setCancelling(false);
    }
  };

  // Vista de edición: reutiliza el mismo flujo de reserva con los datos precargados.
  if (view.kind === 'edit') {
    return (
      <BookingFlow
        mode="edit"
        initial={view.reservation}
        onCancel={() => setView({ kind: 'detail', reservation: view.reservation })}
        onDone={(updated) => setView({ kind: 'detail', reservation: updated })}
      />
    );
  }

  if (view.kind === 'detail') {
    const r = view.reservation;
    const cancelled = r.status === 'cancelada';
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-[2rem] border border-carbon-900/10 bg-white/60 p-8 dark:border-ivory-100/10 dark:bg-carbon-900/60 md:p-12">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Tu reserva</p>
              <h2 className="mt-3 font-serif text-4xl">{r.name}</h2>
            </div>
            <span
              className={
                cancelled
                  ? 'rounded-full bg-red-700/10 px-3 py-1 text-xs uppercase tracking-wider text-red-700 dark:text-red-300'
                  : 'rounded-full bg-emerald-600/10 px-3 py-1 text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-300'
              }
            >
              {cancelled ? 'Cancelada' : 'Confirmada'}
            </span>
          </div>

          <dl className="mt-10 grid gap-6 sm:grid-cols-2">
            <div><dt className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">Fecha</dt><dd className="mt-1 capitalize">{formatDate(r.date)}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">Horario</dt><dd className="mt-1">{r.time} hs</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">Personas</dt><dd className="mt-1">{r.partySize}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">Código</dt><dd className="mt-1 font-mono tracking-widest">{r.code}</dd></div>
            {r.notes && (
              <div className="sm:col-span-2"><dt className="text-xs uppercase tracking-wider text-carbon-500 dark:text-ivory-300/60">Notas</dt><dd className="mt-1 text-carbon-700 dark:text-ivory-200">{r.notes}</dd></div>
            )}
          </dl>

          {!cancelled && (
            <div className="mt-10 flex flex-col gap-3 border-t border-carbon-900/10 pt-8 dark:border-ivory-100/10 sm:flex-row sm:justify-between">
              <Button variant="secondary" onClick={() => setView({ kind: 'edit', reservation: r })}>
                <Pencil className="h-4 w-4" aria-hidden /> Modificar reserva
              </Button>
              <Button variant="danger" onClick={() => setConfirmCancel(true)}>
                Cancelar reserva
              </Button>
            </div>
          )}
          <div className="mt-8">
            <button type="button" onClick={() => setView({ kind: 'lookup' })} className="text-xs uppercase tracking-wider text-gold-600 underline underline-offset-4 dark:text-gold-300">
              Buscar otra reserva
            </button>
          </div>
        </div>

        <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} title="¿Cancelar la reserva?">
          <p className="text-carbon-700 dark:text-ivory-200/90">
            Esta acción liberará tus lugares y no se puede deshacer. Si cambiaste de idea, podés modificar el horario en su lugar.
          </p>
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setConfirmCancel(false)} disabled={cancelling}>
              Mantener reserva
            </Button>
            <Button variant="danger" onClick={onCancel} loading={cancelling}>
              Sí, cancelar
            </Button>
          </div>
        </Modal>
      </div>
    );
  }

  // Vista de búsqueda
  return (
    <div className="mx-auto max-w-xl">
      <p className="eyebrow">Mi reserva</p>
      <h2 className="mt-4 font-serif text-4xl">Modificá o cancelá tu reserva</h2>
      <p className="mt-4 text-carbon-600 dark:text-ivory-300/80">
        Ingresá el código que recibiste al confirmar y el correo con el que reservaste.
      </p>

      <form onSubmit={onLookup} noValidate className="mt-10 flex flex-col gap-5 rounded-[2rem] border border-carbon-900/10 bg-white/60 p-8 dark:border-ivory-100/10 dark:bg-carbon-900/60">
        <TextField
          label="Código de reserva"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          error={errors.code}
          maxLength={8}
          autoComplete="off"
          className="font-mono tracking-[0.2em] uppercase"
        />
        <TextField label="Correo electrónico" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <Button type="submit" loading={loading}>
          <Search className="h-4 w-4" aria-hidden /> Buscar reserva
        </Button>
        {notFound && (
          <EmptyState
            icon={<CalendarX2 className="h-7 w-7" aria-hidden />}
            title="No encontramos esa reserva"
            description="Revisá el código y el correo ingresados. Si el problema continúa, escribinos por WhatsApp."
          />
        )}
      </form>
    </div>
  );
}
