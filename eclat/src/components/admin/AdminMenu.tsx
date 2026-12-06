import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';
import { useAppStore, BusinessError } from '@/store/useAppStore';
import { adminApi } from '@/services/api';
import { formatPrice, generateId } from '@/lib/format';
import { ALLERGENS, CATEGORIES, DIETS } from '@/lib/menu';
import { clsx } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/Feedback';
import { DishVisual } from '@/components/ui/DishVisual';
import type { Allergen, Category, Diet, Dish } from '@/types';

const PALETTES: Array<[string, string]> = [
  ['#d9b98a', '#7a4a2e'],
  ['#8d3b4c', '#2b1a1e'],
  ['#b5533c', '#3a1a12'],
  ['#7b3f2a', '#1f120c'],
  ['#c9a961', '#4a3a1a'],
  ['#5a2a1e', '#120806'],
  ['#7e9a6b', '#1d2a16'],
];

type DishDraft = Omit<Dish, 'id'> & { id?: string };

const emptyDraft = (): DishDraft => ({
  name: '',
  description: '',
  category: 'principales',
  price: 0,
  ingredients: [],
  allergens: [],
  diets: [],
  palette: PALETTES[Math.floor(Math.random() * PALETTES.length)],
  featured: false,
  available: true,
});

interface DishErrors {
  name?: string;
  description?: string;
  price?: string;
  ingredients?: string;
}

function DishEditor({ initial, onClose }: { initial: DishDraft; onClose: () => void }) {
  const notify = useAppStore((s) => s.notify);
  const [draft, setDraft] = useState<DishDraft>(initial);
  const [ingredientsText, setIngredientsText] = useState(initial.ingredients.join(', '));
  const [errors, setErrors] = useState<DishErrors>({});
  const [saving, setSaving] = useState(false);
  const isNew = !initial.id;

  const toggle = <T,>(list: T[], value: T) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const validate = (): DishErrors => {
    const e: DishErrors = {};
    if (draft.name.trim().length < 3) e.name = 'El nombre debe tener al menos 3 caracteres.';
    if (draft.description.trim().length < 10) e.description = 'Describí el plato en al menos 10 caracteres.';
    if (!(draft.price > 0)) e.price = 'El precio debe ser mayor a cero.';
    if (ingredientsText.split(',').map((s) => s.trim()).filter(Boolean).length === 0) {
      e.ingredients = 'Indicá al menos un ingrediente, separados por coma.';
    }
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    const dish: Dish = {
      ...draft,
      id: draft.id ?? generateId('dish'),
      name: draft.name.trim(),
      description: draft.description.trim(),
      ingredients: ingredientsText.split(',').map((s) => s.trim()).filter(Boolean),
    };
    setSaving(true);
    try {
      await adminApi.saveDish(dish);
      notify('success', isNew ? 'Plato agregado a la carta' : 'Plato actualizado', dish.name);
      onClose();
    } catch (err) {
      notify('error', 'No se pudo guardar el plato', err instanceof BusinessError ? err.message : 'Intentá nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 md:grid-cols-2">
      <div className="md:col-span-2">
        <TextField label="Nombre del plato" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} error={errors.name} />
      </div>
      <div className="md:col-span-2">
        <TextAreaField label="Descripción" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} error={errors.description} />
      </div>
      <SelectField
        label="Categoría"
        value={draft.category}
        onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}
        options={CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
      />
      <TextField
        label="Precio (ARS)"
        type="number"
        min={0}
        step={100}
        value={draft.price || ''}
        onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
        error={errors.price}
      />
      <div className="md:col-span-2">
        <TextField
          label="Ingredientes"
          hint="Separados por coma."
          value={ingredientsText}
          onChange={(e) => setIngredientsText(e.target.value)}
          error={errors.ingredients}
        />
      </div>

      <fieldset className="md:col-span-2">
        <legend className="mb-2 text-xs uppercase tracking-[0.14em] text-carbon-600 dark:text-ivory-300">Alérgenos</legend>
        <div className="flex flex-wrap gap-2">
          {ALLERGENS.map((a) => (
            <label key={a.value} className={clsx('cursor-pointer rounded-full border px-3 py-1.5 text-xs transition', draft.allergens.includes(a.value as Allergen) ? 'border-carbon-900 bg-carbon-900 text-ivory-100 dark:border-gold-400 dark:bg-gold-500 dark:text-carbon-950' : 'border-carbon-900/15 dark:border-ivory-100/15')}>
              <input
                type="checkbox"
                className="sr-only"
                checked={draft.allergens.includes(a.value as Allergen)}
                onChange={() => setDraft({ ...draft, allergens: toggle(draft.allergens, a.value as Allergen) })}
              />
              {a.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="md:col-span-2">
        <legend className="mb-2 text-xs uppercase tracking-[0.14em] text-carbon-600 dark:text-ivory-300">Preferencias</legend>
        <div className="flex flex-wrap gap-2">
          {DIETS.map((d) => (
            <label key={d.value} className={clsx('cursor-pointer rounded-full border px-3 py-1.5 text-xs transition', draft.diets.includes(d.value as Diet) ? 'border-carbon-900 bg-carbon-900 text-ivory-100 dark:border-gold-400 dark:bg-gold-500 dark:text-carbon-950' : 'border-carbon-900/15 dark:border-ivory-100/15')}>
              <input
                type="checkbox"
                className="sr-only"
                checked={draft.diets.includes(d.value as Diet)}
                onChange={() => setDraft({ ...draft, diets: toggle(draft.diets, d.value as Diet) })}
              />
              {d.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-6 md:col-span-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={draft.available} onChange={(e) => setDraft({ ...draft, available: e.target.checked })} className="h-4 w-4 accent-gold-500" />
          Disponible en la carta
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} className="h-4 w-4 accent-gold-500" />
          Destacado en el inicio
        </label>
      </div>

      <div className="flex justify-end gap-3 md:col-span-2">
        <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
        <Button type="submit" loading={saving}>{isNew ? 'Agregar plato' : 'Guardar cambios'}</Button>
      </div>
    </form>
  );
}

export function AdminMenu() {
  const dishes = useAppStore((s) => s.dishes);
  const deleteDish = useAppStore((s) => s.deleteDish);
  const toggleAvailability = useAppStore((s) => s.toggleDishAvailability);
  const notify = useAppStore((s) => s.notify);

  const [editing, setEditing] = useState<DishDraft | null>(null);
  const [toDelete, setToDelete] = useState<Dish | null>(null);
  const [filter, setFilter] = useState<Category | 'todas'>('todas');

  const rows = useMemo(
    () => (filter === 'todas' ? dishes : dishes.filter((d) => d.category === filter)),
    [dishes, filter],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
          {[{ value: 'todas' as const, label: 'Todas' }, ...CATEGORIES].map((c) => (
            <button
              key={c.value}
              type="button"
              aria-pressed={filter === c.value}
              onClick={() => setFilter(c.value)}
              className={clsx(
                'rounded-full border px-4 py-1.5 text-xs transition',
                filter === c.value
                  ? 'border-carbon-900 bg-carbon-900 text-ivory-100 dark:border-gold-400 dark:bg-gold-500 dark:text-carbon-950'
                  : 'border-carbon-900/15 dark:border-ivory-100/15',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        <Button onClick={() => setEditing(emptyDraft())}>
          <Plus className="h-4 w-4" aria-hidden /> Nuevo plato
        </Button>
      </div>

      {dishes.length === 0 ? (
        <EmptyState title="La carta está vacía" description="Agregá el primer plato para publicarlo en el menú digital." action={<Button onClick={() => setEditing(emptyDraft())}>Agregar plato</Button>} />
      ) : rows.length === 0 ? (
        <EmptyState title="No hay platos en esta categoría" description="Cambiá el filtro o agregá un plato nuevo." />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {rows.map((dish) => (
            <li key={dish.id} className="flex gap-5 rounded-3xl border border-carbon-900/10 p-4 dark:border-ivory-100/10">
              <DishVisual name={dish.name} palette={dish.palette} className="h-24 w-24 shrink-0 rounded-2xl" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-serif text-xl leading-tight">
                    {dish.name} {dish.featured && <Star className="inline h-3.5 w-3.5 fill-gold-500 text-gold-500" aria-label="Destacado" />}
                  </p>
                  <span className="shrink-0 text-sm font-medium">{formatPrice(dish.price)}</span>
                </div>
                <p className="text-xs capitalize text-carbon-500 dark:text-ivory-300/70">{dish.category}</p>
                <div className="mt-auto flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleAvailability(dish.id);
                      notify('info', dish.available ? 'Plato pausado' : 'Plato disponible', dish.name);
                    }}
                    aria-pressed={dish.available}
                    className={clsx(
                      'rounded-full px-3 py-1 text-[11px] uppercase tracking-wider transition',
                      dish.available ? 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-300' : 'bg-carbon-900/10 text-carbon-600 dark:bg-ivory-100/10 dark:text-ivory-300',
                    )}
                  >
                    {dish.available ? 'Disponible' : 'Pausado'}
                  </button>
                  <Button size="sm" variant="secondary" onClick={() => setEditing({ ...dish })}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden /> Editar
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setToDelete(dish)}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> Eliminar
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Editar plato' : 'Nuevo plato'} size="lg">
        {editing && <DishEditor key={editing.id ?? 'new'} initial={editing} onClose={() => setEditing(null)} />}
      </Modal>

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="¿Eliminar el plato?">
        <p className="text-carbon-700 dark:text-ivory-200/90">
          Se quitará <strong>{toDelete?.name}</strong> de la carta. Si solo querés ocultarlo temporalmente, usá “Pausado”.
        </p>
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setToDelete(null)}>Cancelar</Button>
          <Button
            variant="danger"
            onClick={() => {
              if (toDelete) {
                deleteDish(toDelete.id);
                notify('success', 'Plato eliminado', toDelete.name);
              }
              setToDelete(null);
            }}
          >
            Eliminar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
