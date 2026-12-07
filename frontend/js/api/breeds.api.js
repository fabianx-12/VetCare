import { apiRequest } from './client.js';

// GET /api/breeds -> razas (id, raza, especie) para la lista desplegable
export function getBreeds() {
  return apiRequest('/breeds');
}
