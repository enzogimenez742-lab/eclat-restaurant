import { Leaf, WheatOff, MilkOff, Flame, Sprout } from 'lucide-react';
import { DishVisual } from '@/components/ui/DishVisual';
import { formatPrice } from '@/lib/format';
import { ALLERGENS, DIETS } from '@/lib/menu';
import type { Dish, Diet } from '@/types';

const dietIcon: Partial<Record<Diet, typeof Leaf>> = {
  vegetariano: Leaf,
  vegano: Sprout,
  'sin-gluten': WheatOff,
  'sin-lactosa': MilkOff,
  picante: Flame,
};

export function DishCard({ dish, onOpen }: { dish: Dish; onOpen: (dish: Dish) => void }) {
  const allergenLabels = dish.allergens.map((a) => ALLERGENS.find((x) => x.value === a)?.label ?? a);
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-carbon-900/10 bg-ivory-50 transition duration-500 hover:-translate-y-1 hover:shadow-depth dark:border-ivory-100/10 dark:bg-carbon-900">
      <button
        type="button"
        onClick={() => onOpen(dish)}
        className="flex flex-1 flex-col text-left focus-visible:outline-none"
        aria-label={`Ver detalle de ${dish.name}`}
      >
        <DishVisual name={dish.name} palette={dish.palette} className="aspect-[4/3] transition duration-700 group-hover:scale-[1.03]" />
        <div className="flex flex-1 flex-col gap-3 p-6">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-serif text-2xl leading-tight">{dish.name}</h3>
            <span className="shrink-0 pt-1 text-sm font-medium text-gold-600 dark:text-gold-300">{formatPrice(dish.price)}</span>
          </div>
          <p className="line-clamp-2 text-sm leading-relaxed text-carbon-600 dark:text-ivory-300/80">{dish.description}</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-3">
            {dish.diets.map((d) => {
              const Icon = dietIcon[d];
              const label = DIETS.find((x) => x.value === d)?.label ?? d;
              return (
                <span key={d} className="inline-flex items-center gap-1 rounded-full bg-gold-500/10 px-2.5 py-1 text-[11px] text-gold-700 dark:text-gold-300">
                  {Icon && <Icon className="h-3 w-3" aria-hidden />}
                  {label}
                </span>
              );
            })}
          </div>
          {allergenLabels.length > 0 && (
            <p className="text-[11px] text-carbon-500 dark:text-ivory-300/60">
              <span className="font-medium">Alérgenos:</span> {allergenLabels.join(', ')}
            </p>
          )}
        </div>
      </button>
    </article>
  );
}
