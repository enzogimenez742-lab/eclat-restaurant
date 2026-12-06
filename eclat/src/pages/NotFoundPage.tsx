import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { usePageMeta } from '@/hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta('Página no encontrada');
  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center gap-8 px-6 text-center">
      <p className="font-serif text-9xl italic text-gold-500/60">404</p>
      <h1 className="font-serif text-4xl">Esta página no está en la carta</h1>
      <p className="max-w-md text-carbon-600 dark:text-ivory-300/80">La dirección que buscás no existe o fue movida.</p>
      <Link to="/">
        <Button>Volver al inicio</Button>
      </Link>
    </section>
  );
}
