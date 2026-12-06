import { Link } from 'react-router-dom';
import { NewsletterForm } from '@/components/newsletter/NewsletterForm';
import { useAppStore } from '@/store/useAppStore';

export function Footer() {
  const settings = useAppStore((s) => s.settings);
  return (
    <footer className="border-t border-carbon-900/10 bg-ivory-50 dark:border-ivory-100/10 dark:bg-carbon-900">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-3">
        <div>
          <p className="font-serif text-4xl tracking-[0.3em]">ÉCLAT</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-carbon-600 dark:text-ivory-300/80">
            Alta cocina contemporánea. Producto local, técnica precisa y una mesa pensada para detenerse.
          </p>
        </div>

        <div className="text-sm text-carbon-700 dark:text-ivory-200">
          <p className="mb-4 text-xs uppercase tracking-[0.2em] text-gold-600 dark:text-gold-300">Contacto</p>
          <p>{settings.address}</p>
          <p className="mt-2">{settings.phone}</p>
          <p className="mt-2">{settings.email}</p>
          <div className="mt-6 flex gap-6 text-xs uppercase tracking-[0.18em]">
            <Link to="/menu" className="hover:text-gold-600 dark:hover:text-gold-300">Menú</Link>
            <Link to="/reservas" className="hover:text-gold-600 dark:hover:text-gold-300">Reservas</Link>
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs uppercase tracking-[0.2em] text-gold-600 dark:text-gold-300">Newsletter</p>
          <p className="mb-4 text-sm text-carbon-600 dark:text-ivory-300/80">
            Novedades del menú de temporada y experiencias privadas.
          </p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-carbon-900/10 px-6 py-6 text-center text-xs text-carbon-500 dark:border-ivory-100/10 dark:text-ivory-300/50">
        © {new Date().getFullYear()} ÉCLAT. Restaurante ficticio con fines de demostración.
      </div>
    </footer>
  );
}
