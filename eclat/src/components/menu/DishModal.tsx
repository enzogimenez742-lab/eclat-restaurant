import { Modal } from '@/components/ui/Modal';
import { DishVisual } from '@/components/ui/DishVisual';
import { formatPrice } from '@/lib/format';
import { ALLERGENS, CATEGORIES, DIETS } from '@/lib/menu';
import type { Dish } from '@/types';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function DishModal({ dish, onClose }: { dish: Dish | null; onClose: () => void }) {
  return (
    <Modal open={!!dish} onClose={onClose} title={dish?.name ?? ''} size="lg">
      {dish && (
        <div className="grid gap-8 md:grid-cols-2">
          <DishVisual name={dish.name} palette={dish.palette} className="aspect-square rounded-3xl" />
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.18em] text-carbon-500 dark:text-ivory-300/70">
                {CATEGORIES.find((c) => c.value === dish.category)?.label}
              </span>
              <span className="font-serif text-3xl text-gold-600 dark:text-gold-300">{formatPrice(dish.price)}</span>
            </div>

            <p className="leading-relaxed text-carbon-700 dark:text-ivory-200/90">{dish.description}</p>

            <section aria-labelledby="ing-title">
              <h3 id="ing-title" className="mb-2 text-xs uppercase tracking-[0.18em] text-gold-600 dark:text-gold-300">
                Ingredientes
              </h3>
              <ul className="flex flex-wrap gap-2">
                {dish.ingredients.map((i) => (
                  <li key={i} className="rounded-full border border-carbon-900/15 px-3 py-1 text-xs dark:border-ivory-100/15">
                    {i}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="alg-title">
              <h3 id="alg-title" className="mb-2 text-xs uppercase tracking-[0.18em] text-gold-600 dark:text-gold-300">
                Alérgenos
              </h3>
              {dish.allergens.length === 0 ? (
                <p className="text-sm text-carbon-600 dark:text-ivory-300/80">No contiene alérgenos declarados.</p>
              ) : (
                <p className="text-sm">{dish.allergens.map((a) => ALLERGENS.find((x) => x.value === a)?.label).join(' · ')}</p>
              )}
            </section>

            {dish.diets.length > 0 && (
              <p className="text-sm text-carbon-600 dark:text-ivory-300/80">
                Apto para: {dish.diets.map((d) => DIETS.find((x) => x.value === d)?.label).join(', ')}
              </p>
            )}

            <div className="mt-auto pt-2">
              <Link to="/reservas" onClick={onClose}>
                <Button className="w-full">Reservar mesa</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
