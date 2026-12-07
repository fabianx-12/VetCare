import { apiRequest } from './client.js';

// GET /api/clients -> dueños (id, nombre, documento) para la lista desplegable
export function getClients() {
  return apiRequest('/clients');
}
