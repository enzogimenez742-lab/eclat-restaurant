import type { ReservationInput, RestaurantSettings } from '@/types';

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s()-]{7,20}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return PHONE_RE.test(value.trim()) && digits.length >= 7;
}

export function validateReservation(
  input: ReservationInput,
  settings: RestaurantSettings,
  today: string,
): FieldErrors<ReservationInput> {
  const errors: FieldErrors<ReservationInput> = {};

  if (!input.date) errors.date = 'Seleccioná una fecha.';
  else if (input.date < today) errors.date = 'La fecha no puede estar en el pasado.';

  if (!input.time) errors.time = 'Seleccioná un horario.';

  if (!Number.isInteger(input.partySize) || input.partySize < 1) {
    errors.partySize = 'Indicá al menos 1 persona.';
  } else if (input.partySize > settings.maxPartySize) {
    errors.partySize = `Para grupos de más de ${settings.maxPartySize} personas, contactanos por WhatsApp.`;
  }

  const name = input.name.trim();
  if (name.length < 3) errors.name = 'Ingresá tu nombre completo (mínimo 3 caracteres).';
  else if (name.length > 80) errors.name = 'El nombre es demasiado largo.';

  if (!isValidEmail(input.email)) errors.email = 'Ingresá un correo electrónico válido.';

  if (!isValidPhone(input.phone)) errors.phone = 'Ingresá un teléfono válido (mínimo 7 dígitos).';

  if (input.notes.length > 300) errors.notes = 'Las notas no pueden superar los 300 caracteres.';

  return errors;
}

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}

export function validateEmailOnly(value: string): string | undefined {
  if (!value.trim()) return 'Ingresá tu correo electrónico.';
  if (!isValidEmail(value)) return 'El correo no tiene un formato válido.';
  return undefined;
}
