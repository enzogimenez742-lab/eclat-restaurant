import { clsx } from '@/lib/cn';

/**
 * Representación visual de un plato usando gradientes de su paleta.
 * Reemplazar por <img> cuando existan fotografías reales (ver README, sección "Imágenes").
 */
export function DishVisual({
  name,
  palette,
  className,
}: {
  name: string;
  palette: [string, string];
  className?: string;
}) {
  const [from, to] = palette;
  const initial = name.charAt(0);
  return (
    <div
      role="img"
      aria-label={`Fotografía ilustrativa de ${name}`}
      className={clsx('relative overflow-hidden', className)}
      style={{
        background: `radial-gradient(120% 90% at 30% 20%, ${from} 0%, ${to} 70%, #0e0d0c 100%)`,
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,240,210,0.35),transparent_45%)] mix-blend-soft-light" />
      <span className="absolute inset-0 flex items-center justify-center font-serif text-7xl italic text-ivory-100/25 select-none">
        {initial}
      </span>
    </div>
  );
}
