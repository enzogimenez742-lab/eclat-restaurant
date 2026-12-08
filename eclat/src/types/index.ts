export type Category = 'entradas' | 'principales' | 'postres' | 'bebidas';

export type Diet = 'vegetariano' | 'vegano' | 'sin-gluten' | 'sin-lactosa' | 'picante';

export type Allergen =
  | 'gluten'
  | 'lactosa'
  | 'frutos-secos'
  | 'huevo'
  | 'pescado'
  | 'mariscos'
  | 'soja'
  | 'sesamo';

export interface Dish {
  id: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  ingredients: string[];
  allergens: Allergen[];
  diets: Diet[];
  /** Par de tonos de fondo mientras carga la foto (o si falla). */
  palette: [string, string];
  /** URL de fotografía propia (opcional). Si falta, se usa una foto de demostración. */
  image?: string;
  featured: boolean;
  available: boolean;
}

export type ReservationStatus = 'confirmada' | 'cancelada';

export interface Reservation {
  id: string;
  /** Código corto que el cliente usa para modificar o cancelar. */
  code: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  partySize: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ReservationInput {
  date: string;
  time: string;
  partySize: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
}

export interface OpeningRule {
  /** 0 = domingo ... 6 = sábado */
  weekday: number;
  open: boolean;
  slots: string[]; // horas de inicio HH:mm
  /** Cubiertos máximos simultáneos por turno. */
  capacityPerSlot: number;
}

export interface RestaurantSettings {
  name: string;
  address: string;
  phone: string;
  whatsapp: string; // solo dígitos, con código de país
  email: string;
  maxPartySize: number;
  rules: OpeningRule[];
  blockedDates: string[]; // YYYY-MM-DD
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  text: string;
  date: string;
}

export type ToastVariant = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
}

export type ThemeMode = 'light' | 'dark';

export interface ClientSummary {
  email: string;
  name: string;
  phone: string;
  visits: number;
  lastVisit: string;
  cancellations: number;
}

export interface DashboardStats {
  todayCovers: number;
  todayReservations: number;
  weekReservations: number;
  cancellationRate: number;
  averagePartySize: number;
  uniqueClients: number;
}
