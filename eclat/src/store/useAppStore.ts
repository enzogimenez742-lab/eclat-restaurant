import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEMO_DISHES, DEMO_SETTINGS } from '@/data/seed';
import { findDuplicate, getSlotAvailability } from '@/lib/availability';
import { STORAGE_KEY } from '@/lib/storage';
import { generateCode, generateId } from '@/lib/format';
import { hasErrors, validateReservation } from '@/lib/validation';
import type {
  Dish,
  OpeningRule,
  Reservation,
  ReservationInput,
  RestaurantSettings,
  ThemeMode,
  Toast,
  ToastVariant,
} from '@/types';

/** Error de dominio con mensaje apto para mostrar al usuario. */
export class BusinessError extends Error {}

export interface AppState {
  dishes: Dish[];
  reservations: Reservation[];
  settings: RestaurantSettings;
  subscribers: string[];
  theme: ThemeMode;
  toasts: Toast[];

  // Menú
  saveDish: (dish: Dish) => void;
  deleteDish: (id: string) => void;
  toggleDishAvailability: (id: string) => void;

  // Reservas
  createReservation: (input: ReservationInput) => Reservation;
  updateReservation: (id: string, input: ReservationInput) => Reservation;
  cancelReservation: (id: string) => void;
  setReservationStatus: (id: string, status: Reservation['status']) => void;
  findByCode: (code: string, email: string) => Reservation | undefined;

  // Configuración
  updateSettings: (patch: Partial<Omit<RestaurantSettings, 'rules' | 'blockedDates'>>) => void;
  setOpeningRule: (rule: OpeningRule) => void;
  toggleBlockedDate: (date: string) => void;

  // Newsletter
  subscribe: (email: string) => void;

  // UI
  toggleTheme: () => void;
  notify: (variant: ToastVariant, title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  resetDemo: () => void;
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      dishes: DEMO_DISHES,
      reservations: [],
      settings: DEMO_SETTINGS,
      subscribers: [],
      theme: 'light',
      toasts: [],

      saveDish: (dish) => {
        const exists = get().dishes.some((d) => d.id === dish.id);
        if (!dish.name.trim()) throw new BusinessError('El plato necesita un nombre.');
        if (!(dish.price > 0)) throw new BusinessError('El precio debe ser mayor a cero.');
        set((s) => ({
          dishes: exists
            ? s.dishes.map((d) => (d.id === dish.id ? dish : d))
            : [...s.dishes, dish],
        }));
      },

      deleteDish: (id) => set((s) => ({ dishes: s.dishes.filter((d) => d.id !== id) })),

      toggleDishAvailability: (id) =>
        set((s) => ({
          dishes: s.dishes.map((d) => (d.id === id ? { ...d, available: !d.available } : d)),
        })),

      createReservation: (input) => {
        const { reservations, settings } = get();
        const errors = validateReservation(input, settings, today());
        if (hasErrors(errors)) {
          throw new BusinessError(Object.values(errors)[0] ?? 'Revisá los datos ingresados.');
        }
        if (findDuplicate(reservations, input)) {
          throw new BusinessError('Ya existe una reserva con ese correo para ese mismo horario.');
        }
        const slot = getSlotAvailability(input.date, input.partySize, reservations, settings).find(
          (s) => s.time === input.time,
        );
        if (!slot || !slot.available) {
          throw new BusinessError('Ese horario ya no está disponible. Elegí otro turno.');
        }
        const now = new Date().toISOString();
        const reservation: Reservation = {
          ...input,
          id: generateId('res'),
          code: generateCode(),
          status: 'confirmada',
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ reservations: [...s.reservations, reservation] }));
        return reservation;
      },

      updateReservation: (id, input) => {
        const { reservations, settings } = get();
        const current = reservations.find((r) => r.id === id);
        if (!current) throw new BusinessError('No encontramos esa reserva.');
        if (current.status === 'cancelada') {
          throw new BusinessError('Una reserva cancelada no puede modificarse.');
        }
        const errors = validateReservation(input, settings, today());
        if (hasErrors(errors)) {
          throw new BusinessError(Object.values(errors)[0] ?? 'Revisá los datos ingresados.');
        }
        if (findDuplicate(reservations, input, id)) {
          throw new BusinessError('Ya existe otra reserva con ese correo para ese horario.');
        }
        const slot = getSlotAvailability(input.date, input.partySize, reservations, settings, {
          ignoreReservationId: id,
        }).find((s) => s.time === input.time);
        if (!slot || !slot.available) {
          throw new BusinessError('El nuevo horario no tiene lugar suficiente. Elegí otro turno.');
        }
        const updated: Reservation = { ...current, ...input, updatedAt: new Date().toISOString() };
        set((s) => ({ reservations: s.reservations.map((r) => (r.id === id ? updated : r)) }));
        return updated;
      },

      cancelReservation: (id) => {
        const current = get().reservations.find((r) => r.id === id);
        if (!current) throw new BusinessError('No encontramos esa reserva.');
        if (current.status === 'cancelada') throw new BusinessError('La reserva ya estaba cancelada.');
        set((s) => ({
          reservations: s.reservations.map((r) =>
            r.id === id ? { ...r, status: 'cancelada', updatedAt: new Date().toISOString() } : r,
          ),
        }));
      },

      setReservationStatus: (id, status) =>
        set((s) => ({
          reservations: s.reservations.map((r) =>
            r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r,
          ),
        })),

      findByCode: (code, email) => {
        const normalized = code.trim().toUpperCase();
        const mail = email.trim().toLowerCase();
        return get().reservations.find(
          (r) => r.code === normalized && r.email.toLowerCase() === mail,
        );
      },

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      setOpeningRule: (rule) =>
        set((s) => ({
          settings: {
            ...s.settings,
            rules: s.settings.rules.map((r) => (r.weekday === rule.weekday ? rule : r)),
          },
        })),

      toggleBlockedDate: (date) =>
        set((s) => {
          const blocked = s.settings.blockedDates.includes(date);
          return {
            settings: {
              ...s.settings,
              blockedDates: blocked
                ? s.settings.blockedDates.filter((d) => d !== date)
                : [...s.settings.blockedDates, date],
            },
          };
        }),

      subscribe: (email) => {
        const normalized = email.trim().toLowerCase();
        if (get().subscribers.includes(normalized)) {
          throw new BusinessError('Este correo ya está suscripto a nuestro newsletter.');
        }
        set((s) => ({ subscribers: [...s.subscribers, normalized] }));
      },

      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),

      notify: (variant, title, message) => {
        const toast: Toast = { id: generateId('toast'), variant, title, message };
        set((s) => ({ toasts: [...s.toasts.slice(-3), toast] }));
        window.setTimeout(() => get().dismissToast(toast.id), 4500);
      },

      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      resetDemo: () =>
        set({
          dishes: DEMO_DISHES,
          reservations: [],
          settings: DEMO_SETTINGS,
          subscribers: [],
        }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Los toasts son efímeros: no se persisten.
      partialize: (state) => ({
        dishes: state.dishes,
        reservations: state.reservations,
        settings: state.settings,
        subscribers: state.subscribers,
        theme: state.theme,
      }),
    },
  ),
);
