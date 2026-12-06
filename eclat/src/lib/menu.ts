import type { Allergen, Category, Dish, Diet } from '@/types';

export const CATEGORIES: Array<{ value: Category; label: string }> = [
  { value: 'entradas', label: 'Entradas' },
  { value: 'principales', label: 'Principales' },
  { value: 'postres', label: 'Postres' },
  { value: 'bebidas', label: 'Bebidas' },
];

export const DIETS: Array<{ value: Diet; label: string }> = [
  { value: 'vegetariano', label: 'Vegetariano' },
  { value: 'vegano', label: 'Vegano' },
  { value: 'sin-gluten', label: 'Sin gluten' },
  { value: 'sin-lactosa', label: 'Sin lactosa' },
  { value: 'picante', label: 'Picante' },
];

export const ALLERGENS: Array<{ value: Allergen; label: string }> = [
  { value: 'gluten', label: 'Gluten' },
  { value: 'lactosa', label: 'Lactosa' },
  { value: 'frutos-secos', label: 'Frutos secos' },
  { value: 'huevo', label: 'Huevo' },
  { value: 'pescado', label: 'Pescado' },
  { value: 'mariscos', label: 'Mariscos' },
  { value: 'soja', label: 'Soja' },
  { value: 'sesamo', label: 'Sésamo' },
];

export interface MenuFilters {
  category: Category | 'todas';
  query: string;
  diets: Diet[];
  /** Alérgenos a excluir: se ocultan los platos que los contengan. */
  excludeAllergens: Allergen[];
}

export const EMPTY_FILTERS: MenuFilters = {
  category: 'todas',
  query: '',
  diets: [],
  excludeAllergens: [],
};

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Búsqueda insensible a mayúsculas y acentos sobre nombre, descripción e ingredientes. */
export function filterDishes(dishes: Dish[], filters: MenuFilters): Dish[] {
  const q = normalize(filters.query);
  return dishes.filter((dish) => {
    if (!dish.available) return false;
    if (filters.category !== 'todas' && dish.category !== filters.category) return false;
    if (filters.diets.length && !filters.diets.every((d) => dish.diets.includes(d))) return false;
    if (filters.excludeAllergens.some((a) => dish.allergens.includes(a))) return false;
    if (q) {
      const haystack = normalize([dish.name, dish.description, ...dish.ingredients].join(' '));
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function countByCategory(dishes: Dish[]): Record<Category, number> {
  const counts: Record<Category, number> = { entradas: 0, principales: 0, postres: 0, bebidas: 0 };
  dishes.forEach((d) => {
    if (d.available) counts[d.category] += 1;
  });
  return counts;
}
