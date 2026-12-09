import { apiRequest } from './client.js';

// GET /api/pets -> listado con dueño, raza y especie
// GET /api/pets?q=texto -> la búsqueda la hace el servidor con ILIKE $1
export function getPets(q = '') {
  const texto = q.trim();
  if (!texto) return apiRequest('/pets');
  // encodeURIComponent: espacios, tildes o "&" viajan bien en la URL
  return apiRequest(`/pets?q=${encodeURIComponent(texto)}`);
}

// GET /api/pets?q=texto&page=2&limit=10 -> una página del listado.
// El servidor responde { data, total, page, limit, totalPages }
// (LIMIT y OFFSET se calculan en SQL, no en el navegador).
export function getPetsPage({ q = '', page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  const texto = q.trim();
  if (texto) params.set('q', texto);
  return apiRequest(`/pets?${params.toString()}`);
}

// DELETE /api/pets/:id -> elimina una mascota.
// Si la mascota tiene citas o vacunas, el servidor responde 409
// y apiRequest lanza un Error con el mensaje que mandó el servidor.
export function deletePet(id) {
  return apiRequest(`/pets/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// GET /api/pets/:id -> una mascota con sus ids (client_id, breed_id) para llenar el formulario
export function getPet(id) {
  return apiRequest(`/pets/${encodeURIComponent(id)}`);
}

// POST /api/pets -> crea una mascota. Responde 201 con la fila creada.
export function createPet(data) {
  return apiRequest('/pets', { method: 'POST', body: JSON.stringify(data) });
}

// PUT /api/pets/:id -> actualiza una mascota. Responde 200 con la fila actualizada.
export function updatePet(id, data) {
  return apiRequest(`/pets/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
