import { apiRequest } from './client.js';

// POST /api/auth/login -> { id, nombre, email, especialidad } del veterinario.
// Usuario = correo del veterinario, contraseña = su tarjeta profesional.
// Si no coinciden, el servidor responde 401 y apiRequest lanza el Error.
export function login(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}
