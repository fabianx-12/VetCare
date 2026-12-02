export const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Ejecuta peticiones HTTP hacia la API REST de VetCare.
 * @param {string} endpoint Ruta relativa al prefijo /api (ej. '/pets')
 * @param {RequestInit} [options] Opciones de fetch
 */
export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || `Error HTTP ${response.status}`;
    throw new Error(message);
  }

  return payload;
}
