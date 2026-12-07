const express = require('express');
const petsRouter = require('./pets.routes');
const reportsRouter = require('./reports.routes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'vetcare-backend' });
});

router.use('/pets', petsRouter);
router.use('/reports', reportsRouter);

module.exports = router;
