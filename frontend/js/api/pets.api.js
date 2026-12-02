import { apiRequest } from './client.js';

export function getPets() {
  return apiRequest('/pets');
}
