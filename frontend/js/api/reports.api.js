import { apiRequest } from './client.js';

// GET /api/reports/especies -> reporte 3
export function getReporteEspecies() {
  return apiRequest('/reports/especies');
}