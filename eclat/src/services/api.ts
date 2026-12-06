/**
 * CAPA DE SERVICIOS.
 * Las operaciones son asíncronas para modelar el comportamiento de una API real
 * (latencia, estados de carga y errores). Hoy se resuelven contra el store local.
 * Para conectar un backend, reemplazar el cuerpo de cada función por una llamada HTTP.
 */
import { useAppStore } from '@/store/useAppStore';
import type { Reservation, ReservationInput } from '@/types';

const LATENCY_MS = 450;

const simulateNetwork = <T,>(task: () => T): Promise<T> =>
  new Promise((resolve, reject) => {
    window.setTimeout(() => {
      try {
        resolve(task());
      } catch (error) {
        reject(error);
      }
    }, LATENCY_MS);
  });

export const reservationsApi = {
  create: (input: ReservationInput) =>
    simulateNetwork(() => useAppStore.getState().createReservation(input)),

  update: (id: string, input: ReservationInput) =>
    simulateNetwork(() => useAppStore.getState().updateReservation(id, input)),

  cancel: (id: string) => simulateNetwork(() => useAppStore.getState().cancelReservation(id)),

  findByCode: (code: string, email: string) =>
    simulateNetwork<Reservation | undefined>(() => useAppStore.getState().findByCode(code, email)),
};

export const newsletterApi = {
  subscribe: (email: string) => simulateNetwork(() => useAppStore.getState().subscribe(email)),
};

export const adminApi = {
  saveDish: (...args: Parameters<ReturnType<typeof useAppStore.getState>['saveDish']>) =>
    simulateNetwork(() => useAppStore.getState().saveDish(...args)),
};
