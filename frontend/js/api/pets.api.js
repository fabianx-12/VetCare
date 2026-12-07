import { apiRequest } from './client.js';

// GET /api/pets -> listado con dueño, raza y especie
export function getPets() {
  return apiRequest('/pets');
}

// DELETE /api/pets/:id -> elimina una mascota.
// Si la mascota tiene citas o vacunas, el servidor responde 409
// y apiRequest lanza un Error con el mensaje que mandó el servidor.
export function deletePet(id) {
  return apiRequest(`/pets/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
