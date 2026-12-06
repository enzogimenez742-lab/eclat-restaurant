import { Search, X } from 'lucide-react';
import { ALLERGENS, CATEGORIES, DIETS, type MenuFilters as Filters } from '@/lib/menu';
import { clsx } from '@/lib/cn';
import type { Allergen, Category, Diet } from '@/types';

interface Props {
  filters: Filters;
  onChange: (next: Filters) => void;
  counts: Record<Category, number>;
  total: number;
}

const chip = (active: boolean) =>
  clsx(
    'rounded-full border px-4 py-1.5 text-xs transition',
    active
      ? 'border-carbon-900 bg-carbon-900 text-ivory-100 dark:border-gold-400 dark:bg-gold-500 dark:text-carbon-950'
      : 'border-carbon-900/15 text-carbon-700 hover:border-carbon-900/50 dark:border-ivory-100/15 dark:text-ivory-200 dark:hover:border-gold-400',
  );

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function MenuFilters({ filters, onChange, counts, total }: Props) {
  const hasActive =
    filters.query || filters.diets.length || filters.excludeAllergens.length || filters.category !== 'todas';

  return (
    <div className="flex flex-col gap-6">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-carbon-400" aria-hidden />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="Buscar por plato, ingrediente o descripción…"
          aria-label="Buscar en el menú"
          className="w-full rounded-full border border-carbon-900/15 bg-white/70 py-3.5 pl-11 pr-11 text-sm placeholder:text-carbon-400 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/50 dark:border-ivory-100/15 dark:bg-carbon-800/60 dark:placeholder:text-ivory-300/40"
        />
        {filters.query && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, query: '' })}
            aria-label="Limpiar búsqueda"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-carbon-400 hover:text-carbon-900 dark:hover:text-ivory-100"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>

      <div role="tablist" aria-label="Categorías" className="flex flex-wrap gap-2">
        <button
          role="tab"
          aria-selected={filters.category === 'todas'}
          type="button"
          onClick={() => onChange({ ...filters, category: 'todas' })}
          className={chip(filters.category === 'todas')}
        >
          Todas ({total})
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            role="tab"
            aria-selected={filters.category === c.value}
            type="button"
            onClick={() => onChange({ ...filters, category: c.value })}
            className={chip(filters.category === c.value)}
          >
            {c.label} ({counts[c.value]})
          </button>
        ))}
      </div>

      <details className="group rounded-2xl border border-carbon-900/10 p-5 dark:border-ivory-100/10" open>
        <summary className="cursor-pointer list-none text-xs uppercase tracking-[0.18em] text-carbon-600 dark:text-ivory-300">
          Preferencias alimentarias
        </summary>
        <div className="mt-5 flex flex-col gap-5">
          <fieldset>
            <legend className="mb-3 text-xs text-carbon-500 dark:text-ivory-300/70">Mostrar solo platos que sean…</legend>
            <div className="flex flex-wrap gap-2">
              {DIETS.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  aria-pressed={filters.diets.includes(d.value as Diet)}
                  onClick={() => onChange({ ...filters, diets: toggle(filters.diets, d.value as Diet) })}
                  className={chip(filters.diets.includes(d.value as Diet))}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-xs text-carbon-500 dark:text-ivory-300/70">Ocultar platos que contengan…</legend>
            <div className="flex flex-wrap gap-2">
              {ALLERGENS.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  aria-pressed={filters.excludeAllergens.includes(a.value as Allergen)}
                  onClick={() =>
                    onChange({ ...filters, excludeAllergens: toggle(filters.excludeAllergens, a.value as Allergen) })
                  }
                  className={chip(filters.excludeAllergens.includes(a.value as Allergen))}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </details>

      {hasActive && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() =>
              onChange({ category: 'todas', query: '', diets: [], excludeAllergens: [] })
            }
            className="text-xs uppercase tracking-[0.18em] text-gold-600 underline underline-offset-4 hover:text-gold-700 dark:text-gold-300"
          >
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}
