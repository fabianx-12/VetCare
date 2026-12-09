import { apiRequest } from './client.js';

// GET /api/reports/citas-programadas -> reporte 1 (JOIN de 4 tablas)
export function getReporteCitasProgramadas() {
  return apiRequest('/reports/citas-programadas');
}

// GET /api/reports/sin-vacunas -> reporte 2 (LEFT JOIN)
export function getReporteSinVacunas() {
  return apiRequest('/reports/sin-vacunas');
}

// GET /api/reports/especies -> reporte 3 (función de agregado + GROUP BY)
export function getReporteEspecies() {
  return apiRequest('/reports/especies');
}

// GET /api/reports/razas-frecuentes -> reporte 4 (GROUP BY + HAVING)
export function getReporteRazasFrecuentes() {
  return apiRequest('/reports/razas-frecuentes');
}
