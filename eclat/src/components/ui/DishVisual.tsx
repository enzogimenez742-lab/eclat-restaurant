import { useState } from 'react';
import { clsx } from '@/lib/cn';
import type { Dish } from '@/types';

const TAGS: Record<Dish['category'], string> = {
  entradas: 'appetizer,gourmet,food',
  principales: 'gourmet,dinner,plate',
  postres: 'dessert,pastry',
  bebidas: 'cocktail,drink',
};

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Foto de demostración estable por plato. Se reemplaza con `dish.image`. */
export const dishPhotos = (dish: Pick<Dish, 'id' | 'category' | 'image'>, size = 800): string[] =>
  [
    dish.image,
    `https://loremflickr.com/${size}/${size}/${TAGS[dish.category] ?? 'food'}?lock=${hash(dish.id) % 1000}`,
    `https://picsum.photos/seed/eclat-${dish.id}/${size}/${size}`,
  ].filter((u): u is string => !!u);

/**
 * Fotografía del plato. Si la imagen tarda o falla, se prueba una alternativa y,
 * en último caso, queda el degradado de la paleta (nunca un hueco roto).
 */
export function DishVisual({
  dish,
  className,
  priority = false,
}: {
  dish: Pick<Dish, 'id' | 'name' | 'palette' | 'category' | 'image'>;
  className?: string;
  priority?: boolean;
}) {
  const [from, to] = dish.palette;
  const sources = dishPhotos(dish);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const src = sources[attempt];
  return (
    <div
      className={clsx('relative overflow-hidden', className)}
      style={{ background: `radial-gradient(120% 90% at 30% 20%, ${from} 0%, ${to} 70%, #0e0d0c 100%)` }}
    >
      {src && (
        <img
          key={src}
          src={src}
          alt={`Fotografía ilustrativa de ${dish.name}`}
          width={800}
          height={800}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => { setLoaded(false); setAttempt((a) => a + 1); }}
          className={clsx('absolute inset-0 h-full w-full object-cover transition-opacity duration-700', loaded ? 'opacity-100' : 'opacity-0')}
        />
      )}
      {!loaded && (
        <span aria-hidden className="absolute inset-0 flex select-none items-center justify-center font-serif text-7xl italic text-ivory-100/25">
          {dish.name.charAt(0)}
        </span>
      )}
    </div>
  );
}
