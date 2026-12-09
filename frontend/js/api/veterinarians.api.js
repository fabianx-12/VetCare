import { apiRequest } from './client.js';

// GET /api/veterinarians/:id/citas -> citas programadas de un veterinario
// (lo usa "Mis citas" en el asistente Patitas, con el id de quien ingresó)
export function getCitasVeterinario(id) {
  return apiRequest(`/veterinarians/${encodeURIComponent(id)}/citas`);
}
