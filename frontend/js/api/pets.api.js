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
