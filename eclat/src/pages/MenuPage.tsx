import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, SearchX } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { countByCategory, EMPTY_FILTERS, filterDishes, type MenuFilters as Filters } from '@/lib/menu';
import { MenuFilters } from '@/components/menu/MenuFilters';
import { DishCard } from '@/components/menu/DishCard';
import { DishModal } from '@/components/menu/DishModal';
import { EmptyState } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import type { Dish } from '@/types';

export function MenuPage() {
  usePageMeta('Menú', 'Carta digital de ÉCLAT con ingredientes, alérgenos, preferencias alimentarias y precios.');

  const dishes = useAppStore((s) => s.dishes);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [selected, setSelected] = useState<Dish | null>(null);

  // La búsqueda se aplica con un leve retraso para no recalcular en cada tecla.
  const debouncedQuery = useDebouncedValue(filters.query, 180);
  const effective = useMemo(() => ({ ...filters, query: debouncedQuery }), [filters, debouncedQuery]);
  const searching = filters.query !== debouncedQuery;

  const visible = useMemo(() => filterDishes(dishes, effective), [dishes, effective]);
  const counts = useMemo(() => countByCategory(dishes), [dishes]);
  const totalAvailable = useMemo(() => dishes.filter((d) => d.available).length, [dishes]);

  const hasNoDishesAtAll = dishes.length === 0;

  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-40">
      <header className="mb-14 max-w-2xl">
        <p className="eyebrow">Menú digital</p>
        <h1 className="mt-4 font-serif text-6xl leading-none md:text-7xl">La carta de temporada</h1>
        <p className="mt-6 text-carbon-600 dark:text-ivory-300/80">
          Explorá cada plato, filtrá por preferencias y consultá alérgenos antes de elegir. Los precios están expresados
          en pesos argentinos e incluyen impuestos.
        </p>
      </header>

      <div className="mb-12">
        <MenuFilters filters={filters} onChange={setFilters} counts={counts} total={totalAvailable} />
      </div>

      <div aria-live="polite" className="mb-6 text-xs uppercase tracking-[0.18em] text-carbon-500 dark:text-ivory-300/60">
        {searching ? 'Buscando…' : `${visible.length} ${visible.length === 1 ? 'plato' : 'platos'}`}
      </div>

      {hasNoDishesAtAll ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-8 w-8" aria-hidden />}
          title="La carta está en preparación"
          description="Todavía no hay platos cargados. El equipo de cocina los publicará pronto."
          action={<Link to="/admin"><Button variant="secondary" size="sm">Ir al panel de gestión</Button></Link>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-8 w-8" aria-hidden />}
          title="Ningún plato coincide"
          description="Probá con otra búsqueda o quitá algún filtro de preferencias o alérgenos."
          action={
            <Button variant="secondary" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((dish) => (
            <DishCard key={dish.id} dish={dish} onOpen={setSelected} />
          ))}
        </div>
      )}

      <DishModal dish={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
