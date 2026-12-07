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

  // Un DELETE puede responder 204 (sin cuerpo): en ese caso payload queda en null
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || `Error HTTP ${response.status}`;
    const error = new Error(message);
    // Guardamos el código HTTP (400, 404, 409, 500...) por si la página lo necesita
    error.status = response.status;
    throw error;
  }

  return payload;
}
