import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { newsletterApi } from '@/services/api';
import { useAppStore } from '@/store/useAppStore';
import { validateEmailOnly } from '@/lib/validation';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const notify = useAppStore((s) => s.notify);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateEmailOnly(email);
    if (validation) {
      setError(validation);
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await newsletterApi.subscribe(email);
      setDone(true);
      setEmail('');
      notify('success', 'Suscripción confirmada', 'Te enviaremos novedades de temporada.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No pudimos procesar tu suscripción.';
      setError(message);
      notify('error', 'No se pudo suscribir', message);
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <p className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-300" role="status">
        <Check className="h-4 w-4" aria-hidden /> ¡Gracias por suscribirte!
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3" aria-label="Suscripción al newsletter">
      <TextField
        label="Correo electrónico"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
        placeholder="tu@correo.com"
      />
      <Button type="submit" variant="secondary" loading={loading}>
        Suscribirme
      </Button>
    </form>
  );
}
