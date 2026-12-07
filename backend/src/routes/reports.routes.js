const express = require('express');
const { getReporteEspecies } = require('../controllers/reports.controller');

const router = express.Router();

// GET /api/reports/especies -> reporte 3 (agregado + GROUP BY)
router.get('/especies', getReporteEspecies);

module.exports = router;