import { MapPin } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

/**
 * Mapa de ubicación. Usa un enlace de búsqueda de OpenStreetMap que no requiere API key.
 * El iframe se carga en modo lazy para no penalizar el rendimiento inicial.
 */
export function LocationMap() {
  const address = useAppStore((s) => s.settings.address);
  const query = encodeURIComponent(address);
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=-58.9986%2C-27.4700%2C-58.9686%2C-27.4400&layer=mapnik&marker=-27.4550%2C-58.9836`;
  const external = `https://www.openstreetmap.org/search?query=${query}`;

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1.4fr] md:items-center">
      <div>
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-300">Ubicación</p>
        <h3 className="font-serif text-4xl leading-tight">Visitanos</h3>
        <p className="mt-4 flex items-start gap-2 text-carbon-700 dark:text-ivory-200">
          <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-600 dark:text-gold-300" aria-hidden />
          {address}
        </p>
        <a
          href={external}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block text-sm underline underline-offset-4 hover:text-gold-600 dark:hover:text-gold-300"
        >
          Abrir en el mapa completo
        </a>
      </div>
      <div className="overflow-hidden rounded-3xl border border-carbon-900/10 shadow-depth dark:border-ivory-100/10">
        <iframe
          title="Mapa de ubicación de ÉCLAT"
          src={embed}
          loading="lazy"
          className="h-72 w-full grayscale-[30%] md:h-96"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}
