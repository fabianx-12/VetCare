const express = require('express');
const {
  getReporteEspecies,
  getReporteCitasProgramadas,
  getReporteSinVacunas,
} = require('../controllers/reports.controller');

const router = express.Router();

// GET /api/reports/especies -> reporte 3 (agregado + GROUP BY)
router.get('/especies', getReporteEspecies);

// GET /api/reports/citas-programadas -> reporte 1 (JOIN de 4 tablas)
router.get('/citas-programadas', getReporteCitasProgramadas);

// GET /api/reports/sin-vacunas -> reporte 2 (LEFT JOIN)
router.get('/sin-vacunas', getReporteSinVacunas);

module.exports = router;