/**
 * ALMACENAMIENTO DE DEMOSTRACIÓN.
 * Persiste el estado en localStorage bajo una clave versionada.
 * Para pasar a un backend real, reemplazar esta capa por llamadas HTTP
 * en src/services/api.ts; la UI y el store no necesitan cambios.
 */

export const STORAGE_KEY = 'eclat-demo:v1';

export class StorageError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'StorageError';
  }
}

export function readStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch (error) {
    // Datos corruptos o acceso bloqueado (modo privado, políticas del navegador).
    console.warn('[ÉCLAT] No se pudo leer el almacenamiento local:', error);
    return null;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    throw new StorageError('No se pudo guardar la información en este navegador.', error);
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignorar: el almacenamiento no está disponible */
  }
}
