const express = require('express');
const petsRouter = require('./pets.routes');

const reportsRouter = require('./reports.routes');
const clientsRouter = require('./clients.routes');
const breedsRouter = require('./breeds.routes');
const authRouter = require('./auth.routes');


const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'vetcare-backend' });
});

router.use('/pets', petsRouter);

router.use('/reports', reportsRouter);

router.use('/clients', clientsRouter);
router.use('/breeds', breedsRouter);
router.use('/auth', authRouter);


module.exports = router;
